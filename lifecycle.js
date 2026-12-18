import { DatabaseSync } from 'node:sqlite'
import { join } from 'node:path'
import { hash, clean } from './common.js'
// Narrow synchronous writes let DSH persist the last transition even on process exit.
export class Lifecycle {
  constructor(p) {
    this.p = p
    this.open = new Set()
  }
  init() {
    this.db = new DatabaseSync(join(this.p.dir, 'memorix.db'))
    this.db.exec('PRAGMA busy_timeout=500')
  }
  start(sid) {
    if (this.open.has(sid) || !this.db) return
    const result = this.db
      .prepare(
        "INSERT INTO sessions(id,projectId,startedAt,status,agent) VALUES(?,?,?,'active','dsh') ON CONFLICT(id) DO UPDATE SET status='active',endedAt=NULL WHERE agent='dsh' AND projectId=excluded.projectId",
      )
      .run(sid, this.p.projectId, new Date().toISOString())
    if (!result.changes) throw Error('ID сессии занят другим проектом')
    this.open.add(sid)
    this.p.log('session_start', 'DSH · ' + sid, 'ok', { sid })
  }
  resumeOpen() {
    const mark = this.db.prepare(
      "UPDATE sessions SET status='active',endedAt=NULL WHERE id=? AND projectId=? AND agent='dsh'",
    )
    for (const sid of this.open) mark.run(sid, this.p.projectId)
  }
  update(sid, summary) {
    if (this.open.has(sid) && summary)
      this.db
        .prepare("UPDATE sessions SET summary=? WHERE id=? AND projectId=? AND agent='dsh'")
        .run(clean(summary, 1400), sid, this.p.projectId)
  }
  end(sid) {
    if (!this.open.delete(sid)) return
    this.db
      .prepare(
        "UPDATE sessions SET status='completed',endedAt=? WHERE id=? AND projectId=? AND agent='dsh' AND status='active'",
      )
      .run(new Date().toISOString(), sid, this.p.projectId)
    this.p.log('session_end', 'Сессия закрыта', 'ok', { sid })
  }
  close() {
    for (const sid of this.open)
      try {
        this.end(sid)
      } catch {}
    this.db?.close()
    this.db = null
  }
  compact(sid, type, d) {
    const pid = this.p.projectId,
      now = new Date().toISOString(),
      key = String(d.compactionId),
      id = 'pulse-' + hash(JSON.stringify([pid, sid, key])).slice(0, 32)
    const sql = this.db
    sql
      .prepare(
        "INSERT OR IGNORE INTO compaction_checkpoints(id,project_id,session_id,agent,phase,capture_kind,reason,source_event,source_key,pre_captured_at,created_at,updated_at) VALUES(?,?,?,'dsh','pre','preflight',?,?,?,?,?,?)",
      )
      .run(id, pid, sid, d.sourceCommandId ? 'manual' : 'auto', type, key, now, now, now)
    if (type === 'compaction/summary') {
      const text = clean(
        d.summary
          .filter((x) => x.type === 'text')
          .map((x) => x.text)
          .join('\n'),
        64000,
      )
      sql
        .prepare('UPDATE compaction_checkpoints SET summary=?,tokens_before=?,updated_at=? WHERE id=?')
        .run(text, d.shadowedTokenCount ?? null, now, id)
    }
    if (type === 'compaction/end') {
      sql
        .prepare(
          "UPDATE compaction_checkpoints SET phase='complete',capture_kind=CASE WHEN summary IS NULL THEN 'lifecycle' ELSE 'native-summary' END,status=?,source_event=?,completed_at=?,updated_at=? WHERE id=?",
        )
        .run(d.error ? 'archived' : 'active', type, now, now, id)
    }
    this.p.log(
      type === 'compaction/start' ? 'pre_compact' : type === 'compaction/end' ? 'post_compact' : type,
      key,
      d.error ? 'error' : 'ok',
      { sid },
    )
  }
  pending(sid) {
    return (
      this.db
        ?.prepare(
          "SELECT id,summary,details_json FROM compaction_checkpoints WHERE project_id=? AND session_id=? AND agent='dsh' AND phase='complete' AND status='active' AND delivered_at IS NULL AND length(summary)>0 ORDER BY completed_at DESC,rowid DESC LIMIT 10",
        )
        .all(this.p.projectId, sid) || []
    )
  }
  delivered(sid, id, offset, done) {
    const now = new Date().toISOString()
    this.db
      .prepare(
        "UPDATE compaction_checkpoints SET details_json=json_set(details_json,'$.pulseOffset',?),updated_at=?,delivered_at=?,delivery_count=delivery_count+? WHERE id=? AND project_id=? AND session_id=? AND agent='dsh' AND phase='complete' AND status='active' AND delivered_at IS NULL",
      )
      .run(offset, now, done ? now : null, done ? 1 : 0, id, this.p.projectId, sid)
  }
}
export function traceTool(t, event) {
  const d = event.data
  if (event.type === 'tool/call') {
    let args = {}
    try {
      args = JSON.parse(d.arguments)
    } catch {}
    const path = clean(args?.path || args?.file_path || args?.filePath || args?.filename || '', 180)
    t.calls.set(d.callId, { name: d.name, path })
  }
  if (event.type === 'tool/result') {
    const m = d.message,
      call = t.calls.get(m.toolCallId)
    if (!call) return
    t.calls.delete(m.toolCallId)
    const stage = /edit|patch|write_file|^write$/i.test(call.name)
      ? 'post_edit'
      : /shell|terminal|command|bash|powershell|^exec$/i.test(call.name)
        ? 'post_command'
        : 'post_tool'
    const ok = !(d.error || m.isError)
    t.p.log(
      stage,
      [call.name, call.path, ok ? 'OK' : 'Ошибка'].filter(Boolean).join(' · '),
      ok ? 'ok' : 'warn',
      { sid: t.sid },
    )
    if (t.p.flags.capture && !/^(pulse_|memorix_)/.test(call.name)) {
      t.evidence.push({ stage, ...call, ok })
      if (t.evidence.length > 20) t.evidence.shift()
    }
  }
}

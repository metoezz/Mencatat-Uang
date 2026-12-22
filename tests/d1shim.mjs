// Tiruan Cloudflare D1 untuk uji, di atas SQLite bawaan Node (node:sqlite).
import { DatabaseSync } from 'node:sqlite';
class Stmt {
  constructor(db, sql, args) { this.db = db; this.sql = sql; this.args = args || []; }
  bind(...a) { return new Stmt(this.db, this.sql, a.map(v => (v === undefined ? null : typeof v === 'boolean' ? (v ? 1 : 0) : v))); }
  get isRead() { return /^\s*(SELECT|WITH)/i.test(this.sql); }
  async all() { return { results: this.db.prepare(this.sql).all(...this.args).map(r => Object.assign({}, r)) }; }
  async first() { const r = this.db.prepare(this.sql).get(...this.args); return r ? Object.assign({}, r) : null; }
  async run() { const r = this.db.prepare(this.sql).run(...this.args); return { meta: { changes: r.changes, last_row_id: Number(r.lastInsertRowid) } }; }
}
export class D1 {
  constructor() { this.db = new DatabaseSync(':memory:'); }
  prepare(sql) { return new Stmt(this.db, sql); }
  async batch(stmts) {
    this.db.exec('BEGIN');
    try {
      const out = [];
      // Sinkron (tanpa await) supaya satu batch tidak bersilangan dengan batch lain, seperti D1 asli.
      for (const s of stmts) {
        if (s.isRead) out.push({ results: s.db.prepare(s.sql).all(...s.args).map(r => Object.assign({}, r)) });
        else { const r = s.db.prepare(s.sql).run(...s.args); out.push({ results: [], meta: { changes: r.changes, last_row_id: Number(r.lastInsertRowid) } }); }
      }
      this.db.exec('COMMIT');
      return out;
    } catch (e) { this.db.exec('ROLLBACK'); throw e; }
  }
}

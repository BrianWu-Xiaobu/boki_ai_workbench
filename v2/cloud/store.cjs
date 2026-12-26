const { DatabaseSync } = require("node:sqlite");
const { createHash, randomBytes } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const DAY = 86400000;
const hash = (value) => createHash("sha256").update(value).digest("hex");
const token = () => randomBytes(24).toString("base64url");
function storage(
  dir = process.env.BOKI_DATA || path.join(__dirname, "../private"),
) {
  process.umask(0o077);
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(path.join(dir, "pilot.sqlite"));
  db.exec(`
    PRAGMA busy_timeout=5000;
    PRAGMA foreign_keys=ON;
    PRAGMA secure_delete=ON;
    CREATE TABLE IF NOT EXISTS members (
      id INTEGER PRIMARY KEY, code TEXT UNIQUE NOT NULL, enabled INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS sessions (
      digest TEXT PRIMARY KEY, owner INTEGER NOT NULL REFERENCES members(id), expires INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS jobs (
      id TEXT PRIMARY KEY, owner INTEGER NOT NULL REFERENCES members(id), at INTEGER NOT NULL,
      state TEXT NOT NULL, mode TEXT NOT NULL, title TEXT NOT NULL DEFAULT '资料分析',
      percent INTEGER DEFAULT 0, message TEXT DEFAULT '等待处理', fallback INTEGER DEFAULT 0,
      pdf BLOB, link TEXT, result TEXT, request TEXT NOT NULL, UNIQUE(owner, request)
    );
    CREATE INDEX IF NOT EXISTS by_user ON jobs(owner,at);
    CREATE TABLE IF NOT EXISTS usage (
      owner INTEGER, day INTEGER, kind TEXT, count INTEGER, PRIMARY KEY(owner,day,kind)
    );
  `);
  const run = (sql, ...args) => db.prepare(sql).run(...args);
  const get = (sql, ...args) => db.prepare(sql).get(...args);
  const all = (sql, ...args) => db.prepare(sql).all(...args);
  function clean() {
    const now = Date.now();
    run("DELETE FROM sessions WHERE expires<=?", now);
    run("DELETE FROM jobs WHERE at<=?", now - DAY);
    run("DELETE FROM usage WHERE day<?", Math.floor(now / DAY) - 7);
  }
  function count(owner, kind, limit, globalLimit) {
    const day = Math.floor(Date.now() / DAY);
    const { total, mine } = get(
      "SELECT sum(count) total,sum(CASE WHEN owner=? THEN count ELSE 0 END) mine FROM usage WHERE day=? AND kind=?",
      owner,
      day,
      kind,
    );
    if (mine >= limit || total >= globalLimit) return false;
    run(
      "INSERT INTO usage VALUES(?,?,?,1) ON CONFLICT(owner,day,kind) DO UPDATE SET count=count+1",
      owner,
      day,
      kind,
    );
    return true;
  }
  return { db, get, run, all, clean, count };
}
module.exports = { storage, DAY, hash, token };

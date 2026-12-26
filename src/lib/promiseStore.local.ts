import { randomInt } from "node:crypto";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

// Development only: stands in for Supabase (same rules as give_promise in
// supabase/migrations) with a file on this computer, so the page works before
// the keys are set.

const FILE =
  process.env.PROMISE_DB ?? path.join(process.cwd(), ".data", "promises.db");

let db: DatabaseSync | null = null;

function open() {
  if (db) return db;
  mkdirSync(path.dirname(FILE), { recursive: true });
  const d = new DatabaseSync(FILE);
  d.exec(`
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS given (
      year       INTEGER NOT NULL,
      person     TEXT    NOT NULL,
      promise_id INTEGER NOT NULL,
      given_at   TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (year, person)
    ) WITHOUT ROWID;
  `);
  return (db = d);
}

export function giveLocally(year: number, person: string, ids: number[]) {
  const d = open();
  // Locks for writing first, so two requests can't be given the same one.
  d.exec("BEGIN IMMEDIATE");
  try {
    const had = d
      .prepare("SELECT promise_id AS id FROM given WHERE year = ? AND person = ?")
      .get(year, person) as { id: number } | undefined;
    if (had && ids.includes(had.id)) {
      d.exec("COMMIT");
      return { id: had.id, returning: true };
    }

    const rows = d
      .prepare(
        "SELECT promise_id AS id, COUNT(*) AS n FROM given WHERE year = ? GROUP BY promise_id",
      )
      .all(year) as { id: number; n: number }[];
    const times = new Map(rows.map((r) => [r.id, r.n]));
    const count = (id: number) => times.get(id) ?? 0;
    const least = Math.min(...ids.map(count));
    const free = ids.filter((id) => count(id) === least);
    const id = free[randomInt(free.length)];
    d.prepare(
      "INSERT OR REPLACE INTO given (year, person, promise_id) VALUES (?, ?, ?)",
    ).run(year, person, id);
    d.exec("COMMIT");
    return { id, returning: false };
  } catch (e) {
    d.exec("ROLLBACK");
    throw e;
  }
}

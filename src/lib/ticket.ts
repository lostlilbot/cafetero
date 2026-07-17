/**
 * Precise Ticket Engine — CF-YYYYMMDD-XXXX
 * Sequential counter resets daily. Counter is stored atomically by the DB layer.
 */
import { getDb } from "@/db";

export function todayStamp(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}${m}${day}`;
}

/**
 * Generate the next ticket id. Uses a daily counter stored in a meta table
 * to guarantee no collisions and reset each day.
 */
export function nextTicketId(d = new Date()): string {
  const db = getDb();
  const stamp = todayStamp(d);
  db.exec(
    `CREATE TABLE IF NOT EXISTS ticket_counter (
       day TEXT PRIMARY KEY,
       counter INTEGER NOT NULL DEFAULT 0
     )`
  );
  const row = db
    .prepare("SELECT counter FROM ticket_counter WHERE day = ?")
    .get(stamp) as { counter: number } | undefined;

  let counter: number;
  if (!row) {
    counter = 1;
    db.prepare(
      "INSERT INTO ticket_counter (day, counter) VALUES (?, 1)"
    ).run(stamp);
  } else {
    counter = row.counter + 1;
    db.prepare("UPDATE ticket_counter SET counter = ? WHERE day = ?").run(
      counter,
      stamp
    );
  }
  const xxxx = String(counter).padStart(4, "0");
  return `CF-${stamp}-${xxxx}`;
}

export function getDailyCounter(d = new Date()): number {
  const db = getDb();
  const stamp = todayStamp(d);
  const row = db
    .prepare("SELECT counter FROM ticket_counter WHERE day = ?")
    .get(stamp) as { counter: number } | undefined;
  return row ? row.counter : 0;
}

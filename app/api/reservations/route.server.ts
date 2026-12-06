import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { reservationError } from "../../reservation";

export const runtime = "nodejs";

function field(data: Record<string, unknown>, name: string) {
  return typeof data[name] === "string" ? data[name].trim() : "";
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    const body = await request.text();
    if (body.length > 4096) return Response.json({ error: "The request is too long." }, { status: 413 });
    payload = JSON.parse(body);
  } catch {
    return Response.json({ error: "That request could not be read." }, { status: 400 });
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return Response.json({ error: "That request could not be read." }, { status: 400 });
  }

  const data = payload as Record<string, unknown>;
  const name = field(data, "name");
  const email = field(data, "email");
  const date = field(data, "date");
  const time = field(data, "time");
  const requestId = field(data, "requestId");
  const notes = field(data, "notes");
  const guests = typeof data.guests === "number" ? data.guests : NaN;
  const error = reservationError(date, time, guests);

  if (error) return Response.json({ error }, { status: 400 });
  if (name.length < 2 || name.length > 100 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || notes.length > 500 || !/^[\da-f-]{36}$/i.test(requestId)) {
    return Response.json({ error: "Check your name, email, and notes, then try again." }, { status: 400 });
  }

  const databasePath = resolve(/* turbopackIgnore: true */ process.env.RESERVATION_DB_PATH || ".restaurant-data/reservations.sqlite");
  try {
    mkdirSync(dirname(databasePath), { recursive: true, mode: 0o700 });
    const db = new DatabaseSync(databasePath);
    try {
      db.exec(`PRAGMA busy_timeout = 5000;
        CREATE TABLE IF NOT EXISTS reservations (
          request_id TEXT PRIMARY KEY, reference TEXT NOT NULL UNIQUE,
          name TEXT NOT NULL, email TEXT NOT NULL, date TEXT NOT NULL,
          time TEXT NOT NULL, guests INTEGER NOT NULL, notes TEXT NOT NULL,
          created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        )`);
      const reference = randomUUID().slice(0, 8).toUpperCase();
      const saved = db.prepare(`INSERT INTO reservations (request_id, reference, name, email, date, time, guests, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(request_id) DO NOTHING RETURNING reference`).get(requestId, reference, name, email, date, time, guests, notes);
      const existing = saved ?? db.prepare("SELECT reference FROM reservations WHERE request_id = ? AND email = ? AND name = ? AND date = ? AND time = ? AND guests = ? AND notes = ?").get(requestId, email, name, date, time, guests, notes);
      if (!existing) return Response.json({ error: "That request ID was already used for a different reservation." }, { status: 409 });
      return Response.json({ reference: existing.reference }, { status: saved ? 201 : 200 });
    } finally {
      db.close();
    }
  } catch {
    return Response.json({ error: "Reservations are temporarily unavailable. Please try again." }, { status: 503 });
  }
}

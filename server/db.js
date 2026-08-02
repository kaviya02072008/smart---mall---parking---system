import sqlite3 from "sqlite3";
import { open } from "sqlite";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "parking.db");

let db = null;

export async function getDb() {
  if (db) return db;

  db = await open({
    filename: dbPath,
    driver: sqlite3.Database,
  });

  // Create Tables
  await db.exec(`
    CREATE TABLE IF NOT EXISTS slots (
      id TEXT PRIMARY KEY,
      floor TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'available'
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_code TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      vehicle_number TEXT NOT NULL,
      vehicle_type TEXT NOT NULL,
      slot_id TEXT NOT NULL,
      floor TEXT NOT NULL,
      duration INTEGER NOT NULL,
      price REAL NOT NULL,
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'Paid',
      booking_time TEXT NOT NULL,
      verified INTEGER DEFAULT 0,
      verified_time TEXT
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      type font TEXT DEFAULT 'info'
    );
  `);

  // Check if slots are seeded
  const count = await db.get("SELECT COUNT(*) as cnt FROM slots");
  if (count.cnt === 0) {
    const floors = [
      { name: "Ground Floor", prefix: "A" },
      { name: "Floor 1", prefix: "B" },
      { name: "Floor 2", prefix: "C" },
      { name: "Floor 3", prefix: "D" },
    ];

    const stmt = await db.prepare("INSERT INTO slots (id, floor, status) VALUES (?, ?, ?)");
    
    for (const fl of floors) {
      for (let i = 1; i <= 12; i++) {
        const slotId = `${fl.prefix}${i}`;
        let status = "available";
        if (slotId === "A3" || slotId === "B5") status = "occupied";
        if (slotId === "A8" || slotId === "C2") status = "reserved";
        await stmt.run(slotId, fl.name, status);
      }
    }
    await stmt.finalize();

    // Insert sample initial notification
    await db.run(
      `INSERT INTO notifications (title, message, timestamp) VALUES (?, ?, ?)`,
      ["Welcome to Smart Mall Parking", "Easily reserve your parking slot and scan QR code at entry.", new Date().toLocaleTimeString()]
    );
  }

  return db;
}

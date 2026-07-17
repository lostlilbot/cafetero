/**
 * Cafetero — Database schema (Drizzle-style definitions, executed via better-sqlite3)
 *
 * We intentionally use a zero-external-dependency local SQLite store so the app
 * runs fully offline / on mobile data with no commercial backend or trackers.
 *
 * Collections:
 *  - users        : registered clients + staff (Gmail-authed admin)
 *  - menu_items   : catalog with categories, prices (HNL), availability, customizations
 *  - orders       : ticketed orders  CF-YYYYMMDD-XXXX
 *  - messages     : order-linked chat between client and staff
 */
import Database from "better-sqlite3";
export type { MenuCategory, CATEGORIES } from "@/lib/categories";

export interface MenuItemRow {
  id: string;
  category: string;
  name_es: string;
  name_en: string;
  description_es: string;
  description_en: string;
  price_hnl: number;
  available: number; // 0/1
  image_emoji: string;
  customization_options: string; // JSON: [{id,label_es,label_en,type:'choice'|'qty',options:[...],price_delta}]
  sort_order: number;
}

export interface OrderRow {
  id: string; // CF-YYYYMMDD-XXXX
  client_id: string | null;
  client_name: string;
  client_phone: string;
  items: string; // JSON array of {item_id, name, qty, unit_price, customizations:[{label,value,price_delta}], line_total}
  order_type: "immediate" | "scheduled";
  pickup_datetime: string | null; // ISO
  status: "pending" | "accepted" | "preparing" | "ready" | "completed" | "cancelled";
  comments: string;
  daily_counter: number;
  created_at: string; // ISO
  updated_at: string;
}

export interface MessageRow {
  message_id: string;
  order_id: string;
  sender_type: "client" | "staff";
  sender_name: string;
  text_content: string;
  read_status: number; // 0/1
  created_at: string;
}

export interface UserRow {
  id: string;
  name: string;
  email: string | null;
  role: "client" | "staff" | "admin";
  phone: string | null;
  created_at: string;
}

/* ----------------- Singleton DB connection ----------------- */
let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (_db) return _db;
  const fs = require("fs") as typeof import("fs");
  const path = require("path") as typeof import("path");
  const dataDir = path.join(process.cwd(), ".data");
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  const dbPath = process.env.DB_PATH || path.join(dataDir, "cafetero.db");
  const db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  migrate(db);
  _db = db;
  return db;
}

function migrate(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE,
      role TEXT NOT NULL DEFAULT 'client',
      phone TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS menu_items (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      name_es TEXT NOT NULL,
      name_en TEXT NOT NULL,
      description_es TEXT NOT NULL DEFAULT '',
      description_en TEXT NOT NULL DEFAULT '',
      price_hnl REAL NOT NULL,
      available INTEGER NOT NULL DEFAULT 1,
      image_emoji TEXT NOT NULL DEFAULT '☕',
      customization_options TEXT NOT NULL DEFAULT '[]',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      client_id TEXT,
      client_name TEXT NOT NULL,
      client_phone TEXT NOT NULL DEFAULT '',
      items TEXT NOT NULL,
      order_type TEXT NOT NULL,
      pickup_datetime TEXT,
      status TEXT NOT NULL,
      comments TEXT NOT NULL DEFAULT '',
      daily_counter INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS messages (
      message_id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      sender_type TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      text_content TEXT NOT NULL,
      read_status INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
    CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at);
    CREATE INDEX IF NOT EXISTS idx_messages_order ON messages(order_id);
  `);
  seedIfEmpty(db);
}

function seedIfEmpty(db: Database.Database) {
  const count = (db.prepare("SELECT COUNT(*) c FROM menu_items").get() as any).c;
  if (count > 0) return;
  seedMenu(db);
}

import { seedMenu } from "./seed";

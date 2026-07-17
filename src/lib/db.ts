/** Data access layer for Cafetero (server-only). */
import { getDb, type OrderRow, type MessageRow, type UserRow } from "@/db";
import type {
  MenuItemRow,
  OrderItem,
  OrderStatus,
  SenderType,
} from "./types";
import { nextTicketId, getDailyCounter } from "./ticket";

export function listMenu(): MenuItemRow[] {
  return getDb()
    .prepare("SELECT * FROM menu_items ORDER BY sort_order ASC")
    .all() as MenuItemRow[];
}

export function getMenuItem(id: string): MenuItemRow | undefined {
  return getDb().prepare("SELECT * FROM menu_items WHERE id = ?").get(id) as
    | MenuItemRow
    | undefined;
}

export function upsertMenuItem(item: Partial<MenuItemRow> & { id: string }) {
  const existing = getMenuItem(item.id);
  if (existing) {
    getDb()
      .prepare(
        `UPDATE menu_items SET category=@category, name_es=@name_es, name_en=@name_en,
          description_es=@description_es, description_en=@description_en, price_hnl=@price_hnl,
          available=@available, image_emoji=@image_emoji, customization_options=@customization_options,
          sort_order=@sort_order WHERE id=@id`
      )
      .run(item);
  } else {
    getDb()
      .prepare(
        `INSERT INTO menu_items (id, category, name_es, name_en, description_es, description_en,
          price_hnl, available, image_emoji, customization_options, sort_order)
         VALUES (@id, @category, @name_es, @name_en, @description_es, @description_en,
          @price_hnl, @available, @image_emoji, @customization_options, @sort_order)`
      )
      .run(item);
  }
}

export function deleteMenuItem(id: string) {
  getDb().prepare("DELETE FROM menu_items WHERE id = ?").run(id);
}

export interface CreateOrderInput {
  client_id: string | null;
  client_name: string;
  client_phone: string;
  items: OrderItem[];
  order_type: "immediate" | "scheduled";
  pickup_datetime: string | null;
  comments: string;
}

export function createOrder(input: CreateOrderInput): OrderRow {
  const db = getDb();
  const id = nextTicketId();
  const counter = getDailyCounter();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO orders (id, client_id, client_name, client_phone, items, order_type,
       pickup_datetime, status, comments, daily_counter, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?)`
  ).run(
    id,
    input.client_id,
    input.client_name,
    input.client_phone,
    JSON.stringify(input.items),
    input.order_type,
    input.pickup_datetime,
    input.comments,
    counter,
    now,
    now
  );
  return getOrder(id)!;
}

export function getOrder(id: string): OrderRow | undefined {
  return getDb().prepare("SELECT * FROM orders WHERE id = ?").get(id) as
    | OrderRow
    | undefined;
}

export function listOrders(opts?: {
  status?: OrderStatus;
  since?: string;
}): OrderRow[] {
  const db = getDb();
  if (opts?.status) {
    return db
      .prepare("SELECT * FROM orders WHERE status = ? ORDER BY created_at DESC")
      .all(opts.status) as OrderRow[];
  }
  return db
    .prepare("SELECT * FROM orders ORDER BY created_at DESC")
    .all() as OrderRow[];
}

export function getOrdersByClient(clientId: string): OrderRow[] {
  return getDb()
    .prepare("SELECT * FROM orders WHERE client_id = ? ORDER BY created_at DESC")
    .all(clientId) as OrderRow[];
}

export function updateOrderStatus(id: string, status: OrderStatus): OrderRow | undefined {
  const db = getDb();
  db.prepare("UPDATE orders SET status = ?, updated_at = ? WHERE id = ?").run(
    status,
    new Date().toISOString(),
    id
  );
  return getOrder(id);
}

export function addMessage(input: {
  order_id: string;
  sender_type: SenderType;
  sender_name: string;
  text_content: string;
}): MessageRow {
  const db = getDb();
  const id = `MSG-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  db.prepare(
    `INSERT INTO messages (message_id, order_id, sender_type, sender_name, text_content, read_status, created_at)
     VALUES (?, ?, ?, ?, ?, 0, ?)`
  ).run(
    id,
    input.order_id,
    input.sender_type,
    input.sender_name,
    input.text_content,
    new Date().toISOString()
  );
  return db
    .prepare("SELECT * FROM messages WHERE message_id = ?")
    .get(id) as MessageRow;
}

export function listMessages(orderId: string): MessageRow[] {
  return getDb()
    .prepare("SELECT * FROM messages WHERE order_id = ? ORDER BY created_at ASC")
    .all(orderId) as MessageRow[];
}

export function markMessagesRead(orderId: string, reader: SenderType) {
  // The reader marks messages from the OTHER party as read.
  const other: SenderType = reader === "client" ? "staff" : "client";
  getDb()
    .prepare("UPDATE messages SET read_status = 1 WHERE order_id = ? AND sender_type = ?")
    .run(orderId, other);
}

export function unreadCount(orderId: string, party: SenderType): number {
  const other: SenderType = party === "client" ? "staff" : "client";
  const r = getDb()
    .prepare(
      "SELECT COUNT(*) c FROM messages WHERE order_id = ? AND sender_type = ? AND read_status = 0"
    )
    .get(orderId, other) as { c: number };
  return r.c;
}

/* ---- Users / Auth ---- */
export function upsertUser(u: {
  id: string;
  name: string;
  email: string | null;
  role?: "client" | "staff" | "admin";
  phone?: string | null;
}): UserRow {
  const db = getDb();
  const existing = db.prepare("SELECT * FROM users WHERE id = ?").get(u.id) as
    | UserRow
    | undefined;
  if (existing) {
    db.prepare(
      "UPDATE users SET name = ?, email = ?, phone = COALESCE(?, phone) WHERE id = ?"
    ).run(u.name, u.email, u.phone ?? null, u.id);
    return db.prepare("SELECT * FROM users WHERE id = ?").get(u.id) as UserRow;
  }
  db.prepare(
    "INSERT INTO users (id, name, email, role, phone, created_at) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(
    u.id,
    u.name,
    u.email,
    u.role ?? "client",
    u.phone ?? null,
    new Date().toISOString()
  );
  return db.prepare("SELECT * FROM users WHERE id = ?").get(u.id) as UserRow;
}

export function getUserById(id: string): UserRow | undefined {
  return getDb().prepare("SELECT * FROM users WHERE id = ?").get(id) as
    | UserRow
    | undefined;
}

export function getUserByEmail(email: string): UserRow | undefined {
  return getDb().prepare("SELECT * FROM users WHERE email = ?").get(email) as
    | UserRow
    | undefined;
}

/** The single admin is defined by an allow-listed Gmail address (env or default). */
export function adminEmails(): string[] {
  const raw = process.env.CAFETERO_ADMIN_EMAILS || "cafetero.admin@gmail.com";
  return raw.split(",").map((e) => e.trim().toLowerCase());
}

export function isAdminEmail(email: string): boolean {
  return adminEmails().includes(email.trim().toLowerCase());
}

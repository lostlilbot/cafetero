/* Shared domain types for Cafetero */
import type {
  MenuItemRow,
  OrderRow,
  MessageRow,
  UserRow,
} from "@/db";

export type { MenuItemRow, OrderRow, MessageRow, UserRow };

export type Lang = "es" | "en";

export interface CustomizationDef {
  id: string;
  label_es: string;
  label_en: string;
  type: "choice";
  required?: boolean;
  options: { value_es: string; value_en: string; price_delta: number }[];
}

export interface OrderItem {
  item_id: string;
  name_es: string;
  name_en: string;
  qty: number;
  unit_price: number;
  customizations: { id: string; label: string; value: string; price_delta: number }[];
  line_total: number;
}

export type OrderStatus =
  | "pending"
  | "accepted"
  | "preparing"
  | "ready"
  | "completed"
  | "cancelled";

export type SenderType = "client" | "staff";

export const STATUS_FLOW: OrderStatus[] = [
  "pending",
  "accepted",
  "preparing",
  "ready",
  "completed",
];

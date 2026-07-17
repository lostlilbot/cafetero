"use client";

import { createContext, useContext, useState, useCallback } from "react";
import type { MenuItemRow } from "@/db";
import type { OrderItem } from "@/lib/types";

export interface CartLine {
  item: MenuItemRow;
  qty: number;
  customizations: { id: string; label: string; value: string; price_delta: number }[];
  lineTotal: number;
}

interface CartCtx {
  lines: CartLine[];
  add: (item: MenuItemRow, customizations: CartLine["customizations"]) => void;
  remove: (idx: number) => void;
  updateQty: (idx: number, qty: number) => void;
  clear: () => void;
  total: number;
  count: number;
}

const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);

  const add: CartCtx["add"] = (item, customizations) => {
    const base = item.price_hnl + customizations.reduce((s, c) => s + c.price_delta, 0);
    setLines((prev) => [
      ...prev,
      { item, qty: 1, customizations, lineTotal: base },
    ]);
  };

  const remove: CartCtx["remove"] = (idx) =>
    setLines((p) => p.filter((_, i) => i !== idx));

  const updateQty: CartCtx["updateQty"] = (idx, qty) =>
    setLines((p) =>
      p.map((l, i) =>
        i === idx
          ? { ...l, qty: Math.max(1, qty), lineTotal: l.lineTotal * Math.max(1, qty) }
          : l
      )
    );

  const clear: CartCtx["clear"] = () => setLines([]);

  const total = lines.reduce((s, l) => s + l.lineTotal, 0);
  const count = lines.reduce((s, l) => s + l.qty, 0);

  return (
    <Ctx.Provider value={{ lines, add, remove, updateQty, clear, total, count }}>
      {children}
    </Ctx.Provider>
  );
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used within CartProvider");
  return c;
}

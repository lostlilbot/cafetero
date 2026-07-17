"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useI18n } from "@/lib/i18n-context";
import { Button, Logo, Pill } from "@/components/ui";
import { haptic } from "@/components/ui";
import type { OrderRow, MenuItemRow } from "@/db";
import type { SessionUser } from "@/lib/session";
import type { OrderStatus } from "@/lib/types";
import { STATUS_FLOW } from "@/lib/types";
import { StaffChat } from "./StaffChat";
import { MenuEditor } from "./MenuEditor";
import Link from "next/link";

const COLUMNS: { status: OrderStatus; key: string }[] = [
  { status: "pending", key: "incoming" },
  { status: "accepted", key: "in_prep" },
  { status: "preparing", key: "in_prep" },
  { status: "ready", key: "for_pickup" },
  { status: "completed", key: "done" },
];

const STATUS_CLASS: Record<OrderStatus, string> = {
  pending: "status-pending",
  accepted: "status-accepted",
  preparing: "status-preparing",
  ready: "status-ready",
  completed: "status-completed",
  cancelled: "status-cancelled",
};

/** Next status for a one-tap transition. */
function nextStatus(s: OrderStatus): OrderStatus | null {
  const i = STATUS_FLOW.indexOf(s);
  if (i >= 0 && i < STATUS_FLOW.length - 1) return STATUS_FLOW[i + 1];
  if (s === "ready") return "completed";
  return null;
}
const ACTION_KEY: Record<string, string> = {
  pending: "accept",
  accepted: "start_prep",
  preparing: "ready_action",
  ready: "complete",
  completed: "",
  cancelled: "",
};

export default function StaffApp({ session }: { session: SessionUser }) {
  const { lang, t, setLang } = useI18n();
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTicket, setActiveTicket] = useState<string | null>(null);
  const [editingMenu, setEditingMenu] = useState(false);
  const [alertTickets, setAlertTickets] = useState<Set<string>>(new Set());
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/orders");
      const d = await r.json();
      setOrders(d.orders || []);
    } catch {
      /* offline-safe */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const iv = setInterval(load, 4000);
    return () => clearInterval(iv);
  }, [load]);

  // Alert engine: for scheduled orders, fire 15 min before pickup.
  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      const due = new Set<string>();
      for (const o of orders) {
        if (o.order_type === "scheduled" && o.pickup_datetime && o.status !== "completed" && o.status !== "cancelled" && o.status !== "ready") {
          const diff = new Date(o.pickup_datetime).getTime() - now;
          if (diff > 0 && diff <= 15 * 60_000) due.add(o.id);
        }
      }
      setAlertTickets((prev) => {
        // play audio for newly alerting tickets
        for (const id of due) {
          if (!prev.has(id) && audioRef.current) {
            audioRef.current.currentTime = 0;
            audioRef.current.play().catch(() => {});
          }
        }
        return due;
      });
    };
    tick();
    const iv = setInterval(tick, 5000);
    return () => clearInterval(iv);
  }, [orders]);

  const grouped = useMemo(() => {
    const g: Record<string, OrderRow[]> = { incoming: [], in_prep: [], for_pickup: [], done: [] };
    for (const o of orders) {
      if (o.status === "pending") g.incoming.push(o);
      else if (o.status === "accepted" || o.status === "preparing") g.in_prep.push(o);
      else if (o.status === "ready") g.for_pickup.push(o);
      else if (o.status === "completed" || o.status === "cancelled") g.done.push(o);
    }
    return g;
  }, [orders]);

  async function setStatus(id: string, status: OrderStatus) {
    haptic("medium");
    // optimistic
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    try {
      await fetch("/api/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      await load();
    } catch {}
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/staff/login";
  }

  const alerting = alertTickets.size > 0;

  return (
    <main className="min-h-screen bg-oatmilk">
      <audio ref={audioRef} preload="auto" src="/alert.wav" />

      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-espresso/10 bg-espresso px-4 py-3 text-oatmilk">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo withText />
            <span className="rounded-full bg-matcha/20 px-2 py-0.5 text-[10px] font-bold text-matcha">
              {session.name}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {alerting && (
              <span className="flash-alert rounded-full px-3 py-1 text-[11px] font-bold text-white">
                ⏰ {alertTickets.size}
              </span>
            )}
            <button onClick={() => setLang(lang === "es" ? "en" : "es")} className="rounded-full border border-oatmilk/30 px-2 py-1 text-xs font-bold">
              {lang === "es" ? "EN" : "ES"}
            </button>
            <button onClick={() => setEditingMenu(true)} className="rounded-full bg-matcha px-3 py-1 text-xs font-bold text-white">
              {t("admin_panel")}
            </button>
            <button onClick={logout} className="text-xs text-oatmilk/70 underline">
              {t("logout")}
            </button>
          </div>
        </div>
        {alerting && (
          <div className="flash-alert mt-2 rounded-xl px-3 py-2 text-center text-xs font-bold text-espresso">
            ⏰ {t("reminder")}: {t("alert_msg")}
          </div>
        )}
      </header>

      <div className="flex">
        {/* Kanban */}
        <div className="grid flex-1 grid-cols-2 gap-3 p-3 lg:grid-cols-4">
          {([
            { key: "incoming", label: t("incoming") },
            { key: "in_prep", label: t("in_prep") },
            { key: "for_pickup", label: t("for_pickup") },
            { key: "done", label: t("done") },
          ] as const).map((col) => (
            <section key={col.key} className="flex flex-col gap-2">
              <div className="flex items-center justify-between px-1">
                <h2 className="font-display text-sm font-bold text-espresso">{col.label}</h2>
                <span className="rounded-full bg-espresso/10 px-2 text-xs font-bold text-espresso/60">
                  {grouped[col.key].length}
                </span>
              </div>
              <div className="flex flex-col gap-2">
                {loading && grouped[col.key].length === 0 && (
                  <div className="skeleton h-28" />
                )}
                {grouped[col.key].map((o) => (
                  <TicketCard
                    key={o.id}
                    order={o}
                    lang={lang}
                    t={t}
                    alerting={alertTickets.has(o.id)}
                    onOpen={() => setActiveTicket(o.id)}
                    onStatus={(s) => setStatus(o.id, s)}
                  />
                ))}
                {!loading && grouped[col.key].length === 0 && (
                  <p className="rounded-xl border border-dashed border-espresso/15 p-3 text-center text-xs text-espresso/40">
                    —
                  </p>
                )}
              </div>
            </section>
          ))}
        </div>

        {/* Chat panel */}
        {activeTicket && (
          <aside className="hidden w-80 border-l border-espresso/10 md:block">
            <StaffChat orderId={activeTicket} staffName={session.name} onClose={() => setActiveTicket(null)} />
          </aside>
        )}
      </div>

      {/* Mobile chat drawer */}
      {activeTicket && (
        <div className="fixed inset-0 z-50 bg-espresso/50 md:hidden" onClick={() => setActiveTicket(null)}>
          <div className="absolute inset-y-0 right-0 w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <StaffChat orderId={activeTicket} staffName={session.name} onClose={() => setActiveTicket(null)} />
          </div>
        </div>
      )}

      {editingMenu && <MenuEditor onClose={() => setEditingMenu(false)} onSaved={() => { setEditingMenu(false); }} />}
    </main>
  );
}

function TicketCard({
  order,
  lang,
  t,
  alerting,
  onOpen,
  onStatus,
}: {
  order: OrderRow;
  lang: "es" | "en";
  t: (k: string) => string;
  alerting: boolean;
  onOpen: () => void;
  onStatus: (s: OrderStatus) => void;
}) {
  const items: any[] = JSON.parse(order.items || "[]");
  const ns = nextStatus(order.status);
  const total = items.reduce((s: number, i: any) => s + i.line_total * (i.qty || 1), 0);
  return (
    <div
      className={`rounded-2xl bg-cream p-3 shadow-sm ${alerting ? "flash-alert" : ""} ${
        order.status === "ready" ? "ring-2 ring-matcha" : ""
      }`}
    >
      <div className="flex items-center justify-between">
        <button onClick={onOpen} className="font-display text-base font-extrabold text-espresso">
          {order.id}
        </button>
        <Pill className={STATUS_CLASS[order.status]}>{t(order.status)}</Pill>
      </div>
      <p className="mt-0.5 text-sm font-semibold text-espresso/80">{order.client_name}</p>
      {order.client_phone && <p className="text-xs text-espresso/50">{order.client_phone}</p>}

      <div className="mt-2 space-y-1">
        {items.slice(0, 3).map((i, idx) => (
          <p key={idx} className="text-xs text-espresso/70">
            {i.qty}× {lang === "es" ? i.name_es : i.name_en}
            {i.customizations?.length > 0 && (
              <span className="text-espresso/40"> ({i.customizations.map((c: any) => c.value).join(", ")})</span>
            )}
          </p>
        ))}
        {items.length > 3 && <p className="text-xs text-espresso/40">+{items.length - 3}…</p>}
      </div>

      {order.order_type === "scheduled" && order.pickup_datetime && (
        <p className="mt-1 text-[11px] font-semibold text-terracotta">
          🕒 {new Date(order.pickup_datetime).toLocaleString(lang === "es" ? "es-HN" : "en-US")}
        </p>
      )}
      {order.comments && (
        <p className="mt-1 rounded bg-oatmilk/60 p-1.5 text-[11px] text-espresso/70">💬 {order.comments}</p>
      )}

      <div className="mt-2 flex items-center justify-between">
        <span className="font-display font-bold text-terracotta">L {total.toFixed(0)}</span>
        <button onClick={onOpen} className="text-[11px] font-bold text-matcha">
          {t("chat")}
        </button>
      </div>

      {ns && order.status !== "cancelled" && (
        <div className="mt-2 flex gap-2">
          <Button variant="matcha" className="flex-1 py-2 text-xs" onClick={() => onStatus(ns)}>
            {t(ACTION_KEY[order.status])}
          </Button>
          {order.status !== "completed" && (
            <button onClick={() => onStatus("cancelled")} className="rounded-xl px-2 text-xs font-semibold text-red-500">
              {t("cancel")}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

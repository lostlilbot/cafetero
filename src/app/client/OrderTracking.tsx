"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n-context";
import { Pill, Button } from "@/components/ui";
import type { OrderRow } from "@/db";
import { STATUS_FLOW } from "@/lib/types";
import { LiveChat } from "./LiveChat";

const STATUS_LABEL_KEY: Record<string, string> = {
  pending: "pending",
  accepted: "accepted",
  preparing: "preparing",
  ready: "ready",
  completed: "completed",
  cancelled: "cancelled",
};

export function OrderTracking({
  initialOrder,
  onClose,
}: {
  initialOrder: OrderRow;
  onClose: () => void;
}) {
  const { lang, t } = useI18n();
  const [order, setOrder] = useState<OrderRow>(initialOrder);
  const [chatKey, setChatKey] = useState(0);
  const [readyNotified, setReadyNotified] = useState(false);

  // Poll this order's status specifically
  useEffect(() => {
    let active = true;
    const tick = async () => {
      const r = await fetch(`/api/orders`); // list (cheap)
      const data = await r.json();
      const found = (data.orders || []).find((o: OrderRow) => o.id === order.id);
      if (found && active) {
        if (found.status === "ready" && order.status !== "ready" && !readyNotified) {
          setReadyNotified(true);
          if ("Notification" in window && Notification.permission === "granted") {
            new Notification(t("order_ready_title"), { body: `${t("order_ready_body")} ${order.id}` });
          }
        }
        setOrder(found);
      }
    };
    const iv = setInterval(tick, 4000);
    tick();
    return () => {
      active = false;
      clearInterval(iv);
    };
  }, [order.id, order.status, readyNotified, t]);

  const currentIdx = STATUS_FLOW.indexOf(order.status as any);

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-2xl bg-espresso p-5 text-oatmilk">
        <p className="text-xs uppercase tracking-widest text-oatmilk/60">{t("ticket")}</p>
        <p className="font-display text-3xl font-extrabold tracking-tight">{order.id}</p>
        <p className="mt-1 text-sm text-oatmilk/70">
          {order.order_type === "scheduled" && order.pickup_datetime
            ? `${t("scheduled")}: ${new Date(order.pickup_datetime).toLocaleString(lang === "es" ? "es-HN" : "en-US")}`
            : t("immediate")}
        </p>
      </div>

      {/* Status timeline */}
      <div className="flex items-center justify-between gap-1 px-1">
        {STATUS_FLOW.map((s, i) => {
          const done = i <= currentIdx && order.status !== "cancelled";
          return (
            <div key={s} className="flex flex-1 flex-col items-center gap-1">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold ${
                  done ? "bg-matcha text-white" : "bg-espresso/10 text-espresso/40"
                }`}
              >
                {i + 1}
              </div>
              <span className={`text-[10px] text-center font-semibold ${done ? "text-espresso" : "text-espresso/40"}`}>
                {t(STATUS_LABEL_KEY[s])}
              </span>
            </div>
          );
        })}
      </div>

      {order.status === "cancelled" && (
        <Pill className="status-cancelled self-center">{t("cancelled")}</Pill>
      )}
      {order.status === "ready" && (
        <div className="rounded-2xl bg-matcha/15 p-4 text-center">
          <p className="font-display text-lg font-bold text-matcha-dark">{t("order_ready_title")}</p>
          <p className="text-sm text-espresso/70">
            {t("order_ready_body")} <b>{order.id}</b>
          </p>
        </div>
      )}

      {order.comments && (
        <div className="rounded-xl bg-oatmilk/60 p-3 text-sm text-espresso/70">
          <b>{t("comments")}:</b> {order.comments}
        </div>
      )}

      <LiveChat orderId={order.id} clientName={order.client_name} refreshKey={chatKey} />

      <Button variant="ghost" full onClick={onClose}>
        {t("menu")}
      </Button>
    </div>
  );
}

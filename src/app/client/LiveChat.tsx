"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n-context";
import { Input, Button } from "@/components/ui";
import type { MessageRow } from "@/db";
import { haptic } from "@/components/ui";

export function LiveChat({
  orderId,
  clientName,
  refreshKey,
}: {
  orderId: string;
  clientName: string;
  refreshKey: number;
}) {
  const { lang, t } = useI18n();
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const endRef = useRef<HTMLDivElement>(null);
  const [unread, setUnread] = useState(0);

  async function load() {
    try {
      const r = await fetch(`/api/messages?order_id=${encodeURIComponent(orderId)}`);
      const data = await r.json();
      setMessages(data.messages || []);
      setUnread((data.messages || []).filter((m: MessageRow) => m.sender_type === "staff" && !m.read_status).length);
    } catch {
      /* offline-safe */
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    const iv = setInterval(load, 4000);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId, refreshKey]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send() {
    if (!text.trim()) return;
    haptic("medium");
    const r = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        order_id: orderId,
        sender_type: "client",
        sender_name: clientName || t("guest"),
        text_content: text,
        lang,
      }),
    });
    if (r.ok) {
      setText("");
      await load();
    }
  }

  return (
    <div className="flex flex-col rounded-2xl bg-oatmilk/60 p-3">
      <div className="mb-2 flex items-center justify-between">
        <p className="font-display text-sm font-bold text-espresso">{t("chat")}</p>
        {unread > 0 && (
          <span className="rounded-full bg-terracotta px-2 py-0.5 text-[10px] font-bold text-white">
            {unread} {t("unread")}
          </span>
        )}
      </div>

      <div className="flex max-h-56 min-h-[80px] flex-col gap-2 overflow-y-auto p-1">
        {loading && <p className="text-xs text-espresso/50">{t("loading")}</p>}
        {!loading && messages.length === 0 && (
          <p className="text-xs text-espresso/50">{t("no_messages")}</p>
        )}
        {messages.map((m) => (
          <div
            key={m.message_id}
            className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${
              m.sender_type === "client"
                ? "self-end bg-espresso text-oatmilk"
                : "self-start bg-white text-espresso"
            }`}
          >
            {m.text_content}
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <form
        className="mt-2 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t("type_msg")}
        />
        <Button variant="matcha" type="submit">
          {t("send")}
        </Button>
      </form>
    </div>
  );
}

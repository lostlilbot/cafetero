"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n-context";
import { Input, Button } from "@/components/ui";
import type { MessageRow } from "@/db";
import { haptic } from "@/components/ui";

export function StaffChat({
  orderId,
  staffName,
  onClose,
}: {
  orderId: string;
  staffName: string;
  onClose: () => void;
}) {
  const { lang, t } = useI18n();
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [text, setText] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  async function load() {
    try {
      const r = await fetch(`/api/messages?order_id=${encodeURIComponent(orderId)}`);
      const d = await r.json();
      setMessages(d.messages || []);
    } catch {}
  }

  useEffect(() => {
    load();
    const iv = setInterval(load, 3500);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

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
        sender_type: "staff",
        sender_name: staffName,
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
    <div className="flex h-full flex-col bg-cream">
      <div className="flex items-center justify-between border-b border-espresso/10 bg-espresso px-4 py-3 text-oatmilk">
        <div>
          <p className="font-display text-sm font-bold">{t("chat")}</p>
          <p className="text-xs text-oatmilk/60">{orderId}</p>
        </div>
        <button onClick={onClose} className="text-oatmilk/80 hover:text-white">
          ✕
        </button>
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto p-3">
        {messages.length === 0 && <p className="text-xs text-espresso/50">{t("no_messages")}</p>}
        {messages.map((m) => (
          <div
            key={m.message_id}
            className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
              m.sender_type === "staff" ? "ml-auto bg-matcha text-white" : "bg-white text-espresso"
            }`}
          >
            {m.text_content}
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <form
        className="flex gap-2 border-t border-espresso/10 p-3"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <Input value={text} onChange={(e) => setText(e.target.value)} placeholder={t("type_msg")} />
        <Button variant="matcha" type="submit">
          {t("send")}
        </Button>
      </form>
    </div>
  );
}

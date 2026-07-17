"use client";

import { useMemo, useState } from "react";
import { useI18n } from "@/lib/i18n-context";
import { useCart } from "@/lib/cart-context";
import { Button, Logo, Pill, Drawer, Field, Input, Textarea } from "@/components/ui";
import { haptic } from "@/components/ui";
import type { MenuItemRow } from "@/db";
import type { MenuCategory } from "@/db";
import type { OrderItem, OrderRow } from "@/lib/types";
import { ItemDrawer } from "./ItemDrawer";
import { SchedulePicker } from "./SchedulePicker";
import { OrderTracking } from "./OrderTracking";
import Link from "next/link";

export default function ClientApp({
  initialItems,
  categories,
}: {
  initialItems: MenuItemRow[];
  categories: MenuCategory[];
}) {
  const { lang, t, setLang } = useI18n();
  const cart = useCart();
  const [activeCat, setActiveCat] = useState<string>("all");
  const [drawerItem, setDrawerItem] = useState<MenuItemRow | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [tracking, setTracking] = useState<OrderRow | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [orderType, setOrderType] = useState<"immediate" | "scheduled">("immediate");
  const [pickup, setPickup] = useState<string | null>(null);
  const [pickupError, setPickupError] = useState<string | null>(null);
  const [comments, setComments] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const filtered = useMemo(
    () => (activeCat === "all" ? initialItems : initialItems.filter((i) => i.category === activeCat)),
    [initialItems, activeCat]
  );

  const clientId = typeof window !== "undefined" ? localStorage.getItem("cafetero_client_id") : null;

  function openItem(item: MenuItemRow) {
    haptic();
    setDrawerItem(item);
  }

  function addToCart(customizations: OrderItem["customizations"]) {
    if (!drawerItem) return;
    cart.add(drawerItem, customizations);
    haptic("medium");
  }

  async function submitOrder() {
    setFormError(null);
    if (!name.trim()) {
      setFormError(lang === "es" ? "Ingresa tu nombre." : "Enter your name.");
      return;
    }
    if (orderType === "scheduled" && !pickup) {
      setPickupError(lang === "es" ? "Elige una fecha/hora válida." : "Pick a valid date/time.");
      return;
    }
    const items: OrderItem[] = cart.lines.map((l) => ({
      item_id: l.item.id,
      name_es: l.item.name_es,
      name_en: l.item.name_en,
      qty: l.qty,
      unit_price: l.item.price_hnl + l.customizations.reduce((s, c) => s + c.price_delta, 0),
      customizations: l.customizations,
      line_total: l.lineTotal,
    }));

    setSubmitting(true);
    try {
      const r = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_id: clientId,
          client_name: name,
          client_phone: phone,
          items,
          order_type: orderType,
          pickup_datetime: orderType === "scheduled" ? pickup : null,
          comments,
          lang,
        }),
      });
      const data = await r.json();
      if (!r.ok) {
        setFormError(data.error || "Error");
        return;
      }
      // persist client identity for future
      localStorage.setItem("cafetero_client_id", data.order.client_id || `guest_${Date.now()}`);
      localStorage.setItem("cafetero_client_name", name);
      cart.clear();
      setCheckoutOpen(false);
      setTracking(data.order);
    } catch {
      setFormError(lang === "es" ? "Sin conexión. Intenta de nuevo." : "Offline. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (tracking) {
    return (
      <main className="mx-auto min-h-screen w-full max-w-md bg-oatmilk p-4">
        <div className="mb-4 flex items-center justify-between">
          <Logo />
          <LangToggle lang={lang} setLang={setLang} />
        </div>
        <OrderTracking initialOrder={tracking} onClose={() => setTracking(null)} />
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-md bg-oatmilk">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-oatmilk/90 backdrop-blur">
        <div className="flex items-center justify-between px-4 py-3">
          <Logo />
          <div className="flex items-center gap-2">
            <LangToggle lang={lang} setLang={setLang} />
            <Link href="/staff" className="text-xs font-semibold text-matcha underline-offset-2 hover:underline">
              {t("staff")}
            </Link>
          </div>
        </div>
        <div className="px-4 pb-3">
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-espresso">
            {t("welcome")} ☕
          </h1>
          <p className="text-sm text-espresso/60">{t("tagline")}</p>
        </div>

        {/* Category rail */}
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-3">
          <button
            onClick={() => setActiveCat("all")}
            className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-semibold ${
              activeCat === "all" ? "bg-espresso text-oatmilk" : "bg-white text-espresso"
            }`}
          >
            {t("all")}
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setActiveCat(c.id)}
              className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-semibold ${
                activeCat === c.id ? "bg-espresso text-oatmilk" : "bg-white text-espresso"
              }`}
            >
              {c.icon} {lang === "es" ? c.name_es : c.name_en}
            </button>
          ))}
        </div>
      </header>

      {/* Menu grid */}
      <section className="grid grid-cols-2 gap-3 p-4 pb-32">
        {filtered.map((item) => {
          const opts = JSON.parse(item.customization_options || "[]");
          return (
            <button
              key={item.id}
              onClick={() => openItem(item)}
              className="flex flex-col items-start rounded-2xl bg-cream p-3 text-left shadow-sm hover:shadow-md"
            >
              <div className="mb-2 flex h-16 w-full items-center justify-center rounded-xl bg-oatmilk text-4xl">
                {item.image_emoji}
              </div>
              <p className="text-sm font-bold leading-tight text-espresso">
                {lang === "es" ? item.name_es : item.name_en}
              </p>
              <div className="mt-1 flex w-full items-center justify-between">
                <span className="font-display font-extrabold text-terracotta">
                  L {item.price_hnl.toFixed(0)}
                </span>
                {opts.length > 0 && (
                  <span className="text-[10px] font-semibold text-matcha">{t("customize")}</span>
                )}
              </div>
              {!item.available && (
                <Pill className="mt-1 bg-espresso/10 text-espresso/50">{t("cancelled")}</Pill>
              )}
            </button>
          );
        })}
      </section>

      {/* Cart bar */}
      {cart.count > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 mx-auto w-full max-w-md border-t border-espresso/10 bg-cream/95 p-3 backdrop-blur">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-espresso/60">{cart.count} {t("cart").toLowerCase()}</p>
              <p className="font-display text-lg font-extrabold text-espresso">
                L {cart.total.toFixed(0)}
              </p>
            </div>
            <Button variant="terracotta" onClick={() => setCheckoutOpen(true)}>
              {t("checkout")} →
            </Button>
          </div>
        </div>
      )}

      {/* Item drawer */}
      <ItemDrawer
        item={drawerItem}
        open={!!drawerItem}
        onClose={() => setDrawerItem(null)}
        onAdd={addToCart}
      />

      {/* Checkout drawer */}
      <Drawer open={checkoutOpen} onClose={() => setCheckoutOpen(false)} title={t("checkout")}>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 rounded-2xl bg-oatmilk/60 p-3">
            {cart.lines.map((l, i) => (
              <div key={i} className="flex items-center justify-between gap-2 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-espresso">
                    {l.qty}× {lang === "es" ? l.item.name_es : l.item.name_en}
                  </p>
                  {l.customizations.length > 0 && (
                    <p className="truncate text-xs text-espresso/50">
                      {l.customizations.map((c) => c.value).join(", ")}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-espresso">L {l.lineTotal.toFixed(0)}</span>
                  <button onClick={() => cart.remove(i)} className="text-xs text-red-500">
                    {t("remove")}
                  </button>
                </div>
              </div>
            ))}
            <div className="mt-1 flex justify-between border-t border-espresso/10 pt-2 font-display font-bold">
              <span>{t("total")}</span>
              <span>L {cart.total.toFixed(0)}</span>
            </div>
          </div>

          <Field label={t("name")}>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="María López" />
          </Field>
          <Field label={t("phone")}>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+504 ..." />
          </Field>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-espresso/60">
              {t("scheduling")}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => { setOrderType("immediate"); setPickup(null); }}
                className={`flex-1 rounded-xl border px-3 py-2 text-sm font-semibold ${
                  orderType === "immediate" ? "border-matcha bg-matcha text-white" : "border-espresso/15 bg-white"
                }`}
              >
                {t("immediate")}
              </button>
              <button
                onClick={() => setOrderType("scheduled")}
                className={`flex-1 rounded-xl border px-3 py-2 text-sm font-semibold ${
                  orderType === "scheduled" ? "border-matcha bg-matcha text-white" : "border-espresso/15 bg-white"
                }`}
              >
                {t("scheduled")}
              </button>
            </div>
          </div>

          {orderType === "scheduled" && (
            <SchedulePicker value={pickup} onChange={(iso) => { setPickup(iso); setPickupError(null); }} error={pickupError} />
          )}

          <Field label={t("comments")}>
            <Textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder={t("comments_ph")}
              rows={3}
            />
          </Field>

          {formError && <p className="text-sm font-semibold text-red-600">{formError}</p>}

          <Button variant="terracotta" full disabled={submitting} onClick={submitOrder}>
            {submitting ? t("loading") : `${t("submit_order")} · L ${cart.total.toFixed(0)}`}
          </Button>
        </div>
      </Drawer>
    </main>
  );
}

function LangToggle({ lang, setLang }: { lang: "es" | "en"; setLang: (l: "es" | "en") => void }) {
  return (
    <button
      onClick={() => setLang(lang === "es" ? "en" : "es")}
      className="rounded-full border border-espresso/15 bg-white px-3 py-1 text-xs font-bold text-espresso"
    >
      {lang === "es" ? "EN" : "ES"}
    </button>
  );
}

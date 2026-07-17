"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n-context";
import { Button, Drawer, Field, Input, Textarea } from "@/components/ui";
import type { MenuItemRow } from "@/db";
import type { MenuCategory } from "@/lib/categories";
import { CATEGORIES } from "@/lib/categories";

interface FormState {
  id: string;
  category: string;
  name_es: string;
  name_en: string;
  description_es: string;
  description_en: string;
  price_hnl: string;
  available: boolean;
  image_emoji: string;
}

const EMPTY: FormState = {
  id: "",
  category: "espresso",
  name_es: "",
  name_en: "",
  description_es: "",
  description_en: "",
  price_hnl: "",
  available: true,
  image_emoji: "☕",
};

export function MenuEditor({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const { lang, t } = useI18n();
  const [items, setItems] = useState<MenuItemRow[]>([]);
  const [editing, setEditing] = useState<FormState | null>(null);

  async function load() {
    const r = await fetch("/api/menu");
    const d = await r.json();
    setItems(d.items || []);
  }
  useEffect(() => {
    load();
  }, []);

  function openNew() {
    setEditing({ ...EMPTY, id: `item_${Date.now()}` });
  }
  function openEdit(it: MenuItemRow) {
    setEditing({
      id: it.id,
      category: it.category,
      name_es: it.name_es,
      name_en: it.name_en,
      description_es: it.description_es,
      description_en: it.description_en,
      price_hnl: String(it.price_hnl),
      available: !!it.available,
      image_emoji: it.image_emoji,
    });
  }

  async function save() {
    if (!editing) return;
    if (!editing.name_es.trim() || !editing.price_hnl.trim()) return;
    await fetch("/api/menu", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...editing,
        price_hnl: Number(editing.price_hnl),
        available: editing.available ? 1 : 0,
      }),
    });
    setEditing(null);
    await load();
    onSaved();
  }

  async function remove(id: string) {
    await fetch(`/api/menu?id=${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <Drawer open onClose={onClose} title={t("admin_panel")}>
      <div className="flex flex-col gap-3">
        <Button variant="matcha" onClick={openNew}>
          + {t("add_item")}
        </Button>

        <div className="space-y-2">
          {items.map((it) => (
            <div key={it.id} className="flex items-center justify-between rounded-xl bg-oatmilk/60 p-3">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{it.image_emoji}</span>
                <div>
                  <p className="text-sm font-bold text-espresso">{lang === "es" ? it.name_es : it.name_en}</p>
                  <p className="text-xs text-espresso/50">L {it.price_hnl} · {it.category}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => openEdit(it)} className="text-xs font-semibold text-matcha">
                  {t("edit_item")}
                </button>
                <button onClick={() => remove(it.id)} className="text-xs font-semibold text-red-500">
                  {t("delete")}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end bg-espresso/50" onClick={() => setEditing(null)}>
          <div className="drawer-enter max-h-[92vh] overflow-y-auto rounded-t-3xl bg-cream p-5 pb-8" onClick={(e) => e.stopPropagation()}>
            <h3 className="mb-4 font-display text-xl font-bold text-espresso">
              {items.find((i) => i.id === editing.id) ? t("edit_item") : t("add_item")}
            </h3>
            <div className="flex flex-col gap-3">
              <Field label={t("category")}>
                <select
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className="w-full rounded-xl border border-espresso/15 bg-white px-4 py-3 text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {lang === "es" ? c.name_es : c.name_en}
                    </option>
                  ))}
                </select>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label={`${t("item_name")} (ES)`}>
                  <Input value={editing.name_es} onChange={(e) => setEditing({ ...editing, name_es: e.target.value })} />
                </Field>
                <Field label={`${t("item_name")} (EN)`}>
                  <Input value={editing.name_en} onChange={(e) => setEditing({ ...editing, name_en: e.target.value })} />
                </Field>
              </div>
              <Field label={t("price_hnl")}>
                <Input type="number" value={editing.price_hnl} onChange={(e) => setEditing({ ...editing, price_hnl: e.target.value })} />
              </Field>
              <Field label={`${t("description")} (ES)`}>
                <Textarea value={editing.description_es} onChange={(e) => setEditing({ ...editing, description_es: e.target.value })} rows={2} />
              </Field>
              <Field label={`${t("description")} (EN)`}>
                <Textarea value={editing.description_en} onChange={(e) => setEditing({ ...editing, description_en: e.target.value })} rows={2} />
              </Field>
              <Field label="Emoji">
                <Input value={editing.image_emoji} onChange={(e) => setEditing({ ...editing, image_emoji: e.target.value })} />
              </Field>
              <label className="flex items-center gap-2 text-sm font-semibold text-espresso">
                <input
                  type="checkbox"
                  checked={editing.available}
                  onChange={(e) => setEditing({ ...editing, available: e.target.checked })}
                />
                {t("available")}
              </label>

              <div className="flex gap-2 pt-2">
                <Button variant="terracotta" full onClick={save}>
                  {t("save")}
                </Button>
                <Button variant="ghost" onClick={() => setEditing(null)}>
                  ✕
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Drawer>
  );
}

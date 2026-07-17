"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n-context";
import { Drawer, Button, Pill } from "@/components/ui";
import type { MenuItemRow } from "@/db";
import type { CustomizationDef } from "@/lib/types";

export function ItemDrawer({
  item,
  open,
  onClose,
  onAdd,
}: {
  item: MenuItemRow | null;
  open: boolean;
  onClose: () => void;
  onAdd: (customizations: { id: string; label: string; value: string; price_delta: number }[]) => void;
}) {
  const { lang, t } = useI18n();
  const defs: CustomizationDef[] = item ? JSON.parse(item.customization_options || "[]") : [];
  const [selected, setSelected] = useState<Record<string, number>>({});

  if (!item) return null;

  const reset = () => setSelected({});
  const close = () => {
    reset();
    onClose();
  };

  const add = () => {
    const customizations = defs.map((d) => {
      const idx = selected[d.id] ?? 0;
      const opt = d.options[idx];
      return {
        id: d.id,
        label: lang === "es" ? d.label_es : d.label_en,
        value: lang === "es" ? opt.value_es : opt.value_en,
        price_delta: opt.price_delta,
      };
    });
    onAdd(customizations);
    close();
  };

  const unitTotal =
    item.price_hnl + defs.reduce((s, d) => s + (d.options[selected[d.id] ?? 0]?.price_delta || 0), 0);

  return (
    <Drawer open={open} onClose={close} title={lang === "es" ? item.name_es : item.name_en}>
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-4">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-oatmilk text-4xl">
            {item.image_emoji}
          </div>
          <div>
            <p className="text-2xl font-bold text-espresso">L {item.price_hnl.toFixed(0)}</p>
            <p className="text-sm text-espresso/60">
              {lang === "es" ? item.description_es : item.description_en}
            </p>
          </div>
        </div>

        {defs.map((d) => (
          <div key={d.id}>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-espresso/60">
              {lang === "es" ? d.label_es : d.label_en}
              {d.required && <span className="text-terracotta"> *</span>}
            </p>
            <div className="flex flex-wrap gap-2">
              {d.options.map((o, i) => {
                const active = (selected[d.id] ?? 0) === i;
                const label = lang === "es" ? o.value_es : o.value_en;
                return (
                  <button
                    key={i}
                    onClick={() => setSelected((s) => ({ ...s, [d.id]: i }))}
                    className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                      active
                        ? "border-matcha bg-matcha text-white"
                        : "border-espresso/15 bg-white text-espresso hover:border-matcha/50"
                    }`}
                  >
                    {label}
                    {o.price_delta > 0 && (
                      <span className="ml-1 text-xs opacity-80">+L{o.price_delta}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        <Button variant="terracotta" full onClick={add}>
          {t("add")} · L {unitTotal.toFixed(0)}
        </Button>
      </div>
    </Drawer>
  );
}

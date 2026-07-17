"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n-context";

/** Haptic feedback helper (where supported). */
export function haptic(style: "light" | "medium" | "heavy" = "light") {
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate(style === "heavy" ? 30 : style === "medium" ? 18 : 8);
    }
  } catch {}
}

export function Button({
  children,
  variant = "primary",
  className = "",
  onClick,
  disabled,
  type = "button",
  full,
}: {
  children: React.ReactNode;
  variant?: "primary" | "terracotta" | "ghost" | "matcha" | "danger";
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit";
  full?: boolean;
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 font-display font-semibold text-sm tracking-tight disabled:opacity-40 disabled:pointer-events-none";
  const styles: Record<string, string> = {
    primary: "bg-espresso text-oatmilk hover:bg-espresso-soft",
    terracotta: "bg-terracotta text-white hover:bg-terracotta-dark",
    matcha: "bg-matcha text-white hover:bg-matcha-dark",
    ghost: "bg-transparent text-espresso border border-espresso/15 hover:bg-espresso/5",
    danger: "bg-red-600 text-white hover:bg-red-700",
  };
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={() => {
        haptic();
        onClick?.();
      }}
      className={`${base} ${styles[variant]} ${full ? "w-full" : ""} ${className}`}
    >
      {children}
    </button>
  );
}

export function Logo({ size = 40, withText = true }: { size?: number; withText?: boolean }) {
  const { t } = useI18n();
  return (
    <div className="flex items-center gap-2.5">
      <img src="/logo.svg" alt="Cafetero" width={size} height={size} className="rounded-xl" />
      {withText && (
        <div className="leading-none">
          <p className="font-display text-lg font-extrabold tracking-tight text-espresso">
            Cafetero
          </p>
          <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-matcha">
            Siguatepeque
          </p>
        </div>
      )}
    </div>
  );
}

export function Pill({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${className}`}>
      {children}
    </span>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`skeleton ${className}`} />;
}

/** Bottom-sheet style modal drawer. */
export function Drawer({
  open,
  onClose,
  children,
  title,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
}) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end bg-espresso/50 fade-in" onClick={onClose}>
      <div
        className="drawer-enter max-h-[92vh] overflow-y-auto rounded-t-3xl bg-cream p-5 pb-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-espresso/15" />
        {title && <h2 className="mb-4 font-display text-xl font-bold text-espresso">{title}</h2>}
        {children}
      </div>
    </div>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-espresso/60">
        {label}
      </span>
      {children}
    </label>
  );
}

export function Input({
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full rounded-xl border border-espresso/15 bg-white px-4 py-3 text-sm text-espresso outline-none focus:border-matcha focus:ring-2 focus:ring-matcha/30 ${className}`}
    />
  );
}

export function Textarea({
  className = "",
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full rounded-xl border border-espresso/15 bg-white px-4 py-3 text-sm text-espresso outline-none focus:border-matcha focus:ring-2 focus:ring-matcha/30 ${className}`}
    />
  );
}

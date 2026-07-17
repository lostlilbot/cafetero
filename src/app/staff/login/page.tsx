"use client";

import { Suspense, useState } from "react";
import { useI18n } from "@/lib/i18n-context";
import { Logo, Button } from "@/components/ui";

function StaffLoginInner() {
  const { lang, t } = useI18n();
  const [error, setError] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    const e = new URLSearchParams(window.location.search).get("error");
    const map: Record<string, [string, string]> = {
      acceso_denegado: ["Acceso cancelado.", "Access cancelled."],
      token: ["Error de autenticación.", "Auth error."],
      solo_gmail: ["Solo se permite Gmail.", "Only Gmail allowed."],
      no_autorizado: ["Esta cuenta no está autorizada.", "This account is not authorized."],
      servidor: ["Error del servidor.", "Server error."],
    };
    if (!e) return null;
    const m = map[e];
    return m ? m[lang === "es" ? 0 : 1] : t("staff_login");
  });


  function login() {
    window.location.href = "/api/auth/login";
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center gap-6 bg-oatmilk p-6">
      <Logo size={64} />
      <div className="text-center">
        <h1 className="font-display text-2xl font-extrabold text-espresso">{t("staff_login")}</h1>
        <p className="mt-1 text-sm text-espresso/60">{t("tagline")}</p>
      </div>

      {error && (
        <div className="w-full rounded-xl bg-red-50 p-3 text-center text-sm font-semibold text-red-700">
          {error}
        </div>
      )}

      <Button variant="matcha" onClick={login} className="w-full py-4 text-base">
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden>
          <path fill="#fff" d="M21.35 11.1H12v2.99h5.35c-.23 1.4-1.62 4.1-5.35 4.1-3.22 0-5.85-2.67-5.85-5.95S8.78 6.3 12 6.3c1.83 0 3.06.78 3.76 1.45l2.56-2.47C16.8 3.5 14.6 2.6 12 2.6 6.94 2.6 2.85 6.69 2.85 11.75S6.94 20.9 12 20.9c5.06 0 8.41-3.56 8.41-8.59 0-.58-.06-1.02-.16-1.21z" />
        </svg>
        Google (Gmail)
      </Button>

      <p className="text-center text-xs text-espresso/40">
        {lang === "es"
          ? "Acceso exclusivo para personal autorizado vía Gmail."
          : "Exclusive access for authorized staff via Gmail."}
      </p>
    </main>
  );
}

export default function StaffLogin() {
  return (
    <Suspense fallback={null}>
      <StaffLoginInner />
    </Suspense>
  );
}

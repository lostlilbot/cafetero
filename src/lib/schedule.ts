/**
 * Operational constraints for Cafetero (Siguatepeque, Honduras).
 * Mon–Sat 7:30 AM – 5:00 PM. Sun closed.
 * Minimum 15-minute preparation buffer for scheduled orders.
 */
export const OPEN_HOUR = 7;
export const OPEN_MINUTE = 30;
export const CLOSE_HOUR = 17;
export const CLOSE_MINUTE = 0;
export const PREP_BUFFER_MINUTES = 15;

const DAY_NAMES_ES = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const DAY_NAMES_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function isOpenDay(d: Date): boolean {
  const day = d.getDay();
  return day >= 1 && day <= 6; // Mon..Sat
}

/** True if a given Date falls within operational hours. */
export function isWithinHours(d: Date): boolean {
  const mins = d.getHours() * 60 + d.getMinutes();
  const open = OPEN_HOUR * 60 + OPEN_MINUTE;
  const close = CLOSE_HOUR * 60 + CLOSE_MINUTE;
  return isOpenDay(d) && mins >= open && mins < close;
}

/** Earliest selectable scheduled time = now + prep buffer, rounded up. */
export function earliestScheduleTime(now = new Date()): Date {
  const t = new Date(now.getTime() + PREP_BUFFER_MINUTES * 60_000);
  // round up to next 5 minutes
  const rem = t.getMinutes() % 5;
  if (rem) t.setMinutes(t.getMinutes() + (5 - rem));
  t.setSeconds(0, 0);
  return t;
}

/**
 * Validate a requested pickup datetime.
 * Returns { ok, reason } in the active language.
 */
export function validatePickup(
  iso: string,
  lang: "es" | "en",
  now = new Date()
): { ok: boolean; reason?: string } {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return { ok: false, reason: t("fecha_invalida", lang) };

  if (!isOpenDay(d)) return { ok: false, reason: t("cerrado_domingo", lang) };

  if (d.getHours() * 60 + d.getMinutes() < OPEN_HOUR * 60 + OPEN_MINUTE ||
      d.getHours() * 60 + d.getMinutes() >= CLOSE_HOUR * 60 + CLOSE_MINUTE) {
    return { ok: false, reason: t("fuera_horario", lang) };
  }

  if (d.getTime() < earliestScheduleTime(now).getTime()) {
    return { ok: false, reason: t("buffer_15", lang) };
  }
  return { ok: true };
}

function t(key: string, lang: "es" | "en"): string {
  const m: Record<string, [string, string]> = {
    fecha_invalida: ["Fecha inválida.", "Invalid date."],
    cerrado_domingo: ["Los domingos permanecemos cerrados.", "We are closed on Sundays."],
    fuera_horario: ["Fuera de horario (Lun–Sáb 7:30–17:00).", "Outside hours (Mon–Sat 7:30–17:00)."],
    buffer_15: ["Debe haber al menos 15 min de preparación.", "At least 15 min prep buffer required."],
  };
  const v = m[key];
  return v ? v[lang === "es" ? 0 : 1] : key;
}

export function dayName(day: number, lang: "es" | "en"): string {
  return (lang === "es" ? DAY_NAMES_ES : DAY_NAMES_EN)[day];
}

export function formatDateTime(d: Date, lang: "es" | "en"): string {
  const opt: Intl.DateTimeFormatOptions = {
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
  };
  return d.toLocaleString(lang === "es" ? "es-HN" : "en-US", opt);
}

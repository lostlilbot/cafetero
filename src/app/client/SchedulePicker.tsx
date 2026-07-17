"use client";

import { useState, useEffect } from "react";
import { useI18n } from "@/lib/i18n-context";
import {
  OPEN_HOUR,
  OPEN_MINUTE,
  CLOSE_HOUR,
  CLOSE_MINUTE,
  PREP_BUFFER_MINUTES,
  earliestScheduleTime,
  isOpenDay,
  validatePickup,
} from "@/lib/schedule";

/** Build the next 14 open days (Mon–Sat) with time slots in 15-min increments. */
function buildDays(): { value: string; label: string }[] {
  const out: { value: string; label: string }[] = [];
  const now = new Date();
  for (let i = 0; i < 21 && out.length < 14; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    if (!isOpenDay(d)) continue;
    const opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };
    out.push({
      value: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString("es-HN", opts),
    });
  }
  return out;
}

const MINUTE_STEP = 15;

export function SchedulePicker({
  value,
  onChange,
  error,
}: {
  value: string | null;
  onChange: (iso: string | null) => void;
  error?: string | null;
}) {
  const { lang, t } = useI18n();
  const days = buildDays();
  const earliest = earliestScheduleTime();
  const [day, setDay] = useState<string>(value ? value.slice(0, 10) : days[0]?.value);
  const [time, setTime] = useState<string>(
    value ? value.slice(11, 16) : `${String(earliest.getHours()).padStart(2, "0")}:${String(earliest.getMinutes()).padStart(2, "0")}`
  );

  // Clamp the default day to an open day
  useEffect(() => {
    if (!days.some((d) => d.value === day)) setDay(days[0]?.value);
  }, [days, day]);

  function commit(d: string, tm: string) {
    const [hh, mm] = tm.split(":").map(Number);
    const [yy, mo, dd] = d.split("-").map(Number);
    const iso = new Date(yy, mo - 1, dd, hh, mm, 0, 0).toISOString();
    const v = validatePickup(iso, lang);
    if (v.ok) {
      onChange(iso);
    } else {
      onChange(null);
    }
  }

  function onDayChange(d: string) {
    setDay(d);
    commit(d, time);
  }
  function onTimeChange(tm: string) {
    setTime(tm);
    commit(day, tm);
  }

  // Generate time options for selected day, skipping past/within-buffer times today
  const timeOptions: string[] = [];
  const selectedDay = new Date(day + "T00:00:00");
  const isToday = selectedDay.toDateString() === new Date().toDateString();
  for (let m = OPEN_HOUR * 60 + OPEN_MINUTE; m < CLOSE_HOUR * 60 + CLOSE_MINUTE; m += MINUTE_STEP) {
    const hh = Math.floor(m / 60);
    const mm = m % 60;
    const optDate = new Date(selectedDay);
    optDate.setHours(hh, mm, 0, 0);
    if (isToday && optDate.getTime() < earliest.getTime()) continue;
    timeOptions.push(`${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`);
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {days.map((d) => (
          <button
            key={d.value}
            onClick={() => onDayChange(d.value)}
            className={`whitespace-nowrap rounded-xl border px-3 py-2 text-xs font-semibold ${
              day === d.value
                ? "border-matcha bg-matcha text-white"
                : "border-espresso/15 bg-white text-espresso"
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-4 gap-2">
        {timeOptions.map((tm) => (
          <button
            key={tm}
            onClick={() => onTimeChange(tm)}
            className={`rounded-xl border px-2 py-2 text-xs font-semibold ${
              time === tm ? "border-terracotta bg-terracotta text-white" : "border-espresso/15 bg-white text-espresso"
            }`}
          >
            {tm}
          </button>
        ))}
      </div>

      {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
      <p className="text-[11px] text-espresso/50">
        {lang === "es"
          ? `Mínimo ${PREP_BUFFER_MINUTES} min de preparación. Lun–Sáb ${OPEN_HOUR}:${String(OPEN_MINUTE).padStart(2, "0")}–${CLOSE_HOUR}:00.`
          : `Min ${PREP_BUFFER_MINUTES} min prep. Mon–Sat ${OPEN_HOUR}:${String(OPEN_MINUTE).padStart(2, "0")}–${CLOSE_HOUR}:00.`}
      </p>
    </div>
  );
}

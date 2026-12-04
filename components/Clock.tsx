"use client";
import { useEffect, useState } from "react";
import { TIMEZONE } from "@/lib/config";

export default function Clock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  if (!now) return <div className="text-sm tabular-nums">--:--:--</div>;
  const time = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: TIMEZONE }).format(now);
  const date = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "2-digit", month: "long", year: "numeric", timeZone: TIMEZONE }).format(now);
  return (
    <div className="text-right leading-tight">
      <div className="text-lg font-bold tabular-nums tracking-wide">{time}</div>
      <div className="text-xs capitalize opacity-80">{date} · Brasília</div>
    </div>
  );
}

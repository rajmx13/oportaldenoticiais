"use client";
import { useEffect, useState } from "react";
import { TIMEZONE } from "@/lib/config";

// Relógio digital HH:MM:SS no horário de Brasília, atualizando a cada
// segundo. Números tabulares para não "dançar" de largura.
export default function Clock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  const time = now
    ? new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: TIMEZONE }).format(now)
    : "--:--:--";
  return <span className="font-bold tabular-nums">{time}</span>;
}

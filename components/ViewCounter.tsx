"use client";
import { useEffect, useState } from "react";

// Contador discreto de visitas no rodapé. Conta uma vez por sessão do
// navegador (atualizar a página não infla) e mostra o total.
export default function ViewCounter() {
  const [views, setViews] = useState<number | null>(null);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const already = sessionStorage.getItem("portal-view-counted");
        const res = await fetch("/api/views", { method: already ? "GET" : "POST", cache: "no-store" });
        if (!already) sessionStorage.setItem("portal-view-counted", "1");
        const data = (await res.json()) as { views?: number };
        if (!cancelled && typeof data.views === "number") setViews(data.views);
      } catch {
        /* contador é opcional: se falhar, simplesmente não aparece */
      }
    })();
    return () => { cancelled = true; };
  }, []);
  if (views === null) return null;
  return (
    <p className="mt-3 text-[13px] text-zinc-400 dark:text-zinc-500 tabular-nums" aria-label={`${views} visitas`}>
      👁 {views.toLocaleString("pt-BR")} {views === 1 ? "visita" : "visitas"}
    </p>
  );
}

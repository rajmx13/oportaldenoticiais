"use client";
import { useState } from "react";
import type { Category } from "@/lib/config";
import { HOME_CATEGORIES } from "@/lib/config";

export interface Prefs { visible: Category[]; order: Category[]; layout: "grid" | "list"; hidden: Category[]; }

const KEY = "giro-prefs-v1";
export function loadPrefs(): Prefs {
  if (typeof window === "undefined") return { visible: [...HOME_CATEGORIES], order: [...HOME_CATEGORIES], layout: "grid", hidden: [] };
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { visible: [...HOME_CATEGORIES], order: [...HOME_CATEGORIES], layout: "grid", hidden: [] };
    const p = JSON.parse(raw) as Prefs;
    return { visible: p.visible ?? [...HOME_CATEGORIES], order: p.order ?? [...HOME_CATEGORIES], layout: p.layout ?? "grid", hidden: p.hidden ?? [] };
  } catch { return { visible: [...HOME_CATEGORIES], order: [...HOME_CATEGORIES], layout: "grid", hidden: [] }; }
}

export default function CategoryCustomizer({ prefs, onChange }: { prefs: Prefs; onChange: (p: Prefs) => void }) {
  const [open, setOpen] = useState(false);
  const save = (p: Prefs) => { localStorage.setItem(KEY, JSON.stringify(p)); onChange(p); };
  const toggleCat = (c: Category) => {
    const visible = prefs.visible.includes(c) ? prefs.visible.filter((x) => x !== c) : [...prefs.visible, c];
    save({ ...prefs, visible, hidden: HOME_CATEGORIES.filter((x) => !visible.includes(x)) });
  };
  const move = (c: Category, dir: -1 | 1) => {
    const order = [...prefs.order];
    const i = order.indexOf(c);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= order.length) return;
    [order[i], order[j]] = [order[j], order[i]];
    save({ ...prefs, order });
  };
  return (
    <div className="border-y border-zinc-200 dark:border-zinc-800 py-3">
      <div className="flex gap-2 items-center flex-wrap">
        <button onClick={() => setOpen(!open)} className="font-bold text-sm">⚙️ Personalizar página {open ? "▲" : "▼"}</button>
        <div className="ml-auto flex gap-2 text-sm">
          <button onClick={() => save({ ...prefs, layout: "grid" })} className={`px-3 py-1 rounded-full border ${prefs.layout === "grid" ? "bg-brand text-white border-brand" : ""}`}>Grade</button>
          <button onClick={() => save({ ...prefs, layout: "list" })} className={`px-3 py-1 rounded-full border ${prefs.layout === "list" ? "bg-brand text-white border-brand" : ""}`}>Lista</button>
        </div>
      </div>
      {open && (
        <div className="mt-3 grid sm:grid-cols-2 gap-2">
          {HOME_CATEGORIES.map((c) => (
            <label key={c} className="flex items-center gap-2 text-sm border dark:border-zinc-800 rounded-lg px-3 py-2">
              <input type="checkbox" checked={prefs.visible.includes(c)} onChange={() => toggleCat(c)} />
              <span className="flex-1">{c}</span>
              <button type="button" onClick={() => move(c, -1)} aria-label={`Subir ${c}`}>↑</button>
              <button type="button" onClick={() => move(c, 1)} aria-label={`Descer ${c}`}>↓</button>
            </label>
          ))}
        </div>
      )}
      <p className="text-[13px] text-zinc-500 dark:text-zinc-400 mt-2">Preferências salvas neste navegador (localStorage).</p>
    </div>
  );
}

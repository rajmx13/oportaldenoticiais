"use client";
import { useState } from "react";
import { DEFAULT_SOURCES, type NewsSource } from "@/lib/sources";
import { RADIO_STATIONS } from "@/lib/radios";
import { CATEGORIES } from "@/lib/config";
import type { CollectionLog } from "@/lib/news";

export default function AdminPanel({ logs, fetchedAt }: { logs: CollectionLog[]; fetchedAt: string | null }) {
  const [sources, setSources] = useState<NewsSource[]>(DEFAULT_SOURCES);
  const [newName, setNewName] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [newCat, setNewCat] = useState<string>("Brasil");
  const [msg, setMsg] = useState("");

  const toggleSource = (id: string) => setSources((s) => s.map((x) => (x.id === id ? { ...x, active: !x.active } : x)));
  const removeSource = (id: string) => setSources((s) => s.filter((x) => x.id !== id));
  const addSource = () => {
    if (!newName.trim() || !newUrl.trim()) { setMsg("Informe nome e URL do feed RSS."); return; }
    setSources((s) => [...s, { id: `custom-${Date.now()}`, name: newName.trim(), url: newUrl.trim(), category: newCat as NewsSource["category"], active: true, type: "rss" }]);
    setNewName(""); setNewUrl(""); setMsg("Fonte adicionada (nesta versão, salva apenas nesta sessão — edite lib/sources.ts para persistir no código).");
  };
  const refresh = async () => {
    setMsg("Atualizando…");
    const res = await fetch("/api/cron/refresh", { method: "POST" });
    setMsg(res.ok ? "Coleta disparada. Recarregue a página em alguns segundos." : "Falha ao disparar a coleta.");
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-emerald-300 bg-emerald-50 dark:bg-emerald-950 p-4 text-sm">
        <strong>🔒 Painel protegido por senha.</strong> O acesso ao <code>/admin</code> exige login (usuário <code>admin</code>, senha <code>ADMIN_PASSWORD</code> definida nas variáveis de ambiente).
      </div>

      <section className="rounded-xl border dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
        <h2 className="font-black text-lg mb-2">Histórico de coletas</h2>
        <p className="text-sm text-zinc-500">Última coleta: {fetchedAt ? new Date(fetchedAt).toLocaleString("pt-BR") : "—"} · atualização automática a cada 60 min (cron externo).</p>
        <button onClick={refresh} className="mt-3 bg-red-600 text-white px-4 py-2 rounded-full text-sm font-bold">↻ Atualizar agora</button>
        {msg ? <p className="text-sm mt-2">{msg}</p> : null}
        <div className="mt-3 max-h-64 overflow-auto text-sm">
          <table className="w-full">
            <thead><tr className="text-left border-b"><th className="py-1">Fonte / categoria</th><th>Coletadas</th><th>Erros</th></tr></thead>
            <tbody>
              {logs.length === 0 ? <tr><td colSpan={3} className="py-2 text-zinc-500">Nenhum log ainda — faça uma coleta.</td></tr> : logs.map((l, i) => (
                <tr key={i} className="border-b dark:border-zinc-800"><td className="py-1">{l.category}</td><td>{l.fetched}</td><td className="text-red-600">{l.errors.join("; ") || "—"}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
        <h2 className="font-black text-lg mb-2">Fontes ({sources.filter((s) => s.active).length} ativas / {sources.length})</h2>
        <div className="flex gap-2 flex-wrap mb-3">
          <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Nome da fonte" className="border dark:border-zinc-700 rounded-full px-3 py-2 text-sm bg-transparent" />
          <input value={newUrl} onChange={(e) => setNewUrl(e.target.value)} placeholder="URL do RSS" className="border dark:border-zinc-700 rounded-full px-3 py-2 text-sm flex-1 min-w-[220px] bg-transparent" />
          <select value={newCat} onChange={(e) => setNewCat(e.target.value)} className="border dark:border-zinc-700 rounded-full px-3 py-2 text-sm bg-transparent">
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <button onClick={addSource} className="bg-red-600 text-white px-4 py-2 rounded-full text-sm font-bold">Adicionar</button>
        </div>
        <ul className="space-y-1 text-sm max-h-96 overflow-auto">
          {sources.map((s) => (
            <li key={s.id} className="flex gap-2 items-center border-b dark:border-zinc-800 py-1.5">
              <span className="flex-1"><strong>{s.name}</strong> · {s.category} · <span className="text-zinc-500 break-all">{s.url}</span></span>
              <button onClick={() => toggleSource(s.id)} className="border rounded-full px-2 py-0.5">{s.active ? "Desativar" : "Ativar"}</button>
              <button onClick={() => removeSource(s.id)} className="border rounded-full px-2 py-0.5 text-red-600">Remover</button>
            </li>
          ))}
        </ul>
        <p className="text-xs text-zinc-500 mt-2">Para persistir, edite <code>lib/sources.ts</code> (DEFAULT_SOURCES) ou migre para o Supabase.</p>
      </section>

      <section className="rounded-xl border dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
        <h2 className="font-black text-lg mb-2">Rádios</h2>
        <ul className="text-sm space-y-1">
          {RADIO_STATIONS.map((r) => <li key={r.id}>{r.name} — {r.frequency} — {r.streamUrl ? "stream configurado" : "⚠️ streamUrl vazio (pendente de verificação)"}</li>)}
        </ul>
        <h2 className="font-black text-lg mt-4 mb-2">Categorias</h2>
        <p className="text-sm">{CATEGORIES.join(" · ")}</p>
        <p className="text-xs text-zinc-500 mt-2">Ordem do menu: definida em <code>lib/config.ts</code> (CATEGORIES). Polícia fica entre Jacobina e Política.</p>
      </section>
    </div>
  );
}

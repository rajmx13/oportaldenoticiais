import type { FinanceData } from "@/lib/finance";
import { formatBRL, formatPct } from "@/lib/finance";
import { TIMEZONE } from "@/lib/config";

function Item({ label, value, change }: { label: string; value: string; change?: string }) {
  return (
    <div className="shrink-0 px-4 border-r dark:border-zinc-800 last:border-0">
      <span className="text-xs text-zinc-500 dark:text-zinc-400 font-semibold">{label}: </span>
      <span className="text-sm font-bold">{value}</span>
      {change ? <span className={`text-xs ml-1 ${change.startsWith("+") ? "text-green-600" : change.startsWith("-") ? "text-red-600" : "text-zinc-500"}`}>{change}</span> : null}
    </div>
  );
}

export default function FinanceBar({ finance }: { finance: FinanceData }) {
  const updated = finance.fetchedAt ? new Date(finance.fetchedAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: TIMEZONE }) : "—";
  return (
    <div className="bg-white dark:bg-zinc-900 border-b dark:border-zinc-800 overflow-x-auto" aria-label="Indicadores financeiros">
      <div className="max-w-7xl mx-auto px-2 py-2 flex items-center whitespace-nowrap">
        <span className="text-xs font-black px-2 shrink-0">💹 MERCADO</span>
        <Item label={`Dólar comercial${finance.dollar.source === "ptax" ? " (PTAX)" : ""}`} value={formatBRL(finance.dollar.buy)} change={formatPct(finance.dollar.changePct)} />
        <Item label="Dólar venda" value={formatBRL(finance.dollar.sell)} />
        <Item label={`Euro${finance.euro.source === "ptax" ? " (PTAX)" : ""}`} value={formatBRL(finance.euro.buy)} change={formatPct(finance.euro.changePct)} />
        <Item label="Bitcoin" value={formatBRL(finance.bitcoin.brl)} change={formatPct(finance.bitcoin.change24h)} />
        <Item label="Ethereum" value={formatBRL(finance.ethereum.brl)} change={formatPct(finance.ethereum.change24h)} />
        <Item label="Ibovespa" value={finance.ibovespa.value === null ? "indisponível" : finance.ibovespa.value.toLocaleString("pt-BR")} change={formatPct(finance.ibovespa.changePct)} />
        <Item label={finance.selic.basis === "annualized" ? "Selic (anualizada)" : "Selic (meta)"} value={finance.selic.value === null ? "indisponível" : `${finance.selic.value.toFixed(2).replace(".", ",")}% a.a.`} />
        <span className="text-[11px] text-zinc-500 px-2 shrink-0">Última cotação: {updated} · AwesomeAPI · CoinGecko · BCB/PTAX · Brapi/Yahoo</span>
      </div>
    </div>
  );
}

import type { FinanceData } from "@/lib/finance";
import { formatBRL, formatPct } from "@/lib/finance";
import { TIMEZONE } from "@/lib/config";

// Cotações compactas: rótulo pequeno, valor grande com números tabulares
// (não "dançam" ao atualizar) e variação com seta e cor.
function Item({ label, value, change }: { label: string; value: string; change?: string }) {
  const up = change?.startsWith("+");
  const down = change?.startsWith("-");
  return (
    <div className="shrink-0 px-3 py-2 border-r border-zinc-200 dark:border-zinc-800 last:border-0">
      <p className="text-[13px] font-semibold text-zinc-500 dark:text-zinc-400">{label}</p>
      <p className="text-base sm:text-lg font-extrabold tabular-nums leading-tight">
        {value}
        {change ? (
          <span className={`text-sm font-bold ml-1.5 ${up ? "text-green-700 dark:text-green-400" : down ? "text-red-600 dark:text-red-400" : "text-zinc-500"}`}>
            {up ? "▲" : down ? "▼" : ""} {change.replace(/^[+-]/, "")}
          </span>
        ) : null}
      </p>
    </div>
  );
}

export default function FinanceBar({ finance }: { finance: FinanceData }) {
  const updated = finance.fetchedAt ? new Date(finance.fetchedAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: TIMEZONE }) : "—";
  return (
    <div className="border-b border-zinc-200 dark:border-zinc-800 overflow-x-auto no-scrollbar" aria-label="Indicadores financeiros">
      <div className="max-w-7xl mx-auto px-2 flex items-stretch whitespace-nowrap">
        <Item label={`Dólar comercial${finance.dollar.source === "ptax" ? " (PTAX)" : ""}`} value={formatBRL(finance.dollar.buy)} change={formatPct(finance.dollar.changePct)} />
        <Item label="Dólar venda" value={formatBRL(finance.dollar.sell)} />
        <Item label={`Euro${finance.euro.source === "ptax" ? " (PTAX)" : ""}`} value={formatBRL(finance.euro.buy)} change={formatPct(finance.euro.changePct)} />
        <Item label="Ouro (onça)" value={formatBRL(finance.gold.brl)} change={formatPct(finance.gold.changePct)} />
        <Item label="Bitcoin" value={formatBRL(finance.bitcoin.brl)} change={formatPct(finance.bitcoin.change24h)} />
        <Item label="Ethereum" value={formatBRL(finance.ethereum.brl)} change={formatPct(finance.ethereum.change24h)} />
        <Item label="Ibovespa" value={finance.ibovespa.value === null ? "indisponível" : finance.ibovespa.value.toLocaleString("pt-BR")} change={formatPct(finance.ibovespa.changePct)} />
        <Item label={finance.selic.basis === "annualized" ? "Selic (anualizada)" : "Selic (meta)"} value={finance.selic.value === null ? "indisponível" : `${finance.selic.value.toFixed(2).replace(".", ",")}% a.a.`} />
        <span className="text-[13px] text-zinc-500 dark:text-zinc-400 px-3 shrink-0 self-center">Cotação das {updated} · AwesomeAPI · CoinGecko · BCB · Yahoo</span>
      </div>
    </div>
  );
}

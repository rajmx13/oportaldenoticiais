// Indicadores financeiros — dados REAIS de APIs públicas, sem chaves.
// Nunca inventar valores: se uma API falhar, o campo fica null e a UI
// exibe "indisponível".
export interface Quote { value: number | null; changePct: number | null; updatedAt: string | null; }
export interface FinanceData {
  dollar: { buy: number | null; sell: number | null; changePct: number | null; updatedAt: string | null };
  euro: { buy: number | null; sell: number | null; changePct: number | null; updatedAt: string | null };
  bitcoin: { brl: number | null; usd: number | null; change24h: number | null; updatedAt: string | null };
  ethereum: { brl: number | null; usd: number | null; change24h: number | null; updatedAt: string | null };
  ibovespa: Quote;
  selic: { value: number | null; date: string | null; updatedAt: string | null };
  fetchedAt: string;
}

const toNum = (v: unknown): number | null => {
  const n = typeof v === "string" ? parseFloat(v) : typeof v === "number" ? v : NaN;
  return Number.isFinite(n) ? n : null;
};

async function fetchJson(url: string, timeoutMs = 8000): Promise<unknown> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { "User-Agent": "GiroNews/1.0" }, next: { revalidate: 300 } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally { clearTimeout(t); }
}

export async function getFinance(): Promise<FinanceData> {
  const fetchedAt = new Date().toISOString();
  const empty: FinanceData = {
    dollar: { buy: null, sell: null, changePct: null, updatedAt: null },
    euro: { buy: null, sell: null, changePct: null, updatedAt: null },
    bitcoin: { brl: null, usd: null, change24h: null, updatedAt: null },
    ethereum: { brl: null, usd: null, change24h: null, updatedAt: null },
    ibovespa: { value: null, changePct: null, updatedAt: null },
    selic: { value: null, date: null, updatedAt: null },
    fetchedAt,
  };

  // Dólar e euro — AwesomeAPI (sem chave)
  try {
    const data = await fetchJson("https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL") as Record<string, { bid?: string; ask?: string; pctChange?: string; create_date?: string }>;
    const usd = data?.USDBRL; const eur = data?.EURBRL;
    if (usd) empty.dollar = { buy: toNum(usd.bid), sell: toNum(usd.ask), changePct: toNum(usd.pctChange), updatedAt: usd.create_date ?? null };
    if (eur) empty.euro = { buy: toNum(eur.bid), sell: toNum(eur.ask), changePct: toNum(eur.pctChange), updatedAt: eur.create_date ?? null };
  } catch { /* mantém null -> "indisponível" */ }

  // Bitcoin e Ethereum — CoinGecko (sem chave)
  try {
    const data = await fetchJson("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=brl,usd&include_24hr_change=true&include_last_updated_at=true") as Record<string, { brl?: number; usd?: number; brl_24h_change?: number; last_updated_at?: number }>;
    if (data?.bitcoin) empty.bitcoin = { brl: toNum(data.bitcoin.brl), usd: toNum(data.bitcoin.usd), change24h: toNum(data.bitcoin.brl_24h_change), updatedAt: data.bitcoin.last_updated_at ? new Date(data.bitcoin.last_updated_at * 1000).toISOString() : null };
    if (data?.ethereum) empty.ethereum = { brl: toNum(data.ethereum.brl), usd: toNum(data.ethereum.usd), change24h: toNum(data.ethereum.brl_24h_change), updatedAt: data.ethereum.last_updated_at ? new Date(data.ethereum.last_updated_at * 1000).toISOString() : null };
  } catch { /* mantém null */ }

  // Selic — Banco Central do Brasil, série 11 (sem chave)
  try {
    const data = await fetchJson("https://api.bcb.gov.br/dados/serie/bcdata.sgs.11/dados/ultimos/1?formato=json") as Array<{ valor?: string; data?: string }>;
    if (Array.isArray(data) && data[0]) empty.selic = { value: toNum(data[0].valor), date: data[0].data ?? null, updatedAt: fetchedAt };
  } catch { /* mantém null */ }

  // Ibovespa — brapi.dev (endpoint público, sem chave; token opcional via env)
  try {
    const token = process.env.BRAPI_TOKEN ? `&token=${process.env.BRAPI_TOKEN}` : "";
    const data = await fetchJson(`https://brapi.dev/api/quote/%5EBVSP?range=1d&interval=1d${token}`) as { results?: Array<{ regularMarketPrice?: number; regularMarketChangePercent?: number; regularMarketTime?: string }> };
    const r = data?.results?.[0];
    if (r?.regularMarketPrice) empty.ibovespa = { value: toNum(r.regularMarketPrice), changePct: toNum(r.regularMarketChangePercent), updatedAt: r.regularMarketTime ?? null };
  } catch { /* mantém null -> UI exibe "indisponível" */ }

  return empty;
}

export function formatBRL(v: number | null): string {
  if (v === null) return "indisponível";
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
export function formatPct(v: number | null): string {
  if (v === null) return "—";
  return `${v > 0 ? "+" : ""}${v.toFixed(2).replace(".", ",")}%`;
}

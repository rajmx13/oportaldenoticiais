// Coleta de notícias no servidor: RSS + Google News RSS, sem inventar notícias.
// Parser: rss-parser (lib leve). Cache em memória com TTL de 60 min.
// Nenhuma API com chave é chamada pelo navegador: tudo passa por /api/news.
import fs from "fs";
import path from "path";
import Parser from "rss-parser";
import { CACHE_TTL_MS, type Category } from "./config";
import { DEFAULT_SOURCES, type NewsSource } from "./sources";

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  category: Category;
  publishedAt: string;
  link: string;
  image?: string;
  isOpinion?: boolean;
  groupId?: string; // coberturas do mesmo fato compartilham o groupId
}

export interface CollectionLog {
  at: string;
  category: string;
  fetched: number;
  errors: string[];
}

const parser = new Parser({
  timeout: 10000,
  headers: { "User-Agent": "OPortalDasNoticias/1.0 (+https://oportaldenoticiais.up.railway.app)" },
  customFields: { item: [["media:content", "mediaContent", { keepArray: true }], ["media:thumbnail", "mediaThumbnail"]] },
});

// Alguns feeds (ex.: Folha de S.Paulo) são publicados em ISO-8859-1,
// mas o rss-parser decodificava tudo como UTF-8 — os acentos viravam
// o caractere de substituição "�". Por isso buscamos o XML bruto,
// detectamos o charset (cabeçalho Content-Type ou declaração XML) e
// decodificamos com TextDecoder antes de entregar ao parser.
function detectCharset(buf: ArrayBuffer, contentType: string | null): string {
  const header = contentType?.match(/charset\s*=\s*["']?([A-Za-z0-9._-]+)/i)?.[1];
  if (header) return header;
  const head = new TextDecoder("iso-8859-1").decode(buf.slice(0, 1024));
  const declared = head.match(/encoding\s*=\s*["']([^"']+)["']/i)?.[1];
  return declared ?? "utf-8";
}

async function fetchFeedXml(url: string): Promise<string> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 10000);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { "User-Agent": "OPortalDasNoticias/1.0 (+https://oportaldenoticiais.up.railway.app)" },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = await res.arrayBuffer();
    const charset = detectCharset(buf, res.headers.get("content-type"));
    try {
      return new TextDecoder(charset, { fatal: false }).decode(buf);
    } catch {
      return new TextDecoder("utf-8", { fatal: false }).decode(buf);
    }
  } finally { clearTimeout(t); }
}

// Remove qualquer caractere de substituição restante (nunca é conteúdo
// válido) em vez de exibir "�" no portal.
function cleanText(s: string): string {
  return s.replace(/�/g, "");
}

interface CacheEntry { items: NewsItem[]; fetchedAt: string; logs: CollectionLog[]; }
let cache: CacheEntry | null = null;
let inFlight: Promise<CacheEntry> | null = null;

function normalizeTitle(t: string): string {
  return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
}
function stripHtml(s: string): string {
  return s.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();
}
// Alguns feeds (ex.: Agência Brasil) trazem título/link como objeto
// ({ _: "texto", $: { ... } }) em vez de string; sem esta conversão o
// parser quebrava a fonte inteira com "Cannot convert object to
// primitive value".
function toText(v: unknown): string {
  if (typeof v === "string") return v;
  if (typeof v === "number") return String(v);
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    if (typeof o._ === "string") return o._;
    if (typeof o.href === "string") return o.href;
  }
  return "";
}
function extractImage(item: Record<string, unknown>): string | undefined {
  const enc = item.enclosure as { url?: string } | undefined;
  if (enc?.url && /\.(jpe?g|png|webp)/i.test(enc.url)) return enc.url;
  const mc = item.mediaContent as Array<{ $?: { url?: string } }> | undefined;
  const url = mc?.[0]?.$?.url;
  if (url) return url;
  const content = typeof item["content:encoded"] === "string" ? item["content:encoded"] : typeof item.content === "string" ? item.content : "";
  const m = content.match(/<img[^>]+src=["']([^"']+)["']/i);
  return m?.[1];
}
const OPINION_RE = /(opini[aã]o|artigo|coluna|editorial|an[aá]lise)/i;

async function fetchSource(source: NewsSource): Promise<{ items: NewsItem[]; error?: string }> {
  try {
    const rawXml = await fetchFeedXml(source.url);
    // Alguns feeds (ex.: O Povo) trazem "&" solto no texto, o que é XML
    // inválido e derrubava a fonte inteira. Escapa só o "&" que não faz
    // parte de uma entidade (&amp;, &#39; etc.).
    const xml = rawXml.replace(/&(?!(amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/g, "&amp;");
    const feed = await parser.parseString(xml);
    const items: NewsItem[] = (feed.items ?? []).slice(0, 20).flatMap((it, i) => {
      try {
        const title = cleanText(stripHtml(toText(it.title)).trim());
        const summary = cleanText(stripHtml(toText(it.contentSnippet) || toText(it.content)).slice(0, 280));
        const link = toText(it.link);
        const categories = Array.isArray(it.categories) ? it.categories.map(toText).join(" ") : "";
        return [{
          id: `${source.id}-${i}-${Buffer.from(link || title).toString("base64").slice(0, 16)}`,
          title,
          summary,
          source: source.name,
          category: source.category,
          publishedAt: it.isoDate ?? it.pubDate ?? new Date().toISOString(),
          link,
          image: extractImage(it as unknown as Record<string, unknown>),
          isOpinion: OPINION_RE.test(`${categories} ${title}`),
        }];
      } catch {
        return []; // um item malformado não derruba a fonte inteira
      }
    }).filter((n) => n.title && n.link);
    // Feed com data quebrada: em 2026-12-19 todos os itens do Correio
    // 24h vieram com o mesmo publishedAt de 2023-04-11, embora os
    // títulos fossem do dia — a notícia de hoje da Bahia afundava para
    // o fim da seção com data de 2023. Quando TODOS os itens de uma
    // fonte têm exatamente o mesmo horário e ele é antigo (mais de 7
    // dias), a data do feed não é confiável: usa o horário da coleta,
    // recuando 1 minuto por item para preservar a ordem do feed. Item
    // velho de verdade, com data própria, continua com a data dele.
    if (
      items.length > 1 &&
      items.every((n) => n.publishedAt === items[0].publishedAt) &&
      Date.now() - +new Date(items[0].publishedAt) > 7 * 24 * 60 * 60 * 1000
    ) {
      const collectedAt = Date.now();
      items.forEach((n, i) => {
        n.publishedAt = new Date(collectedAt - i * 60 * 1000).toISOString();
      });
    }
    // Feed congelado: em 2026-12-20 o G1 Ciência e Saúde servia só
    // itens de jun-jul/2023 (metade da seção Saúde) e o Correio
    // Braziliense só itens de fev/2024 — feeds parados, não data
    // quebrada. Nas seções nacionais, item com mais de 30 dias sai:
    // notícia velha não é notícia. Jacobina e Polícia ficam fora da
    // regra, porque a cobertura local é escassa e o acervo recente
    // dela ainda tem valor para o leitor da cidade.
    const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const fresh =
      source.category === "Jacobina" || source.category === "Polícia"
        ? items
        : items.filter((n) => +new Date(n.publishedAt) >= cutoff);
    return { items: fresh };
  } catch (e) {
    return { items: [], error: `${source.name}: ${e instanceof Error ? e.message : "falha na coleta"}` };
  }
}

// Mesma notícia não repete, mesmo vindo de outro portal ou caindo em
// outra seção (pedido do Joselito em 2026-12-26: a mesma manchete
// aparecia em Brasil, Política e Economia ao mesmo tempo). Dois
// títulos são a mesma notícia quando compartilham a maioria das
// palavras significativas. Guardas contra apagar notícia diferente
// parecida: nomes próprios conflitantes (ex.: "carros da Geely" x
// "carros da Ford") ou números diferentes no título (ex.: pesquisa
// com 32% x 40%) mantêm as duas. Fica uma cópia só, preferindo a
// seção local (Jacobina, Polícia, Bahia), depois a que tem imagem,
// depois a mais recente.
const TITLE_STOP = new Set(
  "de da do das dos em no na nos nas a o as os e para com por que ao aos um uma se sua seu como mais apos sobre entre foi sao diz".split(" "),
);
function titleWords(title: string): Set<string> {
  return new Set(
    normalizeTitle(title)
      .split(" ")
      .filter((w) => w.length > 2 && !TITLE_STOP.has(w)),
  );
}
function properNames(title: string): Set<string> {
  return new Set(
    (title.match(/\b[A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõç]{2,}/g) ?? []).map((w) =>
      w.toLowerCase(),
    ),
  );
}
function titleNumbers(title: string): Set<string> {
  return new Set(title.match(/\d+/g) ?? []);
}
interface TitleSignature {
  words: Set<string>;
  proper: Set<string>;
  numbers: Set<string>;
}
function titleSignature(title: string): TitleSignature {
  return {
    words: titleWords(title),
    proper: properNames(title),
    numbers: titleNumbers(title),
  };
}
function sameStory(a: TitleSignature, b: TitleSignature): boolean {
  const wa = a.words;
  const wb = b.words;
  const shared = [...wa].filter((w) => wb.has(w)).length;
  const union = new Set([...wa, ...wb]).size;
  if (union === 0 || shared < 4 || shared / union < 0.6) return false;
  const pa = a.proper;
  const pb = b.proper;
  if ([...pa].some((w) => !pb.has(w)) && [...pb].some((w) => !pa.has(w)))
    return false;
  const na = a.numbers;
  const nb = b.numbers;
  if (na.size > 0 && nb.size > 0 && [...na].some((n) => !nb.has(n)))
    return false;
  return true;
}
const CATEGORY_PRIORITY: Record<string, number> = {
  Jacobina: 0,
  "Polícia": 1,
  Bahia: 2,
};
export function dedupeAndGroup(items: NewsItem[]): NewsItem[] {
  const ordered = [...items].sort((a, b) => {
    const pa = CATEGORY_PRIORITY[a.category] ?? 3;
    const pb = CATEGORY_PRIORITY[b.category] ?? 3;
    if (pa !== pb) return pa - pb;
    const ia = a.image ? 0 : 1;
    const ib = b.image ? 0 : 1;
    if (ia !== ib) return ia - ib;
    return +new Date(b.publishedAt) - +new Date(a.publishedAt);
  });
  const kept: NewsItem[] = [];
  const keptSignatures: TitleSignature[] = [];
  for (const item of ordered) {
    const signature = titleSignature(item.title);
    if (keptSignatures.some((k) => sameStory(signature, k))) continue;
    // Mesmo fato com manchetes diferentes: no máximo 2 notícias por
    // fato no portal inteiro (Joselito apertou a regra em
    // 2026-12-26). Fato = dois ou mais nomes próprios em comum e
    // títulos parecidos. Jacobina e Polícia nunca saem por esta
    // regra: notícia local é escassa e tem prioridade.
    if (item.category !== "Jacobina" && item.category !== "Polícia") {
      let eventMatches = 0;
      for (const k of keptSignatures) {
        const sharedProper = [...signature.proper].filter((w) =>
          k.proper.has(w),
        ).length;
        if (sharedProper < 2) continue;
        const shared = [...signature.words].filter((w) =>
          k.words.has(w),
        ).length;
        const union = new Set([...signature.words, ...k.words]).size;
        if (shared >= 4 && union > 0 && shared / union >= 0.25)
          eventMatches++;
        if (eventMatches >= 2) break;
      }
      if (eventMatches >= 2) continue;
    }
    kept.push(item);
    keptSignatures.push(signature);
  }
  return kept.sort(
    (a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt),
  );
}

export function prioritizeLast24h(items: NewsItem[]): NewsItem[] {
  const cutoff = Date.now() - 24 * 60 * 60 * 1000;
  const recent = items.filter((i) => +new Date(i.publishedAt) >= cutoff);
  const older = items.filter((i) => +new Date(i.publishedAt) < cutoff);
  return [...recent, ...older];
}

// Mundo e Guerras e conflitos são publicados SEMPRE em português.
// O Google News pt-BR às vezes traz um item em inglês no meio dos
// resultados; esses itens são descartados aqui (a cobertura em pt-BR
// das mesmas histórias continua vindo das fontes brasileiras). Não há
// tradução automática externa: os serviços gratuitos sem chave são
// limitados por cota e falham com frequência, e um texto traduzido
// pela metade seria pior do que filtrar o item em inglês.
const PT_HITS = [" de ", " da ", " do ", " em ", " para ", " com ", " por ", " que ", " os ", " as ", " um ", " uma ", " diz ", " após ", " contra ", " sobre ", " entre ", " governo ", " presidente ", " brasil ", " são ", " não ", " mais ", " como ", " está ", " foram ", " pela ", " pelo ", " ao ", " aos ", " diz ", " anunciou ", " afirmou "];
const EN_HITS = [" the ", " and ", " of ", " to ", " in ", " for ", " on ", " with ", " after ", " says ", " said ", " will ", " from ", " by ", " as ", " at ", " is ", " are ", " was ", " were ", " new ", " more ", " over ", " amid ", " strikes ", " kills ", " dead ", " trump ", " house ", " white ", " breaking ", " live ", " updates ", " war ", " troops ", " missile "];
function looksEnglish(text: string): boolean {
  const t = ` ${text.toLowerCase().replace(/[^a-zà-ú\s]/g, " ")} `;
  let pt = 0; let en = 0;
  for (const w of PT_HITS) if (t.includes(w)) pt++;
  for (const w of EN_HITS) if (t.includes(w)) en++;
  // Acentos são forte sinal de português.
  if (/[çãõáéíóúâêôàü]/.test(text)) pt += 3;
  return en >= 2 && en > pt;
}

// Tarô, horóscopo e afins não são notícia: a CartaCapital publica os
// dois todo dia classificados como Política e eles ocupavam a vitrine
// dos Destaques (visto ao vivo em 2026-12-17). No dia seguinte o
// horóscopo voltou por Brasil e Bahia (Estadão, Tribuna do Norte,
// Correio 24h), então o filtro vale para todas as seções. Em
// 2026-12-19 o Correio 24h voltou sem a palavra "horóscopo" no título
// ("...movimentam a vida dos signos", "Frase do dia...", "tire sua
// sorte do dia"), então esses formatos diários também saem.
// Em 2026-12-23 vazou outro formato automático: "Previsão do tempo
// hoje para <cidade>" do G1 Bahia (16 dos 18 itens da fonte, cidades
// aleatórias) e encabeçando Jacobina com previsão de dias atrás. O
// clima de Jacobina já tem lugar próprio no portal; previsão
// automática de cidade não é notícia e sai de todas as seções.
// Em 2026-12-24 o horóscopo do Correio 24h voltou com título neutro
// ("Hoje (24 de dezembro), a véspera de Natal traz reencontros..."),
// mas a imagem entrega: "signos-e-horoscopo". O filtro olha título e
// imagem.
const ASTROLOGY_RE = /\b(tarot|tarô|horóscopo|horoscopo|astrologia|mapa astral|signos|frase do dia|sorte do dia|número da sorte|mensagem do dia)\b|previsão do tempo hoje para/i;
export function filterAstrologyOut(items: NewsItem[]): NewsItem[] {
  return items.filter((i) => !ASTROLOGY_RE.test(`${i.title} ${i.image ?? ""}`));
}

// Anúncio não é notícia: em 2026-12-28 o feed do Augusto Urgente
// (fonte local de Jacobina desde 2026-12-26) trouxe propaganda no
// meio das notícias — "Campus Água Mineral e Gás em Jacobina: faça
// seu pedido pelo (74) 98104-2633" e a campanha "Mega Natal"
// pedindo cupom nas lojas participantes, ambas entre os primeiros
// itens da seção Jacobina. Sai só o formato de venda: telefone no
// título ou frase de pedido/cupom. Notícia real que apenas cita um
// telefone no texto (disque-denúncia etc.) continua entrando.
const AD_TITLE_RE = /\(\d{2}\)\s?9?\d{4}-\d{4}|faça seu pedido|peça já|ligue agora/i;
const AD_TEXT_RE = /faça seu pedido|peça seu cupom|compre nas lojas participantes/i;
export function filterAdsOut(items: NewsItem[]): NewsItem[] {
  return items.filter(
    (i) => !AD_TITLE_RE.test(i.title) && !AD_TEXT_RE.test(`${i.title} ${i.summary}`),
  );
}

export function filterEnglishOut(items: NewsItem[]): NewsItem[] {
  return items.filter(
    (i) =>
      (i.category !== "Mundo" && i.category !== "Guerras e conflitos") ||
      !looksEnglish(`${i.title} ${i.summary}`),
  );
}

// Reserva da última coleta boa de cada fonte. Se uma fonte falhar numa
// coleta (ex.: o Google News limitou as consultas com erro 429 e a seção
// Guerras e conflitos, que só tem fontes do Google, amanheceu vazia em
// 2026-12-15), as notícias da última coleta boa dela continuam no ar com
// o horário original — seção nunca vazia por falha de fonte, e nada
// apresentado como novo sem ser.
const lastGood = new Map<string, NewsItem[]>();

// A reserva também fica salva no volume da Railway (/data, o mesmo do
// contador de visitas), para não se perder quando o site republica ou
// reinicia — sem isso, uma republicação durante um limite do Google
// deixava a seção sem reserva nenhuma. Sem volume (desenvolvimento
// local), usa pasta local.
const RESERVE_DIR = process.env.DATA_DIR || (fs.existsSync("/data") ? "/data" : path.join(process.cwd(), ".data"));
const RESERVE_FILE = path.join(RESERVE_DIR, "last-good.json");
let reserveLoaded = false;

function loadReserve(): void {
  if (reserveLoaded) return;
  reserveLoaded = true;
  try {
    const parsed = JSON.parse(fs.readFileSync(RESERVE_FILE, "utf-8")) as Record<string, NewsItem[]>;
    for (const [id, items] of Object.entries(parsed)) {
      if (Array.isArray(items) && items.length > 0 && !lastGood.has(id)) lastGood.set(id, items);
    }
  } catch {
    /* primeira vez ou arquivo ausente: reserva começa vazia */
  }
}

function saveReserve(): void {
  try {
    fs.mkdirSync(RESERVE_DIR, { recursive: true });
    const tmp = `${RESERVE_FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(Object.fromEntries(lastGood)));
    fs.renameSync(tmp, RESERVE_FILE);
  } catch {
    /* disco indisponível: a reserva continua em memória nesta instância */
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// As consultas ao Google News são espaçadas (uma começa a cada 600 ms)
// para não disparar o limite de consultas do Google (429), que derrubava
// várias seções de uma vez quando todas consultavam ao mesmo tempo. As
// demais fontes continuam em paralelo.
async function fetchAllSources(active: NewsSource[]): Promise<Array<{ items: NewsItem[]; error?: string }>> {
  loadReserve();
  let googleSlot = 0;
  return Promise.all(
    active.map(async (source) => {
      if (source.type === "google-news") {
        const wait = googleSlot++ * 600;
        if (wait > 0) await sleep(wait);
      }
      const result = await fetchSource(source);
      if (result.items.length > 0) {
        lastGood.set(source.id, result.items);
        saveReserve();
        return result;
      }
      // A reserva também respeita a validade de 30 dias nas seções
      // nacionais: sem isso, um feed congelado que passou a voltar
      // vazio ressuscitaria os itens velhos guardados da coleta boa.
      const reserveCutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
      const reserveAll = lastGood.get(source.id) ?? [];
      const reserve =
        source.category === "Jacobina" || source.category === "Polícia"
          ? reserveAll
          : reserveAll.filter((n) => +new Date(n.publishedAt) >= reserveCutoff);
      if (reserve.length > 0) {
        return {
          items: reserve,
          error: `${result.error ?? `${source.name}: sem itens`} (mantidas ${reserve.length} notícias da última coleta boa)`,
        };
      }
      return result;
    }),
  );
}

// Guerras e conflitos e Clima e meio ambiente: notícia antiga não fica
// no topo. Itens com mais de 7 dias são descartados; se isso esvaziar a
// seção, ficam as 10 mais recentes com a data verdadeira, em vez de
// seção vazia. (Clima entrou na regra em 2026-12-17, quando o topo da
// seção tinha notícias de quase uma semana atrás.)
export function filterStaleSections(items: NewsItem[]): NewsItem[] {
  const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
  let result = items;
  for (const category of ["Guerras e conflitos", "Clima e meio ambiente"] as const) {
    const section = result.filter((i) => i.category === category);
    const fresh = section.filter((i) => +new Date(i.publishedAt) >= cutoff);
    const keep = new Set((fresh.length > 0 ? fresh : section.slice(0, 10)).map((i) => i.id));
    result = result.filter((i) => i.category !== category || keep.has(i.id));
  }
  return result;
}

export async function collectNews(sources: NewsSource[] = DEFAULT_SOURCES): Promise<CacheEntry> {
  if (cache && Date.now() - +new Date(cache.fetchedAt) < CACHE_TTL_MS) return cache;
  if (inFlight) return inFlight;
  inFlight = (async () => {
    const active = sources.filter((s) => s.active);
    const results = await fetchAllSources(active);
    const all = results.flatMap((r) => r.items);
    const errors = results.flatMap((r) => (r.error ? [r.error] : []));
    const deduped = filterStaleSections(filterAdsOut(filterAstrologyOut(filterEnglishOut(prioritizeLast24h(dedupeAndGroup(all))))));
    const logs: CollectionLog[] = active.map((s, i) => ({
      at: new Date().toISOString(),
      category: s.category,
      fetched: results[i]?.items.length ?? 0,
      errors: results[i]?.error ? [results[i]!.error!] : [],
    }));
    cache = { items: deduped, fetchedAt: new Date().toISOString(), logs };
    inFlight = null;
    return cache;
  })();
  return inFlight;
}

export async function getNews(category?: Category): Promise<{ items: NewsItem[]; fetchedAt: string; logs: CollectionLog[] }> {
  const data = await collectNews();
  const items = category ? data.items.filter((i) => i.category === category || (category === "Destaques" && true)) : data.items;
  return { items, fetchedAt: data.fetchedAt, logs: data.logs };
}

export function invalidateCache() { cache = null; }
export function getCacheStatus() {
  return { cached: !!cache, fetchedAt: cache?.fetchedAt ?? null, count: cache?.items.length ?? 0, logs: cache?.logs ?? [] };
}

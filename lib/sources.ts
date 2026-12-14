// Fontes de notícias — configuração editável.
// O painel /admin edita esta lista em memória/localStorage nesta versão;
// para persistência em produção, migre para o Supabase (ver README).
import type { Category } from "./config";

export interface NewsSource {
  id: string;
  name: string;
  url: string; // feed RSS ou Google News RSS
  category: Category;
  active: boolean;
  type: "rss" | "google-news";
}

const gn = (q: string) =>
  `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=pt-BR&gl=BR&ceid=BR:pt-419`;

export const DEFAULT_SOURCES: NewsSource[] = [
  { id: "g1", name: "G1", url: "https://g1.globo.com/rss/g1/", category: "Brasil", active: true, type: "rss" },
  { id: "agencia-brasil", name: "Agência Brasil", url: "https://agenciabrasil.ebc.com.br/rss/ultimas-noticias", category: "Brasil", active: true, type: "rss" },
  { id: "cnn-brasil", name: "CNN Brasil", url: "https://www.cnnbrasil.com.br/feed/", category: "Brasil", active: true, type: "rss" },
  { id: "bbc-brasil", name: "BBC News Brasil", url: "https://www.bbc.com/portuguese/index.xml", category: "Brasil", active: true, type: "rss" },
  { id: "uol", name: "UOL", url: "https://rss.uol.com.br/feed/noticias.xml", category: "Brasil", active: true, type: "rss" },
  { id: "folha", name: "Folha de S.Paulo", url: "https://feeds.folha.uol.com.br/emcimadahora/rss091.xml", category: "Brasil", active: true, type: "rss" },
  { id: "estadao", name: "Estadão", url: "https://www.estadao.com.br/rss/ultimas.xml", category: "Brasil", active: true, type: "rss" },
  { id: "poder360", name: "Poder360", url: "https://www.poder360.com.br/feed/", category: "Política", active: true, type: "rss" },
  { id: "infomoney", name: "InfoMoney", url: "https://www.infomoney.com.br/feed/", category: "Economia", active: true, type: "rss" },
  { id: "g1-bahia", name: "G1 Bahia", url: "https://g1.globo.com/ba/bahia/rss/g1/", category: "Bahia", active: true, type: "rss" },
  { id: "bahia-noticias", name: "Bahia Notícias", url: "https://www.bahianoticias.com.br/rss.xml", category: "Bahia", active: true, type: "rss" },
  { id: "correio24h", name: "Correio 24h", url: "https://www.correio24horas.com.br/rss/", category: "Bahia", active: true, type: "rss" },
  { id: "a-tarde", name: "A Tarde", url: "https://atarde.com.br/rss", category: "Bahia", active: true, type: "rss" },
  { id: "gn-jacobina", name: "Google News — Jacobina", url: gn("Jacobina Bahia"), category: "Jacobina", active: true, type: "google-news" },
  { id: "reporter-fala-serio", name: "Repórter Fala Sério", url: "https://www.reporterfalaserio.com/feeds/posts/default?alt=rss", category: "Jacobina", active: true, type: "rss" },
  { id: "gn-jacobina-policia", name: "Google News — Polícia Jacobina", url: gn("Jacobina Bahia polícia"), category: "Polícia", active: true, type: "google-news" },
  { id: "gn-policia", name: "Google News — Polícia Bahia", url: gn("Bahia polícia"), category: "Polícia", active: true, type: "google-news" },
  { id: "gn-politica", name: "Google News — Política", url: gn("política Brasil"), category: "Política", active: true, type: "google-news" },
  { id: "gn-economia", name: "Google News — Economia", url: gn("economia Brasil"), category: "Economia", active: true, type: "google-news" },
  { id: "gn-mundo", name: "Google News — Mundo", url: gn("mundo"), category: "Mundo", active: true, type: "google-news" },
  { id: "gn-guerras", name: "Google News — Guerras e conflitos", url: gn("guerra conflito Ucrânia Gaza"), category: "Guerras e conflitos", active: true, type: "google-news" },
  // Mundo e Guerras e conflitos SÓ com fontes em português: os feeds
  // diretos em inglês (BBC World, Reuters, AP, Al Jazeera, Guardian,
  // France 24 EN) foram removidos porque publicavam títulos em inglês.
  // A BBC News Brasil (feed verificado, pt-BR) cobre o noticiário
  // internacional; o Google News pt-BR completa a cobertura. Qualquer
  // item em inglês que ainda escapar é filtrado em lib/news.ts.
  { id: "bbc-brasil-mundo", name: "BBC News Brasil", url: "https://www.bbc.com/portuguese/index.xml", category: "Mundo", active: true, type: "rss" },
  { id: "gn-internacional", name: "Google News — Internacional", url: gn("notícias internacionais"), category: "Mundo", active: true, type: "google-news" },
  { id: "gn-guerras-2", name: "Google News — Guerras e conflitos II", url: gn("Gaza Ucrânia Israel guerra"), category: "Guerras e conflitos", active: true, type: "google-news" },
  { id: "dw", name: "Deutsche Welle", url: "https://rss.dw.com/rdf/rss-br-all", category: "Mundo", active: true, type: "rss" },
  { id: "gn-clima", name: "Google News — Clima e meio ambiente", url: gn("clima meio ambiente Brasil"), category: "Clima e meio ambiente", active: true, type: "google-news" },
  { id: "gn-tecnologia", name: "Google News — Tecnologia", url: gn("tecnologia"), category: "Tecnologia", active: true, type: "google-news" },
  { id: "gn-saude", name: "Google News — Saúde", url: gn("saúde Brasil"), category: "Saúde", active: true, type: "google-news" },
  { id: "gn-esportes", name: "Google News — Esportes", url: gn("esportes Brasil"), category: "Esportes", active: true, type: "google-news" },
  { id: "gn-entretenimento", name: "Google News — Entretenimento", url: gn("entretenimento Brasil"), category: "Entretenimento", active: true, type: "google-news" },
  { id: "gn-destaques", name: "Google News — Destaques Brasil", url: gn("Brasil notícias"), category: "Destaques", active: true, type: "google-news" },
];

export function getActiveSources(sources: NewsSource[] = DEFAULT_SOURCES): NewsSource[] {
  return sources.filter((s) => s.active);
}

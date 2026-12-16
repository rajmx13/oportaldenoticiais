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
  { id: "agencia-brasil", name: "Agência Brasil", url: "https://agenciabrasil.ebc.com.br/rss/ultimasnoticias/feed.xml", category: "Brasil", active: true, type: "rss" },
  { id: "cnn-brasil", name: "CNN Brasil", url: "https://www.cnnbrasil.com.br/feed/", category: "Brasil", active: true, type: "rss" },
  { id: "bbc-brasil", name: "BBC News Brasil", url: "https://www.bbc.com/portuguese/index.xml", category: "Brasil", active: true, type: "rss" },
  { id: "uol", name: "UOL", url: "https://rss.uol.com.br/feed/noticias.xml", category: "Brasil", active: true, type: "rss" },
  { id: "folha", name: "Folha de S.Paulo", url: "https://feeds.folha.uol.com.br/emcimadahora/rss091.xml", category: "Brasil", active: true, type: "rss" },
  { id: "estadao", name: "Estadão", url: "https://www.estadao.com.br/arc/outboundfeeds/feeds/rss/sections/ultimas/?body=%7Blayout:google-news%7D", category: "Brasil", active: true, type: "rss" },
  { id: "o-globo", name: "O Globo", url: "https://oglobo.globo.com/rss/oglobo", category: "Brasil", active: true, type: "rss" },
  { id: "metropoles", name: "Metrópoles", url: "https://www.metropoles.com/feed", category: "Brasil", active: true, type: "rss" },
  { id: "terra", name: "Terra", url: "https://www.terra.com.br/rss/", category: "Brasil", active: true, type: "rss" },
  { id: "veja", name: "Veja", url: "https://veja.abril.com.br/feed/", category: "Brasil", active: true, type: "rss" },
  { id: "jovem-pan", name: "Jovem Pan", url: "https://jovempan.com.br/feed", category: "Brasil", active: true, type: "rss" },
  { id: "poder360", name: "Poder360", url: "https://www.poder360.com.br/feed/", category: "Política", active: true, type: "rss" },
  { id: "carta-capital", name: "CartaCapital", url: "https://www.cartacapital.com.br/feed/", category: "Política", active: true, type: "rss" },
  { id: "g1-politica", name: "G1 Política", url: "https://pox.globo.com/rss/g1/politica", category: "Política", active: true, type: "rss" },
  // Sugerido pelo dono em 2026-12-16; feed verificado (RSS 2.0, fresco).
  { id: "brasil-247", name: "Brasil 247", url: "https://www.brasil247.com/feed/", category: "Política", active: true, type: "rss" },
  { id: "infomoney", name: "InfoMoney", url: "https://www.infomoney.com.br/feed/", category: "Economia", active: true, type: "rss" },
  { id: "valor-economico", name: "Valor Econômico", url: "https://valor.globo.com/rss/valor", category: "Economia", active: true, type: "rss" },
  { id: "exame", name: "Exame", url: "https://exame.com/feed/", category: "Economia", active: true, type: "rss" },
  { id: "g1-economia", name: "G1 Economia", url: "https://pox.globo.com/rss/g1/economia", category: "Economia", active: true, type: "rss" },
  { id: "g1-bahia", name: "G1 Bahia", url: "https://pox.globo.com/rss/g1/ba/bahia", category: "Bahia", active: true, type: "rss" },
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
  { id: "gn-guerras", name: "Google News — Guerras e conflitos", url: gn("guerra conflito Ucrânia Gaza when:3d"), category: "Guerras e conflitos", active: true, type: "google-news" },
  // Mundo e Guerras e conflitos SÓ com fontes em português: os feeds
  // diretos em inglês (BBC World, Reuters, AP, Al Jazeera, Guardian,
  // France 24 EN) foram removidos porque publicavam títulos em inglês.
  // A BBC News Brasil (feed verificado, pt-BR) cobre o noticiário
  // internacional; o Google News pt-BR completa a cobertura. Qualquer
  // item em inglês que ainda escapar é filtrado em lib/news.ts.
  { id: "bbc-brasil-mundo", name: "BBC News Brasil", url: "https://www.bbc.com/portuguese/index.xml", category: "Mundo", active: true, type: "rss" },
  { id: "gn-internacional", name: "Google News — Internacional", url: gn("notícias internacionais"), category: "Mundo", active: true, type: "google-news" },
  { id: "gn-guerras-2", name: "Google News — Guerras e conflitos II", url: gn("Gaza Ucrânia Israel guerra when:3d"), category: "Guerras e conflitos", active: true, type: "google-news" },
  { id: "dw", name: "Deutsche Welle", url: "https://rss.dw.com/rdf/rss-br-all", category: "Mundo", active: true, type: "rss" },
  { id: "g1-mundo", name: "G1 Mundo", url: "https://g1.globo.com/dynamo/mundo/rss2.xml", category: "Mundo", active: true, type: "rss" },
  { id: "g1-natureza", name: "G1 Natureza", url: "https://pox.globo.com/rss/g1/natureza", category: "Clima e meio ambiente", active: true, type: "rss" },
  { id: "canaltech", name: "Canaltech", url: "https://canaltech.com.br/rss/", category: "Tecnologia", active: true, type: "rss" },
  { id: "olhar-digital", name: "Olhar Digital", url: "https://olhardigital.com.br/feed/", category: "Tecnologia", active: true, type: "rss" },
  { id: "g1-tecnologia", name: "G1 Tecnologia", url: "https://pox.globo.com/rss/g1/tecnologia", category: "Tecnologia", active: true, type: "rss" },
  { id: "g1-ciencia-saude", name: "G1 Ciência e Saúde", url: "https://pox.globo.com/rss/g1/ciencia-e-saude", category: "Saúde", active: true, type: "rss" },
  { id: "ge", name: "GE", url: "https://ge.globo.com/rss/ge/", category: "Esportes", active: true, type: "rss" },
  { id: "g1-pop-arte", name: "G1 Pop & Arte", url: "https://pox.globo.com/rss/g1/pop-arte", category: "Entretenimento", active: true, type: "rss" },
  { id: "gn-clima", name: "Google News — Clima e meio ambiente", url: gn("clima meio ambiente Brasil"), category: "Clima e meio ambiente", active: true, type: "google-news" },
  { id: "gn-tecnologia", name: "Google News — Tecnologia", url: gn("tecnologia"), category: "Tecnologia", active: true, type: "google-news" },
  { id: "gn-saude", name: "Google News — Saúde", url: gn("saúde Brasil"), category: "Saúde", active: true, type: "google-news" },
  { id: "gn-esportes", name: "Google News — Esportes", url: gn("esportes Brasil"), category: "Esportes", active: true, type: "google-news" },
  { id: "gn-entretenimento", name: "Google News — Entretenimento", url: gn("entretenimento Brasil"), category: "Entretenimento", active: true, type: "google-news" },
  { id: "gn-destaques", name: "Google News — Destaques Brasil", url: gn("Brasil notícias"), category: "Destaques", active: true, type: "google-news" },
  // Destaques de cada região do Brasil (pedido do dono em 2026-12-16),
  // na seção Brasil. Jornal da Paraíba e Campo Grande News tiveram o
  // feed verificado direto; os demais usam o endereço público de RSS de
  // cada veículo e são conferidos no registro da coleta em produção —
  // quem falhar é corrigido ou retirado, nenhum endereço inventado fica.
  // Norte
  { id: "a-critica", name: "A Crítica (Manaus)", url: "https://www.acritica.com/rss", category: "Brasil", active: true, type: "rss" },
  { id: "o-liberal", name: "O Liberal (Belém)", url: "https://www.oliberal.com/rss", category: "Brasil", active: true, type: "rss" },
  // Nordeste
  { id: "o-povo", name: "O Povo (Fortaleza)", url: "https://www.opovo.com.br/rss", category: "Brasil", active: true, type: "rss" },
  { id: "diario-pernambuco", name: "Diário de Pernambuco", url: "https://www.diariodepernambuco.com.br/rss", category: "Brasil", active: true, type: "rss" },
  { id: "jornal-paraiba", name: "Jornal da Paraíba", url: "https://jornaldaparaiba.com.br/rss", category: "Brasil", active: true, type: "rss" },
  { id: "tribuna-do-norte", name: "Tribuna do Norte (Natal)", url: "https://tribunadonorte.com.br/rss", category: "Brasil", active: true, type: "rss" },
  // Centro-Oeste
  { id: "correio-braziliense", name: "Correio Braziliense", url: "https://www.correiobraziliense.com.br/rss", category: "Brasil", active: true, type: "rss" },
  { id: "o-popular", name: "O Popular (Goiânia)", url: "https://www.opopular.com.br/rss", category: "Brasil", active: true, type: "rss" },
  { id: "campo-grande-news", name: "Campo Grande News", url: "https://www.campograndenews.com.br/rss", category: "Brasil", active: true, type: "rss" },
  // Sudeste
  { id: "o-tempo", name: "O Tempo (Belo Horizonte)", url: "https://www.otempo.com.br/rss", category: "Brasil", active: true, type: "rss" },
  { id: "estado-de-minas", name: "Estado de Minas", url: "https://www.em.com.br/rss", category: "Brasil", active: true, type: "rss" },
  { id: "a-gazeta-es", name: "A Gazeta (Vitória)", url: "https://www.agazeta.com.br/rss", category: "Brasil", active: true, type: "rss" },
  // Sul
  { id: "gzh", name: "Zero Hora/GZH (Porto Alegre)", url: "https://gauchazh.clicrbs.com.br/rss/ultimas-noticias", category: "Brasil", active: true, type: "rss" },
  { id: "correio-do-povo", name: "Correio do Povo (Porto Alegre)", url: "https://www.correiodopovo.com.br/rss", category: "Brasil", active: true, type: "rss" },
  { id: "gazeta-do-povo", name: "Gazeta do Povo (Curitiba)", url: "https://www.gazetadopovo.com.br/feed/rss", category: "Brasil", active: true, type: "rss" },
  { id: "nsc-total", name: "NSC Total (Florianópolis)", url: "https://www.nsctotal.com.br/rss", category: "Brasil", active: true, type: "rss" },
];

export function getActiveSources(sources: NewsSource[] = DEFAULT_SOURCES): NewsSource[] {
  return sources.filter((s) => s.active);
}

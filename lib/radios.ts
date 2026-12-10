// RÁDIOS AO VIVO — JACOBINA (BA)
// Verificação em 04/12/2026 (~12h40 BRT): busca na web + teste curl -I / GET parcial.
// Atualização em 09/12/2026 (~18h12 BRT): Serrana Líder, Jacobina FM e Jaraguar
// tiveram streams públicos localizados (páginas do player TudoRádio) e testados
// vivos por curl (HTTP 200 + bytes de áudio). Somente URLs testadas.
// streamUrl vazio = rádio exibida como "Indisponível" e sem botão de play.
export interface RadioStation {
  id: string;
  name: string;
  frequency: string;
  streamUrl: string; // "" = indisponível (sem URL verificada)
  website?: string;
  note?: string;
  // Tipo do stream: "direct" = áudio direto via <audio> (SHOUTcast/MP3/AAC);
  // "hls" = playlist HLS (.m3u8), precisa de hls.js no Chrome (Safari toca nativo).
  kind?: "direct" | "hls";
}

export const RADIO_STATIONS: RadioStation[] = [
  {
    id: "clube-fm",
    name: "Clube FM",
    frequency: "91.7 FM",
    streamUrl: "https://centova5.transmissaodigital.com:20133/stream",
    website: "http://www.radiocluberiodoouro.com.br/",
    note: "Verificado em 04/12/2026 e novamente em 09/12/2026: HTTP 200, audio/aacp, icy-name 'clube fm'; GET de 6s baixou ~313 KB de áudio AAC válido. Fonte: TudoRádio (player 5052). Limitação conhecida: o stream é AAC+ (HE-AAC v2) via SHOUTcast DNAS, formato audio/aacp — o <audio> do Chrome/Chromium nem sempre toca esse formato (o site oficial usa o player dedicado Muses Radio Player para o mesmo stream); por isso, se o play falhar, o card mostra o link para ouvir no site oficial da rádio.",
  },
  {
    id: "serrana-lider",
    name: "Serrana Líder",
    frequency: "93.5 FM",
    streamUrl: "https://centova5.transmissaodigital.com:20159/stream",
    website: "http://www.serranalider.com.br/",
    kind: "direct",
    note: "Verificado em 09/12/2026: HTTP 200, audio/aacp, icy-name 'SERRANA FM', 96 kbps, AAC LC, CORS *. Fonte: página do player TudoRádio. Limitação conhecida: stream AAC+ (SHOUTcast) — o <audio> do Chrome nem sempre toca esse formato; se o play falhar, o card mostra o link para ouvir no site oficial da rádio.",
  },
  {
    id: "jacobina-fm",
    name: "Jacobina FM",
    frequency: "99.1 FM",
    streamUrl: "https://5a57bda70564a.streamlock.net/jacobinafm/jacobinafm.stream/playlist.m3u8",
    website: "https://www.jacobinafm.com.br/",
    kind: "hls",
    note: "Verificado em 09/12/2026: playlist HLS viva (#EXTM3U, AAC), CORS *. Fonte: página do player TudoRádio. Stream HLS — no Chrome é tocado via hls.js; no Safari/iPhone toca nativamente.",
  },
  {
    id: "jaraguar",
    name: "Jaraguar",
    frequency: "94.5 FM",
    streamUrl: "https://cast.radiu.live:6776/stream",
    website: "http://www.radiojaraguar.com.br/",
    kind: "direct",
    note: "Verificado em 09/12/2026: HTTP 200, audio/aacp, icy-name 'Radio Jaraguar Gospel', 128 kbps, AAC LC, CORS *. Fonte: página do player TudoRádio. A URL antiga em MP3 (jaraguarfm-mp3.html5player.acessaradios.com.br:8262) está morta (HTTP 401) — não usar. Limitação conhecida: stream AAC+ (SHOUTcast) — o <audio> do Chrome nem sempre toca esse formato; se o play falhar, o card mostra o link para ouvir no site oficial da rádio.",
  },
  {
    id: "comunitaria",
    name: "Comunitária",
    frequency: "87.9 FM",
    streamUrl: "",
    note: "Sem streaming web — confirmado em 04/12/2026; escuta via Facebook ('Sabadão Comunidade').",
  },
];

export const MORE_RADIOS_URL = "https://www.radios.com.br/";

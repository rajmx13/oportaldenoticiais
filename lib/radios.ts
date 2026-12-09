// RÁDIOS AO VIVO — JACOBINA (BA)
// Verificação em 04/12/2026 (~12h40 BRT): busca na web + teste curl -I / GET parcial.
// Somente a Clube FM teve URL pública localizada E testada. Nenhuma URL foi inventada.
// streamUrl vazio = rádio exibida como "Indisponível" e sem botão de play.
export interface RadioStation {
  id: string;
  name: string;
  frequency: string;
  streamUrl: string; // "" = indisponível (sem URL verificada)
  website?: string;
  note?: string;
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
    streamUrl: "",
    website: "http://www.serranalider.com.br/",
    note: "Sem URL pública verificada em 04/12/2026 — nenhum diretório expõe o stream. Não adivinhar porta do provedor.",
  },
  {
    id: "jacobina-fm",
    name: "Jacobina FM",
    frequency: "99.1 FM",
    streamUrl: "",
    website: "https://www.jacobinafm.com.br/",
    note: "Sem URL pública verificada em 04/12/2026 — site inacessível no teste; diretórios confirmam transmissão online, mas não expõem a URL.",
  },
  {
    id: "jaraguar",
    name: "Jaraguar",
    frequency: "94.5 FM",
    streamUrl: "",
    website: "http://www.radiojaraguar.com.br/",
    note: "Sem URL verificada; evidência de stream fora do ar há mais de um mês em 04/12/2026 (site inacessível).",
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

"use client";
import { useEffect, useRef, useState } from "react";
import { MORE_RADIOS_URL, RADIO_STATIONS } from "@/lib/radios";

// Estados do player por rádio. "tocando" só é marcado depois que
// audio.play() resolve de fato — antes disso o botão mostra
// "Carregando…". Se o play falhar (stream fora do ar, formato não
// suportado neste navegador, rede), mostramos erro em vez de travar
// no PLAY. Um único elemento <audio> garante que só uma rádio toque.
type PlayState = "idle" | "loading" | "playing" | "error";

export default function RadioPlayer() {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [state, setState] = useState<PlayState>("idle");
  const [errorId, setErrorId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentIdRef = useRef<string | null>(null);
  // Instância do hls.js da rádio HLS atual (Jacobina FM). Só existe enquanto
  // uma rádio HLS está carregando/tocando; é destruída ao parar ou trocar.
  const hlsRef = useRef<{ destroy: () => void } | null>(null);

  const destroyHls = () => {
    if (hlsRef.current) {
      try { hlsRef.current.destroy(); } catch { /* já destruído */ }
      hlsRef.current = null;
    }
  };

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "none";
    audioRef.current = audio;
    const onError = () => {
      destroyHls();
      setState("error");
      setErrorId(currentIdRef.current);
      setPlayingId(null);
    };
    const onEnded = () => { destroyHls(); setState("idle"); setPlayingId(null); };
    audio.addEventListener("error", onError);
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.removeEventListener("error", onError);
      audio.removeEventListener("ended", onEnded);
      destroyHls();
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  const stop = () => {
    const audio = audioRef.current;
    destroyHls();
    if (audio) { audio.pause(); audio.removeAttribute("src"); audio.load(); }
    currentIdRef.current = null;
    setPlayingId(null);
    setState("idle");
    setErrorId(null);
  };

  const fail = (id: string) => {
    if (currentIdRef.current === id) {
      destroyHls();
      setState("error");
      setErrorId(id);
      setPlayingId(null);
    }
  };

  const playAudio = (id: string) => {
    const audio = audioRef.current;
    if (!audio) return;
    const playPromise = audio.play();
    if (playPromise) {
      playPromise
        .then(() => {
          // Só marca como tocando quando o navegador confirma o play.
          if (currentIdRef.current === id) setState("playing");
        })
        .catch(() => fail(id));
    }
  };

  const toggle = async (id: string, url: string, kind: "direct" | "hls" = "direct") => {
    if (!url) return;
    const audio = audioRef.current;
    if (!audio) return;
    // Pausar a que está tocando/carregando.
    if (currentIdRef.current === id && (state === "playing" || state === "loading")) {
      stop();
      return;
    }
    // Trocar de rádio: para a anterior antes de começar a nova.
    audio.pause();
    destroyHls();
    setErrorId(null);
    currentIdRef.current = id;
    setState("loading");
    setPlayingId(id);

    if (kind === "hls") {
      // HLS (.m3u8): o <audio> comum do Chrome não toca; usa hls.js.
      // Safari/iPhone toca HLS nativamente — nesse caso usa o src direto.
      try {
        const { default: Hls } = await import("hls.js");
        if (currentIdRef.current !== id) return; // usuário trocou de rádio no meio
        if (Hls.isSupported()) {
          const hls = new Hls();
          hlsRef.current = hls;
          hls.on(Hls.Events.ERROR, (_event, data) => {
            if (data.fatal) fail(id);
          });
          hls.loadSource(url);
          hls.attachMedia(audio);
          hls.on(Hls.Events.MANIFEST_PARSED, () => playAudio(id));
        } else if (audio.canPlayType("application/vnd.apple.mpegurl")) {
          audio.src = url;
          audio.load();
          playAudio(id);
        } else {
          fail(id);
        }
      } catch {
        fail(id);
      }
      return;
    }

    audio.src = url;
    audio.load();
    playAudio(id);
  };

  return (
    <section aria-label="Rádios ao vivo de Jacobina" className="border-t-[3px] border-brand pt-4">
      <div className="flex items-baseline justify-between flex-wrap gap-2">
        <h2 className="text-lg font-extrabold uppercase tracking-tight text-brand">Rádios ao vivo — Jacobina</h2>
        <a href={MORE_RADIOS_URL} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-brand hover:underline">Ouvir mais rádios ↗</a>
      </div>
      <div className="divide-y divide-zinc-200 dark:divide-zinc-800 mt-1">
        {RADIO_STATIONS.map((r) => {
          const available = r.streamUrl.length > 0;
          const isCurrent = playingId === r.id;
          const playing = isCurrent && state === "playing";
          const loading = isCurrent && state === "loading";
          const failed = errorId === r.id && state === "error";
          return (
            <div key={r.id} className="flex items-center gap-4 py-3.5">
              <button
                onClick={() => toggle(r.id, r.streamUrl, r.kind ?? "direct")}
                disabled={!available || loading}
                aria-live="polite"
                aria-label={playing ? `Pausar ${r.name}` : `Ouvir ${r.name}`}
                className={`w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-full grid place-items-center text-base transition-colors ${
                  playing
                    ? "bg-brand text-white"
                    : available
                      ? "bg-ink dark:bg-zinc-100 text-white dark:text-zinc-900 hover:bg-brand hover:text-white"
                      : "bg-zinc-200 dark:bg-zinc-800 text-zinc-400 cursor-not-allowed"
                }`}
              >{playing ? "❚❚" : loading ? "…" : "▶"}</button>
              <div className="min-w-0">
                <p className="font-extrabold leading-tight text-[15px] sm:text-base">{r.name}</p>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">{r.frequency} · Jacobina</p>
                {failed ? (
                  <p className="text-[13px] text-red-600 dark:text-red-400 mt-0.5">
                    O stream não abriu neste navegador.{" "}
                    {r.website ? (
                      <a href={r.website} target="_blank" rel="noopener noreferrer" className="underline font-bold">
                        Ouvir no site da rádio ↗
                      </a>
                    ) : (
                      "Toque para tentar de novo."
                    )}
                  </p>
                ) : null}
              </div>
              <span className={`ml-auto shrink-0 text-[13px] font-extrabold tracking-wide ${playing ? "text-brand" : available && !failed ? "text-zinc-500 dark:text-zinc-400" : "text-zinc-400 dark:text-zinc-500"}`}>
                {!available ? "SEM STREAM" : failed ? "ERRO" : playing ? "TOCANDO" : loading ? "CARREGANDO…" : "AO VIVO"}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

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

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "none";
    audioRef.current = audio;
    const onError = () => {
      setState("error");
      setErrorId(currentIdRef.current);
      setPlayingId(null);
    };
    const onEnded = () => { setState("idle"); setPlayingId(null); };
    audio.addEventListener("error", onError);
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.removeEventListener("error", onError);
      audio.removeEventListener("ended", onEnded);
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  const stop = () => {
    const audio = audioRef.current;
    if (audio) { audio.pause(); audio.removeAttribute("src"); audio.load(); }
    currentIdRef.current = null;
    setPlayingId(null);
    setState("idle");
    setErrorId(null);
  };

  const toggle = (id: string, url: string) => {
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
    setErrorId(null);
    currentIdRef.current = id;
    setState("loading");
    setPlayingId(id);
    audio.src = url;
    audio.load();
    const playPromise = audio.play();
    if (playPromise) {
      playPromise
        .then(() => {
          // Só marca como tocando quando o navegador confirma o play.
          if (currentIdRef.current === id) setState("playing");
        })
        .catch(() => {
          if (currentIdRef.current === id) {
            setState("error");
            setErrorId(id);
            setPlayingId(null);
          }
        });
    }
  };

  return (
    <section className="rounded-xl border dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4" aria-label="Rádios ao vivo de Jacobina">
      <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
        <h2 className="text-xl font-black">📻 RÁDIOS AO VIVO — JACOBINA</h2>
        <a href={MORE_RADIOS_URL} target="_blank" rel="noopener noreferrer" className="bg-red-600 text-white text-sm font-bold px-4 py-2 rounded-full hover:bg-red-700">OUVIR MAIS RÁDIOS ↗</a>
      </div>
      <p className="text-xs text-zinc-500 mb-4">Streams em verificação — estações sem URL confirmada aparecem como indisponíveis.</p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {RADIO_STATIONS.map((r) => {
          const available = r.streamUrl.length > 0;
          const isCurrent = playingId === r.id;
          const playing = isCurrent && state === "playing";
          const loading = isCurrent && state === "loading";
          const failed = errorId === r.id && state === "error";
          return (
            <div key={r.id} className="border dark:border-zinc-800 rounded-xl p-3 text-center">
              <div className="font-bold">{r.name}</div>
              <div className="text-sm text-zinc-500">{r.frequency}</div>
              <span className={`inline-block text-xs font-bold px-2 py-0.5 rounded-full mt-2 ${!available || failed ? "bg-zinc-200 dark:bg-zinc-800 text-zinc-500" : playing ? "bg-green-100 text-green-800" : "bg-green-100 text-green-800"}`}>
                {!available ? "Indisponível" : failed ? "Não foi possível tocar" : playing ? "● AO VIVO — TOCANDO" : loading ? "Carregando…" : "● AO VIVO"}
              </span>
              <button
                onClick={() => toggle(r.id, r.streamUrl)}
                disabled={!available || loading}
                aria-live="polite"
                className="mt-3 w-full rounded-full py-2 text-sm font-bold bg-red-600 text-white disabled:bg-zinc-300 disabled:text-zinc-500 disabled:cursor-not-allowed"
              >{playing ? "⏸ PAUSE" : loading ? "⏳ CARREGANDO…" : failed ? "↻ TENTAR DE NOVO" : "▶ PLAY"}</button>
              {failed ? (
                <p className="text-xs text-red-600 mt-2">
                  O stream não abriu neste navegador.{" "}
                  {r.website ? (
                    <a href={r.website} target="_blank" rel="noopener noreferrer" className="underline font-bold">
                      Ouvir no site da rádio ↗
                    </a>
                  ) : (
                    "Tente de novo."
                  )}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}

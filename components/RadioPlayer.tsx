"use client";
import { useRef, useState } from "react";
import { MORE_RADIOS_URL, RADIO_STATIONS } from "@/lib/radios";

export default function RadioPlayer() {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const toggle = (id: string, url: string) => {
    if (!url) return;
    if (playingId === id) {
      audioRef.current?.pause();
      setPlayingId(null);
      return;
    }
    if (audioRef.current) audioRef.current.pause();
    const audio = new Audio(url);
    audioRef.current = audio;
    audio.play().catch(() => setPlayingId(null));
    setPlayingId(id);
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
          const playing = playingId === r.id;
          return (
            <div key={r.id} className="border dark:border-zinc-800 rounded-xl p-3 text-center">
              <div className="font-bold">{r.name}</div>
              <div className="text-sm text-zinc-500">{r.frequency}</div>
              <span className={`inline-block text-xs font-bold px-2 py-0.5 rounded-full mt-2 ${available ? "bg-green-100 text-green-800" : "bg-zinc-200 dark:bg-zinc-800 text-zinc-500"}`}>
                {available ? (playing ? "● AO VIVO — TOCANDO" : "● AO VIVO") : "Indisponível"}
              </span>
              <button
                onClick={() => toggle(r.id, r.streamUrl)}
                disabled={!available}
                className="mt-3 w-full rounded-full py-2 text-sm font-bold bg-red-600 text-white disabled:bg-zinc-300 disabled:text-zinc-500 disabled:cursor-not-allowed"
              >{playing ? "⏸ PAUSE" : "▶ PLAY"}</button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

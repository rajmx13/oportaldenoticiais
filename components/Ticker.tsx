"use client";
import type { NewsItem } from "@/lib/news";

// Letreiro AO VIVO: as notícias rolam devagar da direita para a esquerda
// em loop. O conteúdo é duplicado para o giro ser contínuo (quando a
// primeira metade sai da tela, a segunda já entrou) e o movimento pausa
// enquanto o mouse estiver sobre a faixa, retomando ao sair.
export default function Ticker({ items }: { items: NewsItem[] }) {
  const top = items.slice(0, 8);
  if (!top.length) return null;
  const doubled = [...top, ...top];
  return (
    <div className="ticker bg-red-600 text-white overflow-hidden" aria-label="Últimas notícias">
      <div className="max-w-7xl mx-auto px-4 py-2 flex gap-3 items-center text-sm">
        <span className="font-black shrink-0 bg-white text-red-600 px-2 py-0.5 rounded text-xs">AO VIVO</span>
        <div className="overflow-hidden flex-1">
          <div className="ticker-track flex w-max whitespace-nowrap">
            {doubled.map((n, i) => (
              <span key={`${n.id}-${i}`} className="flex items-center shrink-0">
                <a href={n.link} target="_blank" rel="noopener noreferrer" className="hover:underline">{n.title}</a>
                <span aria-hidden="true" className="mx-6 text-red-300">•</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

import type { ReactNode } from "react";
import { cn } from "../ui/cn";

/** Marco de celular para mostrar las pantallas de la app móvil (solo visual). */
export function Telefono({ titulo, nota, children }: { titulo: string; nota: string; children: ReactNode }) {
  return (
    <figure className="flex shrink-0 snap-center flex-col items-center gap-4">
      <div className="relative h-[760px] w-[352px] rounded-[54px] bg-zinc-900 p-[10px] shadow-[0_30px_60px_-20px_rgb(40_20_60/0.45),inset_0_0_0_2px_rgb(255_255_255/0.08)]">
        {/* Botones laterales */}
        <span className="absolute top-32 -left-[3px] h-8 w-[3px] rounded-l bg-zinc-800" />
        <span className="absolute top-48 -left-[3px] h-14 w-[3px] rounded-l bg-zinc-800" />
        <span className="absolute top-40 -right-[3px] h-20 w-[3px] rounded-r bg-zinc-800" />
        <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[44px] bg-zinc-50">
          {/* Isla dinámica */}
          <span className="absolute top-2.5 left-1/2 z-20 h-[30px] w-[100px] -translate-x-1/2 rounded-full bg-zinc-900" />
          {children}
        </div>
      </div>
      <figcaption className="max-w-[320px] text-center">
        <p className="text-sm font-semibold text-zinc-900">{titulo}</p>
        <p className="mt-0.5 text-[13px] leading-snug text-zinc-500">{nota}</p>
      </figcaption>
    </figure>
  );
}

export function BarraEstado({ oscura = false }: { oscura?: boolean }) {
  return (
    <div className={cn("relative z-10 flex h-12 shrink-0 items-end justify-between px-7 pb-1.5 text-[13px] font-semibold", oscura ? "text-white" : "text-zinc-900")}>
      <span className="tabular">10:24</span>
      <span className="flex items-center gap-1.5">
        {/* Señal */}
        <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor" aria-hidden>
          <rect x="0" y="7" width="3" height="4" rx="1" />
          <rect x="4.5" y="5" width="3" height="6" rx="1" />
          <rect x="9" y="2.5" width="3" height="8.5" rx="1" />
          <rect x="13.5" y="0" width="3" height="11" rx="1" />
        </svg>
        {/* Wi-Fi */}
        <svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor" aria-hidden>
          <path d="M7.5 2.2c2 0 3.9.8 5.3 2.1l1.1-1.1A9 9 0 0 0 7.5.6 9 9 0 0 0 1.1 3.2l1.1 1.1a7.4 7.4 0 0 1 5.3-2.1Zm0 3.2c1.1 0 2.2.4 3 1.2l1.1-1.1a5.9 5.9 0 0 0-8.2 0l1.1 1.1c.8-.8 1.9-1.2 3-1.2Zm0 3.2c-.4 0-.8.2-1.1.5l1.1 1.1 1.1-1.1c-.3-.3-.7-.5-1.1-.5Z" />
        </svg>
        {/* Batería */}
        <span className={cn("flex h-[12px] w-[25px] items-center rounded-[4px] border p-[1.5px]", oscura ? "border-white/45" : "border-zinc-900/40")}>
          <span className={cn("h-full w-[75%] rounded-[2px]", oscura ? "bg-white" : "bg-zinc-900")} />
        </span>
      </span>
    </div>
  );
}

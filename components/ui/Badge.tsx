import type { ReactNode } from "react";
import { cn } from "./cn";

export type Tone = "green" | "red" | "amber" | "gray" | "brand" | "blue";

const tones: Record<Tone, string> = {
  green: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
  red: "bg-red-50 text-red-700 ring-red-600/15",
  amber: "bg-amber-50 text-amber-800 ring-amber-600/20",
  gray: "bg-zinc-100 text-zinc-600 ring-zinc-500/10",
  brand: "bg-brand-50 text-brand ring-brand/15",
  blue: "bg-sky-50 text-sky-700 ring-sky-600/15",
};

const dots: Record<Tone, string> = {
  green: "bg-emerald-500",
  red: "bg-red-500",
  amber: "bg-amber-500",
  gray: "bg-zinc-400",
  brand: "bg-brand",
  blue: "bg-sky-500",
};

export function Badge({
  tone = "gray",
  dot = false,
  children,
  className,
}: {
  tone?: Tone;
  dot?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset",
        tones[tone],
        className,
      )}
    >
      {dot && <span className={cn("size-1.5 rounded-full", dots[tone])} />}
      {children}
    </span>
  );
}

const ESTADOS: Record<string, { tone: Tone; label: string }> = {
  cuadra: { tone: "green", label: "Cuadra" },
  faltante: { tone: "red", label: "Faltante" },
  sobrante: { tone: "amber", label: "Sobrante" },
  pendiente: { tone: "gray", label: "Sin capturar" },
};

export function EstadoCorteBadge({ estado }: { estado: string }) {
  const e = ESTADOS[estado] ?? ESTADOS.pendiente;
  return (
    <Badge tone={e.tone} dot>
      {e.label}
    </Badge>
  );
}

const PEDIDOS: Record<string, { tone: Tone; label: string }> = {
  pendiente: { tone: "amber", label: "Pendiente" },
  listo: { tone: "blue", label: "Listo" },
  entregado: { tone: "green", label: "Entregado" },
};

export function EstadoPedidoBadge({ estado }: { estado: string }) {
  const e = PEDIDOS[estado];
  return (
    <Badge tone={e.tone} dot>
      {e.label}
    </Badge>
  );
}

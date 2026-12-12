"use client";
import { FlaskConical } from "lucide-react";
import type { ReactNode } from "react";
import { useDemo } from "@/lib/useStore";
import type { DemoState } from "@/lib/types";

export function EtiquetaDatosEjemplo() {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-md border border-dashed border-zinc-300 px-1.5 py-0.5 text-[11px] font-medium text-zinc-500"
      title="Información ficticia para la demostración"
    >
      <FlaskConical className="size-3" />
      Datos de ejemplo
    </span>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <div className="mb-1.5 flex items-center gap-2">
          <EtiquetaDatosEjemplo />
        </div>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-900 sm:text-2xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-zinc-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

function Cargando() {
  return (
    <div className="space-y-4">
      <div className="h-8 w-56 animate-pulse rounded-lg bg-zinc-100" />
      <div className="h-64 animate-pulse rounded-xl bg-zinc-100" />
    </div>
  );
}

/** Contenedor de página: espera a que el estado del navegador esté disponible. */
export function Page({ children }: { children: (s: DemoState) => ReactNode }) {
  const s = useDemo();
  return <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{s ? children(s) : <Cargando />}</div>;
}

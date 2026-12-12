"use client";
import { gramos } from "@/lib/format";
import { charolasActivas, pesosActuales } from "@/lib/store";
import type { DemoState, Dia } from "@/lib/types";
import { Card, CardHeader } from "../ui/Card";
import { cn } from "../ui/cn";

export function CharolasAhora({ s, dia, resaltada }: { s: DemoState; dia: Dia; resaltada?: { id: string; antes: number; key: number } }) {
  const pesos = pesosActuales(s);
  const charolas = charolasActivas(s);
  return (
    <Card>
      <CardHeader title="Charolas ahora" description="Peso que debería haber en este momento" />
      <ul className="divide-y divide-zinc-100">
        {charolas.map((c) => {
          const actual = pesos[c.id] ?? 0;
          const inicial = dia.pesosIniciales[c.id] ?? 0;
          const hl = resaltada?.id === c.id;
          return (
            <li key={hl ? `${c.id}-${resaltada.key}` : c.id} className={cn("flex items-center justify-between gap-3 px-5 py-3", hl && "animate-flash")}>
              <div className="min-w-0">
                <p className="text-sm font-medium text-zinc-900">{c.nombre}</p>
                <p className="tabular text-xs text-zinc-500">Inicial {gramos(inicial)}</p>
              </div>
              <div className="text-right">
                <p className="tabular text-sm font-semibold text-zinc-900">{gramos(actual)}</p>
                {hl && (
                  <p className="tabular text-xs font-medium text-brand">
                    {gramos(resaltada.antes)} → {gramos(actual)}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

"use client";
import { Fragment } from "react";
import { totalesPorMaterial, totalizar } from "@/lib/corte";
import { gramos, gramosConSigno } from "@/lib/format";
import { MATERIALES, type FilaCorte, type TotalesCorte } from "@/lib/types";
import { EstadoCorteBadge } from "../ui/Badge";
import { cn } from "../ui/cn";
import { GramosInput } from "../ui/GramosInput";
import { Table, Td, Th } from "../ui/Table";

export function colorDiferencia(estado: string): string {
  if (estado === "faltante") return "text-red-600";
  if (estado === "sobrante") return "text-amber-600";
  if (estado === "cuadra") return "text-emerald-600";
  return "text-zinc-400";
}

function estadoTotal(t: TotalesCorte, filas: FilaCorte[]): string {
  if (t.diferencia === null) return "pendiente";
  if (filas.some((f) => f.estado === "faltante")) return "faltante";
  if (filas.some((f) => f.estado === "sobrante")) return "sobrante";
  return "cuadra";
}

function FilaTotal({ label, t, filas, fuerte }: { label: string; t: TotalesCorte; filas: FilaCorte[]; fuerte?: boolean }) {
  const est = estadoTotal(t, filas);
  return (
    <tr className={cn(fuerte ? "bg-zinc-100/80 font-semibold text-zinc-900" : "bg-zinc-50/80 font-medium text-zinc-800")}>
      <Td className="text-zinc-900" colSpan={2}>
        {label}
      </Td>
      <Td align="right">{gramos(t.inicial, false)}</Td>
      <Td align="right">{gramos(t.entradas, false)}</Td>
      <Td align="right">{gramos(t.vendido, false)}</Td>
      <Td align="right">{gramos(t.salidas, false)}</Td>
      <Td align="right" className="text-zinc-900">{gramos(t.esperado, false)}</Td>
      <Td align="right" className="text-zinc-900">{t.real === null ? <span className="text-zinc-400">—</span> : gramos(t.real, false)}</Td>
      <Td align="right" className={colorDiferencia(est)}>
        {t.diferencia === null ? <span className="text-zinc-400">—</span> : gramosConSigno(t.diferencia)}
      </Td>
      <Td />
    </tr>
  );
}

export function TablaCorte({
  filas,
  editable,
  onPeso,
}: {
  filas: FilaCorte[];
  editable: boolean;
  onPeso?: (charolaId: string, v: number | null) => void;
}) {
  const porMaterial = totalesPorMaterial(filas);
  const general = totalizar(filas);

  return (
    <Table>
      <thead>
        <tr>
          <Th>Charola</Th>
          <Th>Material</Th>
          <Th align="right">Inicial</Th>
          <Th align="right">+ Entradas</Th>
          <Th align="right">− Vendido</Th>
          <Th align="right">− Salidas</Th>
          <Th align="right" className="text-zinc-800">Esperado</Th>
          <Th align="right" className="text-zinc-800">Peso real</Th>
          <Th align="right" className="text-zinc-800">Diferencia</Th>
          <Th>Estado</Th>
        </tr>
      </thead>
      <tbody>
        {MATERIALES.map((m) => {
          const grupo = filas.filter((f) => f.material === m);
          if (grupo.length === 0) return null;
          return (
            <Fragment key={m}>
              {grupo.map((f) => (
                <tr
                  key={f.charolaId}
                  className={cn("transition-colors hover:bg-zinc-50/60", f.estado === "faltante" && "bg-red-50/50 hover:bg-red-50/70")}
                >
                  <Td className="font-medium text-zinc-900">{f.nombre}</Td>
                  <Td className="text-zinc-500">Oro {f.material}</Td>
                  <Td align="right">{gramos(f.inicial, false)}</Td>
                  <Td align="right" className={f.entradas ? "text-zinc-700" : "text-zinc-300"}>{gramos(f.entradas, false)}</Td>
                  <Td align="right" className={f.vendido ? "text-zinc-700" : "text-zinc-300"}>{gramos(f.vendido, false)}</Td>
                  <Td align="right" className={f.salidas ? "text-zinc-700" : "text-zinc-300"}>{gramos(f.salidas, false)}</Td>
                  <Td align="right" className="font-semibold text-zinc-900">{gramos(f.esperado, false)}</Td>
                  <Td align="right" className="w-36 py-2">
                    {editable && onPeso ? (
                      <GramosInput
                        group="corte"
                        value={f.real}
                        onChange={(v) => onPeso(f.charolaId, v)}
                        ariaLabel={`Peso real ${f.nombre}`}
                        placeholder={f.esperado.toFixed(2)}
                      />
                    ) : f.real === null ? (
                      "—"
                    ) : (
                      gramos(f.real, false)
                    )}
                  </Td>
                  <Td align="right" className={cn("font-semibold", colorDiferencia(f.estado))}>
                    {f.diferencia === null ? <span className="font-normal text-zinc-300">—</span> : gramosConSigno(f.diferencia)}
                  </Td>
                  <Td>
                    <EstadoCorteBadge estado={f.estado} />
                  </Td>
                </tr>
              ))}
              <FilaTotal label={`Total oro ${m}`} t={porMaterial[m]} filas={grupo} />
            </Fragment>
          );
        })}
        <FilaTotal label="Total general" t={general} filas={filas} fuerte />
      </tbody>
    </Table>
  );
}

/** Vista de tarjetas para celular. */
export function ListaCorteMovil({
  filas,
  onPeso,
}: {
  filas: FilaCorte[];
  onPeso: (charolaId: string, v: number | null) => void;
}) {
  const porMaterial = totalesPorMaterial(filas);
  const general = totalizar(filas);
  return (
    <div className="divide-y divide-zinc-100">
      {MATERIALES.map((m) => {
        const grupo = filas.filter((f) => f.material === m);
        if (!grupo.length) return null;
        const t = porMaterial[m];
        return (
          <div key={m}>
            {grupo.map((f) => (
              <div key={f.charolaId} className={cn("px-4 py-4", f.estado === "faltante" && "bg-red-50/50")}>
                <div className="flex items-center justify-between gap-2">
                  <p className="font-medium text-zinc-900">{f.nombre}</p>
                  <EstadoCorteBadge estado={f.estado} />
                </div>
                <p className="tabular mt-1 text-xs text-zinc-500">
                  {gramos(f.inicial)} + {gramos(f.entradas)} − {gramos(f.vendido)} − {gramos(f.salidas)}
                </p>
                <div className="mt-3 grid grid-cols-3 items-end gap-3">
                  <div>
                    <p className="text-[11px] font-medium text-zinc-500">Esperado</p>
                    <p className="tabular text-sm font-semibold text-zinc-900">{gramos(f.esperado)}</p>
                  </div>
                  <div>
                    <p className="mb-1 text-[11px] font-medium text-zinc-500">Peso real</p>
                    <GramosInput group="corte" value={f.real} onChange={(v) => onPeso(f.charolaId, v)} placeholder={f.esperado.toFixed(2)} ariaLabel={`Peso real ${f.nombre}`} />
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] font-medium text-zinc-500">Diferencia</p>
                    <p className={cn("tabular text-sm font-semibold", colorDiferencia(f.estado))}>
                      {f.diferencia === null ? "—" : gramosConSigno(f.diferencia)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            <div className="tabular flex justify-between bg-zinc-50 px-4 py-2.5 text-[13px] font-medium text-zinc-700">
              <span>Total oro {m}</span>
              <span>
                {gramos(t.esperado)}
                {t.diferencia !== null && (
                  <span className={cn("ml-2", colorDiferencia(estadoTotal(t, grupo)))}>{gramosConSigno(t.diferencia)}</span>
                )}
              </span>
            </div>
          </div>
        );
      })}
      <div className="tabular flex justify-between bg-zinc-100 px-4 py-3 text-sm font-semibold text-zinc-900">
        <span>Total general</span>
        <span>
          {gramos(general.esperado)}
          {general.diferencia !== null && (
            <span className={cn("ml-2", colorDiferencia(estadoTotal(general, filas)))}>{gramosConSigno(general.diferencia)}</span>
          )}
        </span>
      </div>
    </div>
  );
}

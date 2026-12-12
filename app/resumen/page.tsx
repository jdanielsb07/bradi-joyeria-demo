"use client";
import { CalendarCheck, ChevronRight, History, ShoppingBag, TrendingUp, Weight } from "lucide-react";
import { useState } from "react";
import { TablaCorte, colorDiferencia } from "@/components/corte/TablaCorte";
import { TarjetaDinero, TarjetaGramos } from "@/components/corte/TarjetasDia";
import { Page, PageHeader } from "@/components/layout/Page";
import { EstadoCorteBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader, StatCard } from "@/components/ui/Card";
import { cn } from "@/components/ui/cn";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { Table, Td, Th } from "@/components/ui/Table";
import { r2 } from "@/lib/corte";
import { dinero, diaSemanaCorto, fechaCorta, fechaLarga, gramos, gramosConSigno, hora, isoFecha, sumarDias } from "@/lib/format";
import { nombreCharola, ultimoDia } from "@/lib/store";
import type { Corte, DemoState } from "@/lib/types";

function Barras({ datos }: { datos: { fecha: string; total: number; gramos: number; hoy: boolean }[] }) {
  const max = Math.max(...datos.map((d) => d.total), 1);
  return (
    <div className="flex h-56 items-end gap-2 sm:gap-4">
      {datos.map((d) => (
        <div key={d.fecha} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
          <span className={cn("tabular text-[11px] font-medium whitespace-nowrap", d.hoy ? "text-zinc-900" : "text-zinc-500")}>
            {d.total >= 1000 ? `$${Math.round(d.total / 1000)}k` : dinero(d.total)}
          </span>
          <div className="relative flex w-full max-w-14 flex-1 items-end">
            <div
              className={cn("w-full rounded-t-md transition-all", d.hoy ? "bg-brand" : "bg-zinc-200 group-hover:bg-zinc-300")}
              style={{ height: `${Math.max((d.total / max) * 100, 2)}%` }}
              title={`${fechaLarga(d.fecha)}: ${dinero(d.total)} · ${gramos(d.gramos)}`}
            />
          </div>
          <div className="text-center leading-tight">
            <p className={cn("text-xs capitalize", d.hoy ? "font-semibold text-zinc-900" : "text-zinc-500")}>{d.hoy ? "Hoy" : diaSemanaCorto(d.fecha).replace(".", "")}</p>
            <p className="text-[11px] text-zinc-400">{fechaCorta(d.fecha)}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function Ranking({ items, unidad }: { items: { nombre: string; valor: number; extra?: string }[]; unidad: (n: number) => string }) {
  const max = Math.max(...items.map((i) => i.valor), 1);
  return (
    <ol className="space-y-3.5">
      {items.map((it, i) => (
        <li key={it.nombre}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="flex min-w-0 items-baseline gap-2">
              <span className="tabular w-4 text-xs text-zinc-400">{i + 1}</span>
              <span className="truncate font-medium text-zinc-800">{it.nombre}</span>
            </span>
            <span className="tabular shrink-0 text-zinc-600">
              {unidad(it.valor)}
              {it.extra && <span className="ml-1.5 text-xs text-zinc-400">{it.extra}</span>}
            </span>
          </div>
          <div className="mt-1.5 ml-6 h-1.5 rounded-full bg-zinc-100">
            <div className="h-full rounded-full bg-zinc-400" style={{ width: `${(it.valor / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ol>
  );
}

function DetalleCorte({ corte, onClose }: { corte: Corte; onClose: () => void }) {
  return (
    <Modal
      open
      onClose={onClose}
      size="xl"
      title={`Corte del ${fechaLarga(corte.fecha).toLowerCase()}`}
      description={
        <span className="flex flex-wrap items-center gap-2">
          Cerrado a las {hora(corte.cerradoEn)} · tolerancia ±{gramos(corte.tolerancia)} · <EstadoCorteBadge estado={corte.estado} />
        </span>
      }
    >
      <div className="-mx-5 border-y border-zinc-100 sm:-mx-6">
        <TablaCorte filas={corte.filas} editable={false} />
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <TarjetaDinero d={corte.dinero} />
        <TarjetaGramos g={corte.gramosVendidos} />
      </div>
    </Modal>
  );
}

function Resumen({ s }: { s: DemoState }) {
  const [detalle, setDetalle] = useState<Corte | null>(null);
  const [montado] = useState(() => Date.now());
  const ref = ultimoDia(s)?.fecha ?? isoFecha(new Date(montado));
  const fechas = Array.from({ length: 7 }, (_, i) => sumarDias(ref, i - 6));
  const diasPorFecha = new Map<string, string[]>();
  for (const d of s.dias) diasPorFecha.set(d.fecha, [...(diasPorFecha.get(d.fecha) ?? []), d.id]);
  const idsSemana = new Set(fechas.flatMap((f) => diasPorFecha.get(f) ?? []));
  const ventasSemana = s.ventas.filter((v) => idsSemana.has(v.diaId) && !v.cancelada);

  const datos = fechas.map((f) => {
    const ids = new Set(diasPorFecha.get(f) ?? []);
    const vs = ventasSemana.filter((v) => ids.has(v.diaId));
    return { fecha: f, total: r2(vs.reduce((a, v) => a + v.total, 0)), gramos: r2(vs.reduce((a, v) => a + v.gramos, 0)), hoy: f === ref };
  });
  const totalSemana = r2(datos.reduce((a, d) => a + d.total, 0));
  const gramosSemana = r2(datos.reduce((a, d) => a + d.gramos, 0));

  const porCharola = new Map<string, { g: number; n: number }>();
  const porPieza = new Map<string, { g: number; n: number }>();
  for (const v of ventasSemana) {
    const c = porCharola.get(v.charolaId) ?? { g: 0, n: 0 };
    porCharola.set(v.charolaId, { g: c.g + v.gramos, n: c.n + 1 });
    const key = v.descripcion.replace(/^Pedido: /, "");
    const p = porPieza.get(key) ?? { g: 0, n: 0 };
    porPieza.set(key, { g: p.g + v.gramos, n: p.n + 1 });
  }
  const topCharolas = [...porCharola.entries()]
    .map(([id, x]) => ({ nombre: nombreCharola(s, id), valor: r2(x.g), extra: `${x.n} ventas` }))
    .sort((a, b) => b.valor - a.valor)
    .slice(0, 6);
  const topPiezas = [...porPieza.entries()]
    .map(([nombre, x]) => ({ nombre, valor: x.n, extra: gramos(r2(x.g)) }))
    .sort((a, b) => b.valor - a.valor)
    .slice(0, 6);

  const cortes = [...s.cortes].reverse();
  const cuadran = s.cortes.filter((c) => c.estado === "cuadra").length;
  const reciente = cortes[0] && montado - new Date(cortes[0].cerradoEn).getTime() < 20000 ? cortes[0].id : undefined;

  return (
    <>
      <PageHeader title="Resumen" description="Últimos 7 días e historial de cortes" />

      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard label="Ventas 7 días" value={dinero(totalSemana)} hint={`${ventasSemana.length} ventas`} icon={<ShoppingBag />} />
        <StatCard label="Promedio diario" value={dinero(r2(totalSemana / 7))} icon={<TrendingUp />} />
        <StatCard label="Gramos vendidos" value={gramos(gramosSemana)} hint="Últimos 7 días" icon={<Weight />} />
        <StatCard label="Cortes que cuadran" value={`${cuadran} de ${s.cortes.length}`} hint="Historial completo" icon={<CalendarCheck />} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Ventas por día" description="Total vendido, últimos 7 días" />
          <CardBody>
            <Barras datos={datos} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Charolas más vendidas" description="Gramos, últimos 7 días" />
          <CardBody>
            <Ranking items={topCharolas} unidad={(n) => gramos(n)} />
          </CardBody>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="overflow-hidden lg:col-span-2">
          <CardHeader title="Historial de cortes" description="Haz clic en un día para ver el detalle" />
          {cortes.length === 0 ? (
            <EmptyState icon={<History />} title="Aún no hay cortes" />
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>Fecha</Th>
                  <Th align="right">Esperado</Th>
                  <Th align="right">Real</Th>
                  <Th align="right">Diferencia</Th>
                  <Th>Estado</Th>
                  <Th />
                </tr>
              </thead>
              <tbody>
                {cortes.map((c) => (
                  <tr key={c.id} onClick={() => setDetalle(c)} className={cn("cursor-pointer transition-colors hover:bg-zinc-50", c.id === reciente && "animate-flash")}>
                    <Td>
                      <p className="font-medium text-zinc-900 capitalize">{fechaLarga(c.fecha).split(",")[0]}</p>
                      <p className="text-xs text-zinc-500">{fechaCorta(c.fecha)} · {c.numVentas} ventas · {dinero(c.dinero.total)}</p>
                    </Td>
                    <Td align="right">{gramos(c.totales.esperado)}</Td>
                    <Td align="right">{c.totales.real === null ? "—" : gramos(c.totales.real)}</Td>
                    <Td align="right" className={cn("font-semibold", colorDiferencia(c.estado))}>
                      {c.totales.diferencia === null ? "—" : gramosConSigno(c.totales.diferencia)}
                    </Td>
                    <Td>
                      <EstadoCorteBadge estado={c.estado} />
                    </Td>
                    <Td align="right">
                      <Button variant="ghost" size="sm" aria-label="Ver detalle">
                        <span className="hidden sm:inline">Detalle</span>
                        <ChevronRight />
                      </Button>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card>
        <Card>
          <CardHeader title="Piezas más vendidas" description="Número de ventas, últimos 7 días" />
          <CardBody>
            <Ranking items={topPiezas} unidad={(n) => `${n}`} />
          </CardBody>
        </Card>
      </div>

      {detalle && <DetalleCorte corte={detalle} onClose={() => setDetalle(null)} />}
    </>
  );
}

export default function ResumenPage() {
  return <Page>{(s) => <Resumen s={s} />}</Page>;
}

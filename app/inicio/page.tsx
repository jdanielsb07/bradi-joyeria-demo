"use client";
import { ArrowRight, Clock, ClipboardList, Pencil, Scale, ShoppingBag, Sunrise, Weight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { TablaPrecios } from "@/components/inicio/TablaPrecios";
import { Page, PageHeader } from "@/components/layout/Page";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, StatCard } from "@/components/ui/Card";
import { GramosInput } from "@/components/ui/GramosInput";
import { Modal } from "@/components/ui/Modal";
import { Table, Td, Th } from "@/components/ui/Table";
import { useToast } from "@/components/ui/Toast";
import { r2 } from "@/lib/corte";
import { dinero, fechaLarga, gramos, hora } from "@/lib/format";
import {
  abrirDia,
  actualizarPrecios,
  charolasActivas,
  diaAbierto,
  pesosActuales,
  pesosPropuestos,
  proximaFecha,
  ventasDelDia,
} from "@/lib/store";
import type { DemoState, Dia, PreciosGramo } from "@/lib/types";

function DiaAbierto({ s, dia }: { s: DemoState; dia: Dia }) {
  const toast = useToast();
  const [editando, setEditando] = useState<PreciosGramo | null>(null);
  const charolas = s.charolas.filter((c) => dia.pesosIniciales[c.id] !== undefined || !c.archivada);
  const actuales = pesosActuales(s);
  const totalInicial = r2(Object.values(dia.pesosIniciales).reduce((a, b) => a + b, 0));
  const totalActual = r2(Object.values(actuales).reduce((a, b) => a + b, 0));
  const ventas = ventasDelDia(s, dia.id).filter((v) => !v.cancelada);
  const pendientes = s.pedidos.filter((p) => p.estado !== "entregado");

  return (
    <>
      <PageHeader
        title="Inicio del día"
        description={
          <span className="flex flex-wrap items-center gap-2">
            {fechaLarga(dia.fecha)}
            <Badge tone="green" dot>
              Día abierto
            </Badge>
          </span>
        }
        actions={
          <>
            <Link href="/corte">
              <Button variant="secondary">
                <Scale /> Ir al corte
              </Button>
            </Link>
            <Link href="/vender">
              <Button>
                <ShoppingBag /> Vender
              </Button>
            </Link>
          </>
        }
      />

      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard label="Apertura" value={hora(dia.abiertoEn)} hint="Hora en que se abrió el día" icon={<Clock />} />
        <StatCard label="Gramos iniciales" value={gramos(totalInicial)} hint={<span className="tabular">Ahora: {gramos(totalActual)}</span>} icon={<Weight />} />
        <StatCard label="Ventas de hoy" value={dinero(ventas.reduce((a, v) => a + v.total, 0))} hint={`${ventas.length} ventas`} icon={<ShoppingBag />} />
        <StatCard label="Pedidos por entregar" value={pendientes.length} hint={(() => { const n = pendientes.filter((p) => p.estado === "listo").length; return `${n} ${n === 1 ? "listo" : "listos"} para entrega`; })()} icon={<ClipboardList />} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card className="overflow-hidden lg:col-span-3">
          <CardHeader title="Charolas" description="Peso con el que abrió cada charola y lo que debería haber ahora" />
          <Table>
            <thead>
              <tr>
                <Th>Charola</Th>
                <Th>Material</Th>
                <Th align="right">Peso inicial</Th>
                <Th align="right">Ahora</Th>
              </tr>
            </thead>
            <tbody>
              {charolas.map((c) => (
                <tr key={c.id}>
                  <Td className="font-medium text-zinc-900">{c.nombre}</Td>
                  <Td className="text-zinc-500">Oro {c.material}</Td>
                  <Td align="right">{gramos(dia.pesosIniciales[c.id] ?? 0)}</Td>
                  <Td align="right" className="font-medium text-zinc-900">{gramos(actuales[c.id] ?? 0)}</Td>
                </tr>
              ))}
              <tr className="bg-zinc-50/80 font-semibold text-zinc-900">
                <Td colSpan={2}>Total</Td>
                <Td align="right">{gramos(totalInicial)}</Td>
                <Td align="right">{gramos(totalActual)}</Td>
              </tr>
            </tbody>
          </Table>
        </Card>

        <div className="space-y-6 lg:col-span-2">
          <Card className="overflow-hidden">
            <CardHeader
              title="Precios vigentes"
              description="Precio del gramo de hoy"
              action={
                <Button variant="ghost" size="sm" onClick={() => setEditando(dia.precios)}>
                  <Pencil /> Editar
                </Button>
              }
            />
            <TablaPrecios precios={dia.precios} />
          </Card>
          <Link href="/corte" className="group block">
            <Card className="flex items-center gap-4 p-5 transition-colors group-hover:border-brand/30 group-hover:bg-brand-50/40">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand">
                <Scale className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-zinc-900">Corte del día</p>
                <p className="text-[13px] text-zinc-500">Al cierre, pesa las charolas y compara con lo esperado.</p>
              </div>
              <ArrowRight className="size-4 text-zinc-400 transition-transform group-hover:translate-x-0.5" />
            </Card>
          </Link>
        </div>
      </div>

      <Modal
        open={!!editando}
        onClose={() => setEditando(null)}
        title="Editar precios del gramo"
        description="Los precios nuevos aplican a las ventas que se registren desde ahora."
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditando(null)}>
              Cancelar
            </Button>
            <Button
              onClick={() => {
                if (editando) actualizarPrecios(editando);
                setEditando(null);
                toast({ title: "Precios actualizados" });
              }}
            >
              Guardar precios
            </Button>
          </>
        }
      >
        {editando && (
          <div className="overflow-hidden rounded-xl border border-zinc-200">
            <TablaPrecios precios={editando} onChange={setEditando} />
          </div>
        )}
      </Modal>
    </>
  );
}

function AbrirDia({ s }: { s: DemoState }) {
  const toast = useToast();
  const fecha = proximaFecha(s);
  const charolas = charolasActivas(s);
  const [pesos, setPesos] = useState<Record<string, number | null>>(() => pesosPropuestos(s));
  const [precios, setPrecios] = useState<PreciosGramo>(s.preciosBase);
  const total = r2(Object.values(pesos).reduce<number>((a, b) => a + (b ?? 0), 0));
  const ultimo = s.cortes[s.cortes.length - 1];

  return (
    <>
      <PageHeader
        title="Inicio del día"
        description={
          <span className="flex flex-wrap items-center gap-2">
            {fechaLarga(fecha)}
            <Badge tone="gray" dot>
              Día sin abrir
            </Badge>
          </span>
        }
      />
      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card className="overflow-hidden lg:col-span-3">
          <CardHeader
            title="Peso inicial por charola"
            description={ultimo ? `Precargado con el peso de cierre del ${fechaLarga(ultimo.fecha).toLowerCase()}. Puedes ajustarlo.` : "Captura el peso de cada charola."}
          />
          <Table>
            <thead>
              <tr>
                <Th>Charola</Th>
                <Th>Material</Th>
                <Th align="right">Peso inicial</Th>
              </tr>
            </thead>
            <tbody>
              {charolas.map((c) => (
                <tr key={c.id}>
                  <Td className="font-medium text-zinc-900">{c.nombre}</Td>
                  <Td className="text-zinc-500">Oro {c.material}</Td>
                  <Td align="right" className="w-40 py-2">
                    <GramosInput group="inicio" value={pesos[c.id] ?? null} onChange={(v) => setPesos((p) => ({ ...p, [c.id]: v }))} ariaLabel={`Peso inicial ${c.nombre}`} />
                  </Td>
                </tr>
              ))}
              <tr className="bg-zinc-50/80 font-semibold text-zinc-900">
                <Td colSpan={2}>Total</Td>
                <Td align="right" className="pr-12">{gramos(total)}</Td>
              </tr>
            </tbody>
          </Table>
        </Card>
        <div className="space-y-6 lg:col-span-2">
          <Card className="overflow-hidden">
            <CardHeader title="Precio del gramo del día" description="Se usa para calcular cada venta" />
            <TablaPrecios precios={precios} onChange={setPrecios} />
          </Card>
          <Button
            size="lg"
            className="w-full"
            onClick={() => {
              abrirDia(Object.fromEntries(charolas.map((c) => [c.id, pesos[c.id] ?? 0])), precios);
              toast({ title: "Día abierto", description: `${gramos(total)} iniciales en ${charolas.length} charolas` });
            }}
          >
            <Sunrise /> Abrir día
          </Button>
        </div>
      </div>
    </>
  );
}

function Inicio({ s }: { s: DemoState }) {
  const dia = diaAbierto(s);
  return dia ? <DiaAbierto s={s} dia={dia} /> : <AbrirDia s={s} />;
}

export default function InicioPage() {
  return <Page>{(s) => <Inicio s={s} />}</Page>;
}

"use client";
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Page, PageHeader } from "@/components/layout/Page";
import { SinDiaAbierto } from "@/components/layout/SinDiaAbierto";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field, Input, Segmented, Select } from "@/components/ui/Field";
import { GramosInput } from "@/components/ui/GramosInput";
import { Modal } from "@/components/ui/Modal";
import { Table, Td, Th } from "@/components/ui/Table";
import { useToast } from "@/components/ui/Toast";
import { ETIQUETA_MOTIVO, fechaLarga, gramos, hora } from "@/lib/format";
import { charolasActivas, diaAbierto, eliminarMovimiento, movimientosDelDia, nombreCharola, pesosActuales, registrarMovimiento } from "@/lib/store";
import type { DemoState, Movimiento, MotivoMovimiento, TipoMovimiento } from "@/lib/types";

const MOTIVOS: MotivoMovimiento[] = ["proveedor", "taller", "devolucion", "otro"];
const AYUDA: Record<TipoMovimiento, string> = {
  entrada: "Mercancía del proveedor o pieza que regresa del taller. Suma gramos a la charola.",
  salida: "Pieza al taller, devolución a proveedor o apartado que se retira. Resta gramos a la charola.",
};

function Movimientos({ s }: { s: DemoState }) {
  const toast = useToast();
  const dia = diaAbierto(s);
  const [tipo, setTipo] = useState<TipoMovimiento>("entrada");
  const [motivo, setMotivo] = useState<MotivoMovimiento>("proveedor");
  const [charolaId, setCharolaId] = useState("");
  const [peso, setPeso] = useState<number | null>(null);
  const [nota, setNota] = useState("");
  const [intento, setIntento] = useState(false);
  const [borrando, setBorrando] = useState<Movimiento | null>(null);

  if (!dia) {
    return (
      <>
        <PageHeader title="Entradas y salidas" />
        <SinDiaAbierto />
      </>
    );
  }
  const charolas = charolasActivas(s);
  const pesos = pesosActuales(s);
  const movs = [...movimientosDelDia(s, dia.id)].sort((a, b) => b.fechaHora.localeCompare(a.fechaHora));
  const valido = !!charolaId && !!peso && peso > 0;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setIntento(true);
    if (!valido || !peso) return;
    registrarMovimiento({ tipo, motivo, charolaId, gramos: peso, nota });
    toast({
      title: tipo === "entrada" ? "Entrada registrada" : "Salida registrada",
      description: `${tipo === "entrada" ? "+" : "−"}${gramos(peso)} en ${nombreCharola(s, charolaId)}`,
    });
    setPeso(null);
    setNota("");
    setIntento(false);
  };

  return (
    <>
      <PageHeader title="Entradas y salidas" description={`${fechaLarga(dia.fecha)} · Movimientos de mercancía que no son ventas.`} />
      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2 lg:self-start">
          <CardHeader title="Registrar movimiento" />
          <CardBody>
            <form onSubmit={submit} className="space-y-4">
              <Segmented
                className="w-full"
                value={tipo}
                onChange={(t) => {
                  setTipo(t);
                  setMotivo(t === "entrada" ? "proveedor" : "taller");
                }}
                options={[
                  { value: "entrada", label: "Entrada (+)" },
                  { value: "salida", label: "Salida (−)" },
                ]}
              />
              <p className="text-[13px] text-zinc-500">{AYUDA[tipo]}</p>
              <Field label="Motivo" htmlFor="motivo">
                <Select id="motivo" value={motivo} onChange={(e) => setMotivo(e.target.value as MotivoMovimiento)}>
                  {MOTIVOS.map((m) => (
                    <option key={m} value={m}>
                      {ETIQUETA_MOTIVO[m]}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Charola" htmlFor="mov-charola" hint={charolaId ? <span className="tabular">En charola: {gramos(pesos[charolaId] ?? 0)}</span> : undefined}>
                <Select id="mov-charola" value={charolaId} onChange={(e) => setCharolaId(e.target.value)} className={intento && !charolaId ? "border-red-300" : ""}>
                  <option value="">Selecciona una charola</option>
                  {charolas.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Gramos">
                <GramosInput value={peso} onChange={setPeso} ariaLabel="Gramos del movimiento" className={intento && !peso ? "h-10 border-red-300" : "h-10"} />
              </Field>
              <Field label="Nota (opcional)" htmlFor="nota">
                <Input id="nota" value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Ej. Ajuste de talla" />
              </Field>
              {intento && !valido && <p className="text-sm text-red-600">Elige la charola y captura los gramos.</p>}
              <Button type="submit" className="w-full">
                <Plus /> Registrar {tipo}
              </Button>
            </form>
          </CardBody>
        </Card>

        <Card className="overflow-hidden lg:col-span-3">
          <CardHeader title="Movimientos de hoy" description={`${movs.length} movimientos`} />
          {movs.length === 0 ? (
            <EmptyState icon={<ArrowLeftRight />} title="Sin movimientos hoy" />
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>Hora</Th>
                  <Th>Tipo</Th>
                  <Th>Charola</Th>
                  <Th align="right">Gramos</Th>
                  <Th>Nota</Th>
                  <Th />
                </tr>
              </thead>
              <tbody>
                {movs.map((m) => (
                  <tr key={m.id}>
                    <Td className="text-zinc-500">{hora(m.fechaHora)}</Td>
                    <Td>
                      <div className="flex items-center gap-2">
                        {m.tipo === "entrada" ? <ArrowDownLeft className="size-4 text-zinc-500" /> : <ArrowUpRight className="size-4 text-zinc-500" />}
                        <span className="font-medium text-zinc-900 capitalize">{m.tipo}</span>
                        <Badge>{ETIQUETA_MOTIVO[m.motivo]}</Badge>
                      </div>
                    </Td>
                    <Td className="text-zinc-700">{nombreCharola(s, m.charolaId)}</Td>
                    <Td align="right" className="font-semibold text-zinc-900">
                      {m.tipo === "entrada" ? "+" : "−"}
                      {gramos(m.gramos)}
                    </Td>
                    <Td className="max-w-48 truncate text-zinc-500">{m.nota ?? "—"}</Td>
                    <Td align="right">
                      <Button variant="ghost" size="sm" onClick={() => setBorrando(m)} aria-label="Eliminar movimiento">
                        <Trash2 />
                      </Button>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card>
      </div>
      <Modal
        open={!!borrando}
        onClose={() => setBorrando(null)}
        size="sm"
        title="¿Eliminar este movimiento?"
        description={borrando && `Se revierte el ${borrando.tipo === "entrada" ? "+" : "−"}${gramos(borrando.gramos)} en ${nombreCharola(s, borrando.charolaId)}.`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setBorrando(null)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (borrando) eliminarMovimiento(borrando.id);
                setBorrando(null);
                toast({ title: "Movimiento eliminado" });
              }}
            >
              Eliminar
            </Button>
          </>
        }
      />
    </>
  );
}

export default function MovimientosPage() {
  return <Page>{(s) => <Movimientos s={s} />}</Page>;
}

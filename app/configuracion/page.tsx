"use client";
import { Archive, ArchiveRestore, Pencil, Plus, RotateCcw, UserPlus } from "lucide-react";
import { useState } from "react";
import { Page, PageHeader } from "@/components/layout/Page";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { cn } from "@/components/ui/cn";
import { Field, Input, Segmented } from "@/components/ui/Field";
import { GramosInput } from "@/components/ui/GramosInput";
import { Modal } from "@/components/ui/Modal";
import { Table, Td, Th } from "@/components/ui/Table";
import { useToast } from "@/components/ui/Toast";
import { gramos } from "@/lib/format";
import { agregarVendedor, archivarCharola, guardarCharola, reiniciarDemo, setTolerancia, toggleVendedor } from "@/lib/store";
import type { Charola, DemoState, Material } from "@/lib/types";

function CharolaModal({ charola, onClose }: { charola: Partial<Charola>; onClose: () => void }) {
  const toast = useToast();
  const [nombre, setNombre] = useState(charola.nombre ?? "");
  const [material, setMaterial] = useState<Material>(charola.material ?? "10k");
  const [tipoPieza, setTipoPieza] = useState(charola.tipoPieza ?? "");
  const valido = nombre.trim() && tipoPieza.trim();
  return (
    <Modal
      open
      onClose={onClose}
      size="sm"
      title={charola.id ? "Editar charola" : "Nueva charola"}
      description={charola.id ? undefined : "Si el día está abierto, entra con 0.00 g iniciales."}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            disabled={!valido}
            onClick={() => {
              guardarCharola({ id: charola.id, nombre: nombre.trim(), material, tipoPieza: tipoPieza.trim() });
              toast({ title: charola.id ? "Charola actualizada" : "Charola agregada" });
              onClose();
            }}
          >
            Guardar
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Nombre" htmlFor="c-nombre">
          <Input id="c-nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Ej. Dijes 14k" />
        </Field>
        <Field label="Material">
          <Segmented className="w-full" value={material} onChange={setMaterial} options={[{ value: "10k", label: "Oro 10k" }, { value: "14k", label: "Oro 14k" }]} />
        </Field>
        <Field label="Tipo de pieza" htmlFor="c-tipo">
          <Input id="c-tipo" value={tipoPieza} onChange={(e) => setTipoPieza(e.target.value)} placeholder="Ej. Dijes" />
        </Field>
      </div>
    </Modal>
  );
}

function Configuracion({ s }: { s: DemoState }) {
  const toast = useToast();
  const [editando, setEditando] = useState<Partial<Charola> | null>(null);
  const [reiniciar, setReiniciar] = useState(false);
  const [vendedor, setVendedor] = useState("");
  const [tol, setTol] = useState<number | null>(s.config.tolerancia);

  return (
    <>
      <PageHeader title="Configuración" description="Charolas, vendedores y reglas del corte" />

      {/* Reiniciar demo: visible arriba porque se usa antes de cada presentación */}
      <Card className="mt-6 flex flex-col gap-4 border-brand/20 bg-brand-50/40 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-zinc-900">Reiniciar demo</p>
          <p className="mt-0.5 text-[13px] text-zinc-600">Borra todo lo capturado y vuelve a cargar los datos de ejemplo: día abierto a las 10:00, 8 ventas, 3 pedidos y 6 cortes.</p>
        </div>
        <Button onClick={() => setReiniciar(true)}>
          <RotateCcw /> Reiniciar demo
        </Button>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="overflow-hidden lg:col-span-2">
          <CardHeader
            title="Charolas"
            description="Cada charola tiene un material y un tipo de pieza"
            action={
              <Button variant="secondary" size="sm" onClick={() => setEditando({})}>
                <Plus /> Agregar
              </Button>
            }
          />
          <Table>
            <thead>
              <tr>
                <Th>Charola</Th>
                <Th>Material</Th>
                <Th>Tipo de pieza</Th>
                <Th>Estado</Th>
                <Th />
              </tr>
            </thead>
            <tbody>
              {s.charolas.map((c) => (
                <tr key={c.id} className={cn(c.archivada && "text-zinc-400")}>
                  <Td className={cn("font-medium", c.archivada ? "text-zinc-400" : "text-zinc-900")}>{c.nombre}</Td>
                  <Td>Oro {c.material}</Td>
                  <Td>{c.tipoPieza}</Td>
                  <Td>{c.archivada ? <Badge>Archivada</Badge> : <Badge tone="green" dot>Activa</Badge>}</Td>
                  <Td align="right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="sm" onClick={() => setEditando(c)} aria-label={`Editar ${c.nombre}`}>
                        <Pencil />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          archivarCharola(c.id, !c.archivada);
                          toast({ title: c.archivada ? "Charola restaurada" : "Charola archivada", description: c.nombre });
                        }}
                      >
                        {c.archivada ? <ArchiveRestore /> : <Archive />}
                        <span className="hidden sm:inline">{c.archivada ? "Restaurar" : "Archivar"}</span>
                      </Button>
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Tolerancia del corte" description="Diferencia máxima para considerar que una charola cuadra" />
            <CardBody className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-sm text-zinc-500">±</span>
                <div className="w-32">
                  <GramosInput value={tol} onChange={setTol} className="h-10" ariaLabel="Tolerancia en gramos" />
                </div>
                <Button
                  variant="secondary"
                  disabled={tol === null || tol === s.config.tolerancia}
                  onClick={() => {
                    setTolerancia(tol ?? 0);
                    toast({ title: "Tolerancia actualizada", description: `±${gramos(tol ?? 0)}` });
                  }}
                >
                  Guardar
                </Button>
              </div>
              <p className="text-xs text-zinc-500">Por defecto: ±0.10 g</p>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Vendedores" />
            <ul className="divide-y divide-zinc-100">
              {s.config.vendedores.map((v) => (
                <li key={v.id} className="flex items-center justify-between px-5 py-2.5">
                  <span className="flex items-center gap-3">
                    <span className={cn("flex size-8 items-center justify-center rounded-full text-xs font-semibold", v.activo ? "bg-zinc-100 text-zinc-700" : "bg-zinc-50 text-zinc-400")}>
                      {v.nombre.slice(0, 1).toUpperCase()}
                    </span>
                    <span className={cn("text-sm font-medium", v.activo ? "text-zinc-900" : "text-zinc-400")}>{v.nombre}</span>
                  </span>
                  <Button variant="ghost" size="sm" onClick={() => toggleVendedor(v.id)}>
                    {v.activo ? "Desactivar" : "Activar"}
                  </Button>
                </li>
              ))}
            </ul>
            <form
              className="flex gap-2 border-t border-zinc-100 p-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!vendedor.trim()) return;
                agregarVendedor(vendedor);
                toast({ title: "Vendedor agregado", description: vendedor.trim() });
                setVendedor("");
              }}
            >
              <Input value={vendedor} onChange={(e) => setVendedor(e.target.value)} placeholder="Nombre" aria-label="Nombre del vendedor" />
              <Button type="submit" variant="secondary" disabled={!vendedor.trim()}>
                <UserPlus /> Agregar
              </Button>
            </form>
          </Card>
        </div>
      </div>

      {editando && <CharolaModal charola={editando} onClose={() => setEditando(null)} />}
      <Modal
        open={reiniciar}
        onClose={() => setReiniciar(false)}
        size="sm"
        title="¿Reiniciar el demo?"
        description="Se borran las ventas, movimientos, pedidos y cortes capturados, y se cargan de nuevo los datos de ejemplo con la fecha de hoy."
        footer={
          <>
            <Button variant="secondary" onClick={() => setReiniciar(false)}>
              Cancelar
            </Button>
            <Button
              onClick={() => {
                reiniciarDemo();
                setTol(0.1);
                setReiniciar(false);
                toast({ title: "Demo reiniciado", description: "Datos de ejemplo cargados" });
              }}
            >
              <RotateCcw /> Sí, reiniciar
            </Button>
          </>
        }
      />
    </>
  );
}

export default function ConfiguracionPage() {
  return <Page>{(s) => <Configuracion s={s} />}</Page>;
}

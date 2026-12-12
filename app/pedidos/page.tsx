"use client";
import { CheckCircle2, ClipboardList, PackageCheck, Phone, Plus, Search } from "lucide-react";
import { useState } from "react";
import { Page, PageHeader } from "@/components/layout/Page";
import { EntregarModal } from "@/components/pedidos/EntregarModal";
import { NuevoPedidoModal } from "@/components/pedidos/NuevoPedidoModal";
import { Badge, EstadoPedidoBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input, Segmented } from "@/components/ui/Field";
import { Table, Td, Th } from "@/components/ui/Table";
import { useToast } from "@/components/ui/Toast";
import { dinero, fechaCorta, gramos, isoFecha, sumarDias } from "@/lib/format";
import { cambiarEstadoPedido, diaAbierto, saldoPedido } from "@/lib/store";
import type { DemoState, EstadoPedido, Pedido } from "@/lib/types";

type Filtro = "todos" | EstadoPedido;

function Entrega({ fecha, hoy, entregado }: { fecha: string; hoy: string; entregado: boolean }) {
  if (entregado) return <span className="text-zinc-500">{fechaCorta(fecha)}</span>;
  if (fecha === hoy) return <Badge tone="brand">Hoy</Badge>;
  if (fecha === sumarDias(hoy, 1)) return <Badge tone="amber">Mañana</Badge>;
  if (fecha < hoy) return <Badge tone="red">Atrasado · {fechaCorta(fecha)}</Badge>;
  return <span className="text-zinc-700">{fechaCorta(fecha)}</span>;
}

function Pedidos({ s }: { s: DemoState }) {
  const toast = useToast();
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [q, setQ] = useState("");
  const [nuevo, setNuevo] = useState(false);
  const [entregando, setEntregando] = useState<Pedido | null>(null);
  const hoy = diaAbierto(s)?.fecha ?? isoFecha(new Date());

  const cuenta = (e: EstadoPedido) => s.pedidos.filter((p) => p.estado === e).length;
  const lista = s.pedidos
    .filter((p) => filtro === "todos" || p.estado === filtro)
    .filter((p) => p.cliente.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => (a.estado === "entregado" ? 1 : 0) - (b.estado === "entregado" ? 1 : 0) || a.fechaEntrega.localeCompare(b.fechaEntrega));

  const porCobrar = s.pedidos.filter((p) => p.estado !== "entregado").reduce((a, p) => a + saldoPedido(p), 0);

  return (
    <>
      <PageHeader
        title="Pedidos"
        description={<span className="tabular">Encargos de clientes · {dinero(porCobrar)} de saldo por cobrar</span>}
        actions={
          <Button onClick={() => setNuevo(true)}>
            <Plus /> Nuevo pedido
          </Button>
        }
      />

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <Segmented
            value={filtro}
            onChange={setFiltro}
            options={[
              { value: "todos", label: `Todos · ${s.pedidos.length}` },
              { value: "pendiente", label: `Pendientes · ${cuenta("pendiente")}` },
              { value: "listo", label: `Listos · ${cuenta("listo")}` },
              { value: "entregado", label: `Entregados · ${cuenta("entregado")}` },
            ]}
          />
        </div>
        <div className="relative sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por cliente" className="pl-9" aria-label="Buscar por cliente" />
        </div>
      </div>

      <Card className="mt-4 overflow-hidden">
        {lista.length === 0 ? (
          <EmptyState icon={<ClipboardList />} title="No hay pedidos con este filtro" />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Cliente</Th>
                <Th>Pieza</Th>
                <Th>Entrega</Th>
                <Th align="right">Total</Th>
                <Th align="right">Anticipo</Th>
                <Th align="right">Saldo</Th>
                <Th>Estado</Th>
                <Th />
              </tr>
            </thead>
            <tbody>
              {lista.map((p) => (
                <tr key={p.id} className={p.estado === "entregado" ? "text-zinc-500" : ""}>
                  <Td>
                    <p className="font-medium text-zinc-900">{p.cliente}</p>
                    <p className="flex items-center gap-1 text-xs text-zinc-500">
                      <Phone className="size-3" />
                      {p.telefono}
                    </p>
                  </Td>
                  <Td className="whitespace-normal">
                    <p className="max-w-64 text-zinc-800">{p.descripcion}</p>
                    <p className="tabular text-xs text-zinc-500">
                      Oro {p.material} · ~{gramos(p.gramosAprox)}
                    </p>
                  </Td>
                  <Td>
                    <Entrega fecha={p.fechaEntrega} hoy={hoy} entregado={p.estado === "entregado"} />
                  </Td>
                  <Td align="right">{dinero(p.total)}</Td>
                  <Td align="right">{dinero(p.anticipo)}</Td>
                  <Td align="right" className="font-semibold text-zinc-900">
                    {p.estado === "entregado" ? <span className="font-normal text-zinc-400">Pagado</span> : dinero(saldoPedido(p))}
                  </Td>
                  <Td>
                    <EstadoPedidoBadge estado={p.estado} />
                  </Td>
                  <Td align="right">
                    {p.estado === "pendiente" && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          cambiarEstadoPedido(p.id, "listo");
                          toast({ title: "Pedido listo", description: `${p.cliente} · avísale que ya puede recogerlo` });
                        }}
                      >
                        <CheckCircle2 /> Marcar listo
                      </Button>
                    )}
                    {p.estado === "listo" && (
                      <Button size="sm" onClick={() => setEntregando(p)}>
                        <PackageCheck /> Entregar
                      </Button>
                    )}
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>

      <NuevoPedidoModal open={nuevo} onClose={() => setNuevo(false)} />
      {entregando && <EntregarModal s={s} pedido={entregando} onClose={() => setEntregando(null)} />}
    </>
  );
}

export default function PedidosPage() {
  return <Page>{(s) => <Pedidos s={s} />}</Page>;
}

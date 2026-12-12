"use client";
import { Receipt, Undo2 } from "lucide-react";
import { useState } from "react";
import { dinero, ETIQUETA_PAGO, gramos, hora } from "@/lib/format";
import { cancelarVenta, nombreCharola, nombreVendedor } from "@/lib/store";
import type { DemoState, Venta } from "@/lib/types";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Card, CardHeader } from "../ui/Card";
import { cn } from "../ui/cn";
import { EmptyState } from "../ui/EmptyState";
import { Modal } from "../ui/Modal";
import { Table, Td, Th } from "../ui/Table";
import { useToast } from "../ui/Toast";

export function VentasHoy({ s, ventas, nuevaId }: { s: DemoState; ventas: Venta[]; nuevaId?: string }) {
  const toast = useToast();
  const [cancelando, setCancelando] = useState<Venta | null>(null);
  const activas = ventas.filter((v) => !v.cancelada);
  const total = activas.reduce((a, v) => a + v.total, 0);
  const g = activas.reduce((a, v) => a + v.gramos, 0);
  const lista = [...ventas].sort((a, b) => b.fechaHora.localeCompare(a.fechaHora));

  return (
    <Card className="overflow-hidden">
      <CardHeader
        title="Ventas de hoy"
        description={
          <span className="tabular">
            {activas.length} ventas · {gramos(g)} · {dinero(total)}
          </span>
        }
      />
      {lista.length === 0 ? (
        <EmptyState icon={<Receipt />} title="Aún no hay ventas hoy" description="Las ventas que registres aparecerán aquí." />
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Hora</Th>
              <Th>Pieza</Th>
              <Th align="right">Peso</Th>
              <Th>Tipo</Th>
              <Th align="right">Total</Th>
              <Th>Pago</Th>
              <Th>Vendedor</Th>
              <Th>Cliente</Th>
              <Th />
            </tr>
          </thead>
          <tbody>
            {lista.map((v) => (
              <tr key={v.id} className={cn(v.id === nuevaId && "animate-flash", v.cancelada && "text-zinc-400")}>
                <Td className="text-zinc-500">{hora(v.fechaHora)}</Td>
                <Td>
                  <p className={cn("font-medium", v.cancelada ? "text-zinc-400 line-through" : "text-zinc-900")}>{v.descripcion}</p>
                  <p className="text-xs text-zinc-500">{nombreCharola(s, v.charolaId)}</p>
                </Td>
                <Td align="right" className={v.cancelada ? "line-through" : ""}>{gramos(v.gramos)}</Td>
                <Td>
                  <span className="text-zinc-600 capitalize">{v.tipoPrecio}</span>
                </Td>
                <Td align="right" className={cn("font-medium", v.cancelada ? "line-through" : "text-zinc-900")}>
                  {dinero(v.total)}
                  {v.ajuste !== 0 && (
                    <p className="text-xs font-normal text-zinc-500">
                      {v.ajuste > 0 ? "Hechura +" : "Descuento −"}
                      {dinero(Math.abs(v.ajuste))}
                    </p>
                  )}
                  {v.pedidoId && v.cobrado !== v.total && <p className="text-xs font-normal text-zinc-500">Cobrado {dinero(v.cobrado)}</p>}
                </Td>
                <Td className="text-zinc-600">{ETIQUETA_PAGO[v.formaPago]}</Td>
                <Td className="text-zinc-600">{nombreVendedor(s, v.vendedorId)}</Td>
                <Td className="text-zinc-600">{v.cliente ?? <span className="text-zinc-300">—</span>}</Td>
                <Td align="right">
                  {v.cancelada ? (
                    <Badge tone="gray">Cancelada</Badge>
                  ) : (
                    <Button variant="danger-ghost" size="sm" onClick={() => setCancelando(v)}>
                      <Undo2 /> Cancelar
                    </Button>
                  )}
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
      <Modal
        open={!!cancelando}
        onClose={() => setCancelando(null)}
        title="¿Cancelar esta venta?"
        description={
          cancelando && (
            <>
              Los <strong className="tabular font-medium text-zinc-700">{gramos(cancelando.gramos)}</strong> regresan a la charola{" "}
              <strong className="font-medium text-zinc-700">{nombreCharola(s, cancelando.charolaId)}</strong> y la venta deja de contar en el corte.
            </>
          )
        }
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCancelando(null)}>
              No, conservar
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (!cancelando) return;
                cancelarVenta(cancelando.id);
                toast({ title: "Venta cancelada", description: `${gramos(cancelando.gramos)} regresaron a ${nombreCharola(s, cancelando.charolaId)}` });
                setCancelando(null);
              }}
            >
              Sí, cancelar venta
            </Button>
          </>
        }
      />
    </Card>
  );
}

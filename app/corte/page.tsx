"use client";
import { AlertTriangle, CheckCircle2, Eraser, Lock, Wand2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ListaCorteMovil, TablaCorte } from "@/components/corte/TablaCorte";
import { TarjetaDinero, TarjetaGramos } from "@/components/corte/TarjetasDia";
import { Page, PageHeader } from "@/components/layout/Page";
import { EstadoCorteBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { dineroDelDia, estadoGeneral, faltantes, gramosVendidos, pesosDeEjemplo, totalizar } from "@/lib/corte";
import { fechaLarga, gramos, gramosConSigno } from "@/lib/format";
import { cerrarDia, diaAbierto, filasCorteDia, setPesoReal, setPesosReales, ventasDelDia } from "@/lib/store";
import type { DemoState } from "@/lib/types";

function Corte({ s }: { s: DemoState }) {
  const router = useRouter();
  const toast = useToast();
  const [confirmar, setConfirmar] = useState(false);
  const dia = diaAbierto(s);

  if (!dia) {
    const ultimo = s.cortes[s.cortes.length - 1];
    return (
      <>
        <PageHeader title="Corte del día" />
        <Card className="mt-6">
          <EmptyState
            icon={<Lock />}
            title="No hay un día abierto"
            description={ultimo ? `El último corte se cerró el ${fechaLarga(ultimo.fecha).toLowerCase()}. Abre el día para empezar a vender.` : "Abre el día para empezar."}
            action={
              <div className="flex gap-2">
                <Link href="/resumen">
                  <Button variant="secondary">Ver historial</Button>
                </Link>
                <Link href="/inicio">
                  <Button>Abrir día</Button>
                </Link>
              </div>
            }
          />
        </Card>
      </>
    );
  }

  const filas = filasCorteDia(s, dia, s.pesosReales);
  const sinCapturar = filas.filter((f) => f.real === null).length;
  const listas = filas.length - sinCapturar;
  const falt = faltantes(filas);
  const totales = totalizar(filas);
  const ventas = ventasDelDia(s, dia.id);
  const dinero = dineroDelDia(ventas, s.pedidos, dia.fecha);
  const gv = gramosVendidos(ventas);
  const estado = estadoGeneral(filas);

  const onCerrar = () => {
    const corte = cerrarDia();
    setConfirmar(false);
    if (corte) {
      toast({ title: "Día cerrado", description: "El corte se guardó en el historial y los pesos pasan al día siguiente." });
      router.push("/resumen");
    }
  };

  return (
    <>
      <PageHeader
        title="Corte del día"
        description={`${fechaLarga(dia.fecha)} · Captura lo que marca la báscula en cada charola.`}
        actions={
          <>
            <Button variant="ghost" size="sm" onClick={() => setPesosReales(pesosDeEjemplo(filas))} title="Captura pesos de ejemplo para la demostración">
              <Wand2 /> Llenar pesos de ejemplo
            </Button>
            {listas > 0 && (
              <Button variant="ghost" size="sm" onClick={() => setPesosReales({})}>
                <Eraser /> Limpiar
              </Button>
            )}
            <Button onClick={() => setConfirmar(true)} disabled={sinCapturar > 0}>
              <Lock /> Cerrar día
            </Button>
          </>
        }
      />

      {/* Avisos */}
      <div className="mt-6 space-y-2">
        {falt.map((f) => (
          <div key={f.charolaId} className="animate-fade-in flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-red-600" />
            <p>
              La charola <strong className="font-semibold">{f.nombre}</strong> tiene un faltante de{" "}
              <strong className="tabular font-semibold">{gramos(Math.abs(f.diferencia ?? 0))}</strong>.
            </p>
          </div>
        ))}
        {sinCapturar === 0 && falt.length === 0 && (
          <div className="animate-fade-in flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
            Todas las charolas cuadran. Ya puedes cerrar el día.
          </div>
        )}
      </div>

      <Card className="mt-4 overflow-hidden">
        <CardHeader
          title="Pesaje por charola"
          description="Esperado = Inicial + Entradas − Vendido − Salidas"
          action={
            <div className="flex items-center gap-3 text-[13px] text-zinc-500">
              <span className="tabular">
                {listas} de {filas.length} capturadas
              </span>
              <div className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-zinc-100 sm:block">
                <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${(listas / filas.length) * 100}%` }} />
              </div>
            </div>
          }
        />
        <div className="hidden md:block">
          <TablaCorte filas={filas} editable onPeso={setPesoReal} />
        </div>
        <div className="md:hidden">
          <ListaCorteMovil filas={filas} onPeso={setPesoReal} />
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-zinc-100 px-5 py-3 text-xs text-zinc-500">
          <span>Tolerancia: ±{gramos(s.config.tolerancia)}</span>
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-emerald-500" /> Cuadra</span>
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-red-500" /> Faltante</span>
          <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-amber-500" /> Sobrante</span>
          <span className="hidden lg:inline">Tip: presiona Enter para pasar a la siguiente charola.</span>
        </div>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <TarjetaDinero d={dinero} />
        <TarjetaGramos g={gv} />
      </div>

      <Modal
        open={confirmar}
        onClose={() => setConfirmar(false)}
        title="¿Cerrar el día?"
        description="El corte se guarda en el historial y los pesos reales quedan como peso inicial del día siguiente. Ya no se podrán registrar ventas en este día."
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmar(false)}>
              Cancelar
            </Button>
            <Button onClick={onCerrar}>
              <Lock /> Sí, cerrar día
            </Button>
          </>
        }
      >
        <div className="tabular grid grid-cols-2 gap-3 rounded-xl bg-zinc-50 p-4 text-sm">
          <div>
            <p className="text-xs text-zinc-500">Esperado</p>
            <p className="font-semibold text-zinc-900">{gramos(totales.esperado)}</p>
          </div>
          <div>
            <p className="text-xs text-zinc-500">Real</p>
            <p className="font-semibold text-zinc-900">{totales.real === null ? "—" : gramos(totales.real)}</p>
          </div>
          <div>
            <p className="text-xs text-zinc-500">Diferencia</p>
            <p className="font-semibold text-zinc-900">{totales.diferencia === null ? "—" : gramosConSigno(totales.diferencia)}</p>
          </div>
          <div>
            <p className="text-xs text-zinc-500">Estado</p>
            <div className="mt-0.5">
              <EstadoCorteBadge estado={estado} />
            </div>
          </div>
        </div>
        {falt.length > 0 && (
          <p className="mt-3 flex items-start gap-2 text-sm text-red-700">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            {falt.length === 1 ? `Se cerrará con un faltante en ${falt[0].nombre}.` : `Se cerrará con faltantes en ${falt.length} charolas.`}
          </p>
        )}
      </Modal>
    </>
  );
}

export default function CortePage() {
  return <Page>{(s) => <Corte s={s} />}</Page>;
}


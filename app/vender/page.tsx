"use client";
import { useState } from "react";
import { Page, PageHeader } from "@/components/layout/Page";
import { SinDiaAbierto } from "@/components/layout/SinDiaAbierto";
import { useToast } from "@/components/ui/Toast";
import { CharolasAhora } from "@/components/vender/CharolasAhora";
import { FormVenta } from "@/components/vender/FormVenta";
import { VentasHoy } from "@/components/vender/VentasHoy";
import { dinero, fechaLarga, gramos } from "@/lib/format";
import { diaAbierto, ventasDelDia } from "@/lib/store";
import type { DemoState } from "@/lib/types";

function Vender({ s }: { s: DemoState }) {
  const toast = useToast();
  const [resaltada, setResaltada] = useState<{ id: string; antes: number; key: number; ventaId: string }>();
  const dia = diaAbierto(s);
  if (!dia) {
    return (
      <>
        <PageHeader title="Vender" />
        <SinDiaAbierto accion="registrar ventas" />
      </>
    );
  }
  return (
    <>
      <PageHeader title="Vender" description={fechaLarga(dia.fecha)} />
      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <FormVenta
            s={s}
            dia={dia}
            onVenta={(v, antes) => {
              setResaltada({ id: v.charolaId, antes, key: Date.now(), ventaId: v.id });
              toast({ title: "Venta registrada", description: `${v.descripcion} · ${gramos(v.gramos)} · ${dinero(v.total)}` });
            }}
          />
        </div>
        <div className="lg:col-span-2">
          <div className="lg:sticky lg:top-8">
            <CharolasAhora s={s} dia={dia} resaltada={resaltada} />
          </div>
        </div>
      </div>
      <div className="mt-6">
        <VentasHoy s={s} ventas={ventasDelDia(s, dia.id)} nuevaId={resaltada?.ventaId} />
      </div>
    </>
  );
}

export default function VenderPage() {
  return <Page>{(s) => <Vender s={s} />}</Page>;
}

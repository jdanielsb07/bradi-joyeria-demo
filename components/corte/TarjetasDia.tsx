import { Banknote, CreditCard, Landmark, Receipt } from "lucide-react";
import { dinero, gramos } from "@/lib/format";
import type { DineroDia, GramosVendidos } from "@/lib/types";
import { Card, CardBody, CardHeader } from "../ui/Card";

function Linea({ icon, label, value, muted }: { icon?: React.ReactNode; label: string; value: string; muted?: boolean }) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="flex items-center gap-2.5 text-sm text-zinc-600 [&_svg]:size-4 [&_svg]:text-zinc-400">
        {icon}
        {label}
      </span>
      <span className={muted ? "tabular text-sm text-zinc-500" : "tabular text-sm font-medium text-zinc-900"}>{value}</span>
    </div>
  );
}

export function TarjetaDinero({ d }: { d: DineroDia }) {
  return (
    <Card>
      <CardHeader title="Dinero del día" description="Lo cobrado hoy por forma de pago" />
      <CardBody className="py-3">
        <div className="divide-y divide-zinc-100">
          <Linea icon={<Banknote />} label="Efectivo" value={dinero(d.efectivo)} />
          <Linea icon={<CreditCard />} label="Tarjeta" value={dinero(d.tarjeta)} />
          <Linea icon={<Landmark />} label="Transferencia" value={dinero(d.transferencia)} />
          <Linea icon={<Receipt />} label="Anticipos de pedidos recibidos" value={dinero(d.anticipos)} />
        </div>
        <div className="mt-2 flex items-baseline justify-between border-t border-zinc-200 pt-3">
          <span className="text-sm font-semibold text-zinc-900">Gran total</span>
          <span className="tabular text-xl font-semibold tracking-tight text-zinc-900">{dinero(d.total)}</span>
        </div>
      </CardBody>
    </Card>
  );
}

export function TarjetaGramos({ g }: { g: GramosVendidos }) {
  const max = Math.max(g["10k"].total, g["14k"].total, 1);
  return (
    <Card>
      <CardHeader title="Gramos vendidos" description="Por material, mayoreo y menudeo" />
      <CardBody className="space-y-5">
        {(["10k", "14k"] as const).map((m) => (
          <div key={m}>
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium text-zinc-900">Oro {m}</span>
              <span className="tabular text-sm font-semibold text-zinc-900">{gramos(g[m].total)}</span>
            </div>
            <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-zinc-100" style={{ width: `${Math.max((g[m].total / max) * 100, 8)}%` }}>
              <div className="bg-brand" style={{ width: g[m].total ? `${(g[m].mayoreo / g[m].total) * 100}%` : 0 }} />
              <div className="bg-brand/35" style={{ width: g[m].total ? `${(g[m].menudeo / g[m].total) * 100}%` : 0 }} />
            </div>
            <div className="tabular mt-2 flex gap-4 text-[13px] text-zinc-500">
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-brand" /> Mayoreo {gramos(g[m].mayoreo)}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-brand/35" /> Menudeo {gramos(g[m].menudeo)}
              </span>
            </div>
          </div>
        ))}
        <div className="flex items-baseline justify-between border-t border-zinc-200 pt-3">
          <span className="text-sm font-semibold text-zinc-900">Total</span>
          <span className="tabular text-xl font-semibold tracking-tight text-zinc-900">{gramos(g.total)}</span>
        </div>
      </CardBody>
    </Card>
  );
}

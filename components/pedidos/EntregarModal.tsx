"use client";
import { useState } from "react";
import { dinero, ETIQUETA_PAGO, gramos } from "@/lib/format";
import { charolasActivas, diaAbierto, entregarPedido, pesosActuales, saldoPedido } from "@/lib/store";
import { FORMAS_PAGO, type DemoState, type FormaPago, type Pedido } from "@/lib/types";
import { Button } from "../ui/Button";
import { Field, Segmented, Select } from "../ui/Field";
import { GramosInput } from "../ui/GramosInput";
import { Modal } from "../ui/Modal";
import { useToast } from "../ui/Toast";

export function EntregarModal({ s, pedido, onClose }: { s: DemoState; pedido: Pedido; onClose: () => void }) {
  const toast = useToast();
  const dia = diaAbierto(s);
  const charolas = charolasActivas(s).filter((c) => c.material === pedido.material);
  const pesos = pesosActuales(s);
  const vendedores = s.config.vendedores.filter((v) => v.activo);
  const [comoVenta, setComoVenta] = useState(!!dia);
  const [charolaId, setCharolaId] = useState(charolas[0]?.id ?? "");
  const [peso, setPeso] = useState<number | null>(pedido.gramosAprox || null);
  const [formaPago, setFormaPago] = useState<FormaPago>("efectivo");
  const [vendedorId, setVendedorId] = useState(vendedores[0]?.id ?? "");
  const saldo = saldoPedido(pedido);
  const valido = !comoVenta || (!!charolaId && !!peso && peso > 0);

  const confirmar = () => {
    if (!valido) return;
    entregarPedido(pedido.id, comoVenta && peso ? { charolaId, gramos: peso, formaPago, vendedorId } : null);
    toast({
      title: "Pedido entregado",
      description: comoVenta ? `Venta registrada · saldo cobrado ${dinero(saldo)}` : pedido.cliente,
    });
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Entregar pedido"
      description={`${pedido.cliente} · ${pedido.descripcion}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={confirmar} disabled={!valido}>
            Marcar como entregado
          </Button>
        </>
      }
    >
      <div className="tabular grid grid-cols-3 gap-3 rounded-xl bg-zinc-50 p-4 text-sm">
        <div>
          <p className="text-xs text-zinc-500">Total</p>
          <p className="font-medium text-zinc-900">{dinero(pedido.total)}</p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">Anticipo</p>
          <p className="font-medium text-zinc-900">{dinero(pedido.anticipo)}</p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">Saldo a cobrar</p>
          <p className="font-semibold text-zinc-900">{dinero(saldo)}</p>
        </div>
      </div>

      <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-zinc-200 p-4 has-[:checked]:border-brand/40 has-[:checked]:bg-brand-50/40">
        <input type="checkbox" className="mt-0.5 size-4 accent-[#6d3e91]" checked={comoVenta} disabled={!dia} onChange={(e) => setComoVenta(e.target.checked)} />
        <span>
          <span className="block text-sm font-medium text-zinc-900">Registrar como venta de una charola</span>
          <span className="block text-[13px] text-zinc-500">
            {dia ? "Los gramos salen de la charola y el saldo entra al dinero del día." : "Abre el día para poder registrarlo como venta."}
          </span>
        </span>
      </label>

      {comoVenta && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label={`Charola (oro ${pedido.material})`} htmlFor="e-charola" hint={charolaId ? <span className="tabular">En charola: {gramos(pesos[charolaId] ?? 0)}</span> : undefined}>
            <Select id="e-charola" value={charolaId} onChange={(e) => setCharolaId(e.target.value)}>
              {charolas.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Peso final de la pieza">
            <GramosInput value={peso} onChange={setPeso} className="h-10" ariaLabel="Peso final" />
          </Field>
          <Field label="Vendedor" htmlFor="e-vend">
            <Select id="e-vend" value={vendedorId} onChange={(e) => setVendedorId(e.target.value)}>
              {vendedores.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.nombre}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Pago del saldo">
            <Segmented className="w-full" value={formaPago} onChange={setFormaPago} options={FORMAS_PAGO.map((f) => ({ value: f, label: ETIQUETA_PAGO[f] }))} />
          </Field>
        </div>
      )}
    </Modal>
  );
}

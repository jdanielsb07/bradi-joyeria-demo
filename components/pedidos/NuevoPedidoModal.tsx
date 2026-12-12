"use client";
import { useState } from "react";
import { r2 } from "@/lib/corte";
import { dinero, ETIQUETA_PAGO, isoFecha, sumarDias } from "@/lib/format";
import { crearPedido } from "@/lib/store";
import { FORMAS_PAGO, type FormaPago, type Material } from "@/lib/types";
import { Button } from "../ui/Button";
import { Field, Input, Segmented, Select } from "../ui/Field";
import { GramosInput } from "../ui/GramosInput";
import { Modal } from "../ui/Modal";
import { useToast } from "../ui/Toast";

const dineroOk = (v: string) => /^\d*\.?\d{0,2}$/.test(v);

export function NuevoPedidoModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const toast = useToast();
  const [cliente, setCliente] = useState("");
  const [telefono, setTelefono] = useState("33 5555 ");
  const [descripcion, setDescripcion] = useState("");
  const [material, setMaterial] = useState<Material>("14k");
  const [gramosAprox, setGramosAprox] = useState<number | null>(null);
  const [total, setTotal] = useState("");
  const [anticipo, setAnticipo] = useState("");
  const [formaPago, setFormaPago] = useState<FormaPago>("efectivo");
  const [entrega, setEntrega] = useState(() => sumarDias(isoFecha(new Date()), 7));
  const [intento, setIntento] = useState(false);

  const t = Number(total) || 0;
  const a = Number(anticipo) || 0;
  const valido = cliente.trim() && descripcion.trim() && t > 0 && a <= t && entrega;

  const reset = () => {
    setCliente("");
    setTelefono("33 5555 ");
    setDescripcion("");
    setGramosAprox(null);
    setTotal("");
    setAnticipo("");
    setIntento(false);
  };

  const guardar = () => {
    setIntento(true);
    if (!valido) return;
    crearPedido({ cliente: cliente.trim(), telefono: telefono.trim(), descripcion: descripcion.trim(), material, gramosAprox: gramosAprox ?? 0, total: t, anticipo: a, anticipoFormaPago: formaPago, fechaEntrega: entrega });
    toast({ title: "Pedido creado", description: a > 0 ? `Anticipo de ${dinero(a)} registrado` : undefined });
    reset();
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="Nuevo pedido"
      description="Encargo de un cliente. El anticipo cuenta en el dinero del día de hoy."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={guardar}>Crear pedido</Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Cliente" htmlFor="p-cliente">
          <Input id="p-cliente" value={cliente} onChange={(e) => setCliente(e.target.value)} className={intento && !cliente.trim() ? "border-red-300" : ""} />
        </Field>
        <Field label="Teléfono" htmlFor="p-tel">
          <Input id="p-tel" inputMode="tel" value={telefono} onChange={(e) => setTelefono(e.target.value)} />
        </Field>
        <Field label="Descripción de la pieza" htmlFor="p-desc" className="sm:col-span-2">
          <Input id="p-desc" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} placeholder="Ej. Anillo de compromiso con iniciales" className={intento && !descripcion.trim() ? "border-red-300" : ""} />
        </Field>
        <Field label="Material">
          <Segmented className="w-full" value={material} onChange={setMaterial} options={[{ value: "10k", label: "Oro 10k" }, { value: "14k", label: "Oro 14k" }]} />
        </Field>
        <Field label="Gramos aproximados">
          <GramosInput value={gramosAprox} onChange={setGramosAprox} className="h-10" ariaLabel="Gramos aproximados" />
        </Field>
        <Field label="Total" htmlFor="p-total">
          <Input id="p-total" inputMode="decimal" prefix="$" className={`tabular text-right ${intento && t <= 0 ? "border-red-300" : ""}`} value={total} onChange={(e) => dineroOk(e.target.value) && setTotal(e.target.value)} placeholder="0.00" />
        </Field>
        <Field label="Anticipo" htmlFor="p-anticipo" hint={a > t ? <span className="text-red-600">El anticipo no puede ser mayor al total.</span> : <span className="tabular">Saldo: {dinero(r2(t - a))}</span>}>
          <Input id="p-anticipo" inputMode="decimal" prefix="$" className="tabular text-right" value={anticipo} onChange={(e) => dineroOk(e.target.value) && setAnticipo(e.target.value)} placeholder="0.00" />
        </Field>
        <Field label="Forma de pago del anticipo" htmlFor="p-pago">
          <Select id="p-pago" value={formaPago} onChange={(e) => setFormaPago(e.target.value as FormaPago)}>
            {FORMAS_PAGO.map((f) => (
              <option key={f} value={f}>
                {ETIQUETA_PAGO[f]}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Fecha de entrega" htmlFor="p-entrega">
          <Input id="p-entrega" type="date" value={entrega} onChange={(e) => setEntrega(e.target.value)} />
        </Field>
      </div>
    </Modal>
  );
}

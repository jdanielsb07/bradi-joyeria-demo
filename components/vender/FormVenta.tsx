"use client";
import { ShoppingBag } from "lucide-react";
import { useState } from "react";
import { precioVenta, r2 } from "@/lib/corte";
import { dinero, ETIQUETA_PAGO, gramos } from "@/lib/format";
import { charolasActivas, pesosActuales, registrarVenta } from "@/lib/store";
import { FORMAS_PAGO, type DemoState, type Dia, type FormaPago, type TipoPrecio, type Venta } from "@/lib/types";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Card, CardBody, CardHeader } from "../ui/Card";
import { Field, Input, Segmented, Select } from "../ui/Field";
import { GramosInput } from "../ui/GramosInput";

export function FormVenta({ s, dia, onVenta }: { s: DemoState; dia: Dia; onVenta: (v: Venta, pesoAntes: number) => void }) {
  const charolas = charolasActivas(s);
  const vendedores = s.config.vendedores.filter((v) => v.activo);
  const pesos = pesosActuales(s);

  const [charolaId, setCharolaId] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [peso, setPeso] = useState<number | null>(null);
  const [tipoPrecio, setTipoPrecio] = useState<TipoPrecio>("menudeo");
  const [tipoAjuste, setTipoAjuste] = useState<"hechura" | "descuento">("hechura");
  const [ajuste, setAjuste] = useState("");
  const [vendedorId, setVendedorId] = useState(vendedores[0]?.id ?? "");
  const [formaPago, setFormaPago] = useState<FormaPago>("efectivo");
  const [cliente, setCliente] = useState("");
  const [intento, setIntento] = useState(false);

  const charola = charolas.find((c) => c.id === charolaId);
  const precioGramo = charola ? dia.precios[charola.material][tipoPrecio] : 0;
  const ajusteNum = r2((Number(ajuste) || 0) * (tipoAjuste === "descuento" ? -1 : 1));
  const subtotal = peso ? precioVenta(peso, precioGramo) : 0;
  const total = peso ? precioVenta(peso, precioGramo, ajusteNum) : 0;
  const disponible = charola ? pesos[charola.id] ?? 0 : 0;
  const excede = !!charola && !!peso && peso > disponible;

  const errores = {
    charola: !charola,
    peso: !peso || peso <= 0,
    vendedor: !vendedorId,
  };
  const valido = !errores.charola && !errores.peso && !errores.vendedor && total > 0;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setIntento(true);
    if (!valido || !charola || !peso) return;
    const antes = disponible;
    const v = registrarVenta({ charolaId: charola.id, descripcion, gramos: peso, tipoPrecio, ajuste: ajusteNum, vendedorId, formaPago, cliente });
    if (v) {
      onVenta(v, antes);
      setDescripcion("");
      setPeso(null);
      setAjuste("");
      setCliente("");
      setIntento(false);
    }
  };

  return (
    <Card>
      <CardHeader title="Nueva venta" description="El precio se calcula con el precio del gramo del día." />
      <CardBody>
        <form onSubmit={submit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Charola" htmlFor="charola" hint={charola ? <span className="tabular">Disponible: {gramos(disponible)}</span> : undefined}>
              <Select
                id="charola"
                value={charolaId}
                onChange={(e) => setCharolaId(e.target.value)}
                className={intento && errores.charola ? "border-red-300" : ""}
              >
                <option value="">Selecciona una charola</option>
                {charolas.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Material">
              <div className="flex h-10 items-center">
                {charola ? <Badge tone="brand">Oro {charola.material}</Badge> : <span className="text-sm text-zinc-400">Se fija al elegir la charola</span>}
              </div>
            </Field>
          </div>

          <Field label="Descripción de la pieza" htmlFor="descripcion">
            <Input
              id="descripcion"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder={charola ? `Ej. ${charola.tipoPieza === "Cadenas" ? "Cadena cartier 50 cm" : charola.tipoPieza}` : "Ej. Cadena cartier 50 cm"}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Peso" hint={excede ? <span className="text-amber-700">Es más de lo que hay en la charola.</span> : undefined}>
              <GramosInput value={peso} onChange={setPeso} ariaLabel="Peso en gramos" className={intento && errores.peso ? "h-10 border-red-300" : "h-10"} />
            </Field>
            <Field label="Tipo de venta">
              <Segmented
                className="h-10 w-full"
                value={tipoPrecio}
                onChange={setTipoPrecio}
                options={[
                  { value: "menudeo", label: "Menudeo" },
                  { value: "mayoreo", label: "Mayoreo" },
                ]}
              />
            </Field>
          </div>

          {/* Precio */}
          <div className="rounded-xl border border-zinc-200 bg-zinc-50/60 p-4">
            <div className="tabular flex items-center justify-between text-sm text-zinc-600">
              <span>
                {peso ? gramos(peso) : "0.00 g"} × {dinero(precioGramo)}
                <span className="text-zinc-400"> /g</span>
              </span>
              <span className="text-zinc-900">{dinero(subtotal)}</span>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Segmented
                value={tipoAjuste}
                onChange={setTipoAjuste}
                options={[
                  { value: "hechura", label: "+ Hechura" },
                  { value: "descuento", label: "− Descuento" },
                ]}
              />
              <div className="w-36">
                <Input inputMode="decimal" prefix="$" value={ajuste} onChange={(e) => /^\d*\.?\d{0,2}$/.test(e.target.value) && setAjuste(e.target.value)} placeholder="0.00" className="tabular h-9 text-right" aria-label="Monto de ajuste" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline justify-between border-t border-zinc-200 pt-3">
              <span className="text-sm font-medium text-zinc-700">Total a cobrar</span>
              <span className="tabular text-2xl font-semibold tracking-tight text-zinc-900">{dinero(total)}</span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Vendedor" htmlFor="vendedor">
              <Select id="vendedor" value={vendedorId} onChange={(e) => setVendedorId(e.target.value)}>
                {vendedores.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.nombre}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Cliente (opcional)" htmlFor="cliente">
              <Input id="cliente" value={cliente} onChange={(e) => setCliente(e.target.value)} placeholder="Nombre del cliente" />
            </Field>
          </div>

          <Field label="Forma de pago">
            <Segmented
              className="w-full"
              value={formaPago}
              onChange={setFormaPago}
              options={FORMAS_PAGO.map((f) => ({ value: f, label: ETIQUETA_PAGO[f] }))}
            />
          </Field>

          {intento && !valido && <p className="text-sm text-red-600">Elige la charola y captura el peso para registrar la venta.</p>}

          <Button type="submit" size="lg" className="w-full">
            <ShoppingBag /> Registrar venta {total > 0 && <span className="tabular font-normal opacity-80">· {dinero(total)}</span>}
          </Button>
        </form>
      </CardBody>
    </Card>
  );
}

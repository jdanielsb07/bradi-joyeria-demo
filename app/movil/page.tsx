import { ArrowLeft, Smartphone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  PantallaBienvenida,
  PantallaCorte,
  PantallaHoy,
  PantallaPedidos,
  PantallaResumen,
  PantallaVender,
} from "@/components/movil/Pantallas";
import { Telefono } from "@/components/movil/Telefono";

export const metadata = { title: "Bradi Joyería · App móvil" };

const PANTALLAS = [
  { titulo: "Entrada", nota: "Cada vendedor entra con su usuario.", C: PantallaBienvenida },
  { titulo: "Hoy", nota: "Lo vendido, los gramos y cómo van las charolas, de un vistazo.", C: PantallaHoy },
  { titulo: "Vender", nota: "Una venta en segundos: charola, peso y forma de pago.", C: PantallaVender },
  { titulo: "Corte del día", nota: "Se pesa cada charola y el faltante salta solo.", C: PantallaCorte },
  { titulo: "Pedidos", nota: "Encargos con anticipo, saldo y fecha de entrega.", C: PantallaPedidos },
  { titulo: "Resumen", nota: "La semana y el historial de cortes en el bolsillo.", C: PantallaResumen },
];

export default function Movil() {
  return (
    <div className="min-h-dvh bg-gradient-to-b from-brand-50 via-white to-white">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <Image src="/logo-morado.png" alt="Bradi Joyería" width={1114} height={504} priority className="h-auto w-[120px]" />
        <Link href="/inicio" className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 hover:bg-white">
          <ArrowLeft className="size-4" /> Volver al sistema
        </Link>
      </header>

      <section className="mx-auto max-w-3xl px-6 pt-4 pb-10 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-brand ring-1 ring-brand/15">
          <Smartphone className="size-3.5" /> Propuesta de diseño
        </span>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">Bradi Joyería en el celular</h1>
        <p className="mx-auto mt-3 max-w-xl text-[15px] leading-relaxed text-zinc-500">
          Así se vería la app para el mostrador y para revisar el negocio desde cualquier lugar. Mismos datos, mismo corte por gramos.
        </p>
      </section>

      <div className="flex snap-x snap-mandatory gap-10 overflow-x-auto px-6 pb-14 xl:flex-wrap xl:justify-center xl:overflow-visible">
        {PANTALLAS.map(({ titulo, nota, C }) => (
          <Telefono key={titulo} titulo={titulo} nota={nota}>
            <C />
          </Telefono>
        ))}
      </div>

      <footer className="pb-10 text-center text-xs text-zinc-400">
        Diseño visual con datos de ejemplo · Desarrollado por FullColor Technology
      </footer>
    </div>
  );
}

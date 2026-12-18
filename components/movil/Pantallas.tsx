/**
 * Pantallas de la app móvil de Bradi Joyería. Solo visuales: nada es interactivo
 * y los números son los mismos datos de ejemplo del demo de escritorio.
 */
import {
  AlertTriangle,
  TrendingUp,
  ArrowLeftRight,
  BarChart3,
  Bell,
  CalendarDays,
  Check,
  ChevronRight,
  ClipboardList,
  CreditCard,
  Landmark,
  Phone,
  Plus,
  Scale,
  Search,
  ShoppingBag,
  Sunrise,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { cn } from "../ui/cn";
import { BarraEstado } from "./Telefono";

/* ---------- Piezas comunes ---------- */

type Tab = "inicio" | "vender" | "corte" | "pedidos" | "resumen";

const TABS: { id: Tab; label: string; icon: LucideIcon }[] = [
  { id: "inicio", label: "Hoy", icon: Sunrise },
  { id: "vender", label: "Vender", icon: ShoppingBag },
  { id: "corte", label: "Corte", icon: Scale },
  { id: "pedidos", label: "Pedidos", icon: ClipboardList },
  { id: "resumen", label: "Resumen", icon: BarChart3 },
];

function BarraTabs({ activa }: { activa: Tab }) {
  return (
    <div className="shrink-0 border-t border-zinc-200/80 bg-white/95 px-2 pt-2 pb-6 backdrop-blur">
      <div className="grid grid-cols-5">
        {TABS.map((t) => {
          const Icon = t.icon;
          const on = t.id === activa;
          return (
            <div key={t.id} className={cn("flex flex-col items-center gap-1 text-[10px] font-medium", on ? "text-brand" : "text-zinc-400")}>
              <span className={cn("flex h-7 w-12 items-center justify-center rounded-full", on && "bg-brand-50")}>
                <Icon className="size-[19px]" strokeWidth={on ? 2.25 : 1.75} />
              </span>
              {t.label}
            </div>
          );
        })}
      </div>
      <div className="mx-auto mt-3 h-[5px] w-32 rounded-full bg-zinc-900" />
    </div>
  );
}

function Contenido({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("flex-1 overflow-hidden px-4", className)}>{children}</div>;
}

function Encabezado({ titulo, subtitulo, derecha }: { titulo: string; subtitulo?: string; derecha?: ReactNode }) {
  return (
    <div className="flex items-end justify-between px-4 pt-2 pb-3">
      <div>
        {subtitulo && <p className="text-[12px] font-medium text-zinc-500">{subtitulo}</p>}
        <h2 className="text-[26px] leading-tight font-bold tracking-tight text-zinc-900">{titulo}</h2>
      </div>
      {derecha}
    </div>
  );
}

function Tarjeta({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-2xl bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04)] ring-1 ring-zinc-200/70", className)}>{children}</div>;
}

const ESTADOS = {
  cuadra: "bg-emerald-50 text-emerald-700",
  faltante: "bg-red-50 text-red-700",
  sobrante: "bg-amber-50 text-amber-800",
  pendiente: "bg-amber-50 text-amber-800",
  listo: "bg-sky-50 text-sky-700",
} as const;

const PUNTOS = {
  cuadra: "bg-emerald-500",
  faltante: "bg-red-500",
  sobrante: "bg-amber-500",
  pendiente: "bg-amber-500",
  listo: "bg-sky-500",
} as const;

function Pastilla({ estado, children }: { estado: keyof typeof ESTADOS; children: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold", ESTADOS[estado])}>
      <span className={cn("size-1.5 rounded-full", PUNTOS[estado])} />
      {children}
    </span>
  );
}

function Material({ k }: { k: "10k" | "14k" }) {
  return (
    <span className={cn("rounded-md px-1.5 py-0.5 text-[10px] font-bold", k === "14k" ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-700")}>{k}</span>
  );
}

/* ---------- 1. Hoy ---------- */

const CHAROLAS = [
  { nombre: "Cadenas 10k", k: "10k", actual: "634.20", inicial: 620, pct: 100 },
  { nombre: "Anillos 10k", k: "10k", actual: "177.60", inicial: 185, pct: 96 },
  { nombre: "Aretes 10k", k: "10k", actual: "87.85", inicial: 90, pct: 98 },
  { nombre: "Cadenas 14k", k: "14k", actual: "397.65", inicial: 410, pct: 97 },
  { nombre: "Anillos 14k", k: "14k", actual: "113.95", inicial: 120, pct: 95 },
] as const;

export function PantallaHoy() {
  return (
    <>
      <BarraEstado />
      <div className="flex items-center justify-between px-4 pt-1 pb-2">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-xl bg-brand">
            <Image src="/icono-blanco.png" alt="" width={315} height={342} className="h-5 w-auto" />
          </span>
          <div className="leading-tight">
            <p className="text-[12px] text-zinc-500">Buenos días,</p>
            <p className="text-[15px] font-semibold text-zinc-900">Bradi</p>
          </div>
        </div>
        <span className="relative flex size-9 items-center justify-center rounded-full bg-white ring-1 ring-zinc-200">
          <Bell className="size-[18px] text-zinc-600" />
          <span className="absolute top-2 right-2.5 size-2 rounded-full bg-red-500 ring-2 ring-white" />
        </span>
      </div>
      <Contenido className="space-y-3.5 pt-1">
        {/* Tarjeta del día */}
        <div className="relative overflow-hidden rounded-3xl bg-brand p-4 text-white">
          <div className="absolute -top-10 -right-10 size-36 rounded-full bg-white/10" />
          <div className="absolute -right-4 -bottom-14 size-28 rounded-full bg-white/5" />
          <div className="relative">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-medium">
                <span className="size-1.5 rounded-full bg-emerald-300" /> Día abierto · 10:00
              </span>
              <span className="text-[11px] text-white/70">8 ventas</span>
            </div>
            <p className="mt-3 text-[12px] text-white/70">Vendido hoy</p>
            <p className="tabular text-[32px] leading-tight font-bold tracking-tight">$115,150</p>
            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/15 pt-3 text-[11px]">
              <div>
                <p className="text-white/60">Gramos</p>
                <p className="tabular text-[14px] font-semibold">71.65 g</p>
              </div>
              <div>
                <p className="text-white/60">Oro 10k</p>
                <p className="tabular text-[14px] font-semibold">37.45 g</p>
              </div>
              <div>
                <p className="text-white/60">Oro 14k</p>
                <p className="tabular text-[14px] font-semibold">34.20 g</p>
              </div>
            </div>
          </div>
        </div>

        {/* Accesos rápidos */}
        <div className="grid grid-cols-4 gap-2">
          {[
            { label: "Vender", icon: ShoppingBag, on: true },
            { label: "Entrada", icon: ArrowLeftRight },
            { label: "Pedido", icon: ClipboardList },
            { label: "Corte", icon: Scale },
          ].map((a) => (
            <div key={a.label} className="flex flex-col items-center gap-1.5">
              <span
                className={cn(
                  "flex size-12 items-center justify-center rounded-2xl",
                  a.on ? "bg-brand text-white shadow-lg shadow-brand/30" : "bg-white text-brand ring-1 ring-zinc-200",
                )}
              >
                <a.icon className="size-5" />
              </span>
              <span className="text-[11px] font-medium text-zinc-700">{a.label}</span>
            </div>
          ))}
        </div>

        {/* Precio del gramo */}
        <Tarjeta className="flex items-center justify-between px-3.5 py-3">
          <div>
            <p className="text-[11px] font-medium text-zinc-500">Precio del gramo hoy</p>
            <p className="mt-0.5 text-[12px] text-zinc-500">
              <span className="font-semibold text-zinc-900">10k</span> $1,280 / $1,480 · <span className="font-semibold text-zinc-900">14k</span> $1,780 / $2,050
            </p>
          </div>
          <ChevronRight className="size-4 text-zinc-400" />
        </Tarjeta>

        {/* Charolas */}
        <div>
          <div className="mb-2 flex items-baseline justify-between px-0.5">
            <p className="text-[14px] font-semibold text-zinc-900">Charolas ahora</p>
            <p className="text-[12px] font-medium text-brand">Ver todas</p>
          </div>
          <Tarjeta className="divide-y divide-zinc-100">
            {CHAROLAS.map((c) => (
              <div key={c.nombre} className="flex items-center gap-3 px-3.5 py-2.5">
                <Material k={c.k} />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium text-zinc-900">{c.nombre}</p>
                  <div className="mt-1 h-1 overflow-hidden rounded-full bg-zinc-100">
                    <div className="h-full rounded-full bg-brand/70" style={{ width: `${c.pct}%` }} />
                  </div>
                </div>
                <p className="tabular text-[13px] font-semibold text-zinc-900">{c.actual} g</p>
              </div>
            ))}
          </Tarjeta>
        </div>
      </Contenido>
      <BarraTabs activa="inicio" />
    </>
  );
}

/* ---------- 2. Vender ---------- */

export function PantallaVender() {
  return (
    <>
      <BarraEstado />
      <Encabezado titulo="Nueva venta" subtitulo="Vender" />
      <Contenido className="space-y-3">
        {/* Charola */}
        <div>
          <p className="mb-1.5 px-0.5 text-[12px] font-medium text-zinc-500">Charola</p>
          <div className="flex gap-2 overflow-hidden">
            {["Cadenas 10k", "Anillos 10k", "Aretes 10k", "Cadenas 14k"].map((c, i) => (
              <span
                key={c}
                className={cn(
                  "shrink-0 rounded-full px-3 py-1.5 text-[12px] font-medium",
                  i === 0 ? "bg-brand text-white" : "bg-white text-zinc-700 ring-1 ring-zinc-200",
                )}
              >
                {c}
              </span>
            ))}
          </div>
        </div>

        <Tarjeta className="divide-y divide-zinc-100">
          <div className="px-3.5 py-2.5">
            <p className="text-[11px] font-medium text-zinc-500">Pieza</p>
            <p className="text-[14px] text-zinc-900">Cadena cartier 50 cm</p>
          </div>
          <div className="flex items-center justify-between px-3.5 py-3">
            <div>
              <p className="text-[11px] font-medium text-zinc-500">Peso en báscula</p>
              <p className="tabular text-[30px] leading-none font-bold tracking-tight text-zinc-900">
                8.70<span className="ml-1 text-[16px] font-semibold text-zinc-400">g</span>
              </p>
            </div>
            <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[10.5px] font-semibold text-emerald-700">
              <Scale className="size-3" /> Báscula
            </span>
          </div>
        </Tarjeta>

        {/* Tipo de precio */}
        <div className="grid grid-cols-2 rounded-xl bg-zinc-200/60 p-1 text-[13px] font-semibold">
          <span className="rounded-lg bg-white py-1.5 text-center text-zinc-900 shadow-sm">Mayoreo</span>
          <span className="py-1.5 text-center text-zinc-500">Menudeo</span>
        </div>

        {/* Pago */}
        <div>
          <p className="mb-1.5 px-0.5 text-[12px] font-medium text-zinc-500">Forma de pago</p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { l: "Efectivo", i: Wallet },
              { l: "Tarjeta", i: CreditCard },
              { l: "Transfer.", i: Landmark, on: true },
            ].map((p) => (
              <span
                key={p.l}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-xl py-2 text-[11px] font-medium",
                  p.on ? "bg-brand-50 text-brand ring-2 ring-brand" : "bg-white text-zinc-600 ring-1 ring-zinc-200",
                )}
              >
                <p.i className="size-4" />
                {p.l}
              </span>
            ))}
          </div>
        </div>

        <Tarjeta className="flex items-center justify-between px-3.5 py-2.5">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-full bg-zinc-100 text-[11px] font-semibold text-zinc-600">LU</span>
            <div className="leading-tight">
              <p className="text-[11px] text-zinc-500">Vendedor · Cliente</p>
              <p className="text-[13px] font-medium text-zinc-900">Luis · Joyería La Perla</p>
            </div>
          </div>
          <ChevronRight className="size-4 text-zinc-400" />
        </Tarjeta>
      </Contenido>

      {/* Total y botón */}
      <div className="shrink-0 border-t border-zinc-200/80 bg-white px-4 pt-3 pb-7">
        <div className="mb-2.5 flex items-end justify-between">
          <div>
            <p className="text-[11px] text-zinc-500">8.70 g × $1,280 mayoreo</p>
            <p className="tabular text-[24px] leading-tight font-bold text-zinc-900">$11,136.00</p>
          </div>
          <span className="text-[12px] font-medium text-brand">+ Hechura</span>
        </div>
        <div className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-brand text-[15px] font-semibold text-white shadow-lg shadow-brand/30">
          <Check className="size-[18px]" /> Registrar venta
        </div>
        <div className="mx-auto mt-3 h-[5px] w-32 rounded-full bg-zinc-900" />
      </div>
    </>
  );
}

/* ---------- 3. Corte ---------- */

const CORTE = [
  { nombre: "Cadenas 10k", k: "10k", esperado: "634.20", real: "634.20", dif: "0.00", estado: "cuadra" },
  { nombre: "Anillos 10k", k: "10k", esperado: "177.60", real: "177.60", dif: "0.00", estado: "cuadra" },
  { nombre: "Aretes 10k", k: "10k", esperado: "87.85", real: "87.85", dif: "0.00", estado: "cuadra" },
  { nombre: "Cadenas 14k", k: "14k", esperado: "397.65", real: "397.65", dif: "0.00", estado: "cuadra" },
  { nombre: "Anillos 14k", k: "14k", esperado: "113.95", real: "113.15", dif: "−0.80", estado: "faltante" },
  { nombre: "Esclavas 14k", k: "14k", esperado: "194.20", real: "194.20", dif: "0.00", estado: "cuadra" },
] as const;

export function PantallaCorte() {
  return (
    <>
      <BarraEstado />
      <Encabezado
        titulo="Corte del día"
        subtitulo="Pesa cada charola"
        derecha={<span className="mb-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-700 ring-1 ring-zinc-200">6 / 6</span>}
      />
      <Contenido className="space-y-2.5">
        <div className="flex gap-2.5 rounded-2xl bg-red-50 p-3 ring-1 ring-red-200/70">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-red-600" />
          <p className="text-[12px] leading-snug text-red-800">
            <span className="font-semibold">Anillos 14k</span> tiene un faltante de <span className="font-semibold">0.80 g</span>
          </p>
        </div>

        <div className="space-y-2">
          {CORTE.map((c) => {
            const falta = c.estado === "faltante";
            return (
              <Tarjeta key={c.nombre} className={cn("px-3.5 py-2.5", falta && "ring-2 ring-red-300")}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Material k={c.k} />
                    <p className="text-[13px] font-semibold text-zinc-900">{c.nombre}</p>
                  </div>
                  <Pastilla estado={c.estado}>{falta ? "Faltante" : "Cuadra"}</Pastilla>
                </div>
                <div className="mt-1.5 grid grid-cols-3 text-[11px]">
                  <div>
                    <p className="text-zinc-400">Esperado</p>
                    <p className="tabular font-medium text-zinc-700">{c.esperado} g</p>
                  </div>
                  <div>
                    <p className="text-zinc-400">Peso real</p>
                    <p className="tabular font-semibold text-zinc-900">{c.real} g</p>
                  </div>
                  <div className="text-right">
                    <p className="text-zinc-400">Diferencia</p>
                    <p className={cn("tabular font-semibold", falta ? "text-red-600" : "text-emerald-600")}>{c.dif} g</p>
                  </div>
                </div>
              </Tarjeta>
            );
          })}
        </div>
      </Contenido>
      <div className="shrink-0 border-t border-zinc-200/80 bg-white px-4 pt-3 pb-7">
        <div className="mb-2.5 flex justify-between text-[12px]">
          <span className="text-zinc-500">
            Diferencia total <span className="tabular font-semibold text-red-600">−0.80 g</span>
          </span>
          <span className="text-zinc-500">
            Dinero <span className="tabular font-semibold text-zinc-900">$130,150</span>
          </span>
        </div>
        <div className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-brand text-[15px] font-semibold text-white shadow-lg shadow-brand/30">
          Cerrar día
        </div>
        <div className="mx-auto mt-3 h-[5px] w-32 rounded-full bg-zinc-900" />
      </div>
    </>
  );
}

/* ---------- 4. Pedidos ---------- */

const PEDIDOS = [
  {
    cliente: "Ana Sofía Torres",
    tel: "33 5555 0921",
    pieza: "Esclava con placa y nombre «Valentina»",
    k: "14k",
    gramos: "9.2",
    total: "$19,500",
    saldo: "$11,500",
    pct: 41,
    entrega: "Hoy",
    estado: "listo",
  },
  {
    cliente: "Laura Hernández",
    tel: "33 5555 0142",
    pieza: "Anillo de compromiso con iniciales grabadas",
    k: "14k",
    gramos: "4.5",
    total: "$9,800",
    saldo: "$6,800",
    pct: 31,
    entrega: "Mañana",
    estado: "pendiente",
  },
  {
    cliente: "Roberto Gómez",
    tel: "33 5555 0387",
    pieza: "Cadena cubana 60 cm, 10 mm",
    k: "10k",
    gramos: "28",
    total: "$41,400",
    saldo: "$26,400",
    pct: 36,
    entrega: "En 6 días",
    estado: "pendiente",
  },
] as const;

export function PantallaPedidos() {
  return (
    <>
      <BarraEstado />
      <Encabezado
        titulo="Pedidos"
        subtitulo="3 activos"
        derecha={
          <span className="mb-1 flex size-9 items-center justify-center rounded-full bg-brand text-white shadow-lg shadow-brand/30">
            <Plus className="size-5" />
          </span>
        }
      />
      <Contenido className="space-y-3">
        <div className="flex items-center gap-2 rounded-xl bg-zinc-200/60 px-3 py-2 text-[13px] text-zinc-400">
          <Search className="size-4" /> Buscar cliente
        </div>
        <div className="flex gap-2 text-[12px] font-medium">
          <span className="rounded-full bg-zinc-900 px-3 py-1 text-white">Todos 3</span>
          <span className="rounded-full bg-white px-3 py-1 text-zinc-600 ring-1 ring-zinc-200">Pendientes 2</span>
          <span className="rounded-full bg-white px-3 py-1 text-zinc-600 ring-1 ring-zinc-200">Listos 1</span>
        </div>

        {PEDIDOS.map((p) => (
          <Tarjeta key={p.cliente} className="p-3.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[14px] font-semibold text-zinc-900">{p.cliente}</p>
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-zinc-500">
                  <Phone className="size-3" /> {p.tel}
                </p>
              </div>
              <Pastilla estado={p.estado}>{p.estado === "listo" ? "Listo" : "Pendiente"}</Pastilla>
            </div>
            <p className="mt-2 text-[12.5px] leading-snug text-zinc-700">{p.pieza}</p>
            <div className="mt-2 flex items-center gap-2 text-[11px] text-zinc-500">
              <Material k={p.k} />
              <span>~{p.gramos} g</span>
              <span className="text-zinc-300">·</span>
              <span className={cn("flex items-center gap-1", p.entrega === "Hoy" && "font-semibold text-sky-700")}>
                <CalendarDays className="size-3" /> {p.entrega}
              </span>
            </div>
            <div className="mt-2.5 border-t border-zinc-100 pt-2.5">
              <div className="flex items-baseline justify-between text-[11px]">
                <span className="text-zinc-500">
                  Total <span className="tabular font-medium text-zinc-700">{p.total}</span>
                </span>
                <span className="text-zinc-500">
                  Saldo <span className="tabular text-[13px] font-semibold text-zinc-900">{p.saldo}</span>
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-zinc-100">
                <div className="h-full rounded-full bg-emerald-500" style={{ width: `${p.pct}%` }} />
              </div>
            </div>
          </Tarjeta>
        ))}
      </Contenido>
      <BarraTabs activa="pedidos" />
    </>
  );
}

/* ---------- 5. Resumen ---------- */

const SEMANA = [
  { d: "Sáb", v: 92 },
  { d: "Dom", v: 48 },
  { d: "Lun", v: 74 },
  { d: "Mar", v: 101 },
  { d: "Mié", v: 86 },
  { d: "Jue", v: 97 },
  { d: "Hoy", v: 115, hoy: true },
];

const HISTORIAL = [
  { d: "Ayer", g: "1,634.10 g", dif: "0.00 g", estado: "cuadra" },
  { d: "Hace 2 días", g: "1,612.45 g", dif: "+0.35 g", estado: "sobrante" },
  { d: "Hace 3 días", g: "1,598.80 g", dif: "0.00 g", estado: "cuadra" },
  { d: "Hace 4 días", g: "1,620.30 g", dif: "−0.25 g", estado: "faltante" },
] as const;

export function PantallaResumen() {
  const max = Math.max(...SEMANA.map((s) => s.v));
  return (
    <>
      <BarraEstado />
      <Encabezado titulo="Resumen" subtitulo="Últimos 7 días" />
      <Contenido className="space-y-3">
        <div className="grid grid-cols-2 gap-2.5">
          <Tarjeta className="p-3">
            <p className="text-[11px] text-zinc-500">Ventas de la semana</p>
            <p className="tabular text-[19px] font-bold text-zinc-900">$613k</p>
            <p className="mt-0.5 flex items-center gap-0.5 text-[11px] font-semibold text-emerald-600">
              <TrendingUp className="size-3" /> 12% vs anterior
            </p>
          </Tarjeta>
          <Tarjeta className="p-3">
            <p className="text-[11px] text-zinc-500">Gramos vendidos</p>
            <p className="tabular text-[19px] font-bold text-zinc-900">384.6 g</p>
            <p className="mt-0.5 text-[11px] text-zinc-500">52% oro 14k</p>
          </Tarjeta>
        </div>

        <Tarjeta className="p-3.5">
          <p className="text-[13px] font-semibold text-zinc-900">Ventas por día</p>
          <div className="mt-3 flex h-32 items-end gap-2">
            {SEMANA.map((s) => (
              <div key={s.d} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                <span className={cn("tabular text-[9.5px]", s.hoy ? "font-semibold text-zinc-900" : "text-zinc-400")}>${s.v}k</span>
                <div className={cn("w-full rounded-md", s.hoy ? "bg-brand" : "bg-zinc-200")} style={{ height: `${(s.v / max) * 100}%` }} />
                <span className={cn("text-[10px]", s.hoy ? "font-semibold text-zinc-900" : "text-zinc-500")}>{s.d}</span>
              </div>
            ))}
          </div>
        </Tarjeta>

        <div>
          <p className="mb-2 px-0.5 text-[14px] font-semibold text-zinc-900">Historial de cortes</p>
          <Tarjeta className="divide-y divide-zinc-100">
            {HISTORIAL.map((h) => (
              <div key={h.d} className="flex items-center justify-between px-3.5 py-2.5">
                <div>
                  <p className="text-[13px] font-medium text-zinc-900">{h.d}</p>
                  <p className="tabular text-[11px] text-zinc-500">{h.g} reales</p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "tabular text-[12px] font-semibold",
                      h.estado === "cuadra" ? "text-emerald-600" : h.estado === "faltante" ? "text-red-600" : "text-amber-600",
                    )}
                  >
                    {h.dif}
                  </span>
                  <ChevronRight className="size-4 text-zinc-300" />
                </div>
              </div>
            ))}
          </Tarjeta>
        </div>
      </Contenido>
      <BarraTabs activa="resumen" />
    </>
  );
}

/* ---------- 0. Bienvenida ---------- */

export function PantallaBienvenida() {
  return (
    <div className="relative flex flex-1 flex-col bg-brand">
      <div className="absolute -top-24 -right-24 size-72 rounded-full bg-white/10" />
      <div className="absolute -bottom-32 -left-20 size-80 rounded-full bg-white/5" />
      <BarraEstado oscura />
      <div className="relative flex flex-1 flex-col items-center justify-center px-8">
        <Image src="/logo-blanco.png" alt="Bradi Joyería" width={1114} height={504} className="h-auto w-[190px]" />
        <p className="mt-5 text-center text-[14px] leading-relaxed text-white/75">Ventas, pedidos y corte del día por gramos, desde tu celular.</p>
      </div>
      <div className="relative space-y-3 px-6 pb-8">
        <div className="rounded-2xl bg-white/10 px-4 py-3 ring-1 ring-white/15">
          <p className="text-[11px] text-white/60">Usuario</p>
          <p className="text-[15px] font-medium text-white">Bradi</p>
        </div>
        <div className="rounded-2xl bg-white/10 px-4 py-3 ring-1 ring-white/15">
          <p className="text-[11px] text-white/60">Contraseña</p>
          <p className="text-[15px] tracking-[0.3em] text-white">••••••••</p>
        </div>
        <div className="flex h-12 items-center justify-center rounded-2xl bg-white text-[15px] font-semibold text-brand">Entrar</div>
        <p className="pt-1 text-center text-[11px] text-white/50">Desarrollado por FullColor Technology</p>
        <div className="mx-auto h-[5px] w-32 rounded-full bg-white" />
      </div>
    </div>
  );
}

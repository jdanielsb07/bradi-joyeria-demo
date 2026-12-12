/**
 * Datos de ejemplo del demo (sección 5 del brief).
 * Todo se genera respecto a la fecha de "hoy" para que el demo siempre se vea vigente.
 */
import {
  construirFilasCorte,
  dineroDelDia,
  estadoGeneral,
  gramosVendidos,
  precioVenta,
  r2,
  TOLERANCIA_DEFAULT,
  totalizar,
} from "./corte";
import { isoFecha, sumarDias } from "./format";
import type {
  Charola,
  Corte,
  DemoState,
  Dia,
  EstadoCorte,
  FormaPago,
  Movimiento,
  Pedido,
  PreciosGramo,
  TipoPrecio,
  Venta,
} from "./types";

export const STATE_VERSION = 1;

export const PRECIOS_INICIALES: PreciosGramo = {
  "10k": { mayoreo: 1280, menudeo: 1480 },
  "14k": { mayoreo: 1780, menudeo: 2050 },
};

export const CHAROLAS_INICIALES: Charola[] = [
  { id: "ch-cad10", nombre: "Cadenas 10k", material: "10k", tipoPieza: "Cadenas", archivada: false },
  { id: "ch-ani10", nombre: "Anillos 10k", material: "10k", tipoPieza: "Anillos", archivada: false },
  { id: "ch-are10", nombre: "Aretes 10k", material: "10k", tipoPieza: "Aretes", archivada: false },
  { id: "ch-cad14", nombre: "Cadenas 14k", material: "14k", tipoPieza: "Cadenas", archivada: false },
  { id: "ch-ani14", nombre: "Anillos 14k", material: "14k", tipoPieza: "Anillos", archivada: false },
  { id: "ch-esc14", nombre: "Esclavas 14k", material: "14k", tipoPieza: "Esclavas", archivada: false },
];

export const PESOS_INICIALES_HOY: Record<string, number> = {
  "ch-cad10": 620,
  "ch-ani10": 185,
  "ch-are10": 90,
  "ch-cad14": 410,
  "ch-ani14": 120,
  "ch-esc14": 210,
};

const VENDEDORES = [
  { id: "v-bradi", nombre: "Bradi", activo: true },
  { id: "v-karla", nombre: "Karla", activo: true },
  { id: "v-luis", nombre: "Luis", activo: true },
];

const material = (charolaId: string) => CHAROLAS_INICIALES.find((c) => c.id === charolaId)!.material;

function at(fecha: string, hhmm: string): string {
  const [y, m, d] = fecha.split("-").map(Number);
  const [h, min] = hhmm.split(":").map(Number);
  return new Date(y, m - 1, d, h, min).toISOString();
}

interface VentaSpec {
  hora: string;
  charolaId: string;
  descripcion: string;
  gramos: number;
  tipoPrecio: TipoPrecio;
  ajuste?: number;
  vendedorId: string;
  formaPago: FormaPago;
  cliente?: string;
}

function crearVenta(id: string, dia: Dia, s: VentaSpec): Venta {
  const mat = material(s.charolaId);
  const precioGramo = dia.precios[mat][s.tipoPrecio];
  const total = precioVenta(s.gramos, precioGramo, s.ajuste ?? 0);
  return {
    id,
    diaId: dia.id,
    fechaHora: at(dia.fecha, s.hora),
    charolaId: s.charolaId,
    material: mat,
    descripcion: s.descripcion,
    gramos: s.gramos,
    tipoPrecio: s.tipoPrecio,
    precioGramo,
    ajuste: s.ajuste ?? 0,
    total,
    cobrado: total,
    formaPago: s.formaPago,
    vendedorId: s.vendedorId,
    cliente: s.cliente,
    cancelada: false,
  };
}

/** Las 8 ventas de hoy. Incluye: Cadena 10k, 8.70 g, mayoreo = $11,136. */
const VENTAS_HOY: VentaSpec[] = [
  { hora: "10:18", charolaId: "ch-cad10", descripcion: "Cadena cartier 50 cm", gramos: 8.7, tipoPrecio: "mayoreo", vendedorId: "v-luis", formaPago: "transferencia", cliente: "Joyería La Perla" },
  { hora: "10:42", charolaId: "ch-ani14", descripcion: "Anillo solitario", gramos: 3.4, tipoPrecio: "menudeo", vendedorId: "v-karla", formaPago: "tarjeta", cliente: "Mariana López" },
  { hora: "11:05", charolaId: "ch-cad14", descripcion: "Cadena torzal 45 cm", gramos: 12.35, tipoPrecio: "menudeo", vendedorId: "v-bradi", formaPago: "efectivo" },
  { hora: "11:31", charolaId: "ch-are10", descripcion: "Arracadas medianas", gramos: 2.15, tipoPrecio: "menudeo", vendedorId: "v-karla", formaPago: "efectivo" },
  { hora: "12:10", charolaId: "ch-esc14", descripcion: "Esclava barbada", gramos: 15.8, tipoPrecio: "mayoreo", vendedorId: "v-luis", formaPago: "transferencia", cliente: "Oro Fino del Centro" },
  { hora: "12:47", charolaId: "ch-ani10", descripcion: "Anillo de compromiso", gramos: 4.2, tipoPrecio: "menudeo", ajuste: 300, vendedorId: "v-bradi", formaPago: "tarjeta", cliente: "Jorge Ramírez" },
  { hora: "13:20", charolaId: "ch-cad10", descripcion: "Cadena fígaro 60 cm", gramos: 22.4, tipoPrecio: "mayoreo", vendedorId: "v-bradi", formaPago: "efectivo", cliente: "Joyería La Perla" },
  { hora: "13:52", charolaId: "ch-ani14", descripcion: "Churumbela", gramos: 2.65, tipoPrecio: "menudeo", ajuste: -200, vendedorId: "v-karla", formaPago: "efectivo" },
];

/* ---------- Historial: generador determinista ---------- */

function prng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const PIEZAS: Record<string, { nombres: string[]; min: number; max: number }> = {
  "ch-cad10": { nombres: ["Cadena cartier 50 cm", "Cadena fígaro 60 cm", "Cadena rolo 45 cm", "Cadena gucci 55 cm"], min: 5, max: 25 },
  "ch-ani10": { nombres: ["Anillo liso", "Anillo de graduación", "Anillo con circonia"], min: 2, max: 6 },
  "ch-are10": { nombres: ["Arracadas chicas", "Broqueles", "Aretes de gota"], min: 1, max: 3 },
  "ch-cad14": { nombres: ["Cadena torzal 45 cm", "Cadena cubana 50 cm", "Cadena singapur 45 cm"], min: 5, max: 25 },
  "ch-ani14": { nombres: ["Anillo solitario", "Churumbela", "Anillo de compromiso"], min: 2, max: 6 },
  "ch-esc14": { nombres: ["Esclava barbada", "Esclava tejida", "Esclava con placa"], min: 8, max: 20 },
};

/** Diferencias reales de los días pasados (offset por día, desde ayer hacia atrás). */
const DIFERENCIAS_HISTORIAL: Record<number, Record<string, number>> = {
  1: {},
  2: { "ch-are10": -0.3 }, // faltante pequeño
  3: { "ch-cad10": 0.05 },
  4: { "ch-cad14": 0.25 }, // sobrante
  5: {},
  6: { "ch-ani10": -0.04 },
};

function generarHistorial(hoy: string) {
  const rand = prng(20261212);
  const vendedores = VENDEDORES.map((v) => v.id);
  const pagos: FormaPago[] = ["efectivo", "efectivo", "tarjeta", "transferencia"];
  const dias: Dia[] = [];
  const ventas: Venta[] = [];
  const movimientos: Movimiento[] = [];
  const cortes: Corte[] = [];

  // Se construye hacia atrás: el peso real al cierre de ayer = peso inicial de hoy.
  let realesCierre: Record<string, number> = { ...PESOS_INICIALES_HOY };

  for (let k = 1; k <= 6; k++) {
    const fecha = sumarDias(hoy, -k);
    const dia: Dia = {
      id: `dia-${fecha}`,
      fecha,
      abiertoEn: at(fecha, "10:00"),
      pesosIniciales: {},
      precios: PRECIOS_INICIALES,
      estado: "cerrado",
    };
    const ventasDia: Venta[] = [];
    const numVentas = 6 + Math.floor(rand() * 7);
    for (let i = 0; i < numVentas; i++) {
      const charolaId = CHAROLAS_INICIALES[Math.floor(rand() * CHAROLAS_INICIALES.length)].id;
      const p = PIEZAS[charolaId];
      const gramos = r2(p.min + rand() * (p.max - p.min));
      const minutos = 10 * 60 + 15 + Math.floor((i / numVentas) * 8 * 60 + rand() * 30);
      ventasDia.push(
        crearVenta(`vh-${fecha}-${i}`, dia, {
          hora: `${Math.floor(minutos / 60)}:${String(minutos % 60).padStart(2, "0")}`,
          charolaId,
          descripcion: p.nombres[Math.floor(rand() * p.nombres.length)],
          gramos,
          tipoPrecio: rand() < 0.4 ? "mayoreo" : "menudeo",
          vendedorId: vendedores[Math.floor(rand() * vendedores.length)],
          formaPago: pagos[Math.floor(rand() * pagos.length)],
        }),
      );
    }
    const movsDia: Movimiento[] = [];
    if (k === 3) {
      movsDia.push({ id: `mh-${fecha}-1`, diaId: dia.id, fechaHora: at(fecha, "11:30"), tipo: "entrada", motivo: "proveedor", charolaId: "ch-cad14", gramos: 38.5, nota: "Proveedor Guadalajara" });
    }
    if (k === 5) {
      movsDia.push({ id: `mh-${fecha}-1`, diaId: dia.id, fechaHora: at(fecha, "16:00"), tipo: "salida", motivo: "taller", charolaId: "ch-esc14", gramos: 6.1, nota: "Soldar broche" });
    }

    // Peso inicial = esperado − entradas + vendido + salidas, con esperado = real − diferencia
    const pesosIniciales: Record<string, number> = {};
    for (const c of CHAROLAS_INICIALES) {
      const diferencia = DIFERENCIAS_HISTORIAL[k][c.id] ?? 0;
      const esperado = r2(realesCierre[c.id] - diferencia);
      const vend = ventasDia.filter((v) => v.charolaId === c.id).reduce((s, v) => s + v.gramos, 0);
      const ent = movsDia.filter((m) => m.charolaId === c.id && m.tipo === "entrada").reduce((s, m) => s + m.gramos, 0);
      const sal = movsDia.filter((m) => m.charolaId === c.id && m.tipo === "salida").reduce((s, m) => s + m.gramos, 0);
      pesosIniciales[c.id] = r2(esperado - ent + vend + sal);
    }
    dia.pesosIniciales = pesosIniciales;

    const filas = construirFilasCorte({
      charolas: CHAROLAS_INICIALES,
      pesosIniciales,
      ventas: ventasDia,
      movimientos: movsDia,
      pesosReales: realesCierre,
      tolerancia: TOLERANCIA_DEFAULT,
    });
    cortes.push({
      id: `corte-${fecha}`,
      diaId: dia.id,
      fecha,
      cerradoEn: at(fecha, "19:" + String(5 + k * 3).padStart(2, "0")),
      tolerancia: TOLERANCIA_DEFAULT,
      filas,
      totales: totalizar(filas),
      estado: estadoGeneral(filas) as EstadoCorte,
      dinero: dineroDelDia(ventasDia, [], fecha),
      gramosVendidos: gramosVendidos(ventasDia),
      numVentas: ventasDia.length,
    });
    dias.push(dia);
    ventas.push(...ventasDia);
    movimientos.push(...movsDia);
    realesCierre = pesosIniciales;
  }

  return { dias: dias.reverse(), ventas, movimientos, cortes: cortes.reverse() };
}

export function crearDatosDeEjemplo(ahora: Date = new Date()): DemoState {
  const hoy = isoFecha(ahora);
  const historial = generarHistorial(hoy);

  const diaHoy: Dia = {
    id: `dia-${hoy}`,
    fecha: hoy,
    abiertoEn: at(hoy, "10:00"),
    pesosIniciales: { ...PESOS_INICIALES_HOY },
    precios: PRECIOS_INICIALES,
    estado: "abierto",
  };

  const ventasHoy = VENTAS_HOY.map((s, i) => crearVenta(`v-${hoy}-${i + 1}`, diaHoy, s));

  const movimientosHoy: Movimiento[] = [
    { id: `m-${hoy}-1`, diaId: diaHoy.id, fechaHora: at(hoy, "10:35"), tipo: "entrada", motivo: "proveedor", charolaId: "ch-cad10", gramos: 45.3, nota: "Mercancía de proveedor" },
    { id: `m-${hoy}-2`, diaId: diaHoy.id, fechaHora: at(hoy, "12:25"), tipo: "salida", motivo: "taller", charolaId: "ch-ani10", gramos: 3.2, nota: "Ajuste de talla" },
  ];

  const pedidos: Pedido[] = [
    {
      id: "p-1",
      cliente: "Laura Hernández",
      telefono: "33 5555 0142",
      descripcion: "Anillo de compromiso con iniciales grabadas",
      material: "14k",
      gramosAprox: 4.5,
      total: 9800,
      anticipo: 3000,
      anticipoFormaPago: "efectivo",
      anticipoFecha: sumarDias(hoy, -4),
      fechaEntrega: sumarDias(hoy, 1),
      estado: "pendiente",
      creadoEn: at(sumarDias(hoy, -4), "12:00"),
    },
    {
      id: "p-2",
      cliente: "Roberto Gómez",
      telefono: "33 5555 0387",
      descripcion: "Cadena cubana 60 cm, 10 mm",
      material: "10k",
      gramosAprox: 28,
      total: 41400,
      anticipo: 15000,
      anticipoFormaPago: "transferencia",
      anticipoFecha: hoy,
      fechaEntrega: sumarDias(hoy, 6),
      estado: "pendiente",
      creadoEn: at(hoy, "11:15"),
    },
    {
      id: "p-3",
      cliente: "Ana Sofía Torres",
      telefono: "33 5555 0921",
      descripcion: "Esclava con placa y nombre «Valentina»",
      material: "14k",
      gramosAprox: 9.2,
      total: 19500,
      anticipo: 8000,
      anticipoFormaPago: "tarjeta",
      anticipoFecha: sumarDias(hoy, -6),
      fechaEntrega: hoy,
      estado: "listo",
      creadoEn: at(sumarDias(hoy, -6), "17:40"),
    },
  ];

  return {
    version: STATE_VERSION,
    charolas: CHAROLAS_INICIALES.map((c) => ({ ...c })),
    config: { tolerancia: TOLERANCIA_DEFAULT, vendedores: VENDEDORES.map((v) => ({ ...v })) },
    dias: [...historial.dias, diaHoy],
    ventas: [...historial.ventas, ...ventasHoy],
    movimientos: [...historial.movimientos, ...movimientosHoy],
    pedidos,
    cortes: historial.cortes,
    pesosReales: {},
    preciosBase: PRECIOS_INICIALES,
  };
}

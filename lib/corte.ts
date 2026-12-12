/**
 * Lógica del corte del día. Funciones puras, sin acceso a datos ni a React.
 *
 *   Esperado   = Peso inicial + Entradas − Vendido − Salidas
 *   Diferencia = Peso real − Esperado
 */
import type {
  Charola,
  DineroDia,
  EstadoCorte,
  FilaCorte,
  GramosVendidos,
  Material,
  Movimiento,
  Pedido,
  TotalesCorte,
  Venta,
} from "./types";

export const TOLERANCIA_DEFAULT = 0.1;

/** Redondea a 2 decimales evitando errores de punto flotante. */
export function r2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function calcularEsperado(inicial: number, entradas: number, vendido: number, salidas: number): number {
  return r2(inicial + entradas - vendido - salidas);
}

export function calcularDiferencia(real: number, esperado: number): number {
  return r2(real - esperado);
}

export function estadoCorte(diferencia: number, tolerancia: number = TOLERANCIA_DEFAULT): EstadoCorte {
  const d = r2(diferencia);
  const t = r2(tolerancia);
  if (Math.abs(d) <= t + 1e-9) return "cuadra";
  return d < 0 ? "faltante" : "sobrante";
}

export interface EntradaCorte {
  charolas: Charola[];
  pesosIniciales: Record<string, number>;
  ventas: Venta[];
  movimientos: Movimiento[];
  pesosReales: Record<string, number | null | undefined>;
  tolerancia: number;
}

/** Charolas que entran al corte: activas o con peso inicial en el día. */
export function charolasDelCorte(charolas: Charola[], pesosIniciales: Record<string, number>): Charola[] {
  return charolas.filter((c) => !c.archivada || pesosIniciales[c.id] !== undefined);
}

export function construirFilasCorte(e: EntradaCorte): FilaCorte[] {
  return charolasDelCorte(e.charolas, e.pesosIniciales).map((c) => {
    const inicial = r2(e.pesosIniciales[c.id] ?? 0);
    const vendido = r2(
      e.ventas.filter((v) => v.charolaId === c.id && !v.cancelada).reduce((s, v) => s + v.gramos, 0),
    );
    const movs = e.movimientos.filter((m) => m.charolaId === c.id);
    const entradas = r2(movs.filter((m) => m.tipo === "entrada").reduce((s, m) => s + m.gramos, 0));
    const salidas = r2(movs.filter((m) => m.tipo === "salida").reduce((s, m) => s + m.gramos, 0));
    const esperado = calcularEsperado(inicial, entradas, vendido, salidas);
    const realRaw = e.pesosReales[c.id];
    const real = realRaw === null || realRaw === undefined || Number.isNaN(realRaw) ? null : r2(realRaw);
    const diferencia = real === null ? null : calcularDiferencia(real, esperado);
    return {
      charolaId: c.id,
      nombre: c.nombre,
      material: c.material,
      inicial,
      entradas,
      vendido,
      salidas,
      esperado,
      real,
      diferencia,
      estado: diferencia === null ? "pendiente" : estadoCorte(diferencia, e.tolerancia),
    };
  });
}

/** Peso actual en charola (lo que debería haber ahora mismo). */
export function pesoActual(fila: Pick<FilaCorte, "esperado">): number {
  return fila.esperado;
}

export function totalizar(filas: FilaCorte[]): TotalesCorte {
  const suma = (k: "inicial" | "entradas" | "vendido" | "salidas" | "esperado") =>
    r2(filas.reduce((s, f) => s + f[k], 0));
  const completos = filas.length > 0 && filas.every((f) => f.real !== null);
  const real = completos ? r2(filas.reduce((s, f) => s + (f.real ?? 0), 0)) : null;
  const esperado = suma("esperado");
  return {
    inicial: suma("inicial"),
    entradas: suma("entradas"),
    vendido: suma("vendido"),
    salidas: suma("salidas"),
    esperado,
    real,
    diferencia: real === null ? null : calcularDiferencia(real, esperado),
  };
}

export function totalesPorMaterial(filas: FilaCorte[]): Record<Material, TotalesCorte> {
  return {
    "10k": totalizar(filas.filter((f) => f.material === "10k")),
    "14k": totalizar(filas.filter((f) => f.material === "14k")),
  };
}

/** Estado general del día: faltante si alguna charola falta, si no sobrante, si no cuadra. */
export function estadoGeneral(filas: FilaCorte[]): EstadoCorte | "pendiente" {
  if (filas.some((f) => f.estado === "pendiente")) return "pendiente";
  if (filas.some((f) => f.estado === "faltante")) return "faltante";
  if (filas.some((f) => f.estado === "sobrante")) return "sobrante";
  return "cuadra";
}

export function faltantes(filas: FilaCorte[]): FilaCorte[] {
  return filas.filter((f) => f.estado === "faltante");
}

/** Dinero recibido en el día: ventas por forma de pago + anticipos de pedidos recibidos ese día. */
export function dineroDelDia(ventas: Venta[], pedidos: Pedido[], fecha: string): DineroDia {
  const r: DineroDia = { efectivo: 0, tarjeta: 0, transferencia: 0, ventas: 0, anticipos: 0, total: 0 };
  for (const v of ventas) {
    if (v.cancelada) continue;
    r[v.formaPago] = r2(r[v.formaPago] + v.cobrado);
    r.ventas = r2(r.ventas + v.cobrado);
  }
  for (const p of pedidos) {
    if (p.anticipoFecha === fecha && p.anticipo > 0) r.anticipos = r2(r.anticipos + p.anticipo);
  }
  r.total = r2(r.ventas + r.anticipos);
  return r;
}

export function gramosVendidos(ventas: Venta[]): GramosVendidos {
  const g: GramosVendidos = {
    "10k": { mayoreo: 0, menudeo: 0, total: 0 },
    "14k": { mayoreo: 0, menudeo: 0, total: 0 },
    total: 0,
  };
  for (const v of ventas) {
    if (v.cancelada) continue;
    g[v.material][v.tipoPrecio] = r2(g[v.material][v.tipoPrecio] + v.gramos);
    g[v.material].total = r2(g[v.material].total + v.gramos);
    g.total = r2(g.total + v.gramos);
  }
  return g;
}

/** Precio de una venta: gramos × precio del gramo + ajuste. */
export function precioVenta(gramos: number, precioGramo: number, ajuste = 0): number {
  return r2(gramos * precioGramo + ajuste);
}

export const NOMBRE_CHAROLA_FALTANTE_EJEMPLO = "Anillos 14k";
export const FALTANTE_EJEMPLO = -0.8;

/** Pesos reales de ejemplo: todos iguales al esperado excepto Anillos 14k (−0.80 g). */
export function pesosDeEjemplo(filas: FilaCorte[]): Record<string, number> {
  const r: Record<string, number> = {};
  for (const f of filas) {
    r[f.charolaId] = f.nombre === NOMBRE_CHAROLA_FALTANTE_EJEMPLO ? r2(f.esperado + FALTANTE_EJEMPLO) : f.esperado;
  }
  return r;
}

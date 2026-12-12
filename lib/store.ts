/**
 * Capa de datos única del demo. Hoy persiste en localStorage; para el proyecto
 * contratado se reemplaza el interior de estas funciones por llamadas a la API
 * (MongoDB) sin tocar las pantallas.
 */
import {
  construirFilasCorte,
  dineroDelDia,
  estadoGeneral,
  gramosVendidos,
  precioVenta,
  r2,
  totalizar,
} from "./corte";
import { isoFecha, sumarDias } from "./format";
import { crearDatosDeEjemplo, STATE_VERSION } from "./seed";
import type {
  Charola,
  Corte,
  DemoState,
  Dia,
  EstadoCorte,
  EstadoPedido,
  FilaCorte,
  FormaPago,
  Material,
  Movimiento,
  MotivoMovimiento,
  Pedido,
  PreciosGramo,
  TipoMovimiento,
  TipoPrecio,
  Venta,
} from "./types";

const STORAGE_KEY = "bradi-joyeria-demo";

let state: DemoState | null = null;
const listeners = new Set<() => void>();

function uid(prefijo: string): string {
  return `${prefijo}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

function cargar(): DemoState {
  if (typeof window === "undefined") return crearDatosDeEjemplo();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState;
      if (parsed.version === STATE_VERSION) return parsed;
    }
  } catch {
    /* datos corruptos: se recargan los de ejemplo */
  }
  const seed = crearDatosDeEjemplo();
  guardar(seed);
  return seed;
}

function guardar(s: DemoState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* sin espacio: el demo sigue funcionando en memoria */
  }
}

function set(updater: (s: DemoState) => DemoState) {
  state = updater(getState());
  guardar(state);
  listeners.forEach((l) => l());
}

/* ---------- Suscripción (para useSyncExternalStore) ---------- */

export function getState(): DemoState {
  if (!state) state = cargar();
  return state;
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      state = cargar();
      listeners.forEach((l) => l());
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/* ---------- Selectores ---------- */

export function diaAbierto(s: DemoState): Dia | undefined {
  return s.dias.find((d) => d.estado === "abierto");
}

export function ultimoDia(s: DemoState): Dia | undefined {
  return s.dias[s.dias.length - 1];
}

/** Fecha del siguiente día a abrir: hoy, o el día después del último cerrado. */
export function proximaFecha(s: DemoState): string {
  const hoy = isoFecha(new Date());
  const ultimo = ultimoDia(s);
  if (!ultimo) return hoy;
  const siguiente = sumarDias(ultimo.fecha, 1);
  return siguiente > hoy ? siguiente : hoy;
}

/** Pesos con los que se propone abrir el siguiente día (reales del último corte). */
export function pesosPropuestos(s: DemoState): Record<string, number> {
  const ultimoCorte = s.cortes[s.cortes.length - 1];
  const r: Record<string, number> = {};
  for (const c of s.charolas.filter((c) => !c.archivada)) {
    const f = ultimoCorte?.filas.find((f) => f.charolaId === c.id);
    r[c.id] = f?.real ?? 0;
  }
  return r;
}

export function ventasDelDia(s: DemoState, diaId: string): Venta[] {
  return s.ventas.filter((v) => v.diaId === diaId);
}

export function movimientosDelDia(s: DemoState, diaId: string): Movimiento[] {
  return s.movimientos.filter((m) => m.diaId === diaId);
}

export function filasCorteDia(s: DemoState, dia: Dia, pesosReales: Record<string, number | null> = {}): FilaCorte[] {
  return construirFilasCorte({
    charolas: s.charolas,
    pesosIniciales: dia.pesosIniciales,
    ventas: ventasDelDia(s, dia.id),
    movimientos: movimientosDelDia(s, dia.id),
    pesosReales,
    tolerancia: s.config.tolerancia,
  });
}

/** Peso actual (esperado en este momento) de cada charola del día abierto. */
export function pesosActuales(s: DemoState): Record<string, number> {
  const dia = diaAbierto(s);
  if (!dia) return {};
  return Object.fromEntries(filasCorteDia(s, dia).map((f) => [f.charolaId, f.esperado]));
}

export function charolasActivas(s: DemoState): Charola[] {
  return s.charolas.filter((c) => !c.archivada);
}

export function nombreVendedor(s: DemoState, id: string): string {
  return s.config.vendedores.find((v) => v.id === id)?.nombre ?? "—";
}

export function nombreCharola(s: DemoState, id: string): string {
  return s.charolas.find((c) => c.id === id)?.nombre ?? "—";
}

export function saldoPedido(p: Pedido): number {
  return r2(p.total - p.anticipo);
}

/* ---------- Día ---------- */

export function abrirDia(pesosIniciales: Record<string, number>, precios: PreciosGramo) {
  set((s) => {
    if (diaAbierto(s)) return s;
    const fecha = proximaFecha(s);
    const dia: Dia = {
      id: `dia-${fecha}-${Date.now().toString(36)}`,
      fecha,
      abiertoEn: new Date().toISOString(),
      pesosIniciales: Object.fromEntries(Object.entries(pesosIniciales).map(([k, v]) => [k, r2(v)])),
      precios,
      estado: "abierto",
    };
    return { ...s, dias: [...s.dias, dia], pesosReales: {}, preciosBase: precios };
  });
}

export function actualizarPrecios(precios: PreciosGramo) {
  set((s) => ({
    ...s,
    preciosBase: precios,
    dias: s.dias.map((d) => (d.estado === "abierto" ? { ...d, precios } : d)),
  }));
}

/* ---------- Ventas ---------- */

export interface NuevaVenta {
  charolaId: string;
  descripcion: string;
  gramos: number;
  tipoPrecio: TipoPrecio;
  ajuste: number;
  vendedorId: string;
  formaPago: FormaPago;
  cliente?: string;
}

export function registrarVenta(input: NuevaVenta, extra?: Partial<Venta>): Venta | null {
  const s = getState();
  const dia = diaAbierto(s);
  const charola = s.charolas.find((c) => c.id === input.charolaId);
  if (!dia || !charola) return null;
  const precioGramo = dia.precios[charola.material][input.tipoPrecio];
  const total = precioVenta(input.gramos, precioGramo, input.ajuste);
  const venta: Venta = {
    id: uid("v"),
    diaId: dia.id,
    fechaHora: new Date().toISOString(),
    charolaId: charola.id,
    material: charola.material,
    descripcion: input.descripcion.trim() || charola.tipoPieza,
    gramos: r2(input.gramos),
    tipoPrecio: input.tipoPrecio,
    precioGramo,
    ajuste: r2(input.ajuste),
    total,
    cobrado: total,
    formaPago: input.formaPago,
    vendedorId: input.vendedorId,
    cliente: input.cliente?.trim() || undefined,
    cancelada: false,
    ...extra,
  };
  set((st) => ({ ...st, ventas: [...st.ventas, venta] }));
  return venta;
}

export function cancelarVenta(id: string) {
  set((s) => {
    const venta = s.ventas.find((v) => v.id === id);
    return {
      ...s,
      ventas: s.ventas.map((v) => (v.id === id ? { ...v, cancelada: true } : v)),
      // Si venía de un pedido, el pedido regresa a "Listo"
      pedidos: venta?.pedidoId
        ? s.pedidos.map((p) => (p.id === venta.pedidoId ? { ...p, estado: "listo", ventaId: undefined } : p))
        : s.pedidos,
    };
  });
}

/* ---------- Movimientos ---------- */

export interface NuevoMovimiento {
  tipo: TipoMovimiento;
  motivo: MotivoMovimiento;
  charolaId: string;
  gramos: number;
  nota?: string;
}

export function registrarMovimiento(input: NuevoMovimiento): Movimiento | null {
  const dia = diaAbierto(getState());
  if (!dia) return null;
  const mov: Movimiento = {
    id: uid("m"),
    diaId: dia.id,
    fechaHora: new Date().toISOString(),
    ...input,
    gramos: r2(input.gramos),
    nota: input.nota?.trim() || undefined,
  };
  set((s) => ({ ...s, movimientos: [...s.movimientos, mov] }));
  return mov;
}

export function eliminarMovimiento(id: string) {
  set((s) => ({ ...s, movimientos: s.movimientos.filter((m) => m.id !== id) }));
}

/* ---------- Pedidos ---------- */

export interface NuevoPedido {
  cliente: string;
  telefono: string;
  descripcion: string;
  material: Material;
  gramosAprox: number;
  total: number;
  anticipo: number;
  anticipoFormaPago: FormaPago;
  fechaEntrega: string;
}

export function crearPedido(input: NuevoPedido): Pedido {
  const s = getState();
  const fecha = diaAbierto(s)?.fecha ?? isoFecha(new Date());
  const pedido: Pedido = {
    id: uid("p"),
    ...input,
    anticipoFecha: fecha,
    estado: "pendiente",
    creadoEn: new Date().toISOString(),
  };
  set((st) => ({ ...st, pedidos: [pedido, ...st.pedidos] }));
  return pedido;
}

export function cambiarEstadoPedido(id: string, estado: EstadoPedido) {
  set((s) => ({ ...s, pedidos: s.pedidos.map((p) => (p.id === id ? { ...p, estado } : p)) }));
}

export interface EntregaPedido {
  charolaId: string;
  gramos: number;
  vendedorId: string;
  formaPago: FormaPago;
}

/** Marca el pedido como entregado y lo registra como venta de una charola; el saldo es lo cobrado. */
export function entregarPedido(id: string, entrega: EntregaPedido | null): Venta | null {
  const s = getState();
  const pedido = s.pedidos.find((p) => p.id === id);
  if (!pedido) return null;
  let venta: Venta | null = null;
  if (entrega) {
    const dia = diaAbierto(s);
    const charola = s.charolas.find((c) => c.id === entrega.charolaId);
    if (!dia || !charola) return null;
    const precioGramo = dia.precios[charola.material].menudeo;
    venta = registrarVenta(
      {
        charolaId: charola.id,
        descripcion: `Pedido: ${pedido.descripcion}`,
        gramos: entrega.gramos,
        tipoPrecio: "menudeo",
        ajuste: r2(pedido.total - entrega.gramos * precioGramo),
        vendedorId: entrega.vendedorId,
        formaPago: entrega.formaPago,
        cliente: pedido.cliente,
      },
      { total: pedido.total, cobrado: saldoPedido(pedido), pedidoId: pedido.id },
    );
  }
  set((st) => ({
    ...st,
    pedidos: st.pedidos.map((p) => (p.id === id ? { ...p, estado: "entregado", ventaId: venta?.id } : p)),
  }));
  return venta;
}

/* ---------- Corte ---------- */

export function setPesoReal(charolaId: string, valor: number | null) {
  set((s) => ({ ...s, pesosReales: { ...s.pesosReales, [charolaId]: valor } }));
}

export function setPesosReales(pesos: Record<string, number | null>) {
  set((s) => ({ ...s, pesosReales: pesos }));
}

export function cerrarDia(): Corte | null {
  const s = getState();
  const dia = diaAbierto(s);
  if (!dia) return null;
  const filas = filasCorteDia(s, dia, s.pesosReales);
  if (filas.some((f) => f.real === null)) return null;
  const ventas = ventasDelDia(s, dia.id);
  const corte: Corte = {
    id: uid("corte"),
    diaId: dia.id,
    fecha: dia.fecha,
    cerradoEn: new Date().toISOString(),
    tolerancia: s.config.tolerancia,
    filas,
    totales: totalizar(filas),
    estado: estadoGeneral(filas) as EstadoCorte,
    dinero: dineroDelDia(ventas, s.pedidos, dia.fecha),
    gramosVendidos: gramosVendidos(ventas),
    numVentas: ventas.filter((v) => !v.cancelada).length,
  };
  set((st) => ({
    ...st,
    cortes: [...st.cortes, corte],
    dias: st.dias.map((d) => (d.id === dia.id ? { ...d, estado: "cerrado" } : d)),
    pesosReales: {},
  }));
  return corte;
}

/* ---------- Configuración ---------- */

export function guardarCharola(c: Omit<Charola, "id" | "archivada"> & { id?: string }) {
  set((s) => {
    if (c.id) {
      return { ...s, charolas: s.charolas.map((x) => (x.id === c.id ? { ...x, ...c, id: x.id } : x)) };
    }
    const nueva: Charola = { ...c, id: uid("ch"), archivada: false };
    // Si el día está abierto, la charola nueva entra con 0 g iniciales
    return {
      ...s,
      charolas: [...s.charolas, nueva],
      dias: s.dias.map((d) =>
        d.estado === "abierto" ? { ...d, pesosIniciales: { ...d.pesosIniciales, [nueva.id]: 0 } } : d,
      ),
    };
  });
}

export function archivarCharola(id: string, archivada: boolean) {
  set((s) => ({ ...s, charolas: s.charolas.map((c) => (c.id === id ? { ...c, archivada } : c)) }));
}

export function agregarVendedor(nombre: string) {
  set((s) => ({
    ...s,
    config: { ...s.config, vendedores: [...s.config.vendedores, { id: uid("ven"), nombre: nombre.trim(), activo: true }] },
  }));
}

export function toggleVendedor(id: string) {
  set((s) => ({
    ...s,
    config: {
      ...s.config,
      vendedores: s.config.vendedores.map((v) => (v.id === id ? { ...v, activo: !v.activo } : v)),
    },
  }));
}

export function setTolerancia(t: number) {
  set((s) => ({ ...s, config: { ...s.config, tolerancia: r2(Math.max(0, t)) } }));
}

export function reiniciarDemo() {
  set(() => crearDatosDeEjemplo());
}

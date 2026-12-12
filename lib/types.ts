export type Material = "10k" | "14k";
export type TipoPrecio = "mayoreo" | "menudeo";
export type FormaPago = "efectivo" | "tarjeta" | "transferencia";
export type EstadoCorte = "cuadra" | "faltante" | "sobrante";
export type EstadoPedido = "pendiente" | "listo" | "entregado";
export type TipoMovimiento = "entrada" | "salida";
export type MotivoMovimiento = "proveedor" | "taller" | "devolucion" | "otro";

export const MATERIALES: Material[] = ["10k", "14k"];
export const FORMAS_PAGO: FormaPago[] = ["efectivo", "tarjeta", "transferencia"];

export interface Charola {
  id: string;
  nombre: string;
  material: Material;
  tipoPieza: string;
  archivada: boolean;
}

export type PreciosGramo = Record<Material, Record<TipoPrecio, number>>;

export interface Vendedor {
  id: string;
  nombre: string;
  activo: boolean;
}

export interface Venta {
  id: string;
  diaId: string;
  fechaHora: string;
  charolaId: string;
  material: Material;
  descripcion: string;
  gramos: number;
  tipoPrecio: TipoPrecio;
  precioGramo: number;
  /** Hechura (+) o descuento (−) */
  ajuste: number;
  total: number;
  /** Dinero recibido hoy por esta venta (en pedidos entregados = saldo) */
  cobrado: number;
  formaPago: FormaPago;
  vendedorId: string;
  cliente?: string;
  pedidoId?: string;
  cancelada: boolean;
}

export interface Movimiento {
  id: string;
  diaId: string;
  fechaHora: string;
  tipo: TipoMovimiento;
  motivo: MotivoMovimiento;
  charolaId: string;
  gramos: number;
  nota?: string;
}

export interface Pedido {
  id: string;
  cliente: string;
  telefono: string;
  descripcion: string;
  material: Material;
  gramosAprox: number;
  total: number;
  anticipo: number;
  anticipoFormaPago: FormaPago;
  /** Fecha (YYYY-MM-DD) en que se recibió el anticipo */
  anticipoFecha: string;
  fechaEntrega: string;
  estado: EstadoPedido;
  creadoEn: string;
  ventaId?: string;
}

export interface Dia {
  id: string;
  fecha: string;
  abiertoEn: string;
  pesosIniciales: Record<string, number>;
  precios: PreciosGramo;
  estado: "abierto" | "cerrado";
}

export interface FilaCorte {
  charolaId: string;
  nombre: string;
  material: Material;
  inicial: number;
  entradas: number;
  vendido: number;
  salidas: number;
  esperado: number;
  real: number | null;
  diferencia: number | null;
  estado: EstadoCorte | "pendiente";
}

export interface TotalesCorte {
  inicial: number;
  entradas: number;
  vendido: number;
  salidas: number;
  esperado: number;
  real: number | null;
  diferencia: number | null;
}

export type DineroDia = Record<FormaPago, number> & {
  ventas: number;
  anticipos: number;
  total: number;
};

export type GramosVendidos = Record<Material, Record<TipoPrecio, number> & { total: number }> & {
  total: number;
};

export interface Corte {
  id: string;
  diaId: string;
  fecha: string;
  cerradoEn: string;
  tolerancia: number;
  filas: FilaCorte[];
  totales: TotalesCorte;
  estado: EstadoCorte;
  dinero: DineroDia;
  gramosVendidos: GramosVendidos;
  numVentas: number;
}

export interface Config {
  tolerancia: number;
  vendedores: Vendedor[];
}

export interface DemoState {
  version: number;
  charolas: Charola[];
  config: Config;
  dias: Dia[];
  ventas: Venta[];
  movimientos: Movimiento[];
  pedidos: Pedido[];
  cortes: Corte[];
  /** Pesos reales capturados en el corte del día abierto (borrador) */
  pesosReales: Record<string, number | null>;
  /** Precios que se proponen al abrir el siguiente día */
  preciosBase: PreciosGramo;
}

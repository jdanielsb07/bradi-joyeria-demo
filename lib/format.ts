const mxn = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });
const gramosFmt = new Intl.NumberFormat("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function dinero(n: number): string {
  return mxn.format(n);
}

export function gramos(n: number, conUnidad = true): string {
  return gramosFmt.format(n) + (conUnidad ? " g" : "");
}

/** Gramos con signo explícito: +0.20 g / −0.80 g */
export function gramosConSigno(n: number): string {
  if (Math.abs(n) < 0.005) return gramos(0);
  return (n > 0 ? "+" : "−") + gramos(Math.abs(n));
}

export function parseFecha(fecha: string): Date {
  const [y, m, d] = fecha.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function fechaLarga(fecha: string): string {
  const s = parseFecha(fecha).toLocaleDateString("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function fechaCorta(fecha: string): string {
  return parseFecha(fecha).toLocaleDateString("es-MX", { day: "numeric", month: "short" });
}

export function diaSemanaCorto(fecha: string): string {
  return parseFecha(fecha).toLocaleDateString("es-MX", { weekday: "short" });
}

export function hora(iso: string): string {
  return new Date(iso).toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" });
}

export function isoFecha(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function sumarDias(fecha: string, n: number): string {
  const d = parseFecha(fecha);
  d.setDate(d.getDate() + n);
  return isoFecha(d);
}

export const ETIQUETA_PAGO: Record<string, string> = {
  efectivo: "Efectivo",
  tarjeta: "Tarjeta",
  transferencia: "Transferencia",
};

export const ETIQUETA_MOTIVO: Record<string, string> = {
  proveedor: "Proveedor",
  taller: "Taller",
  devolucion: "Devolución",
  otro: "Otro",
};

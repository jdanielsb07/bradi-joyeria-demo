import { describe, expect, it } from "vitest";
import {
  calcularDiferencia,
  calcularEsperado,
  construirFilasCorte,
  dineroDelDia,
  estadoCorte,
  estadoGeneral,
  gramosVendidos,
  pesosDeEjemplo,
  precioVenta,
  totalesPorMaterial,
} from "./corte";
import { crearDatosDeEjemplo } from "./seed";
import type { Charola, Movimiento, Venta } from "./types";

const charolas: Charola[] = [
  { id: "a", nombre: "Cadenas 10k", material: "10k", tipoPieza: "Cadenas", archivada: false },
  { id: "b", nombre: "Anillos 14k", material: "14k", tipoPieza: "Anillos", archivada: false },
];

function venta(p: Partial<Venta>): Venta {
  return {
    id: "x", diaId: "d", fechaHora: "", charolaId: "a", material: "10k", descripcion: "",
    gramos: 0, tipoPrecio: "menudeo", precioGramo: 0, ajuste: 0, total: 0, cobrado: 0,
    formaPago: "efectivo", vendedorId: "v", cancelada: false, ...p,
  };
}

describe("fórmulas base", () => {
  it("esperado = inicial + entradas − vendido − salidas", () => {
    expect(calcularEsperado(620, 45.3, 31.1, 0)).toBe(634.2);
    expect(calcularEsperado(185, 0, 4.2, 3.2)).toBe(177.6);
  });

  it("evita errores de punto flotante", () => {
    expect(calcularEsperado(0.1, 0.2, 0, 0)).toBe(0.3);
    expect(calcularDiferencia(113.15, 113.95)).toBe(-0.8);
  });

  it("estado con tolerancia por defecto de 0.10 g", () => {
    expect(estadoCorte(0)).toBe("cuadra");
    expect(estadoCorte(0.1)).toBe("cuadra");
    expect(estadoCorte(-0.1)).toBe("cuadra");
    expect(estadoCorte(-0.11)).toBe("faltante");
    expect(estadoCorte(0.11)).toBe("sobrante");
    expect(estadoCorte(-0.8)).toBe("faltante");
  });

  it("respeta una tolerancia configurada", () => {
    expect(estadoCorte(-0.8, 1)).toBe("cuadra");
    expect(estadoCorte(0.06, 0.05)).toBe("sobrante");
    expect(estadoCorte(-0.05, 0)).toBe("faltante");
  });

  it("precio = gramos × precio del gramo + ajuste", () => {
    expect(precioVenta(8.7, 1280)).toBe(11136);
    expect(precioVenta(4.2, 1480, 300)).toBe(6516);
    expect(precioVenta(2.65, 2050, -200)).toBe(5232.5);
  });
});

describe("filas del corte", () => {
  const movimientos: Movimiento[] = [
    { id: "m1", diaId: "d", fechaHora: "", tipo: "entrada", motivo: "proveedor", charolaId: "a", gramos: 10 },
    { id: "m2", diaId: "d", fechaHora: "", tipo: "salida", motivo: "taller", charolaId: "b", gramos: 1.5 },
  ];
  const ventas = [
    venta({ charolaId: "a", gramos: 5 }),
    venta({ charolaId: "a", gramos: 7, cancelada: true }),
    venta({ charolaId: "b", material: "14k", gramos: 2.25 }),
  ];
  const filas = construirFilasCorte({
    charolas,
    pesosIniciales: { a: 100, b: 50 },
    ventas,
    movimientos,
    pesosReales: { a: 105, b: 45.5 },
    tolerancia: 0.1,
  });

  it("calcula entradas, vendido, salidas y esperado; ignora ventas canceladas", () => {
    expect(filas[0]).toMatchObject({ inicial: 100, entradas: 10, vendido: 5, salidas: 0, esperado: 105, diferencia: 0, estado: "cuadra" });
    expect(filas[1]).toMatchObject({ inicial: 50, entradas: 0, vendido: 2.25, salidas: 1.5, esperado: 46.25, diferencia: -0.75, estado: "faltante" });
  });

  it("deja pendiente la fila sin peso real", () => {
    const f = construirFilasCorte({ charolas, pesosIniciales: { a: 1, b: 1 }, ventas: [], movimientos: [], pesosReales: { a: 1 }, tolerancia: 0.1 });
    expect(f[1]).toMatchObject({ real: null, diferencia: null, estado: "pendiente" });
    expect(estadoGeneral(f)).toBe("pendiente");
  });

  it("totaliza por material", () => {
    const t = totalesPorMaterial(filas);
    expect(t["10k"]).toMatchObject({ esperado: 105, real: 105, diferencia: 0 });
    expect(t["14k"]).toMatchObject({ esperado: 46.25, real: 45.5, diferencia: -0.75 });
    expect(estadoGeneral(filas)).toBe("faltante");
  });

  it("dinero del día y gramos vendidos", () => {
    const v = [
      venta({ cobrado: 1000, formaPago: "efectivo", gramos: 1, tipoPrecio: "mayoreo" }),
      venta({ cobrado: 500, formaPago: "tarjeta", gramos: 2, material: "14k" }),
      venta({ cobrado: 999, formaPago: "tarjeta", cancelada: true, gramos: 9 }),
    ];
    const pedidos = [
      { anticipo: 300, anticipoFecha: "2026-12-12" },
      { anticipo: 700, anticipoFecha: "2026-12-01" },
    ] as never;
    expect(dineroDelDia(v, pedidos, "2026-12-12")).toEqual({ efectivo: 1000, tarjeta: 500, transferencia: 0, ventas: 1500, anticipos: 300, total: 1800 });
    const g = gramosVendidos(v);
    expect(g["10k"]).toEqual({ mayoreo: 1, menudeo: 0, total: 1 });
    expect(g["14k"].menudeo).toBe(2);
    expect(g.total).toBe(3);
  });
});

describe("datos de ejemplo y guion", () => {
  const s = crearDatosDeEjemplo(new Date(2026, 11, 12, 15, 0));
  const dia = s.dias[s.dias.length - 1];
  const ventasHoy = s.ventas.filter((v) => v.diaId === dia.id);
  const movsHoy = s.movimientos.filter((m) => m.diaId === dia.id);

  it("trae el día abierto con 8 ventas, 1 entrada, 1 salida, 3 pedidos y 6 cortes", () => {
    expect(dia.estado).toBe("abierto");
    expect(ventasHoy).toHaveLength(8);
    expect(movsHoy.filter((m) => m.tipo === "entrada")).toMatchObject([{ charolaId: "ch-cad10", gramos: 45.3 }]);
    expect(movsHoy.filter((m) => m.tipo === "salida")).toMatchObject([{ charolaId: "ch-ani10", gramos: 3.2 }]);
    expect(s.pedidos.map((p) => p.estado).sort()).toEqual(["listo", "pendiente", "pendiente"]);
    expect(s.cortes).toHaveLength(6);
    expect(ventasHoy.some((v) => v.material === "10k" && v.gramos === 8.7 && v.tipoPrecio === "mayoreo" && v.total === 11136)).toBe(true);
  });

  it("historial: la mayoría cuadra, uno con faltante y uno con sobrante, encadenado con hoy", () => {
    const estados = s.cortes.map((c) => c.estado);
    expect(estados.filter((e) => e === "faltante")).toHaveLength(1);
    expect(estados.filter((e) => e === "sobrante")).toHaveLength(1);
    expect(estados.filter((e) => e === "cuadra")).toHaveLength(4);
    const ultimo = s.cortes[s.cortes.length - 1];
    for (const f of ultimo.filas) expect(f.real).toBe(dia.pesosIniciales[f.charolaId]);
    for (const c of s.cortes) for (const f of c.filas) expect(f.inicial).toBeGreaterThan(0);
  });

  it("'Llenar pesos de ejemplo' deja todo cuadrado salvo Anillos 14k con −0.80 g", () => {
    const base = { charolas: s.charolas, pesosIniciales: dia.pesosIniciales, ventas: ventasHoy, movimientos: movsHoy, tolerancia: s.config.tolerancia };
    const filas = construirFilasCorte({ ...base, pesosReales: {} });
    const conPesos = construirFilasCorte({ ...base, pesosReales: pesosDeEjemplo(filas) });
    for (const f of conPesos) {
      if (f.nombre === "Anillos 14k") expect(f).toMatchObject({ diferencia: -0.8, estado: "faltante" });
      else expect(f).toMatchObject({ diferencia: 0, estado: "cuadra" });
    }
    const a14 = conPesos.find((f) => f.nombre === "Anillos 14k")!;
    expect(a14.esperado).toBe(113.95);
    expect(a14.real).toBe(113.15);
  });
});

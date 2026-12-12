# Bradi Joyería: demo del sistema

Demo de venta preparado por **FullColor Technology**: inventario por charola, ventas, pedidos y **corte del día por gramos** para una joyería de oro 10k y 14k. La especificación completa está en [`BRIEF.md`](./BRIEF.md).

> No es el sistema final. Los datos viven en el navegador (`localStorage`) y todos son de ejemplo.

## Correr

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # pruebas de la lógica del corte
npm run build   # build de producción (Vercel o VPS)
```

## Antes de cada presentación

**Configuración → Reiniciar demo.** Deja el día abierto a las 10:00 con 8 ventas, 1 entrada, 1 salida, 3 pedidos y 6 cortes en el historial, con la fecha de hoy.

## Guion (5 minutos)

1. **Inicio del día**: el día ya está en marcha.
2. **Vender**: registrar una venta y ver cómo baja la charola en "Charolas ahora".
3. **Corte del día**: capturar pesos reales, o usar **Llenar pesos de ejemplo**. Todas cuadran menos **Anillos 14k (−0.80 g)**.
4. Mostrar **Dinero del día** y **Gramos vendidos**.
5. **Cerrar día**: se abre **Resumen** con el corte arriba en el historial.

## Estructura

```
app/            7 pantallas (inicio, vender, pedidos, movimientos, corte, resumen, configuracion)
components/ui   Button, Card, Badge, Modal, Toast, Table, Field, GramosInput…
lib/types.ts    Modelo de datos (Charola, Venta, Movimiento, Pedido, Dia, Corte)
lib/corte.ts    Lógica pura del corte + corte.test.ts
lib/seed.ts     Datos de ejemplo
lib/store.ts    Capa de datos única (localStorage → después API + MongoDB)
```

Desarrollado por FullColor Technology.

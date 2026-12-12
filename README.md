# Bradi Joyería: demo del sistema

Demo de venta preparado por **FullColor Technology**: inventario por charola, ventas, pedidos y **corte del día por gramos** para una joyería de oro 10k y 14k. La especificación completa está en [`BRIEF.md`](./BRIEF.md).

> No es el sistema final. Los datos viven en el navegador (`localStorage`) y todos son de ejemplo.

## Correr en la laptop, sin internet

Solo se necesita [Node.js](https://nodejs.org) (versión LTS). La primera vez hace falta internet para instalar; después funciona sin conexión: la fuente Inter y los logos están incluidos y los datos se guardan en el navegador.

**Con doble clic:**
- Mac: `Iniciar demo.command` (la primera vez: clic derecho → Abrir).
- Windows: `Iniciar demo.bat`.

La primera vez instala y prepara el demo; después abre el navegador en `http://localhost:3000` en segundos. Para detenerlo, cierra la ventana.

**Desde la terminal:**

```bash
npm install       # solo la primera vez (con internet)
npm run build     # genera el demo en out/
npm run demo      # lo sirve en http://localhost:3000 y abre el navegador
```

La ventana también muestra una dirección para abrirlo **desde el celular** si está en la misma red Wi-Fi que la laptop.

> Si cambias el código, borra la carpeta `out/` (o corre `npm run build`) para regenerarla.

## Desarrollo

```bash
npm run dev     # modo desarrollo en http://localhost:3000
npm test        # pruebas de la lógica del corte
```

`out/` es un sitio estático: también se puede subir tal cual a Vercel, a la VPS o a cualquier hosting.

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

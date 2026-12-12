# BRIEF — Demo del sistema Bradi Joyería

> Demo de venta preparado por FullColor Technology. **No es el sistema final**: sirve para mostrarle al cliente, en unos 5 minutos, cómo sería su día con el sistema y cerrar la venta del proyecto completo.

---

## 1. Contexto

**Cliente:** Bradi Joyería, joyería de **oro 10k y 14k**. Vende en **mayoreo y menudeo**.

**Cómo trabajan hoy:** la mercancía está en **charolas**. Al final del día **pesan todas las charolas** para saber cuántos gramos les quedaron, comparan con lo que tenían al abrir y con lo vendido, y así hacen el **corte del día**.

**Lo que piden:** pedidos, inventario de la joyería y el corte del día por gramos.

**La idea del demo:** el corte por charola es la estrella. Todo lo demás (ventas, entradas, pedidos) existe para alimentar ese corte y que el cliente vea que las cuentas salen solas.

---

## 2. Estilo visual

| Elemento | Decisión |
|---|---|
| Color de marca | **Morado #6d3e91**: solo en la barra lateral, los botones principales y el elemento activo del menú |
| Fondo | Blanco, con grises neutros para tarjetas, bordes y texto secundario |
| Dorado | **No se usa.** El sistema debe verse profesional y sobrio |
| Colores de estado | Solo cuando significan algo: **verde** = cuadra, **rojo** = faltante, **ámbar** = pendiente o sobrante |
| Tipografía | **Inter** (Google Fonts, vía `next/font`) en todo el sistema. Números con `font-variant-numeric: tabular-nums` para que gramos y precios queden alineados |
| Look | Panel administrativo moderno, tipo SaaS: limpio, con mucho espacio y tablas bien alineadas. Debe sentirse como un producto terminado, no como una plantilla |
| Responsive | Pensado para laptop y usable en celular. En celular la barra lateral se vuelve menú inferior o de hamburguesa |
| Pie | Discreto, al final de la barra lateral: "Desarrollado por FullColor Technology" |

**Logos** (en `/public`):
- `logo-blanco.png`: logo completo blanco con fondo transparente, para la barra lateral morada.
- `logo-morado.png`: logo completo morado con fondo transparente, para fondos blancos (pantalla de bienvenida).
- `icono-blanco.png` / `icono-morado.png`: solo el anillo, para favicon y menú colapsado.

El nombre se escribe **"Bradi Joyería"**, igual que en el logo.

---

## 3. Cómo funciona el inventario (supuesto del demo)

- El inventario se controla **por charola**.
- Cada charola tiene: nombre, **material** (10k o 14k), **tipo de pieza** (cadenas, anillos, etc.) y su **peso en gramos**.
- Cada movimiento suma o resta gramos a una charola:
  - **Venta** → resta
  - **Entrada** (mercancía del proveedor, pieza que regresa del taller) → suma
  - **Salida** (pieza al taller, devolución a proveedor, apartado que se retira) → resta

**Fórmula del corte, por charola:**

```
Esperado = Peso inicial + Entradas − Vendido − Salidas
Diferencia = Peso real (pesado al cierre) − Esperado
```

- `|Diferencia| ≤ tolerancia` → **Cuadra** (verde)
- `Diferencia < −tolerancia` → **Faltante** (rojo)
- `Diferencia > +tolerancia` → **Sobrante** (ámbar)
- **Tolerancia por defecto: 0.10 g**, editable en Configuración.
- Todos los gramos se muestran con **2 decimales**.

---

## 4. Pantallas

### 4.1 Inicio del día
- Fecha de hoy y botón "Abrir día".
- Tabla de charolas con su **peso inicial**. Se precarga con el peso de cierre del día anterior y se puede editar.
- **Precio del gramo del día**, editable:

| | Mayoreo | Menudeo |
|---|---|---|
| Oro 10k | $1,280 | $1,480 |
| Oro 14k | $1,780 | $2,050 |

- Si el día ya está abierto, la pantalla muestra un resumen: hora de apertura, gramos iniciales totales y precios vigentes.

### 4.2 Vender
Formulario rápido:
1. Charola (al elegirla se fija el material).
2. Descripción o tipo de pieza (por ejemplo "Cadena cartier 50 cm").
3. **Peso en gramos**.
4. **Mayoreo / Menudeo** (toggle).
5. Precio calculado al momento: `gramos × precio del gramo`. Se puede **ajustar** con hechura (+) o descuento (−).
6. Vendedor (lista: Bradi, Karla, Luis, todos de ejemplo).
7. Forma de pago: efectivo, tarjeta o transferencia.
8. Cliente (opcional).

Botón "Registrar venta". Debe aparecer una confirmación clara y la venta en la lista de **ventas de hoy**, debajo del formulario, con la opción de **cancelar** una venta (regresa los gramos a la charola).

### 4.3 Pedidos
Encargos de clientes:
- Cliente, teléfono, descripción de la pieza, material, gramos aproximados, **total, anticipo y saldo**, fecha de entrega.
- Estados: **Pendiente → Listo → Entregado** (se cambian con un clic).
- Al marcarlo como **Entregado** se puede registrar como venta de una charola, con el saldo como pago.
- Filtros por estado y búsqueda por cliente.

### 4.4 Entradas y salidas
- Registrar un movimiento: tipo (entrada o salida), motivo (proveedor, taller, devolución, otro), charola, gramos y nota.
- Lista de los movimientos del día.

### 4.5 Corte del día ⭐ (la pantalla más importante)
Tabla, una fila por charola:

| Charola | Material | Inicial | + Entradas | − Vendido | − Salidas | **Esperado** | **Peso real** (input) | **Diferencia** | Estado |
|---|---|---|---|---|---|---|---|---|---|

- La columna **Peso real** es editable: se captura lo que marca la báscula. La diferencia y el estado se recalculan al escribir.
- Fila de **totales por material** (10k y 14k) y total general.
- Debajo, dos tarjetas:
  - **Dinero del día**: total por forma de pago (efectivo, tarjeta, transferencia), anticipos de pedidos recibidos y gran total.
  - **Gramos vendidos**: por material, y desglose mayoreo/menudeo.
- Botón **"Cerrar día"**: guarda el corte en el historial y deja los pesos reales como iniciales del día siguiente. Pide confirmación con un modal propio, sin `window.confirm`.
- Si alguna charola tiene **faltante**, se muestra un aviso arriba: "La charola Anillos 14k tiene un faltante de 0.80 g".

### 4.6 Resumen
- Ventas de los últimos 7 días (barras simples, una por día).
- Top de piezas o charolas más vendidas.
- **Historial de cortes**: fecha, gramos esperados, gramos reales y diferencia, con el estado de cada día. Se puede abrir el detalle de un corte pasado.

### 4.7 Configuración (simple)
- Charolas: agregar, editar o archivar.
- Vendedores.
- Tolerancia del corte.
- **Botón "Reiniciar demo"**: borra todo y vuelve a cargar los datos de ejemplo. Debe ser fácil de encontrar, porque se usará antes de cada presentación.

---

## 5. Datos de ejemplo

Todos marcados en el sistema con una etiqueta discreta: **"Datos de ejemplo"**.

**Charolas y peso inicial de hoy:**

| Charola | Material | Peso inicial |
|---|---|---|
| Cadenas 10k | 10k | 620.00 g |
| Anillos 10k | 10k | 185.00 g |
| Aretes 10k | 10k | 90.00 g |
| Cadenas 14k | 14k | 410.00 g |
| Anillos 14k | 14k | 120.00 g |
| Esclavas 14k | 14k | 210.00 g |

**Al abrir el demo, el día ya va empezado:**
- Día abierto a las 10:00.
- **8 ventas** repartidas entre charolas, vendedores, mayoreo y menudeo, y formas de pago. Pesos realistas: cadenas de 5–25 g, anillos de 2–6 g, aretes de 1–3 g, esclavas de 8–20 g. Una de ellas: *Cadena 10k, 8.70 g, mayoreo = $11,136*.
- **1 entrada** de proveedor: +45.30 g en Cadenas 10k.
- **1 salida** a taller: −3.20 g en Anillos 10k.
- **3 pedidos**: 2 pendientes (uno con entrega mañana) y 1 listo.
- **Historial de 6 días** de cortes anteriores: la mayoría cuadra, uno con faltante pequeño y uno con sobrante, para que el resumen tenga vida.

Clientes y teléfonos de ejemplo con números 33 5555 xxxx.

---

## 6. Guion de la demostración

1. Abrir el sistema: el día ya está en marcha, con ventas y pedidos.
2. **Registrar una venta en vivo** frente al cliente y ver cómo la charola baja de peso.
3. Ir a **Corte del día** y capturar los pesos reales. Todas cuadran menos **Anillos 14k**, que sale con **−0.80 g** y se marca en rojo.
4. Mostrar el dinero del día y los gramos vendidos.
5. Cerrar el día y verlo en el historial del Resumen.

> Para que el paso 3 salga siempre igual, el demo puede traer un botón discreto en el Corte, **"Llenar pesos de ejemplo"**, que captura los pesos reales: todos iguales al esperado excepto Anillos 14k (−0.80 g).

---

## 7. Fuera del demo (para el proyecto contratado)

- Usuarios con contraseña y permisos.
- Base de datos en servidor (MongoDB) y respaldo.
- Báscula conectada directo al sistema.
- Impresión de tickets.
- Catálogo con fotos y conexión con página web.
- Pedidos a proveedores y varias sucursales.

---

## 8. Técnico

- **Next.js (App Router) + TypeScript + Tailwind CSS**, el stack de FullColor Technology.
- **Sin servidor ni base de datos**: los datos se guardan en el navegador (`localStorage`) en una sola capa de datos (`lib/store.ts`), para que después se pueda cambiar por una API + MongoDB sin rehacer las pantallas.
- Todo el texto en **español de México**. Moneda en MXN (`Intl.NumberFormat('es-MX')`) y fechas en formato local.
- Lógica del corte en funciones puras (`lib/corte.ts`) con pruebas sencillas.
- Que corra con `npm run dev` y se pueda desplegar en Vercel o en la VPS para abrirlo desde el celular.
- Repo en la organización de GitHub de FullColor Technology.

## 9. Listo cuando…

- [ ] Las 7 pantallas funcionan y se navega entre ellas desde la barra lateral.
- [ ] Registrar o cancelar una venta, o un movimiento, cambia los gramos de la charola y se refleja en el corte.
- [ ] El corte calcula esperado, diferencia y estado correctamente, con totales por material.
- [ ] "Cerrar día" guarda en historial y pasa los pesos al día siguiente.
- [ ] "Reiniciar demo" deja todo como nuevo.
- [ ] Se ve bien en laptop y en celular.
- [ ] El guion de la sección 6 se puede seguir de principio a fin sin errores.

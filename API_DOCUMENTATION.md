# Documentación de la API — Las Delicias de la Birria

## Stack tecnológico

| Componente | Tecnología |
|------------|-----------|
| **Framework web** | Astro 6 (modo server + adapter Node standalone) |
| **Lenguaje** | TypeScript (strict mode) |
| **Base de datos** | MySQL 8 (`mysql2`) |
| **ORM** | Drizzle ORM (`drizzle-orm`) |
| **Autenticación** | JWT (`jsonwebtoken`) + HttpOnly cookie |
| **Validación** | Zod 4 |
| **Rate limiting** | In-memory (`Map` con TTL) |
| **Idempotencia** | In-memory (`Map` con TTL 60s) |
| **Imágenes** | `sharp` (optimización local), Cloudinary (subida/procesamiento) |
| **Hashing** | bcrypt |
| **Frontend** | React 19, Tailwind CSS 4, Framer Motion |
| **SEO** | `@astrojs/sitemap` |
| **WhatsApp** | Servicio `wa.me` (generación de links de pedido/estado) |

> **Nota:** La API opera en SSR (`output: "server"`). Todos los endpoints de `/api/*` tienen `export const prerender = false`.

## Estructura de la base de datos

Tablas en MySQL, definidas con Drizzle en `src/db/schemas/`:

**Catálogos base:**
- `empresas` — Empresas/restaurantes dueños de sucursales
- `sucursal` — Sucursales con datos de contacto y ubicación
- `categorias` — Categorías de productos con `tipoCategoria` (`comida` | `bebida`)
- `productos` — Productos individuales con precio y vigencia
- `combos` — Combos con precio y vigencia
- `grupos_toppings` — Grupos de toppings (`max_seleccionados`)
- `toppings` — Toppings individuales con precio extra
- `promociones` — Promociones con tipo de descuento y vigencia

**Relaciones:**
- `combo_detalles` — Productos que componen un combo
- `promociones_detalles` — Productos/combos que componen una promoción
- `producto_grupos_toppings` — Asignación de grupos de toppings a productos
- `producto_multimedia`, `combo_multimedia`, `promociones_multimedia`, `sucursal_multimedia`

**Disponibilidad (junction tables):**
- `producto_sucursal`, `combo_sucursal`, `promocion_sucursal`, `topping_sucursal`

**Usuarios y clientes:**
- `usuarios` — Usuarios del sistema (rol)
- `clientes` — Clientes registrados
- `direcciones_clientes` — Direcciones de envío por cliente

**Órdenes:**
- `ordenes` — Órdenes con tipo de entrega, estado, total, método de pago
- `detalle_ordenes` — Detalle de cada orden (productos, combos, toppings)
- `mesas` — Mesas para órdenes en restaurante

## Autenticación

### Mecanismo

La API usa JWT:

- **Payload:** `{ id, accountType: "user" | "client", rol?: "Administrador" | "Mesero" | "Cocinero Comida" | "Cocinero Bebidas" }`
- **Transmisión:** Cookie `HttpOnly; SameSite=Lax; Path=/` (via `Set-Cookie`). El flag `Secure` se añade únicamente cuando la petición llega por HTTPS (`x-forwarded-proto`), o vía header `Authorization: Bearer <token>`
- **Expiración:** Configurable vía `JWT_EXPIRES` (formato `7d`, `24h`, `60m`)
- **Verificación:** `authMiddleware(request)` — extrae token de cookie o header Bearer
- **Roles:** `roleMiddleware(payload, rolesPermitidos)` — verifica que el rol esté en la lista

### Roles del sistema

| Rol | Descripción |
|-----|-------------|
| `Administrador` | Acceso total: CRUD completo, estadísticas, upload, disponibilidad, gestión de usuarios |
| `Mesero` | Órdenes en restaurante, cambio de estado, verificación de pago |
| `Cocinero Comida` | Panel de cocina: gestión de items de comida |
| `Cocinero Bebidas` | Panel de barra: gestión de items de bebidas |

### Flujo

1. `POST /api/auth/login` o `POST /api/auth/register` — el servidor responde con `Set-Cookie: token=...`
2. El navegador envía automáticamente la cookie en requests subsecuentes
3. Cada endpoint protegido ejecuta `authMiddleware` + opcionalmente `roleMiddleware`
4. `POST /api/auth/logout` — limpia la cookie

### Rate limiting

| Endpoint | Límite | Ventana |
|----------|--------|---------|
| `POST /api/auth/login` | 5 requests | 60 segundos |
| `POST /api/auth/register` | 3 requests | 600 segundos |
| `POST /api/orders` (authed) | 10 requests | 60 segundos |
| `POST /api/orders/guest` | 5 requests | 60 segundos |

### Idempotencia

Los endpoints de creación de órdenes soportan el header `Idempotency-Key`:
- Previene duplicados en caso de timeouts/retries del cliente
- TTL de 60 segundos en memoria
- Si se recibe la misma key dentro de la ventana, se retorna la respuesta previa

---

## Formato de respuestas

Todas las respuestas siguen un formato uniforme:

### Éxito (200/201)

```json
{ "success": true, "data": { ... } }
```

### Error (400/401/403/404/409/429/500)

```json
{
  "success": false,
  "error": "ERROR_CODE",
  "message": "Descripción opcional"
}
```

Para errores de validación Zod, el `error` puede contener un array de issues:

```json
{
  "success": false,
  "error": "VALIDATION_ERROR",
  "issues": [ { "path": ["email"], "message": "Email inválido" } ]
}
```

---

## Health check

### `GET /api/health`

**Descripción:** Comprueba que el servidor responde y que la conexión a BD es correcta.

- **Auth:** No requiere
- **Respuesta:** `200 ok` / `500 db-error`

---

## Endpoints públicos (sin autenticación)

### `GET /api/menu`

**Descripción:** Devuelve los productos activos agrupados por categoría.

**Query params:**
- `sucursalId` (opcional) — Filtra por sucursal vía junction `producto_sucursal`

**Respuesta:**
```json
{
  "success": true,
  "data": [
    {
      "name": "Tacos",
      "items": [
        { "id": 1, "name": "Taco de Birria", "description": "...", "price": "25.00", "image": "...", "multimedia": [{ "urlRecurso": "...", "altText": "..." }] }
      ]
    }
  ]
}
```

### `GET /api/menu/combos`

**Descripción:** Devuelve los combos activos con sus detalles.

**Query params:**
- `sucursalId` (opcional)

**Respuesta:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Combo Familiar",
      "description": "...",
      "price": "250.00",
      "image": "...",
      "multimedia": [...],
      "detalles": [
        { "nombreProducto": "Taco al Pastor", "cantidad": 5, "idProducto": 1, "precioProducto": "25.00", "toppingGroups": [...] }
      ]
    }
  ]
}
```

### `GET /api/menu/products/[id]`

**Descripción:** Devuelve un producto individual con sus grupos de toppings.

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "nombre": "Taco de Birria",
    "descripcion": "...",
    "gramaje": "150g",
    "precio": "25.00",
    "multimedia": [...],
    "toppingGroups": [
      { "idGrupo": 1, "nombre": "Salsas", "maxSeleccionados": 2, "toppings": [...] }
    ]
  }
}
```

### `GET /api/promociones`

**Descripción:** Devuelve las promociones activas (vigencia actual).

**Query params:**
- `sucursalId` (opcional)

### `GET /api/promociones/[id]`

**Descripción:** Devuelve una promoción individual. Sin auth devuelve solo datos básicos + detalles; con admin, datos completos.

### `GET /api/sucursales?tipo=public`

**Descripción:** Devuelve solo las sucursales activas (`{ idSucursal, nombre }`).

### `GET /api/payment/info`

**Descripción:** Devuelve información de cobro por transferencia.

- **Auth:** No requiere
- **Fuente de datos:** Env vars `BANK_CLABE`, `BANK_NAME`, `WHATSAPP_BUSINESS_PHONE`

**Respuesta:**
```json
{
  "success": true,
  "data": { "clabe": "012180...", "banco": "BBVA", "whatsappPhone": "52..." }
}
```

### `POST /api/auth/login`

**Descripción:** Autentica un usuario o cliente y establece cookie JWT.

- **Rate limit:** 5 / 60s
- **Esquema (Zod):** `loginSchema` → `{ correo, password }`

**Body:**
```json
{ "correo": "user@example.com", "password": "miPassword" }
```

**Respuesta exitosa:**
```json
{
  "success": true,
  "data": { "user": { "id": 1, "nombre": "Admin", "correo": "...", "rol": "Administrador" } }
}
```

**Errores:** `INVALID_CREDENTIALS` (401), `ACCOUNT_DISABLED` (401), `VALIDATION_ERROR` (400), `TOO_MANY_REQUESTS` (429).

### `POST /api/auth/register`

**Descripción:** Registra un nuevo cliente y establece cookie JWT.

- **Rate limit:** 3 / 600s
- **Esquema (Zod):** `registerSchema` → `{ nombre, apellidoPaterno, apellidoMaterno?, telefono, correo, password, confirmPassword }`

**Errores:** `DUPLICATE_EMAIL` (409), `VALIDATION_ERROR` (400).

### `POST /api/auth/logout`

**Descripción:** Cierra sesión limpiando la cookie JWT (`Max-Age=0`).
- **Auth:** No requiere

### `POST /api/orders/guest`

**Descripción:** Crea un pedido como invitado (sin registro). Genera un cliente temporal con correo aleatorio.

- **Rate limit:** 5 / 60s
- **Soporta** `Idempotency-Key`
- **Esquema (Zod):** `guestOrderSchema` → `{ items[], tipoEntrega, idSucursal, nombre, telefono, direccion }`

**Body resumido:**
```json
{
  "items": [
    { "id": 1, "name": "Taco", "price": 25, "quantity": 2, "isCombo": false, "isPromo": false, "selectedToppings": [] }
  ],
  "tipoEntrega": "Domicilio",
  "idSucursal": 1,
  "nombre": "Carlos",
  "telefono": "5512345678",
  "direccion": { "calle": "...", "numeroExterior": "742", "colonia": "...", "codigoPostal": "07700" }
}
```

> Soporta items de tipo combo (`isCombo`) y promoción (`isPromo`) con `detalles[]`. El teléfono se normaliza a formato 52. Los totales se distribuyen proporcionalmente entre los detalles de combos/promos.

---

## Endpoints con autenticación

### `GET /api/auth/session`

**Descripción:** Verifica el estado de la sesión. Siempre retorna 200 (`{ authenticated: false }` si no hay token válido).

### `GET /api/auth/me`

**Descripción:** Retorna el perfil completo del usuario/cliente autenticado.

### `POST /api/whatsapp/qr`

**Descripción:** Retorna el estado del servicio WhatsApp y el número de negocio. (Definido con `GET` en `src/pages/api/whatsapp/qr.ts`.)

**Respuesta:**
```json
{ "success": true, "data": { "status": "connected", "businessPhone": "52..." } }
```

### `POST /api/clients`

**Descripción:** Crea un nuevo cliente. Sin autenticación requerida (endpoint dual: público para registro y admin para alta manual).

- **Esquema (Zod):** `createClientSchema` → `{ nombre, apellidoPaterno, apellidoMaterno?, telefono, correo, password, estaActivo? }`

### `GET /api/clients`

**Descripción:** Lista todos los clientes. **Requiere rol `Administrador`.**

### `PATCH /api/clients/[id]/status`

**Descripción:** Activa/desactiva un cliente. **Requiere rol `Administrador`.**

**Body:** `{ "estaActivo": boolean }`

### `PATCH /api/clients/[id]/password`

**Descripción:** Cambia la contraseña de un cliente.
- **Roles:** `Administrador` o el propio cliente (propietario).
- **Esquema (Zod):** `changeClientPasswordSchema` → `{ passwordActual, passwordNueva, confirmPassword }`

### Direcciones del cliente

Máximo 10 direcciones por cliente y siempre una sola predeterminada (garantizado
también en la BD con un índice único). El pedido guarda una copia de la dirección
(`ordenes.direccion_*`), así que editar o borrar una dirección no cambia el historial.

#### `GET /api/clients/me/addresses` | `POST /api/clients/me/addresses`
- **Rol:** cliente autenticado. El id del cliente sale del JWT; la URL no lo lleva.
- `GET`: sus direcciones, la predeterminada primero y luego por antigüedad.
- `POST`: crea una dirección (`createAddressSchema`, `.strict()`). La primera queda
  como predeterminada. Con 10 direcciones responde `409 LIMIT_REACHED`.

**Body:**
```json
{ "aliasDireccion": "Casa", "calle": "...", "numeroExterior": "123", "numeroInterior": "Piso 3", "colonia": "...", "codigoPostal": "06600", "referencias": "...", "esPrincipal": false }
```
`codigoPostal` debe tener 5 dígitos. Campos opcionales vacíos se guardan como `null`
(`numeroExterior` vacío → `"S/N"`).

#### `PATCH /api/clients/me/addresses/[addressId]` | `DELETE /api/clients/me/addresses/[addressId]`
- `PATCH`: edita los campos enviados (`updateAddressSchema`).
- `DELETE`: borra la dirección. Las órdenes conservan su copia (`id_direccion` queda en
  `null`). Si era la predeterminada, pasa a serlo la más antigua de las que quedan.
- Una dirección de otro cliente responde `404`.

#### `POST /api/clients/me/addresses/[addressId]/default`
Marca la dirección como predeterminada (y desmarca la anterior en la misma transacción).

#### `GET /api/clients/[id]/address`
Lista las direcciones de un cliente. **Solo rol `Administrador`** (panel de Clientes).

#### `POST /api/clients/[id]/address`
Crea una nueva dirección (cliente solo para sí mismo, admin para cualquiera).

**Body:**
```json
{ "aliasDireccion": "Casa", "calle": "...", "numeroExterior": "123", "numeroInterior": "Piso 3", "colonia": "...", "codigoPostal": "06600" }
```

#### `PATCH /api/clients/[id]/address/main`
Establece una dirección como principal.

**Body:** `{ "addressId": 2 }`

#### `DELETE /api/clients/[id]/address/[addressId]`
Elimina una dirección específica.

---

## Endpoints admin — Usuarios

### `GET /api/users` | `POST /api/users`

- `GET`: Lista usuarios (excluye password hash via DTO). **Rol Administrador.**
- `POST`: Crea usuario. **Rol Administrador.**

**Esquema POST:** `{ nombre, correo, password, rol, estaActivo? }` donde `rol` ∈ `["Administrador", "Mesero", "Cocinero Comida", "Cocinero Bebidas"]`.

### `GET /api/users/[id]` | `PATCH /api/users/[id]`

- `GET`: Usuario individual. **Rol Administrador.**
- `PATCH`: Actualiza datos del usuario. **Rol Administrador.**

### `PATCH /api/users/[id]/password`

**Descripción:** Cambia la contraseña de un usuario (con validación de contraseña actual).
- **Roles:** Administrador (cualquiera) o el propio usuario (su cuenta).
- **Esquema (Zod):** `changePasswordSchema` → `{ passwordActual, passwordNueva, confirmPassword }`

**Respuesta:** `{ success: true, data: { message: "PASSWORD_UPDATED" } }`

### `POST /api/users/[id]/password/reset`

**Descripción:** Resetea la contraseña de un usuario sin requerir la actual. **Rol Administrador.**

**Esquema (Zod):** `adminResetPasswordSchema` → `{ passwordNueva, confirmPassword }`
**Respuesta:** `{ success: true, data: { message: "PASSWORD_RESET" } }`

### `PATCH /api/users/[id]/password/forced`

**Descripción:** Cambio forzado de contraseña (flujo "debe cambiar contraseña"). Solo el propio usuario autenticado (es requerido `accountType === "user"` e `id` igual al del token).

**Esquema (Zod):** `adminResetPasswordSchema`
**Respuesta:** `{ success: true, data: { message: "PASSWORD_CHANGED" } }`

---

## Endpoints admin — Categorías

### `GET /api/categories` | `POST /api/categories`

Ambos requieren **rol `Administrador`**.

**Esquema POST:**
```json
{ "nombre": "Tortas", "descripcion": "Tortas de diversos estilos", "tipoCategoria": "comida" }
```
- `tipoCategoria` ∈ `["comida", "bebida"]`, por defecto `"comida"`.

**Error:** `CATEGORY_ALREADY_EXISTS` (409) si el nombre ya existe.

---

## Endpoints admin — Toppings & Grupos de Toppings

### `GET /api/toppings?idGrupo=X` | `POST /api/toppings`

- Requieren **rol `Administrador`**.
- `POST` body: `{ idGrupo, nombre, precioExtra }`

### `PATCH /api/toppings/[id]` | `DELETE /api/toppings/[id]`

### `GET /api/topping-groups` | `POST /api/topping-groups`

- `POST` body: `{ nombre, descripcion?, maxSeleccionados }`

### `GET /api/topping-groups/[id]` | `PATCH /api/topping-groups/[id]` | `DELETE /api/topping-groups/[id]`

---

## Endpoints admin — Productos

### `GET /api/products` | `POST /api/products`

- `GET`: Productos con multimedia, topping groups y disponibilidad por sucursal.
- `POST`: Crea producto con multimedia y disponibilidad inicial.

**Body POST:**
```json
{
  "idCategoria": 1,
  "nombre": "Taco de Suadero",
  "descripcion": "...",
  "gramaje": "150g",
  "precio": 28.00,
  "vigenciaHasta": null,
  "multimedia": [ { "urlRecurso": "...", "nombre": "...", "tipoArchivo": "image/jpeg", "altText": "...", "esPrincipal": true } ]
}
```

### `GET /api/products/[id]` | `PATCH /api/products/[id]` | `DELETE /api/products/[id]`

### `GET /api/products/[id]/topping-groups` | `PUT /api/products/[id]/topping-groups`

- `PUT` reemplaza la asignación: body `{ "grupoIds": [1, 2, 3] }`

---

## Endpoints admin — Combos

### `GET /api/combos` | `POST /api/combos`

**Body POST:**
```json
{
  "nombre": "Combo Taco Supreme",
  "descripcion": "...",
  "precio": 199.00,
  "detalles": [ { "idProducto": 1, "cantidad": 2 }, { "idProducto": 2, "cantidad": 3 } ]
}
```

### `GET /api/combos/[id]` | `PATCH /api/combos/[id]` | `DELETE /api/combos/[id]`

---

## Endpoints admin — Promociones

### `POST /api/promociones` (GET es público)

**Body POST:**
```json
{
  "nombre": "Descuento de Verano",
  "descripcion": "...",
  "tipoDescuento": "Porcentaje",
  "valorDescuento": 15,
  "vigenciaInicio": "2026-06-01T00:00:00Z",
  "vigenciaFin": "2026-08-31T23:59:59Z",
  "detalles": [ { "idProducto": 1, "cantidad": 1, "idCombo": null } ]
}
```

### `PATCH /api/promociones/[id]` | `DELETE /api/promociones/[id]`

---

## Endpoints admin — Sucursales

### `GET /api/sucursales` (sin `?tipo=public`) | `POST /api/sucursales`

- `GET` (con auth admin): Sucursales con datos completos (contacto, ubicación, multimedia, estado).
- `POST`: Crea sucursal asociada a una empresa.

### `GET /api/sucursales/[id]` | `PATCH /api/sucursales/[id]` | `DELETE /api/sucursales/[id]`

---

## Endpoints admin — Empresas

### `GET /api/empresas` | `POST /api/empresas`

- `GET`: Empresas con datos fiscales (nombre comercial, razón social, RFC, whatsapp, domicilio fiscal).
- `POST`: Crea empresa.

### `GET /api/empresas/[id]` | `PATCH /api/empresas/[id]` | `DELETE /api/empresas/[id]`

---

## Endpoints — Órdenes

### `GET /api/orders` | `POST /api/orders`

#### GET
- Si `accountType === "client"`: solo las órdenes del cliente.
- Si es `Administrador`, `Mesero`, `Cocinero Comida` o `Cocinero Bebidas`: todas las órdenes.

#### POST
- **Rate limit:** 10 / 60s. Soporta `Idempotency-Key`.
- **Esquema (Zod):** `createOrderSchema` → `{ idSucursal, idCliente?, idDireccion?, idMesa?, idRepartidor?, idPromocion?, tipoEntrega, numeroComensales, detalles[] }`
- **Cliente:** el pedido es siempre a su nombre (id del JWT); un `idCliente` distinto responde `403`.
- **Personal:** solo `Administrador` y `Mesero`, y deben indicar `idCliente` (`400 CLIENT_REQUIRED`).
- **`Domicilio`** exige `idDireccion` de ese cliente (`400 ADDRESS_REQUIRED` / `400 ADDRESS_NOT_FOUND`).
  La dirección se copia en la orden; en otros tipos de entrega se ignora.

**Body POST resumido:**
```json
{
  "idSucursal": 1,
  "idCliente": 1,
  "tipoEntrega": "Domicilio",
  "numeroComensales": 2,
  "detalles": [
    { "idProducto": 1, "cantidad": 3, "precioUnitario": 25, "toppings": [ { "idTopping": 1, "cantidad": 1, "precioUnitario": 5 } ] }
  ]
}
```

**Valores de `tipoEntrega`:** `"Domicilio"`, `"Para Llevar"`, `"Comensal Mesa"`.

### `GET /api/orders/[id]` | `PATCH /api/orders/[id]` | `DELETE /api/orders/[id]`

- `GET` / `PATCH`: `Administrador`, `Mesero`, `Cocinero Comida`, `Cocinero Bebidas`.
- `DELETE`: Solo `Administrador`.
- `PATCH` esquema: `updateOrderSchema` → `{ idDireccion?, idMesa?, idRepartidor?, idPromocion?, subtotal?, descuento?, total?, tipoEntrega?, numeroComensales? }`

### `PATCH /api/orders/[id]/status`

**Roles:** `Administrador`, `Mesero`, `Cocinero Comida`, `Cocinero Bebidas`.

**Esquema (Zod):** `updateOrderStatusSchema` → `{ estadoOrden }`

**Estados posibles:** `Recibida`, `En Preparacion`, `Lista`, `Enviada`, `En Camino`, `Entregada`, `Cancelada`.

> Al cambiar a ciertos estados (`Lista`, `En Camino`, `Entregada`, `Cancelada`) se dispara notificación WhatsApp al cliente (link `wa.me`).

### `PATCH /api/orders/[id]/payment`

**Descripción:** Establece el método de pago de una orden.

**Esquema (Zod):** `updateOrderPaymentSchema` → `{ metodoPago, pagaCon? }`
- `metodoPago` ∈ `["efectivo", "transferencia", "tarjeta"]`
- `pagaCon` es el monto recibido (decimal).

> Nota: al pagar con `transferencia`, `pagoVerificado` queda en `false` hasta confirmar (ver `verify`).

### `PATCH /api/orders/[id]/payment/verify`

**Descripción:** Confirma que el pago de una orden fue verificado.

**Roles:** `Administrador`, `Mesero`.

### `PATCH /api/orders/[id]/items/[detalleId]`

**Descripción:** Actualiza el estado de un item de la orden (por panel de cocina).

**Roles:** `Administrador`, `Cocinero Comida`, `Cocinero Bebidas`.

**Body:** `{ "estadoItem": "Pendiente" | "En Preparacion" | "Listo" }`

> Comportamiento automático en el servicio: si el último item activo se cancela/lista, la orden avanza a `Cancelada`/`Lista` y se libera la mesa. Se recalculan subtotal/descuento/total.

### `DELETE /api/orders/[id]/items/[detalleId]`

**Descripción:** Cancela un item de la orden (y sus hijos).

**Roles:** `Administrador`, `Mesero`, `Cocinero Comida`, `Cocinero Bebidas`.

---

## Endpoints admin — Disponibilidad

### `GET /api/admin/disponibilidad?tipo=producto&id=1`

**Descripción:** Obtiene las sucursales donde un item está disponible.
**Query:** `tipo` ∈ `producto | combo | promocion | topping`, `id` del item.
**Respuesta:** `{ "idSucursales": [1, 2, 3] }` (array vacío = disponible en todas).

### `PUT /api/admin/disponibilidad`

**Descripción:** Reemplaza la disponibilidad de un item por sucursal.

**Body:**
```json
{ "tipo": "producto", "id": 1, "idSucursales": [1, 2, 3] }
```
Array vacío = disponible en todas (se eliminan las filas de la junction table).

---

## Endpoints admin — Upload

### `POST /api/upload`

**Descripción:** Sube una imagen a Cloudinary y retorna la URL.

- **Rol:** `Administrador`
- **Formato:** `multipart/form-data`, campo `image`
- **Formatos permitidos:** JPEG, PNG, WebP, AVIF
- **Tamaño máximo:** 5MB
- Usa `sharp` para optimización local antes de subir.

**Respuesta:** `{ "success": true, "data": { "url": "https://res.cloudinary.com/..." } }`

---

## Endpoints admin — Estadísticas

### `GET /api/stats`

**Descripción:** Retorna estadísticas del dashboard. **Rol `Administrador`.**

Consulta en paralelo: ventas mensuales, ventas por categoría, pedidos por estado, clientes por mes, productos más vendidos y resumen general.

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "monthlySales": [ { "month": "ene", "total": 15000 } ],
    "salesByCategory": [ { "category": "Tacos", "total": 45000 } ],
    "ordersByStatus": [ { "status": "Pendiente", "count": 15 } ],
    "clientsPerMonth": [ { "month": "ene", "count": 30 } ],
    "topProducts": [ { "name": "Taco al Pastor", "quantity": 150, "total": 3750 } ],
    "summary": { "totalOrders": 150, "totalRevenue": "45000.00", "activeClients": 85 }
  }
}
```

---

## Resumen de roles y permisos

| Endpoint | Método | Sin auth | Cliente | Admin | Mesero | Cocinero Comida | Cocinero Bebidas |
|----------|--------|:--------:|:-------:|:-----:|:------:|:---------------:|:----------------:|
| `/api/health` | GET | X | | | | | |
| `/api/menu` | GET | X | | | | | |
| `/api/menu/combos` | GET | X | | | | | |
| `/api/menu/products/[id]` | GET | X | | | | | |
| `/api/promociones` | GET | X | | | | | |
| `/api/promociones/[id]` | GET | X | | | | | |
| `/api/sucursales?tipo=public` | GET | X | | | | | |
| `/api/payment/info` | GET | X | | | | | |
| `/api/auth/login` | POST | X | | | | | |
| `/api/auth/register` | POST | X | | | | | |
| `/api/auth/logout` | POST | X | | | | | |
| `/api/auth/session` | GET | X | | | | | |
| `/api/orders/guest` | POST | X | | | | | |
| `/api/auth/me` | GET | | X | X | X | X | X |
| `/api/clients` | POST | X | | | | | |
| `/api/clients/[id]/password` | PATCH | | X* | X | | | |
| `/api/clients/[id]/address` | GET/POST | | X* | X | | | |
| `/api/clients/[id]/address/main` | PATCH | | X* | X | | | |
| `/api/clients/[id]/address/[addressId]` | DELETE | | X* | X | | | |
| `/api/orders` | GET | | X | X | X | X | X |
| `/api/clients/me/addresses` | GET/POST | | X | | | | |
| `/api/clients/me/addresses/[addressId]` | PATCH/DELETE | | X | | | | |
| `/api/clients/me/addresses/[addressId]/default` | POST | | X | | | | |
| `/api/orders` | POST | | X | X | X | | |
| `/api/orders/[id]` | GET/PATCH | | | X | X | X | X |
| `/api/orders/[id]` | DELETE | | | X | | | |
| `/api/orders/[id]/status` | PATCH | | | X | X | X | X |
| `/api/orders/[id]/payment` | PATCH | | | X | X | | |
| `/api/orders/[id]/payment/verify` | PATCH | | | X | X | | |
| `/api/orders/[id]/items/[detalleId]` | PATCH | | | X | | X | X |
| `/api/orders/[id]/items/[detalleId]` | DELETE | | | X | X | X | X |
| `/api/clients` | GET | | | X | | | |
| `/api/clients/[id]/status` | PATCH | | | X | | | |
| `/api/users` | GET/POST | | | X | | | |
| `/api/users/[id]` | GET/PATCH | | | X | | | |
| `/api/users/[id]/password` | PATCH | | | X | X* | | |
| `/api/users/[id]/password/reset` | POST | | | X | | | |
| `/api/users/[id]/password/forced` | PATCH | | | | X* | | |
| `/api/categories` | GET/POST | | | X | | | |
| `/api/products` | GET/POST | | | X | | | |
| `/api/products/[id]` | GET/PATCH/DELETE | | | X | | | |
| `/api/products/[id]/topping-groups` | GET/PUT | | | X | | | |
| `/api/combos` | GET/POST | | | X | | | |
| `/api/combos/[id]` | GET/PATCH/DELETE | | | X | | | |
| `/api/topping-groups` | GET/POST | | | X | | | |
| `/api/topping-groups/[id]` | GET/PATCH/DELETE | | | X | | | |
| `/api/toppings` | GET/POST | | | X | | | |
| `/api/toppings/[id]` | PATCH/DELETE | | | X | | | |
| `/api/promociones` | POST | | | X | | | |
| `/api/promociones/[id]` | PATCH/DELETE | | | X | | | |
| `/api/sucursales` | GET/POST | | | X | | | |
| `/api/sucursales/[id]` | GET/PATCH/DELETE | | | X | | | |
| `/api/empresas` | GET/POST | | | X | | | |
| `/api/empresas/[id]` | GET/PATCH/DELETE | | | X | | | |
| `/api/admin/disponibilidad` | GET/PUT | | | X | | | |
| `/api/stats` | GET | | | X | | | |
| `/api/upload` | POST | | | X | | | |

> `X*` = propietario de la cuenta (el propio cliente/usuario) o Administrador.
> `/api/whatsapp/qr` está definido como `GET` en el archivo; verificar método real antes de consumir (expuesto en `src/pages/api/whatsapp/qr.ts`).

---

## Variables de entorno relevantes

| Variable | Uso |
|----------|-----|
| `DATABASE_STRING` | Cadena de conexión MySQL |
| `JWT_SECRET` | Secreto para firmar tokens |
| `JWT_EXPIRES` | Expiración del token (ej. `7d`) |
| `BANK_CLABE` | CLABE para pagos por transferencia (`/api/payment/info`) |
| `BANK_NAME` | Nombre del banco para pagos por transferencia |
| `WHATSAPP_BUSINESS_PHONE` | Teléfono del negocio (modo `wa.me`) |
| `WHATSAPP_ENABLED` | `true` para activar notificaciones WhatsApp por `wa.me` |
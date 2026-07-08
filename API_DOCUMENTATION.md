# Documentación de la API — Las Delicias de la Birria

## Stack tecnológico

| Componente | Tecnología |
|------------|-----------|
| **Framework web** | Astro 6 (con adapter Node standalone) |
| **Lenguaje** | TypeScript (strict mode) |
| **Base de datos** | PostgreSQL (Neon Serverless) |
| **ORM** | Drizzle ORM con `@neondatabase/serverless` (Neon HTTP driver) |
| **Autenticación** | JWT (jsonwebtoken) + HttpOnly cookie |
| **Validación** | Zod 4 |
| **Rate limiting** | In-memory (`Map` con TTL) |
| **Idempotencia** | In-memory (`Map` con TTL 60s) |
| **Imágenes** | Sharp (optimización local), Cloudinary (subida/procesamiento) |
| **Hashing** | bcrypt |
| **Frontend** | React 19, Tailwind CSS 4, Framer Motion |
| **SEO** | `@astrojs/sitemap` (sitemap-index.xml) |

## Estructura de la base de datos

26 tablas en PostgreSQL, todas definidas con Drizzle en `src/db/schemas/`:

**Catálogos base:**
- `empresas` — Empresas/restaurantes dueños de sucursales
- `sucursal` — Sucursales activas con datos de contacto y ubicación
- `categorias` — Categorías de productos (Ej: "Tacos", "Bebidas")
- `productos` — Productos individuales con precio y vigencia
- `combos` — Combos con precio y vigencia
- `grupos_toppings` — Grupos de toppings (Ej: "Quesos", "Salsas") con `max_seleccionados`
- `toppings` — Toppings individuales con precio extra por grupo
- `promociones` — Promociones con tipo de descuento y vigencia

**Relaciones:**
- `combo_detalles` — Productos que componen un combo
- `promociones_detalles` — Productos/combos que componen una promoción
- `producto_grupos_toppings` — Asignación de grupos de toppings a productos
- `producto_multimedia` — Imágenes de productos
- `combo_multimedia` — Imágenes de combos
- `promociones_multimedia` — Imágenes de promociones
- `sucursal_multimedia` — Imágenes de sucursales

**Disponibilidad (junction tables):**
- `producto_sucursal` — Disponibilidad de productos por sucursal
- `combo_sucursal` — Disponibilidad de combos por sucursal
- `promocion_sucursal` — Disponibilidad de promociones por sucursal
- `topping_sucursal` — Disponibilidad de toppings por sucursal

**Usuarios y clientes:**
- `usuarios` — Usuarios del sistema (Administrador, Repartidor, Mesero)
- `clientes` — Clientes registrados
- `direcciones_clientes` — Direcciones de envío por cliente

**Órdenes:**
- `ordenes` — Órdenes/pedidos con tipo de entrega, estado, total
- `detalle_ordenes` — Detalle de cada orden (productos, combos, toppings)
- `mesas` — Mesas para órdenes en restaurante

## Convención de nomenclatura en DB

- Las columnas en PostgreSQL usan `snake_case`.
- Drizzle mapea a `camelCase` en TypeScript.
- Excepción documentada: columna `corrreo` (triple r) en tabla `usuarios` — se conserva tal cual en DB por ser el nombre real de columna.

## Autenticación

### Mecanismo

La API usa JWT con las siguientes características:

- **Payload:** `{ id, accountType: "user" | "client", rol?: "Administrador" | "Repartidor" | "Mesero" }`
- **Transmisión:** Cookie `HttpOnly; Secure; SameSite=Lax; Path=/` (via `Set-Cookie`) o header `Authorization: Bearer <token>`
- **Expiración:** Configurable vía `JWT_EXPIRES` (formato: `7d`, `24h`, `60m`, etc.)
- **Verificación:** `authMiddleware(request)` — extrae token de cookie o header Bearer, verifica con `JWT_SECRET`
- **Roles:** `roleMiddleware(payload, rolesPermitidos)` — verifica que el rol esté en la lista

### Flujo

1. `POST /api/auth/login` o `POST /api/auth/register` — el servidor responde con `Set-Cookie: token=...`
2. El navegador/envía automáticamente la cookie en requests subsecuentes
3. Cada endpoint protegido ejecuta `authMiddleware` + opcionalmente `roleMiddleware`
4. `POST /api/auth/logout` — limpia la cookie

### Rate limiting

Endpoints con rate limiting (in-memory, por IP vía `x-forwarded-for` o `cf-connecting-ip`):

| Endpoint | Límite | Ventana |
|----------|--------|---------|
| `POST /api/auth/login` | 5 requests | 60 segundos |
| `POST /api/auth/register` | 5 requests | 60 segundos |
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
{
  "success": true,
  "data": { ... }
}
```

### Error (400/401/403/404/429/500)

```json
{
  "success": false,
  "error": "ERROR_CODE",
  "message": "Descripción opcional para el usuario"
}
```

Para errores de validación Zod, el `error` puede contener un array de issues:

```json
{
  "success": false,
  "error": "VALIDATION_ERROR",
  "issues": [
    { "path": ["email"], "message": "Email inválido" }
  ]
}
```

---

## Endpoints públicos (sin autenticación)

### `GET /api/menu`

**Descripción:** Devuelve todos los productos activos agrupados por categoría para el menú público.

**Funcionamiento:**
1. Consulta `productos` con join a `categorias`
2. Filtra opcionalmente por `?sucursalId=` — si se provee, solo incluye productos disponibles en esa sucursal (vía `producto_sucursal`)
3. Agrupa los resultados por `nombreCategoria`
4. Cada producto incluye: id, nombre, descripción, precio, imagen principal y array de multimedia

**Query params:**
- `sucursalId` (opcional) — Filtrar por sucursal

**Importancia:** Endpoint principal del menú público. Es la puerta de entrada para que los clientes vean los productos disponibles.

**Respuesta:**
```json
{
  "success": true,
  "data": [
    {
      "name": "Tacos",
      "items": [
        { "id": 1, "name": "Taco de Birria", "description": "...", "price": "25.00", "image": "...", "multimedia": [...] }
      ]
    }
  ]
}
```

---

### `GET /api/menu/combos`

**Descripción:** Devuelve todos los combos activos para el menú público.

**Funcionamiento:**
1. Consulta `combos` con sus detalles (productos incluidos) y multimedia
2. Filtra opcionalmente por `?sucursalId=`
3. Cada combo incluye: id, nombre, descripción, precio, productos que lo componen, imagen

**Query params:**
- `sucursalId` (opcional)

**Importancia:** Permite a los clientes ver paquetes/combinaciones de productos.

---

### `GET /api/menu/products/[id]`

**Descripción:** Devuelve un producto individual con sus grupos de toppings.

**Funcionamiento:**
1. Busca el producto por ID con sus datos de categoría
2. Obtiene los grupos de toppings asignados via `producto_grupos_toppings`
3. Retorna: id, nombre, descripción, gramaje, precio, multimedia, y `toppingGroups[]` con los toppings de cada grupo

**Importancia:** Usado por el frontend para mostrar la pantalla de personalización de un producto (p. ej., elegir salsa, queso extra, etc.).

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

---

### `GET /api/promociones`

**Descripción:** Devuelve las promociones activas para el público.

**Funcionamiento:**
1. Consulta `promociones` activas (vigencia actual)
2. Opcionalmente filtra por `?sucursalId=`
3. Enriquece cada promoción con sus detalles (productos/combos incluidos) y multimedia
4. Calcula `precioCalculado` basado en los productos/combos incluidos menos el descuento

**Query params:**
- `sucursalId` (opcional)

**Importancia:** Muestra ofertas y descuentos activos a los clientes.

---

### `GET /api/promociones/[id]`

**Descripción:** Devuelve una promoción individual con todos sus detalles.

**Funcionamiento:**
1. Busca la promoción por ID
2. Si es pública (GET sin auth), retorna solo datos básicos más detalles
3. Si es admin (con auth + rol), retorna datos completos incluyendo metadatos de creación

**Importancia:** Usado por el frontend público para mostrar detalle de una promoción y por el dashboard para editar.

---

### `GET /api/sucursales?tipo=public`

**Descripción:** Devuelve solo las sucursales activas (nombre e ID).

**Funcionamiento:**
1. Si `?tipo=public`, filtra `sucursal` donde `estaActiva = true`
2. Retorna solo `{ idSucursal, nombre }` para consumo público
3. Sin `?tipo=public` (mismo archivo), requiere auth admin y retorna datos completos

**Importancia:** Usado en dropdowns públicos (Header, Menu, Promociones) para que el cliente seleccione su sucursal.

---

### `POST /api/auth/login`

**Descripción:** Autentica un usuario o cliente y establece cookie JWT.

**Funcionamiento:**
1. Rate-limited (5 requests/min por IP)
2. Valida body con esquema Zod (`{ correo, password }`)
3. Busca primero en `usuarios`, luego en `clientes` por correo
4. Verifica password con bcrypt
5. Genera JWT con payload `{ id, accountType, rol }`
6. Setea cookie `HttpOnly; Secure; SameSite=Lax; Path=/` con el token

**Rate limit:** 5 requests / 60s

**Importancia:** Punto de entrada para empleados (admin/repartidor/mesero) y clientes registrados.

**Body:**
```json
{ "correo": "user@example.com", "password": "miPassword" }
```

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "user": { "id": 1, "nombre": "Admin", "correo": "...", "rol": "Administrador", ... }
  }
}
```

---

### `POST /api/auth/register`

**Descripción:** Registra un nuevo cliente y establece cookie JWT.

**Funcionamiento:**
1. Rate-limited (5 requests/min por IP)
2. Valida body con esquema Zod (`{ nombre, apellidoPaterno?, apellidoMaterno?, telefono, correo, password }`)
3. Hashea password con bcrypt
4. Inserta en `clientes`
5. Genera JWT y setea cookie

**Rate limit:** 5 requests / 60s

**Importancia:** Permite a nuevos clientes crear una cuenta para hacer pedidos.

---

### `POST /api/auth/logout`

**Descripción:** Cierra la sesión limpiando la cookie JWT.

**Funcionamiento:** Setea `Set-Cookie: token=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`

**Importancia:** Permite al usuario cerrar sesión explícitamente.

---

### `POST /api/orders/guest`

**Descripción:** Crea un pedido como invitado (sin registro).

**Funcionamiento:**
1. Rate-limited (5 requests/min por IP)
2. Soporta `Idempotency-Key` para prevenir duplicados
3. Valida body con `guestOrderSchema`
4. Crea un cliente temporal con correo aleatorio (`invitado_TIMESTAMP_RANDOM@temp.com`)
5. Si se provee dirección, la crea como dirección principal
6. Crea la orden llamando a `createOrder()`

**Rate limit:** 5 requests / 60s

**Importancia:** Permite a clientes no registrados hacer pedidos sin crear cuenta, eliminando fricción en la conversión.

---

### `POST /api/clients`

**Descripción:** Crea un nuevo cliente. Sin autenticación requerida.

**Funcionamiento:**
1. Valida body con `createClientSchema` (Zod)
2. Hashea password con bcrypt
3. Inserta en `clientes` con `createUserId: 1` (usuario por defecto)

**Nota:** Aunque no requiere auth, es usado internamente desde el dashboard admin también.

**Importancia:** Endpoint dual — público para registro y admin para crear clientes manualmente.

---

## Endpoints con autenticación (cualquier rol)

### `GET /api/auth/session`

**Descripción:** Verifica el estado de la sesión actual. Siempre retorna 200.

**Funcionamiento:**
1. Ejecuta `authMiddleware` (no requiere auth — es graceful)
2. Si hay token válido, busca el usuario/cliente en DB y retorna datos completos
3. Si no hay token o es inválido, retorna `{ authenticated: false }`

**Importancia:** Usado por el frontend al cargar para determinar si mostrar login o dashboard.

**Respuesta (autenticado):**
```json
{
  "success": true,
  "data": {
    "authenticated": true,
    "accountType": "user",
    "id": 1,
    "rol": "Administrador",
    "user": { ... }
  }
}
```

**Respuesta (no autenticado):**
```json
{
  "success": true,
  "data": {
    "authenticated": false
  }
}
```

---

### `GET /api/auth/me`

**Descripción:** Retorna el perfil completo del usuario/cliente autenticado.

**Funcionamiento:**
1. Requiere auth (retorna 401 si no hay token)
2. Busca el registro completo en DB según `accountType` y `id` del payload

**Importancia:** Usado por el dashboard y perfil de usuario.

---

### `GET /api/orders` | `POST /api/orders`

#### GET

**Descripción:** Lista órdenes con filtro por rol.

**Funcionamiento:**
1. Requiere auth (401 si no)
2. Si `accountType === "client"`: retorna solo las órdenes del cliente
3. Si es Admin/Repartidor/Mesero: retorna todas las órdenes del sistema

**Importancia:** El comportamiento varía según el rol — clientes ven su historial, empleados ven todas las órdenes para gestión.

#### POST

**Descripción:** Crea una orden como usuario autenticado.

**Funcionamiento:**
1. Rate-limited (10 requests/min por IP)
2. Soporta `Idempotency-Key`
3. Requiere auth (401 si no hay sesión)
4. Valida body con `createOrderSchema`
5. Si `accountType === "client"`, usa `userId: 1` (el cliente no es un "usuario" del sistema)
6. Si es autenticado como Admin/Repartidor, usa su propio `userId`
7. Crea la orden con detalles, expandiendo promociones y toppings

**Rate limit:** 10 requests / 60s

**Importancia:** Endpoint principal para creación de pedidos por clientes registrados.

---

### `GET/POST/PATCH/DELETE /api/clients/[id]/address*`

#### Direcciones de clientes

**Descripción:** CRUD completo de direcciones de envío para clientes.

**Endpoints específicos:**
- `GET /api/clients/[id]/address` — Lista direcciones del cliente (cliente solo ve las suyas, admin ve todas)
- `POST /api/clients/[id]/address` — Crea nueva dirección (cliente solo para sí mismo)
- `PATCH /api/clients/[id]/address` — Cambia dirección principal (legacy)
- `PATCH /api/clients/[id]/address/main` — Establece una dirección como principal
- `DELETE /api/clients/[id]/address/[addressId]` — Elimina dirección (cliente solo las suyas)

**Importancia:** Los clientes necesitan gestionar sus direcciones de envío para pedidos a domicilio.

---

### `PATCH /api/users/[id]/password`

**Descripción:** Cambia la contraseña de un usuario.

**Funcionamiento:**
1. Requiere auth
2. Si el usuario autenticado es Admin, puede cambiar cualquier contraseña
3. Si no es Admin, solo puede cambiar su propia contraseña
4. Valida contraseña actual antes de cambiarla

**Importancia:** Seguridad de cuentas — permite cambio de contraseña tanto por el usuario como por un admin.

---

## Endpoints admin — Categorías

### `GET /api/categories` | `POST /api/categories`

**Descripción:** CRUD de categorías de productos.

**Funcionamiento:**
- `GET`: Retorna todas las categorías (id, nombre, descripción)
- `POST`: Crea nueva categoría (requiere nombre y opcionalmente descripción)

**Importancia:** Las categorías organizan el menú. Son referencia para `productos.idCategoria`.

---

## Endpoints admin — Toppings & Grupos de Toppings

### `GET /api/toppings? idGrupo=` | `POST /api/toppings`

**Descripción:** CRUD de toppings.

**Funcionamiento:**
- `GET` con `?idGrupo=` — Retorna toppings filtrados por grupo
- `POST` — Crea nuevo topping con nombre, descripción, precio extra, grupo asignado

### `PATCH /api/toppings/[id]` | `DELETE /api/toppings/[id]`

- `PATCH`: Actualiza topping (nombre, precio extra, etc.)
- `DELETE`: Elimina topping

### `GET /api/topping-groups` | `POST /api/topping-groups`

**Descripción:** CRUD de grupos de toppings (Ej: "Quesos", "Salsas", "Extras").

**Funcionamiento:**
- `GET`: Retorna todos los grupos
- `POST`: Crea grupo con nombre, descripción opcional y `maxSeleccionados` (límite de selección por producto)

### `GET /api/topping-groups/[id]` | `PATCH /api/topping-groups/[id]` | `DELETE /api/topping-groups/[id]`

- `GET`: Grupo individual con sus toppings
- `PATCH`: Actualiza grupo
- `DELETE`: Elimina grupo (cascade a toppings)

**Importancia:** Los grupos de toppings permiten personalizar productos (Ej: elegir hasta 2 salsas). Es una característica clave del menú.

---

## Endpoints admin — Productos

### `GET /api/products` | `POST /api/products`

**Descripción:** CRUD de productos desde el dashboard admin.

**Funcionamiento:**
- `GET`: Retorna todos los productos con detalles completos (multimedia, topping groups, disponibilidad por sucursal)
- `POST`: Crea producto con datos básicos más multimedia y disponibilidad inicial

### `GET /api/products/[id]` | `PATCH /api/products/[id]` | `DELETE /api/products/[id]`

- `GET`: Producto individual con multimedia y topping groups
- `PATCH`: Actualiza producto (nombre, precio, descripción, etc.) y reemplaza multimedia si se envía
- `DELETE`: Elimina producto (y multimedia asociada)

### `GET /api/products/[id]/topping-groups` | `PUT /api/products/[id]/topping-groups`

**Descripción:** Asignación de grupos de toppings a un producto.

- `GET`: Grupos de toppings actualmente asignados al producto
- `PUT`: Reemplaza completamente la asignación (recibe `{ idGrupos: number[] }`)

**Importancia:** Control completo del inventario de productos desde el dashboard admin.

---

## Endpoints admin — Combos

### `GET /api/combos` | `POST /api/combos`

**Descripción:** CRUD de combos.

**Funcionamiento:**
- `GET`: Todos los combos con sus productos incluidos (`combo_detalles`)
- `POST`: Crea combo con nombre, precio, vigencia, multimedia y productos que lo componen

### `GET /api/combos/[id]` | `PATCH /api/combos/[id]` | `DELETE /api/combos/[id]`

**Importancia:** Los combos permiten agrupar productos en paquetes con precio especial.

---

## Endpoints admin — Promociones

### `POST /api/promociones` (GET es público)

**Descripción:** Crea una nueva promoción/descuento.

**Funcionamiento:**
1. Recibe nombre, descripción, tipo de descuento (porcentaje/monto fijo), valor, vigencia, detalles (productos/combos incluidos), multimedia y disponibilidad por sucursal
2. Inserta la promoción con sus detalles en `promociones_detalles` y multimedia en `promociones_multimedia`
3. Enriquece la promoción con relaciones (nombres de productos/combos) y la retorna

### `PATCH /api/promociones/[id]` | `DELETE /api/promociones/[id]`

- `PATCH`: Actualiza promoción (reemplaza detalles y multimedia si se provee)
- `DELETE`: Elimina promoción

**Importancia:** Las promociones son una herramienta de marketing clave. Permiten descuentos por tiempo limitado en combos de productos.

---

## Endpoints admin — Sucursales

### `GET /api/sucursales` (sin `?tipo=public`) | `POST /api/sucursales`

**Descripción:** CRUD completo de sucursales desde el dashboard.

**Funcionamiento:**
- `GET`: Retorna todas las sucursales con datos completos (nombre, whatsapp, dirección, url maps, multimedia, estado activo/inactivo)
- `POST`: Crea nueva sucursal asociada a una empresa, con datos de contacto y ubicación

### `GET /api/sucursales/[id]` | `PATCH /api/sucursales/[id]` | `DELETE /api/sucursales/[id]`

**Importancia:** Las sucursales son el núcleo del negocio — todo el menú, disponibilidad y órdenes giran en torno a ellas.

---

## Endpoints admin — Empresas

### `GET /api/empresas` | `POST /api/empresas`

**Descripción:** CRUD de empresas dueñas de sucursales.

**Funcionamiento:**
- `GET`: Todas las empresas con datos fiscales (nombre comercial, razón social, RFC, whatsapp, domicilio fiscal)
- `POST`: Crea nueva empresa

### `GET /api/empresas/[id]` | `PATCH /api/empresas/[id]` | `DELETE /api/empresas/[id]`

**Importancia:** Soporte multi-empresa. Cada sucursal pertenece a una empresa.

---

## Endpoints admin — Usuarios

### `GET /api/users` | `POST /api/users`

**Descripción:** CRUD de usuarios del sistema (empleados).

**Funcionamiento:**
- `GET`: Lista todos los usuarios (excluye password hashes via DTO)
- `POST`: Crea usuario con nombre, correo, rol (Administrador/Repartidor/Mesero), password

### `GET /api/users/[id]` | `PATCH /api/users/[id]`

- `GET`: Usuario individual
- `PATCH`: Actualiza datos del usuario (excepto password — hay endpoint específico)

**Importancia:** Gestión de empleados — admins, repartidores y meseros pueden acceder al sistema.

---

## Endpoints admin — Clientes

### `GET /api/clients`

**Descripción:** Lista todos los clientes registrados (para dashboard admin).

**Funcionamiento:** Retorna todos los clientes con datos completos (excluye password hash via DTO).

### `PATCH /api/clients/[id]/status`

**Descripción:** Activa o desactiva un cliente.

**Funcionamiento:** Recibe `{ estaActivo: boolean }` y actualiza el estado del cliente.

**Importancia:** Permite a los admins desactivar clientes problemáticos.

---

## Endpoints admin — Órdenes

### `GET /api/orders/[id]` | `PATCH /api/orders/[id]` | `DELETE /api/orders/[id]`

**Descripción:** CRUD de órdenes individuales.

**Funcionamiento:**
- `GET`: Retorna orden completa con detalles, datos del cliente, dirección, etc. (Admin/Repartidor)
- `PATCH`: Actualiza orden (Admin/Repartidor) — puede cambiar tipo de entrega, dirección, mesa, repartidor asignado, etc.
- `DELETE`: Elimina orden (Admin only)

### `PATCH /api/orders/[id]/status`

**Descripción:** Actualiza el estado de una orden.

**Funcionamiento:**
1. Recibe `{ estado: string }`
2. Actualiza `ordenes.estadoOrden`
3. Roles permitidos: Administrador, Repartidor, Mesero

**Estados posibles:** Recibida → Preparando → Lista → Entregada/Cancelada

**Importancia:** Pipeline de gestión de pedidos — desde que llega hasta que se entrega.

---

## Endpoints admin — Disponibilidad

### `GET /api/admin/disponibilidad?tipo=producto&id=1`

**Descripción:** Obtiene las sucursales donde un item está disponible.

**Funcionamiento:**
1. Recibe `?tipo=` (producto|combo|promocion|topping) e `?id=` (ID del item)
2. Retorna `{ idSucursales: number[] }`
3. Array vacío significa "disponible en todas las sucursales"

### `PUT /api/admin/disponibilidad`

**Descripción:** Establece/reemplaza la disponibilidad de un item por sucursal.

**Funcionamiento:**
1. Recibe `{ tipo, id, idSucursales: number[] }`
2. Valida que los IDs de sucursal no sean nulos ni NaN
3. Elimina todas las asignaciones existentes para ese item
4. Inserta nuevas filas en la junction table correspondiente
5. Array vacío = disponible en todas (se borran todas las filas)

**Body:**
```json
{
  "tipo": "producto",
  "id": 1,
  "idSucursales": [1, 2, 3]
}
```

**Importancia:** Sistema clave del negocio — permite controlar qué productos están disponibles en qué sucursales. Un item sin filas en la junction table = disponible en todas.

---

## Endpoints admin — Upload

### `POST /api/upload`

**Descripción:** Sube una imagen a Cloudinary y retorna la URL.

**Funcionamiento:**
1. Recibe `multipart/form-data` con campo `image`
2. Solo acepta: JPEG, PNG, WebP, AVIF
3. Tamaño máximo: 5MB
4. Usa `sharp` para optimización y `cloudinary` para subida

**Importancia:** Usado desde el dashboard admin para subir imágenes de productos, combos, promociones y sucursales.

---

## Endpoints admin — Estadísticas

### `GET /api/stats`

**Descripción:** Retorna estadísticas completas del dashboard.

**Funcionamiento:** Ejecuta 6 consultas en paralelo:
1. `monthlySales` — Ventas mensuales (últimos 12 meses)
2. `salesByCategory` — Ventas agrupadas por categoría de producto
3. `ordersByStatus` — Conteo de órdenes por estado
4. `clientsPerMonth` — Nuevos clientes registrados por mes (últimos 12)
5. `topProducts` — Productos más vendidos
6. `summary` — Resumen general (total órdenes, ingresos, clientes activos, etc.)

**Importancia:** Dashboard principal del admin — muestra KPIs del negocio en tiempo real.

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "monthlySales": [...],
    "salesByCategory": [...],
    "ordersByStatus": [...],
    "clientsPerMonth": [...],
    "topProducts": [...],
    "summary": {
      "totalOrders": 150,
      "totalRevenue": "45000.00",
      "activeClients": 85,
      ...
    }
  }
}
```

---

## Resumen de roles y permisos

| Rol | Acceso |
|-----|--------|
| **Sin auth** | Menú público, promociones, sucursales públicas, login, register, guest orders |
| **Cliente** | Sesión, perfil, órdenes propias, direcciones propias, cambio de password propio |
| **Administrador** | TODO: CRUD completo de todas las entidades, estadísticas, upload, disponibilidad, gestión de usuarios |
| **Repartidor** | Órdenes (listar, ver, actualizar), cambio de estado de órdenes |
| **Mesero** | Órdenes (listar), cambio de estado de órdenes |

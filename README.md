# Las Delicias de la Birria

Sistema de pedidos en línea para restaurante de birria. Permite a los clientes realizar pedidos para domicilio, recoger en local, o desde mesa, con gestión de menú, combos, promociones, toppings, y notificaciones por WhatsApp.

## Características

- **Menú público** con productos, combos, promociones y filtros por sucursal
- **Pedidos como invitado** o registrado, con rate limiting e idempotencia
- **Panel de administración** (CRUD de productos, categorías, combos, toppings, promociones, sucursales, empresas, usuarios y clientes)
- **Panel de cocina** con gestión de estado por item (`Pendiente` → `En Preparacion` → `Listo`)
- **Pagos**: efectivo, transferencia con verificación, tarjeta
- **Direcciones** del cliente con dirección principal
- **WhatsApp**: notificaciones automáticas por `wa.me` al cambiar estado de pedido
- **Estadísticas** del dashboard (ventas mensuales, top productos, pedidos por estado)

## Stack

| Componente | Tecnología |
|------------|-----------|
| Framework | Astro 6 (modo server, adapter Node standalone) |
| Frontend | React 19, Tailwind CSS 4, Framer Motion |
| Lenguaje | TypeScript (strict) |
| Base de datos | MySQL 8 |
| ORM | Drizzle ORM |
| Validación | Zod 4 |
| Autenticación | JWT + HttpOnly cookie |
| Imágenes | sharp + Cloudinary |
| Hashing | bcrypt |

## Estructura del proyecto

```
/
├── public/                      # Assets estáticos
├── scripts/                     # Scripts utilitarios (optimize-images)
├── src/
│   ├── components/              # Componentes React
│   ├── db/
│   │   ├── schemas/             # Esquemas Drizzle (tablas MySQL)
│   │   ├── relations/           # Relaciones Drizzle
│   │   └── index.ts             # Conexión a la base de datos
│   ├── dtos/                    # Data Transfer Objects (tipos de respuesta)
│   ├── layouts/                 # Layouts de Astro
│   ├── lib/                     # Utilidades (auth, upload, responses, etc.)
│   ├── middlewares/             # Auth y role middleware
│   ├── pages/
│   │   ├── api/                 # API REST
│   │   │   ├── admin/           # Disponibilidad
│   │   │   ├── auth/            # Login, register, logout, session
│   │   │   ├── categories/      # CRUD categorías
│   │   │   ├── clients/         # CRUD clientes + direcciones
│   │   │   ├── combos/          # CRUD combos
│   │   │   ├──empresas/         # CRUD empresas
│   │   │   ├── menu/            # Menú público
│   │   │   ├── orders/          # Órdenes, estado, pagos, items
│   │   │   ├── products/        # CRUD productos + toppings
│   │   │   ├── promociones/     # CRUD promociones
│   │   │   ├── stats/           # Estadísticas dashboard
│   │   │   ├── sucursales/      # CRUD sucursales
│   │   │   ├── topping-groups/  # CRUD grupos de toppings
│   │   │   ├── toppings/        # CRUD toppings
│   │   │   ├── upload/          # Subida de imágenes
│   │   │   ├── users/           # CRUD usuarios + contraseñas
│   │   │   ├── whatsapp/        # Estado del servicio WhatsApp
│   │   │   └── health.ts        # Health check
│   │   └── [...]/               # Páginas del sitio (Astro/React)
│   ├── schemas/                 # Esquemas Zod de validación
│   ├── services/                # Lógica de negocio
│   └── styles/                  # Estilos globales
├── API_DOCUMENTATION.md         # Documentación completa de la API
├── astro.config.mjs
└── package.json
```

## Requisitos

- **Node.js ≥ 22.12** (ver `engines` en `package.json`)

## Instalación

```sh
# Clonar
git clone https://github.com/TU_USUARIO/las-delicias-de-la-birria.git
cd las-delicias-de-la-birria

# Instalar dependencias
npm install

# Crear el archivo .env con las variables necesarias (ver tabla abajo).
# .env está en .gitignore: no se versiona.
```

## Levantar el servidor

**Desarrollo** (recarga en caliente, disponible en `http://localhost:4321`):

```sh
npm run dev
```

**Producción** (requiere build previo):

```sh
npm run build    # optimiza imágenes y compila el proyecto
npm run start    # sirve el build de producción
npm run preview  # solo previsualización local del build
```

## Variables de entorno

| Variable | Descripción |
|----------|-------------|
| `DATABASE_STRING` | Cadena de conexión MySQL (`mysql://usuario:pass@host:3306/bd`) |
| `DATABASE_URL` | Alternativa a `DATABASE_STRING` (se usa si está definida) |
| `JWT_SECRET` | Secreto para firmar tokens JWT |
| `JWT_EXPIRES` | Tiempo de expiración del token (ej. `7d`, `24h`) |
| `CLOUDINARY_CLOUD_NAME` | Cloud de Cloudinary (requerido para subir imágenes) |
| `CLOUDINARY_API_KEY` | API key de Cloudinary |
| `CLOUDINARY_API_SECRET` | API secret de Cloudinary |
| `BANK_CLABE` | CLABE bancaria (mostrada en `/api/payment/info`) |
| `BANK_NAME` | Nombre del banco |
| `WHATSAPP_BUSINESS_PHONE` | Teléfono del negocio para links `wa.me` |
| `WHATSAPP_ENABLED` | `true` para activar notificaciones WhatsApp |
| `LOG_LEVEL` | Nivel de log (opcional: `debug`, `info`, `warn`, `error`) |

## Scripts

| Comando | Qué hace |
|---------|----------|
| `npm run dev` | Servidor de desarrollo con recarga en caliente (`http://localhost:4321`) |
| `npm run build` | Optimiza imágenes y genera el build de producción (salida en `dist/`) |
| `npm run preview` | Sirve el build de producción solo para previsualización local |
| `npm run start` | Arranca el servidor standalone de producción (`dist/server/entry.mjs`) |
| `npm run db:generate` | Genera migraciones Drizzle desde los esquemas (`src/db/schemas`) |
| `npm run db:migrate` | Aplica las migraciones pendientes a la base de datos |
| `npm run optimize:images` | Optimiza imágenes en `public/` (script `scripts/optimize-images.mjs`) |
| `npm run astro` | Ejecuta comandos de Astro (ej. `npm run astro check`) |

## Documentación de la API

Ver [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) para documentación completa de todos los endpoints, esquemas de validación, y permisos por rol.

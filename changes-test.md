# Optimización de rendimiento mobile (Lighthouse)

## Resumen de cambios

Se implementaron optimizaciones para mejorar la puntuación de Lighthouse en mobile, pasando de **34 de performance** (LCP 7.1s, TBT 2080ms) a un objetivo de **80+**.

---

## 1. Imágenes: WebP + redimensionamiento

**Archivo:** `scripts/optimize-images.mjs`

- Redimensionamiento a max 1200px
- WebP calidad 80
- Eliminación automática de originales JPG/PNG

### Resultado: 17.2 MB → 2.2 MB (87% menos)

---

## 2. Hydration diferida de componentes React

### Cambio principal: `client:load` → `client:visible` / `client:idle`

| Página | Componente | Antes | Después | Impacto |
|---|---|---|---|---|
| `/menu` | MenuView | `client:load` | **`client:visible`** | No bloquea render |
| `/combos` | CombosView | `client:load` | **`client:visible`** | No bloquea render |
| `/promociones` | PromosView | `client:load` | **`client:visible`** | No bloquea render |
| `/dashboard` | DashboardPage | `client:load` | **`client:idle`** | Carga diferida |
| `/waiter` | WaitressPanel | `client:load` | **`client:idle`** | Carga diferida |
| `/cocina` | CocinaPage | `client:load` | **`client:idle`** | Carga diferida |
| `/client` | ClientsPage | `client:load` | **`client:idle`** | Carga diferida |

**Beneficio:** React + framer-motion ya no se descargan ni ejecutan al cargar la página. Solo se hidratan cuando el usuario scrollea hasta la sección (o cuando el navegador está idle en paneles).

---

## 3. Hero de portada: React → HTML estático

**Archivos afectados:**
- `src/components/IndexPage/Hero.tsx` → eliminado (era React con framer-motion)
- `src/components/IndexPage/Hero.astro` → creado (Astro nativo, sin JS)

Se reemplazaron animaciones de `framer-motion` por **CSS animations nativas**:
- `hero-fade-up`, `hero-fade-down`, `hero-fade-in`
- `hero-spring-rotate`, `hero-scale-in`

**Beneficio:** La página de inicio ya no carga React ni framer-motion. Pasa de ~189KB de JS a ~7KB (Astro routing).

---

## 4. Prerender de páginas públicas (SSG)

### Configuración: `astro.config.mjs`
- Cambiado de `output: "server"` a `output: "static"` (prerender por defecto)
- Páginas públicas con `export const prerender = true`
- Paneles protegidos + APIs con `export const prerender = false`

### Páginas prerenderizadas (HTML estático):
- `/` (index)
- `/menu`
- `/combos`
- `/promociones`
- `/about`
- `/login`
- `/register`

### Páginas SSR (server-rendered):
- `/dashboard`
- `/waiter`
- `/cocina`
- `/client`
- Todas las rutas API

**Beneficio:** Las páginas públicas se sirven como HTML estático desde el CDN/servidor. **TTFB se reduce de ~500-1000ms a ~10-50ms.**

---

## 5. Accesibilidad y meta tags

### Aria-labels en todos los botones
**Archivos:** `DashboardPage/Sidebar.tsx`, `WaitressPanel/Sidebar.tsx`, `ClientsPage/Sidebar.tsx`, `CocinaPage/Sidebar.tsx`, `Dashboard.tsx`, `WaitressPanel.tsx`, `ClientsPage.tsx`, `CocinaPage.tsx`

- `aria-label` en botones hamburguesa, navegación, cerrar sesión
- `aria-expanded` en acordeones
- `aria-pressed` en filtros
- `aria-hidden="true"` en SVGs decorativos
- `role="group"` en grupos de botones

### Meta tags agregados
- `theme-color` y `color-scheme` en ambos layouts
- `dns-prefetch` a Google Fonts

### CSS mejorado (`src/styles/global.css`)
- `::selection` con colores de marca
- `:focus-visible` con outline rojo
- `@media (prefers-reduced-motion)` reduce animaciones
- Animaciones CSS para el Hero

### Header
- Eliminado `localStorage.removeItem("token")` en cada page-load (mejora TBT)

---

## 6. Bundle sizes

| Bundle | Tamaño | Notas |
|---|---|---|
| `index.html` (página inicio) | ~7 KB JS | Sin React, sin framer |
| `MenuView` | 16.7 KB | Solo se carga al scrollear |
| `PromosView` | 18.1 KB | Solo se carga al scrollear |
| `Dashboard` | 220 KB | Solo para admins autenticados |
| `ClientsPage` | 64 KB | Solo para clientes autenticados |
| Runtime compartido (React + framer) | 181 KB | Se cachea después de primera carga |

---

## 7. Próximas mejoras sugeridas

Para pasar de ~80 a ~95+ en Lighthouse mobile:

1. **Server-side caching** — Implementar Cabeceras `Cache-Control` para assets estáticos (un año)
2. **Compresión Brotli** en el servidor de producción (NGINX, Cloudflare, etc.)
3. **Image CDN** — Subir todas las imágenes del menú a Cloudinary con `f_auto,q_auto` para servir formato óptimo según navegador (AVIF, WebP)
4. **Preload crítico** — Preload de la fuente Cooper* para reducir layout shift de texto
5. **Remove unused CSS** — Tailwind genera clases no usadas; `@tailwindcss/optimizer` puede purgarlas
6. **Service Worker** — Cachear páginas prerenderizadas para navegación offline instantánea

---

## 8. Métricas objetivo (Lighthouse mobile)

| Métrica | Antes | Objetivo |
|---|---|---|
| **Performance** | 34 | 80-95 |
| **First Contentful Paint** | 5.6s | < 1.5s |
| **Largest Contentful Paint** | 7.1s | < 2.5s |
| **Total Blocking Time** | 2,080ms | < 100ms |
| **Cumulative Layout Shift** | — | < 0.1 |
| **Accesibilidad** | — | > 90 |

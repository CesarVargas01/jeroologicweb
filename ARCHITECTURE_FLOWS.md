# Arquitectura y Flujos — Jeroo Logic Web

## 1. Stack, Renderizado y Comandos
- **Core:** Astro `5.13.2`, TypeScript `5.9.2`, `@astrojs/vercel` `^8.2.6`, `@vercel/kv` `^1.0.1`, `dotenv` `^17.2.1`.
- **UI/Estilos:** Tailwind CSS `3.4.17` (`@astrojs/tailwind`, `@tailwindcss/typography`), `astro-icon` (`fa-brands`, `mdi`), Font Awesome 6.4 CDN, `public/global.css`. Sin frameworks JS de cliente (solo vanilla JS en `public/js/*` y script inline en `ThemeToggleButton.astro`; cero directivas `client:*`).
- **SEO/Calidad:** `@astrojs/sitemap`, `@astrojs/check`, ESLint 8, Prettier 3.
- **Modo SSG/SSR (`astro.config.mjs` + `vercel.json`):** `output: 'server'` con `adapter: vercel()`. `vercel.json` gestiona las cabeceras de seguridad (CSP, HSTS, X-Frame-Options, etc.) y caché de assets en producción; sin redirecciones configuradas.
  - **SSG (`export const prerender = true`):** `src/pages/index.astro`, `src/pages/recursos.astro`, `src/pages/blog/*`, `src/pages/certificaciones/*`.
  - **SSR (`export const prerender = false`):** `src/pages/api/submit-form.ts`.
- **Comandos (`package.json`):** `npm run dev` | `npm run build` | `npm run preview` | `npm run type-check` (`astro check`) | `npm run lint` | `npm run format:check`.

## 2. Variables de Entorno (solo nombres en código)
| Variable | Uso | Archivo |
|---|---|---|
| `KV_REST_API_URL` | Conexión REST a Vercel KV para rate limiting | `src/pages/api/submit-form.ts` |
| `KV_REST_API_TOKEN` | Token de autenticación de Vercel KV | `src/pages/api/submit-form.ts` |
| `GOOGLE_SCRIPT_URL` | URL del Web App de Google Apps Script | `src/config/api.ts`, `src/pages/api/submit-form.ts` |
| `GOOGLE_SCRIPT_SECRET` | Secreto compartido opcional validado en `doPost` | `src/config/api.ts`, `src/pages/api/submit-form.ts`, `google-apps-script.js` |

*(Sin `.env.example` en el repositorio; `astro.config.mjs` invoca `dotenv.config()` al cargar).*

## 3. APIs, Serverless y Vercel KV
| Endpoint | Métodos | Modo | Función y dependencias |
|---|---|---|---|
| `/api/submit-form` | `POST`, `OPTIONS` | SSR (`prerender = false`) | Valida/sanea `{name, email, company, message}` con `FormValidator` (`src/shared/validation.ts`), aplica rate limit (`5 req / 15 min` vía `RATE_LIMIT_CONFIG`) y reenvía JSON a `GOOGLE_SCRIPT_URL` (`src/config/api.ts` → `google-apps-script.js` → Google Sheets). |

- **Uso de Vercel KV:** `kv.incr("ratelimit:<clientIP>")` + `kv.expire(key, 900)` en `src/pages/api/submit-form.ts`, con fallback local en `Map` (`memoryStore`) si faltan credenciales o falla KV.

## 4. Mapa de Flujos

### Flujo 1: Home, Navegación y Productos/Servicios
- **Layout y base:** `src/layouts/Layout.astro`, `src/utils/seo.ts`, `public/global.css`, `tailwind.config.mjs`.
- **Navegación y UX global:** `src/components/Header.astro`, `src/components/ThemeToggleButton.astro`, `src/components/Footer.astro`, `public/js/navigation.js`, `public/js/scroll-effects.js`.
- **Home y secciones:** `src/pages/index.astro` (`#home`, `#services`, `#technologies`, `#advantages`, `#contact`), `src/components/ServiceCard.astro`, `src/components/TechnologyLogo.astro`, `src/components/AdvantageCard.astro`.
- **Rutas de producto (`/Votasoft`):** No existe actualmente en `src/pages/`.
- **Componentes sin uso activo:** `src/components/Breadcrumbs.astro`, `src/components/ServiceIcon.astro`.

### Flujo 2: Blog / Certificaciones / Recursos
- **Recursos y proyectos:** `src/pages/recursos.astro` (`prerender = true`), `src/components/ProjectCard.astro`.
- **Blog (`prerender = true`):** `src/pages/blog/index.astro`, `src/pages/blog/automatizacion-procesos-n8n-make.astro`, `src/pages/blog/bases-de-datos-eficientes.astro`, `src/pages/blog/desarrollo-web-a-medida.astro`, `src/components/GridCard.astro`.
- **Certificaciones (`prerender = true`):** `src/pages/certificaciones/index.astro`, `src/pages/certificaciones/google-ai-essentials.astro`, `src/pages/certificaciones/google-prompting-essentials.astro`, `src/components/GridCard.astro`.

### Flujo 3: Formulario de Contacto y Notificaciones
- **UI:** `src/pages/index.astro` (`#contact`, `#contactForm`).
- **Cliente y toasts:** `public/js/forms.js` (`FormManager`, `showNotification`), `public/js/shared-validation.js`, estilos `.notification` en `public/global.css`.
- **Servidor e integración:** `src/pages/api/submit-form.ts`, `src/shared/validation.ts`, `src/config/api.ts`, `google-apps-script.js` (script externo de referencia).
- **Legado deprecado:** `src/utils/validation.ts`.

### Flujo 4: Demo Chat y Otros Módulos
- **Demo Chat:** Sección estática `#chat-example` dentro de `src/pages/index.astro` (mock conversacional "Floristería El Jardín Secreto", sin backend ni JS).
- **Otros módulos activos:** Ninguno adicional.

# Arquitectura y Flujos — Jeroo Logic Web

## 1. Stack, Renderizado y Comandos
- **Core:** Astro `5.13.2`, TypeScript `5.9.2`. Sitio **100% estático (SSG)** sin backend, sin adaptador SSR ni Vercel KV.
- **UI/Estilos:** Tailwind CSS `3.4.17` (`@astrojs/tailwind`, `@tailwindcss/typography`), `astro-icon` (`fa-brands`, `mdi`), Font Awesome 6.4 CDN, `public/global.css`. Sin frameworks JS de cliente (solo vanilla JS en `public/js/*` y script inline en `ThemeToggleButton.astro`; cero directivas `client:*`).
- **SEO/Calidad/Analítica:** `@astrojs/sitemap`, `@astrojs/check`, ESLint 8, Prettier 3, GA4 (`G-2V302DXJL5`) cargado de forma diferida en `src/layouts/Layout.astro` sin envío de PII. Eventos personalizados: `whatsapp_click`, `brochure_download`, `contact_click` (globales en `Layout.astro`), `whatsapp_form_submit` (`public/js/forms.js`) y `votasoft_quoter_submit` (`src/pages/Votasoft.astro`).
- **Modo SSG (`astro.config.mjs` + `vercel.json`):** `output: 'static'` (todas las páginas se generan como HTML estático en `dist/`). `vercel.json` gestiona las cabeceras de seguridad (CSP, HSTS, X-Frame-Options, etc.), caché de assets y redirección permanente `308` de `/votasoft` → `/Votasoft`.
- **Comandos (`package.json`):** `npm run dev` | `npm run build` | `npm run preview` | `npm run type-check` (`astro check`) | `npm run lint` | `npm run format:check`.

## 2. Variables de Entorno y Backend
- **Variables de entorno:** Ninguna requerida en código.
- **Endpoints API / Vercel KV:** Ninguno (sitio 100% estático; el contacto se envía directo a WhatsApp desde el cliente).

## 3. Mapa de Flujos

### Flujo 1: Home, Navegación y Productos/Servicios
- **Layout y base:** `src/layouts/Layout.astro`, `src/utils/seo.ts`, `public/global.css`, `tailwind.config.mjs`.
- **Navegación y UX global:** `src/components/Header.astro`, `src/components/ThemeToggleButton.astro`, `src/components/Footer.astro`, `public/js/navigation.js`, `public/js/scroll-effects.js`.
- **Home y secciones:** `src/pages/index.astro` (`#home`, `#services`, `#technologies`, `#advantages`, `#contact`), `src/components/ServiceCard.astro`, `src/components/TechnologyLogo.astro`, `src/components/AdvantageCard.astro`.
- **Rutas de producto (`/Votasoft`):** `src/pages/Votasoft.astro` (landing comercial VotaSoft by Jeroologic con galería interactiva, acordeón FAQ, mini-cotizador WhatsApp `+57 302 134 7340` y descarga de brochure en `public/votasoft/`); redirección `/votasoft` → `/Votasoft` en `vercel.json`.
- **Componentes sin uso activo:** `src/components/Breadcrumbs.astro`, `src/components/ServiceIcon.astro`.

### Flujo 2: Blog / Certificaciones / Recursos
- **Recursos y proyectos:** `src/pages/recursos.astro`, `src/components/ProjectCard.astro`.
- **Blog:** `src/pages/blog/index.astro`, `src/pages/blog/evitar-impugnaciones-asambleas-ley-675.astro`, `src/pages/blog/quorum-coeficientes-poderes-propiedad-horizontal.astro`, `src/pages/blog/asamblea-presencial-virtual-mixta-colombia.astro`, `src/pages/blog/automatizacion-procesos-n8n-make.astro`, `src/pages/blog/bases-de-datos-eficientes.astro`, `src/pages/blog/desarrollo-web-a-medida.astro`, `src/components/GridCard.astro`.
- **Certificaciones:** `src/pages/certificaciones/index.astro`, `src/pages/certificaciones/google-ai-essentials.astro`, `src/pages/certificaciones/google-prompting-essentials.astro`, `src/components/GridCard.astro`.

### Flujo 3: Formulario de Contacto (WhatsApp) y Notificaciones
- **UI:** `src/pages/index.astro` (`#contact`, `#contactForm`, botón "Enviar por WhatsApp").
- **Cliente, validación y toasts:** `public/js/forms.js` (`FormManager`: valida Nombre/Mensaje, arma el texto y abre `https://wa.me/573021347340?text=...` con `window.open`, muestra toast seguro vía `textContent`), `public/js/shared-validation.js`, estilos `.notification` en `public/global.css`.
- **Módulos compartidos/legado:** `src/shared/validation.ts`, `src/utils/validation.ts` (deprecado).

### Flujo 4: Demo Chat y Otros Módulos
- **Demo Chat:** Sección estática `#chat-example` dentro de `src/pages/index.astro` (mock conversacional "Floristería El Jardín Secreto", sin backend ni JS).
- **Otros módulos activos:** Ninguno adicional.

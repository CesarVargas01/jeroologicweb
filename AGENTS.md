# Reglas del Proyecto — Jeroo Logic Web (Astro 5 SSG)

## 1. Ahorro de Tokens y Alcance
- Leer siempre `ARCHITECTURE_FLOWS.md` al iniciar y abrir **solo** los archivos del flujo solicitado.
- Prohibido escanear todo el repositorio o leer `node_modules/`, `dist/`, `.astro/`, `.vercel/`, `.git/`, `public/images/`, binarios o lockfiles (`package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`).
- No refactorizar, formatear ni tocar módulos fuera del alcance pedido.

## 2. Seguridad
- **Secretos:** Nunca leer, imprimir ni exponer `.env*`, tokens, API keys ni credenciales; el sitio es 100% estático (sin variables de entorno ni Vercel KV) y no debe guardar secretos en el repositorio.
- **Cliente seguro (XSS):** Nunca inyectar entradas de usuario ni mensajes dinámicos en `innerHTML`; usar `textContent` / DOM seguro y `noopener,noreferrer` al abrir enlaces externos (como WhatsApp en `public/js/forms.js`).
- **Cabeceras de seguridad:** Mantener configuradas las cabeceras CSP/HSTS/X-Frame-Options en `vercel.json`.

## 3. Astro 5 (100% Estático / SSG)
- Mantener `output: 'static'` en `astro.config.mjs`; no reintroducir adaptadores SSR, endpoints ni Vercel KV salvo requerimiento explícito.
- Mantener arquitectura *zero-JS by default*: evitar hidratación innecesaria (`client:*` solo en componentes que realmente requieran interactividad en cliente).

## 4. Cierre Obligatorio
- Verificar tipos y compilación antes de entregar: `npx astro check` (o `npm run type-check`; si no está disponible, `npx tsc --noEmit`) y `npm run build`.
- Si cambian rutas, flujos o cabeceras, actualizar `ARCHITECTURE_FLOWS.md`.
- Mantener `GEMINI.md` y `AGENTS.md` **idénticos** (copia de archivo, sin symlink en Windows).
- Prohibido ejecutar `npm audit fix --force`.
- No hacer `git commit` ni `git push` salvo instrucción explícita del usuario.

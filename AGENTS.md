# Reglas del Proyecto — Jeroo Logic Web (Astro 5 + Vercel KV)

## 1. Ahorro de Tokens y Alcance
- Leer siempre `ARCHITECTURE_FLOWS.md` al iniciar y abrir **solo** los archivos del flujo solicitado.
- Prohibido escanear todo el repositorio o leer `node_modules/`, `dist/`, `.astro/`, `.vercel/`, `.git/`, `public/images/`, binarios o lockfiles (`package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`).
- No refactorizar, formatear ni tocar módulos fuera del alcance pedido.

## 2. Seguridad
- **Secretos:** Nunca leer, imprimir ni exponer `.env*`, tokens, API keys ni credenciales; no guardar secretos ni URLs privadas en el repositorio.
- **Validación en servidor:** Validar y sanear toda entrada de formularios/API en servidor (`src/shared/validation.ts`); nunca confiar solo en el cliente ni inyectar mensajes sin escapar en `innerHTML`.
- **Protección de endpoints públicos:** Todo endpoint público (contacto, chat u otros) debe mantener rate limiting persistente, normalización de IP, control de CORS/origen y protección contra spam o abuso de cuota.

## 3. Astro 5, SSG/SSR y Vercel KV
- Respetar el modo de renderizado (`output: 'server'`) y declarar explícitamente `export const prerender = true` en páginas de contenido estático y `export const prerender = false` en endpoints/rutas dinámicas.
- Minimizar llamadas a Vercel KV (usar solo donde se requiera estado compartido, con TTL garantizado y manejo seguro de fallos).
- Mantener arquitectura *zero-JS by default*: evitar hidratación innecesaria (`client:*` solo en componentes que realmente requieran interactividad en cliente).

## 4. Cierre Obligatorio
- Verificar tipos y compilación antes de entregar: `npx astro check` (o `npm run type-check`; si no está disponible, `npx tsc --noEmit`) y `npm run build`.
- Si cambian rutas, flujos, variables o endpoints, actualizar `ARCHITECTURE_FLOWS.md`.
- Mantener `GEMINI.md` y `AGENTS.md` **idénticos** (copia de archivo, sin symlink en Windows).
- Prohibido ejecutar `npm audit fix --force`.
- No hacer `git commit` ni `git push` salvo instrucción explícita del usuario.

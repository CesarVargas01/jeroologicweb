/**
 * Configuración de APIs y endpoints externos
 */

// Orígenes permitidos para CORS
export const ALLOWED_ORIGINS = [
  'https://jeroologic.com',
  'https://www.jeroologic.com',
] as const;

// Lectura segura desde variables de entorno (Vercel / Astro)
export function getGoogleScriptUrl(): string {
  return process.env.GOOGLE_SCRIPT_URL || import.meta.env.GOOGLE_SCRIPT_URL || '';
}

export function getGoogleScriptSecret(): string {
  return process.env.GOOGLE_SCRIPT_SECRET || import.meta.env.GOOGLE_SCRIPT_SECRET || '';
}

// Configuración de rate limiting
export const RATE_LIMIT_CONFIG = {
  windowMs: 15 * 60 * 1000, // 15 minutos
  maxRequests: 5, // máximo 5 requests por ventana
};

// Configuración de validación
export const VALIDATION_CONFIG = {
  name: {
    minLength: 2,
    maxLength: 100
  },
  email: {
    maxLength: 100
  },
  company: {
    maxLength: 100
  },
  message: {
    minLength: 10,
    maxLength: 1000
  }
};
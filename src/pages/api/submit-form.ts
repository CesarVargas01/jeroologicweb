/**
 * API endpoint para manejar el envío del formulario de contacto
 * Reenvía los datos a Google Apps Script para guardar en Google Sheets
 */

export const prerender = false;

import type { APIRoute } from 'astro';
import {
  ALLOWED_ORIGINS,
  RATE_LIMIT_CONFIG,
  getGoogleScriptSecret,
  getGoogleScriptUrl,
} from '../../config/api';
import { FormValidator, type FormData as ValidatedFormData } from '../../shared/validation';
import { kv } from '@vercel/kv';

// Verificar variables de entorno de Vercel KV
if (!process.env.KV_REST_API_URL || !process.env.KV_REST_API_TOKEN) {
  console.error("Warning: Missing Vercel KV environment variables. Rate limiting will use fallback.");
}

// Fallback en memoria para rate limiting cuando KV no está disponible
const memoryStore = new Map<string, { count: number; resetTime: number }>();

/**
 * Construye los headers CORS permitiendo solo orígenes autorizados
 */
function getCorsHeaders(request: Request, isPreflight = false): Record<string, string> {
  const origin = request.headers.get('origin') || '';
  const allowedOrigin = (ALLOWED_ORIGINS as readonly string[]).includes(origin)
    ? origin
    : ALLOWED_ORIGINS[1];

  const headers: Record<string, string> = {
    'Access-Control-Allow-Origin': allowedOrigin,
    Vary: 'Origin',
  };

  if (isPreflight) {
    headers['Access-Control-Allow-Methods'] = 'POST, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Content-Type, X-Requested-With';
    headers['Access-Control-Max-Age'] = '86400';
  } else {
    headers['Content-Type'] = 'application/json';
    headers['Access-Control-Allow-Methods'] = 'POST';
    headers['Access-Control-Allow-Headers'] = 'Content-Type';
  }

  return headers;
}

/**
 * Extrae y normaliza la IP del cliente tomando el primer valor de x-forwarded-for
 */
function getClientIP(request: Request): string {
  const forwardedFor = request.headers.get('x-forwarded-for');
  const firstForwarded = forwardedFor ? forwardedFor.split(',')[0].trim() : '';
  const rawIP = firstForwarded || request.headers.get('x-real-ip')?.trim() || '';
  return /^[0-9a-fA-F:.]{3,45}$/.test(rawIP) ? rawIP : 'unknown';
}

/**
 * Implementa rate limiting con Vercel KV (TTL garantizado) y fallback en memoria
 */
async function checkRateLimit(clientIP: string): Promise<{ allowed: boolean; message?: string }> {
  const key = `ratelimit:${clientIP}`;
  const windowMs = RATE_LIMIT_CONFIG.windowMs;
  const maxRequests = RATE_LIMIT_CONFIG.maxRequests;
  const ttlSeconds = Math.ceil(windowMs / 1000);

  try {
    // Intentar usar Vercel KV primero
    if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
      const currentCount = await kv.incr(key);

      // Si es la primera petición en la ventana, garantizar TTL o revertir para evitar bloqueo permanente
      if (currentCount === 1) {
        try {
          await kv.expire(key, ttlSeconds);
        } catch (expireError) {
          await kv.del(key).catch(() => {});
          throw expireError;
        }
      }

      if (currentCount > maxRequests) {
        // Red de seguridad: asegurar que la clave tenga expiración activa
        const ttl = await kv.ttl(key);
        if (ttl === -1) {
          await kv.expire(key, ttlSeconds);
        }

        return {
          allowed: false,
          message: `Demasiadas solicitudes. Inténtalo de nuevo en ${Math.ceil(windowMs / 60000)} minutos.`
        };
      }

      return { allowed: true };
    } else {
      // Fallback a memoria local
      return checkRateLimitMemory(clientIP, windowMs, maxRequests);
    }
  } catch (error) {
    console.warn('Vercel KV error, using memory fallback:', error);
    return checkRateLimitMemory(clientIP, windowMs, maxRequests);
  }
}

/**
 * Rate limiting en memoria como fallback
 */
function checkRateLimitMemory(clientIP: string, windowMs: number, maxRequests: number): { allowed: boolean; message?: string } {
  const now = Date.now();
  const record = memoryStore.get(clientIP);

  if (!record || now > record.resetTime) {
    // Nueva ventana o primera petición
    memoryStore.set(clientIP, { count: 1, resetTime: now + windowMs });
    return { allowed: true };
  }

  if (record.count >= maxRequests) {
    return {
      allowed: false,
      message: `Demasiadas solicitudes. Inténtalo de nuevo en ${Math.ceil((record.resetTime - now) / 60000)} minutos.`
    };
  }

  // Incrementar contador
  record.count++;
  return { allowed: true };
}

/**
 * Valida los datos del formulario utilizando el módulo compartido
 */
function validateFormData(data: any): { valid: boolean; message?: string } {
  if (!data || typeof data !== 'object') {
    return { valid: false, message: 'Datos inválidos.' };
  }

  // Usar el validador compartido
  const validation = FormValidator.validateForm({
    name: data.name || '',
    email: data.email || '',
    company: data.company || '',
    message: data.message || ''
  });

  return {
    valid: validation.isValid,
    message: validation.message
  };
}

/**
 * Sanitiza los datos de entrada utilizando el módulo compartido
 */
function sanitizeData(data: any): ValidatedFormData {
  return FormValidator.sanitizeFormData({
    name: data.name || '',
    email: data.email || '',
    company: data.company || '',
    message: data.message || ''
  });
}

export const POST: APIRoute = async ({ request }) => {
  const corsHeaders = getCorsHeaders(request);

  try {
    // Obtener IP normalizada del cliente para rate limiting
    const clientIP = getClientIP(request);

    // Verificar rate limiting
    const rateLimitCheck = await checkRateLimit(clientIP);
    if (!rateLimitCheck.allowed) {
      return new Response(
        JSON.stringify({
          success: false,
          message: rateLimitCheck.message
        }),
        {
          status: 429,
          headers: corsHeaders
        }
      );
    }

    // Verificar Content-Type
    const contentType = request.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      return new Response(
        JSON.stringify({
          success: false,
          message: 'Content-Type debe ser application/json'
        }),
        {
          status: 400,
          headers: corsHeaders
        }
      );
    }

    // Parsear datos JSON
    let formData: any;
    try {
      formData = await request.json();
    } catch (error) {
      return new Response(
        JSON.stringify({
          success: false,
          message: 'Datos JSON inválidos'
        }),
        {
          status: 400,
          headers: corsHeaders
        }
      );
    }

    // Validar datos
    const validation = validateFormData(formData);
    if (!validation.valid) {
      return new Response(
        JSON.stringify({
          success: false,
          message: validation.message
        }),
        {
          status: 400,
          headers: corsHeaders
        }
      );
    }

    // Sanitizar datos
    const sanitizedData = sanitizeData(formData);

    // Leer configuración de Apps Script desde variables de entorno
    const googleScriptUrl = getGoogleScriptUrl();
    if (!googleScriptUrl) {
      throw new Error('Missing GOOGLE_SCRIPT_URL environment variable');
    }

    const googleScriptSecret = getGoogleScriptSecret();
    const payload = googleScriptSecret
      ? { ...sanitizedData, secret: googleScriptSecret }
      : sanitizedData;

    // Enviar a Google Apps Script
    const response = await fetch(googleScriptUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`Google Script respondió con status: ${response.status}`);
    }

    const result = await response.json();

    // Crear mensaje personalizado de éxito
    const successMessage = result.success 
      ? `¡Hola ${sanitizedData.name}! Tu mensaje ha sido recibido correctamente. Te contactaremos pronto.`
      : result.message || 'Error al procesar tu mensaje.';

    return new Response(
      JSON.stringify({
        success: result.success,
        message: successMessage,
        timestamp: new Date().toISOString(),
        data: {
          name: sanitizedData.name,
          email: sanitizedData.email,
          company: sanitizedData.company
        }
      }),
      {
        status: result.success ? 200 : 400,
        headers: corsHeaders
      }
    );

  } catch (error) {
    console.error('--- DETAILED SUBMIT-FORM API ERROR ---');
    console.error('Timestamp:', new Date().toISOString());
    if (error instanceof Error) {
      console.error('Error Name:', error.name);
      console.error('Error Message:', error.message);
      console.error('Error Stack:', error.stack);
    } else {
      console.error('Caught a non-Error object:', error);
    }
    console.error('--- END OF DETAILED ERROR ---');

    return new Response(
      JSON.stringify({
        success: false,
        message: 'Error interno del servidor. Por favor, inténtalo de nuevo.'
      }),
      {
        status: 500,
        headers: corsHeaders
      }
    );
  }
};

// Manejar preflight requests para CORS
export const OPTIONS: APIRoute = async ({ request }) => {
  return new Response(null, {
    status: 200,
    headers: getCorsHeaders(request, true)
  });
};
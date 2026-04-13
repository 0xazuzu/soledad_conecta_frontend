/**
 * Configuración centralizada de la API
 * Base URL, flags de características y constantes globales
 */

const DEFAULT_API_BASE = 'https://soledad-back.azuzu.dev/api';

/**
 * Resolver base URL:
 * - Sin `VITE_API_URL`: usa DEFAULT_API_BASE
 * - Con `VITE_API_URL`: usa el valor del env var (sin slash final)
 */
export const API_BASE = (() => {
  const fromEnv = import.meta.env.VITE_API_URL?.replace(/\/$/, '');
  if (fromEnv) return fromEnv;
  return DEFAULT_API_BASE;
})();

/**
 * Feature flag para endpoints de usuario mock
 * true = usa mock responses (por defecto)
 * false = usa endpoints reales del backend
 */
export const USE_MOCK_USER_ENDPOINTS = String(
  import.meta.env.VITE_USE_MOCK_USER_ENDPOINTS ?? 'true'
).toLowerCase() !== 'false';

/**
 * Clave para almacenar autenticación en localStorage
 */
export const AUTH_STORAGE_KEY = 'soledad-conecta-auth';

/**
 * Tiempo de espera simulado para mock endpoints (ms)
 */
export const MOCK_RESPONSE_DELAY = 300;

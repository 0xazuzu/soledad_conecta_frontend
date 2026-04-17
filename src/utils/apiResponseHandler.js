/**
 * API Response Handler - Helper para validar respuestas con autenticación
 * Maneja 401/403 para operaciones POST, PATCH, DELETE, etc.
 */

import { clearSession, isTokenExpired, isUserSuspended, getStoredSession } from './authInterceptor';

/**
 * Valida respuesta de API y maneja errores de autenticación
 * Si obtiene 401/403 con token, limpia la sesión
 * 
 * @param {Response} response - Respuesta de fetch
 * @param {string} operation - Nombre de la operación para logging
 * @returns {Response} - La respuesta (sin cambios)
 * @throws {Error} - Si obtiene 401/403 y necesita logout
 */
export function validateApiResponse(response, operation = 'API_CALL') {
  // Si la respuesta es OK, no hay problema
  if (response.ok) {
    return response;
  }

  // Si obtiene 401/403 con Bearer token, el token es inválido en backend
  const token = getAuthToken();
  
  if (token && (response.status === 401 || response.status === 403)) {
    const session = getStoredSession();
    
    if (import.meta.env.DEV) {
      console.warn(`[validateApiResponse] ${operation} retornó ${response.status}`, {
        url: response.url,
        tokenExists: !!token,
        tokenExpired: isTokenExpired(token),
        userSuspended: isUserSuspended(token),
      });
    }
    
    // Limpiar sesión - el token no es válido en backend
    clearSession(`HTTP_${response.status}_${operation}`);
    
    throw new Error(
      'Tu sesión ha expirado o fue revocada. Por favor inicia sesión nuevamente.'
    );
  }
  
  return response;
}

/**
 * Extrae token del localStorage
 */
function getAuthToken() {
  try {
    const raw = localStorage.getItem('auth-session');
    if (!raw) return null;
    const { token } = JSON.parse(raw);
    return typeof token === 'string' && token ? token : null;
  } catch {
    return null;
  }
}

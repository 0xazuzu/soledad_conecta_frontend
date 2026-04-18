/**
 * Auth Interceptor - Valida token y estado del usuario
 * Detecta tokens expirados (401/403) y usuarios suspendidos
 */

import { AUTH_STORAGE_KEY } from '../config/api.config';

export class AuthError extends Error {
  constructor(message, code) {
    super(message);
    this.name = 'AuthError';
    this.code = code;
  }
}

/**
 * Decodifica JWT payload (sin verificar firma)
 */
export function decodeToken(token) {
  if (!token || typeof token !== 'string') return null;
  try {
    const part = token.split('.')[1];
    if (!part) return null;
    const b64 = part.replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64.length % 4 ? '='.repeat(4 - (b64.length % 4)) : '';
    return JSON.parse(atob(b64 + pad));
  } catch {
    return null;
  }
}

/**
 * Verifica si el token está expirado comparando exp claim con tiempo actual
 */
export function isTokenExpired(token) {
  const payload = decodeToken(token);
  if (!payload || !payload.exp) return false;
  
  // exp está en segundos, Date.now() en milisegundos
  const expiryTime = payload.exp * 1000;
  const isExpired = Date.now() > expiryTime;
  
  if (isExpired) {
    console.warn('[authInterceptor] Token expirado detectado:', {
      expiryTime: new Date(expiryTime),
      currentTime: new Date(),
    });
  }
  
  return isExpired;
}

/**
 * Verifica si el usuario está suspendido (state = 0)
 */
export function isUserSuspended(token) {
  const payload = decodeToken(token);
  if (!payload) return false;
  
  const state = payload.state;
  const isSuspended = state === 0 || state === '0' || state === false;
  
  if (isSuspended) {
    console.warn('[authInterceptor] Usuario suspendido detectado en token:', { state });
  }
  
  return isSuspended;
}

/**
 * Verifica si el token exige cambio de contraseña temporal (loginType = PassCode)
 */
export function isPassCodeLogin(token) {
  const payload = decodeToken(token);
  if (!payload) return false;

  const loginType = payload.loginType ?? payload.login_type ?? null;
  const requiresChange = String(loginType || '').toLowerCase() === 'passcode';

  if (requiresChange) {
    console.warn('[authInterceptor] Token con contraseña temporal detectado:', { loginType });
  }

  return requiresChange;
}

/**
 * Obtiene la sesión guardada en localStorage
 */
export function getStoredSession() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Limpia la sesión del localStorage y genera evento para logout
 */
export function clearSession(reason = 'unknown') {
  console.warn('[authInterceptor] Limpiando sesión. Razón:', reason);
  let hadSession = false;
  try {
    hadSession = Boolean(localStorage.getItem(AUTH_STORAGE_KEY));
    localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    /* ignore */
  }
  
  if (hadSession) {
    // Dispara evento global para que otros tabs/ventanas se percaten.
    window.dispatchEvent(
      new CustomEvent('auth:logout', { detail: { reason } })
    );
  }
}

/**
 * Valida la sesión actual:
 * - Verifica que el token exista
 * - Verifica que no esté expirado
 * - Verifica que el usuario no esté suspendido
 * 
 * Retorna: { valid: boolean, reason?: string }
 */
export function validateSession() {
  const session = getStoredSession();
  
  if (!session || !session.token) {
    return { valid: false, reason: 'NO_TOKEN' };
  }
  
  if (isTokenExpired(session.token)) {
    clearSession('TOKEN_EXPIRED');
    return { valid: false, reason: 'TOKEN_EXPIRED' };
  }
  
  if (isUserSuspended(session.token)) {
    clearSession('USER_SUSPENDED');
    return { valid: false, reason: 'USER_SUSPENDED' };
  }

  if (isPassCodeLogin(session.token)) {
    clearSession('PASSCODE_REQUIRED');
    return { valid: false, reason: 'PASSCODE_REQUIRED' };
  }
  
  return { valid: true };
}

/**
 * Wrapper para fetch que maneja errores de auth
 * Si detecta 401/403, valida la sesión y limpia si es necesario
 */
export async function fetchWithAuthInterception(url, options = {}) {
  try {
    const response = await fetch(url, options);
    
    // Si obtiene 401/403, significa que el token no es válido en backend
    if (response.status === 401 || response.status === 403) {
      const session = getStoredSession();
      
      if (session?.token) {
        console.warn(`[authInterceptor] Servidor retornó ${response.status}`, {
          url,
          tokenExists: true,
          tokenExpired: isTokenExpired(session.token),
          userSuspended: isUserSuspended(session.token),
          passCodeRequired: isPassCodeLogin(session.token),
        });
        
        // Token inválido en backend, limpiar sesión local
        clearSession(`HTTP_${response.status}`);
        
        throw new AuthError(
          'Tu sesión ha expirado. Por favor inicia sesión nuevamente.',
          response.status
        );
      }
    }
    
    return response;
  } catch (error) {
    if (error instanceof AuthError) {
      throw error;
    }
    throw error;
  }
}

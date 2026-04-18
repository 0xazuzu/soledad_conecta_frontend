// Capa de servicios: datos desde la API (rutas relativas al base, ej. /login → {API_BASE}/login).

import { ENDPOINTS } from '../config/endpoints';
import {
  API_BASE,
  AUTH_STORAGE_KEY,
} from '../config/api.config';
import { 
  normalizeCategoryId, 
  normalizeBusinessSector,
} from '../config/normalizers';
import { 
  clearSession, 
  isTokenExpired,
  isUserSuspended,
  getStoredSession,
} from '../utils/authInterceptor';

/** JWT payload (sin verificar firma; solo datos de sesión para la UI). */
function decodeJwtPayload(token) {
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

function mapApiRole(role) {
  if (role == null) return 'comerciante';
  const s = String(role).toLowerCase();
  if (s.includes('administrador') || s.includes('admin')) return 'administrador';
  return 'comerciante';
}

// *** Constantes y funciones de normalización importadas desde config/normalizers.js ***

function resolveMediaUrl(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';

  if (/^https?:\/\//i.test(raw) || raw.startsWith('data:') || raw.startsWith('blob:')) {
    return raw;
  }

  const apiOrigin = (() => {
    try {
      return new URL(API_BASE).origin;
    } catch {
      return '';
    }
  })();

  if (!apiOrigin) return raw;

  const normalizedPath = raw.startsWith('/') ? raw : `/${raw}`;
  return `${apiOrigin}${normalizedPath}`;
}

/** Usuario de sesión alineado con el resto de la app (id, name, email, role). */
export function normalizeSessionUser(json, token, fallbackEmail) {
  let raw =
    json?.user ??
    json?.data?.user ??
    json?.data ??
    json?.result?.user ??
    json?.result ??
    json?.usuario ??
    json?.profile ??
    null;
  if (!raw && token) raw = decodeJwtPayload(token);
  if (!raw || typeof raw !== 'object') {
    raw = {};
  }
  const id = raw.id ?? raw.user_id ?? raw.userId ?? raw.sub ?? fallbackEmail;
  const name =
    raw.name ??
    raw.full_name ??
    raw.nombre ??
    (typeof raw.email === 'string' ? raw.email.split('@')[0] : null) ??
    (typeof fallbackEmail === 'string' ? fallbackEmail.split('@')[0] : 'Usuario');
  const email = raw.email ?? json?.email ?? fallbackEmail ?? '';
  const role = mapApiRole(raw.role ?? raw.rol ?? raw.tipo ?? json?.role);
  const stateCandidate =
    raw.state ??
    json?.data?.state ??
    json?.result?.state ??
    json?.state ??
    null;
  const numericState = stateCandidate == null ? null : Number(stateCandidate);
  const isActive = Number.isFinite(numericState) ? numericState === 1 : null;

  return { id, name, email, role, state: numericState, isActive };
}

function extractExplicitActiveState(json, token) {
  const payload = token ? decodeJwtPayload(token) : null;
  const candidates = [
    json?.user?.state,
    json?.data?.user?.state,
    json?.data?.state,
    json?.result?.user?.state,
    json?.result?.state,
    json?.state,
    payload?.state,
  ];

  for (const value of candidates) {
    if (value == null) continue;
    const numeric = Number(value);
    if (Number.isFinite(numeric)) return numeric === 1;
  }

  return null;
}

function extractLoginType(json, token) {
  const payload = token ? decodeJwtPayload(token) : null;
  const candidates = [
    json?.loginType,
    json?.data?.loginType,
    json?.result?.loginType,
    json?.login_type,
    json?.data?.login_type,
    json?.result?.login_type,
    json?.user?.loginType,
    json?.data?.user?.loginType,
    json?.result?.user?.loginType,
    payload?.loginType,
    payload?.login_type,
  ];

  const value = candidates.find((candidate) => candidate != null && String(candidate).trim() !== '');
  return value == null ? null : String(value).trim();
}

function isPassCodeLoginType(value) {
  return String(value || '').toLowerCase() === 'passcode';
}

function isSessionExplicitlyInactive(sessionData) {
  if (!sessionData?.token) return false;
  const user = sessionData.user ?? null;
  const activeState = extractExplicitActiveState({ user }, sessionData.token);
  return activeState === false;
}
export function normalizeUser(raw) {
  if (!raw) return null;
  const numericState = raw.state !== undefined ? Number(raw.state) : 1;
  return {
    id: raw.id ?? raw.user_id ?? raw.userId,
    name: raw.name ?? raw.nombre ?? raw.full_name ?? '',
    email: raw.email ?? '',
    phone: raw.phone ?? raw.telefono ?? '',
    role: mapApiRole(raw.role ?? raw.rol ?? raw.tipo),
    state: numericState,
    isActive: numericState === 1,
    createdAt: raw.created_at ?? raw.createdAt ?? null,
  };
}
export const formatCOP = (value) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const DEFAULT_CATEGORIES = [
  { id: 'moda', name: 'Moda' },
  { id: 'salud y belleza', name: 'Salud y Belleza' },
  { id: 'alimentos', name: 'Alimentos' },
  { id: 'servicios', name: 'Servicios' },
  { id: 'hogar', name: 'Hogar' },
  { id: 'restaurantes', name: 'Restaurantes' },
];

const REVIEWS_STORAGE_KEY = 'soledad-conecta-reviews';

function readStoredReviews() {
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredReviews(reviews) {
  try {
    localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviews));
  } catch {
    // Ignorar errores de almacenamiento (modo privado / cuota excedida).
  }
}

function normalizeReviewDate(value) {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString().split('T')[0];
  }
  return date.toISOString().split('T')[0];
}

// --- HTTP helpers ---

function unwrapResults(json) {
  if (!json) return [];
  if (Array.isArray(json)) return json;
  if (Array.isArray(json.result)) return json.result;  // Backend devuelve 'result' (singular)
  if (Array.isArray(json.results)) return json.results;
  if (Array.isArray(json.data)) return json.data;
  if (Array.isArray(json.result?.items)) return json.result.items;
  if (Array.isArray(json.result?.articles)) return json.result.articles;
  if (Array.isArray(json.result?.products)) return json.result.products;
  if (Array.isArray(json.results?.items)) return json.results.items;
  if (Array.isArray(json.results?.articles)) return json.results.articles;
  if (Array.isArray(json.results?.products)) return json.results.products;
  if (Array.isArray(json.data?.items)) return json.data.items;
  if (Array.isArray(json.data?.articles)) return json.data.articles;
  if (Array.isArray(json.data?.products)) return json.data.products;
  if (Array.isArray(json.users)) return json.users;
  if (Array.isArray(json.usuarios)) return json.usuarios;
  if (Array.isArray(json.items)) return json.items;
  if (Array.isArray(json.payload)) return json.payload;
  if (Array.isArray(json.results?.users)) return json.results.users;
  if (Array.isArray(json.results?.usuarios)) return json.results.usuarios;
  if (Array.isArray(json.data?.users)) return json.data.users;
  if (Array.isArray(json.data?.usuarios)) return json.data.usuarios;
  return [];
}

export function getAuthToken() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const { token } = JSON.parse(raw);
    return typeof token === 'string' && token ? token : null;
  } catch {
    return null;
  }
}

export function getAuthSession() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data?.token) return null;

    const sessionLoginType = extractLoginType(data, data.token);
    if (isPassCodeLoginType(sessionLoginType)) {
      console.warn('[api:getAuthSession] Sesión con contraseña temporal detectada');
      clearSession('PASSCODE_REQUIRED_ON_LOAD');
      return null;
    }

    // Validación 1: Si el usuario está explícitamente inactivo, limpiar sesión
    if (isSessionExplicitlyInactive(data)) {
      console.warn('[api:getAuthSession] Usuario explícitamente inactivo');
      clearAuthSession();
      return null;
    }

    // Validación 2: Si el token está expirado, limpiar sesión
    if (isTokenExpired(data.token)) {
      console.warn('[api:getAuthSession] Token expirado');
      clearSession('TOKEN_EXPIRED_ON_LOAD');
      return null;
    }

    // Validación 3: Si el usuario está suspendido (state=0 en token), limpiar sesión
    if (isUserSuspended(data.token)) {
      console.warn('[api:getAuthSession] Usuario suspendido (state=0 en token)');
      clearSession('USER_SUSPENDED_ON_LOAD');
      return null;
    }

    return data;
  } catch {
    return null;
  }
}

export function saveAuthSession({ token, user }) {
  try {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ token, user }));
  } catch {
    /* ignore */
  }
}

export function clearAuthSession() {
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

function getAuthHeaders(extra = {}) {
  const token = getAuthToken();
  const headers = { ...extra };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

/**
 * Mensajes típicos del API en inglés → español para la UI.
 * Si el API ya envía español o un texto desconocido, se devuelve tal cual.
 */
export function translateLoginApiMessage(raw) {
  if (raw == null) {
    return 'No se pudo iniciar sesión. Verifica tus datos e intenta de nuevo.';
  }
  const s = String(raw).trim();
  if (!s) {
    return 'No se pudo iniciar sesión. Verifica tus datos e intenta de nuevo.';
  }
  const lower = s.toLowerCase();
  if (lower === 'invalid email or password' || lower === 'invalid credentials') {
    return 'El correo electrónico o la contraseña no son correctos.';
  }
  if (
    (lower.includes('invalid') && lower.includes('email')) ||
    (lower.includes('invalid') && lower.includes('password')) ||
    (lower.includes('wrong') && lower.includes('password'))
  ) {
    return 'El correo electrónico o la contraseña no son correctos.';
  }
  if (lower.includes('not found') && lower.includes('user')) {
    return 'No encontramos una cuenta con ese correo electrónico.';
  }
  if (
    lower.includes('disabled') ||
    lower.includes('inactive') ||
    lower.includes('suspended') ||
    lower.includes('inactivo') ||
    lower.includes('deshabilitado') ||
    lower.includes('desactivado')
  ) {
    return 'Esta cuenta no está activa. Si necesitas ayuda, contacta al administrador.';
  }
  if (lower.includes('too many') || lower.includes('rate limit')) {
    return 'Demasiados intentos. Espera un momento y vuelve a intentarlo.';
  }
  return s;
}

function loginErrorFromResponse(json, status) {
  let msg =
    (json && (json.message || json.error || json.msg)) ||
    (typeof json?.errors === 'string' ? json.errors : null);
  if (msg != null && typeof msg !== 'string') {
    try {
      msg = JSON.stringify(msg);
    } catch {
      msg = null;
    }
  }
  const translated = translateLoginApiMessage(msg);
  if (status === 401) {
    return translated;
  }
  if (status >= 500) {
    return 'El servidor no está disponible en este momento. Intenta más tarde.';
  }
  return translated;
}

/**
 * POST /login — no envía Bearer (aún no hay token).
 * Guarda sesión en localStorage y devuelve { token, user }.
 */
export async function loginWithPassword(email, password) {
  const url = `${API_BASE}${ENDPOINTS.auth.login}`;
  if (import.meta.env.DEV) {
    console.info(
      '[api] POST',
      url,
      '(en dev el navegador llama same-origin y Vite proxy reenvía al backend)'
    );
  }
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    /* cuerpo no JSON */
  }
  if (!res.ok) {
    throw new Error(loginErrorFromResponse(json, res.status));
  }
  const token =
    json?.token ??
    json?.accessToken ??
    json?.access_token ??
    json?.jwt ??
    json?.data?.token;
  if (!token || typeof token !== 'string') {
    throw new Error('El servidor no devolvió un token válido');
  }

  const loginType = extractLoginType(json, token);

  const activeState = extractExplicitActiveState(json, token);
  if (import.meta.env.DEV) {
    console.info('[auth:login] state debug', {
      responseState: json?.state ?? json?.data?.state ?? json?.result?.state ?? null,
      userState: json?.user?.state ?? json?.data?.user?.state ?? json?.result?.user?.state ?? null,
      tokenState: decodeJwtPayload(token)?.state ?? null,
      detectedActiveState: activeState,
    });
  }
  if (activeState === false) {
    clearAuthSession();
    throw new Error('Esta cuenta no está activa. Si necesitas ayuda, contacta al administrador.');
  }

  const user = normalizeSessionUser(json, token, email);

  if (user?.isActive === false) {
    clearAuthSession();
    throw new Error('Esta cuenta no está activa. Si necesitas ayuda, contacta al administrador.');
  }

  if (isPassCodeLoginType(loginType)) {
    // Para contraseña temporal no se abre sesión completa aún.
    return { token, user, loginType, requiresPasswordChange: true };
  }

  saveAuthSession({ token, user });
  return { token, user, loginType, requiresPasswordChange: false };
}

/**
 * POST /logout — invalida sesión en backend (best-effort desde UI).
 */
export async function logoutFromApi() {
  const token = getAuthToken();
  if (!token) {
    return true;
  }

  const res = await fetch(`${API_BASE}${ENDPOINTS.auth.logout}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({}),
  });

  if (!res.ok) {
    const text = await res.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }
    throw new Error(json?.message || json?.error || `No se pudo cerrar sesión (HTTP ${res.status}).`);
  }

  return true;
}

/**
 * POST /forgotPassword — solicita código de contraseña temporal por correo.
 * El backend valida si el correo existe en base de datos.
 */
export async function requestPasswordReset(email) {
  const url = `${API_BASE}${ENDPOINTS.auth.forgotPassword}`;
  
  if (import.meta.env.DEV) {
    console.info('[api] POST', url, '- Solicitando reset password para:', email);
  }
  
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    if (import.meta.env.DEV) {
      console.warn('[api] Respuesta no JSON:', text);
    }
  }
  
  if (import.meta.env.DEV) {
    console.info('[api] Reset password response:', res.status, json);
  }
  
  if (!res.ok) {
    if (res.status === 404 || res.status === 400) {
      const msg = json?.error || json?.message || 'El correo no está registrado en el sistema.';
      throw new Error(msg);
    }
    if (res.status >= 500) {
      throw new Error('El servidor no está disponible. Por favor intenta más tarde.');
    }
    const msg = json?.error || json?.message || `Error al procesar la recuperación (HTTP ${res.status}).`;
    throw new Error(msg);
  }
  
  return json;
}

/**
 * PATCH /resetPassword — actualiza contraseña usando token autenticado.
 */
export async function updatePassword(pass1, pass2, tokenOverride = null) {
  const url = `${API_BASE}${ENDPOINTS.auth.updatePassword}`;
  const token = tokenOverride || getAuthToken();

  if (!token) {
    throw new Error('No hay sesión válida para actualizar la contraseña.');
  }

  const requestVariants = [
    { method: 'PATCH', body: { pass1, pass2 } },
    { method: 'PATCH', body: { password: pass1, confirmPassword: pass2 } },
    { method: 'PATCH', body: { newPassword: pass1, confirmPassword: pass2 } },
    { method: 'PUT', body: { pass1, pass2 } },
    { method: 'PUT', body: { password: pass1, confirmPassword: pass2 } },
    { method: 'POST', body: { pass1, pass2 } },
    { method: 'POST', body: { password: pass1, confirmPassword: pass2 } },
  ];

  let lastErrorMessage = 'No se pudo actualizar la contraseña.';

  for (const variant of requestVariants) {
    const res = await fetch(url, {
      method: variant.method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(variant.body),
    });

    const text = await res.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }

    if (res.ok) {
      if (import.meta.env.DEV) {
        console.info('[api:updatePassword] Contraseña actualizada con variante:', {
          endpoint: ENDPOINTS.auth.updatePassword,
          method: variant.method,
          fields: Object.keys(variant.body),
        });
      }
      return json;
    }

    const maybeMessage =
      json?.message ||
      json?.error ||
      (typeof text === 'string' && text.trim() ? text.trim() : null);

    if (maybeMessage) {
      lastErrorMessage = maybeMessage;
    } else {
      lastErrorMessage = `No se pudo actualizar la contraseña (HTTP ${res.status}).`;
    }
  }

  throw new Error(lastErrorMessage);
}

async function apiGet(path, options = {}) {
  const { allowAnonymousRetry = true, withAuth = true } = options;
  const url = path.startsWith('http') ? path : `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`;
  try {
    const authHeaders = withAuth ? getAuthHeaders() : {};
    let res = await fetch(url, { headers: authHeaders });

    // Si obtiene 401/403 con token, significa que el token es inválido en backend
    if (
      authHeaders.Authorization &&
      (res.status === 401 || res.status === 403)
    ) {
      const session = getStoredSession();
      
      // Log detallado para debugging
      if (import.meta.env.DEV) {
        console.warn('[api:apiGet] Detectado 401/403 con token', {
          status: res.status,
          url,
          tokenExists: !!session?.token,
          tokenExpired: session?.token ? isTokenExpired(session.token) : null,
          userSuspended: session?.token ? isUserSuspended(session.token) : null,
        });
      }
      
      // Limpiar sesión local - el token no es válido
      clearSession(`HTTP_${res.status}_apiGet`);
      
      // Si allowAnonymousRetry está habilitado, reintenta sin autenticación
      if (allowAnonymousRetry) {
        res = await fetch(url);
      } else {
        // Si no se permite retry anónimo, retornar null
        return null;
      }
    }

    const text = await res.text();
    if (!res.ok) return null;
    if (text.trim().startsWith('<!')) return null;
    return JSON.parse(text);
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error('[api:apiGet] Error:', error);
    }
    return null;
  }
}

/** Artículo API → producto en el shape del frontend */
export function normalizeArticle(raw) {
  if (!raw) return null;
  const source = raw.article ?? raw.product ?? raw.item ?? raw;
  const businessId = source.business_id ?? source.businessId ?? raw.business_id ?? raw.businessId;
  const mainImageUrl =
    source.mainImage?.image_url ??
    source.mainImage?.imageUrl ??
    raw.mainImage?.image_url ??
    raw.mainImage?.imageUrl ??
    null;
  const rawState = source.state ?? raw.state;
  const numericState = Number(rawState);
  const normalizedState = numericState === 1 ? 1 : 0;
  
  // Regla principal: disabled_by_admin = 1 implica oculto/desactivado por admin.
  const disabledByAdmin =
    Number(source.disabled_by_admin ?? raw.disabled_by_admin) === 1 ||
    (source.disabled_by_admin ?? raw.disabled_by_admin) === true ||
    source.hidden_by_admin === true ||
    raw.hidden_by_admin === true;
  
  const hiddenByAdmin = disabledByAdmin;
  const visibilitySource = hiddenByAdmin
    ? 'admin'
    : (source.visibility_source ?? raw.visibility_source ?? source.hidden_by ?? raw.hidden_by ?? null);
  
  // Regla principal: state 1 = activo, state 0 = oculto.
  const isActive = normalizedState === 1;
  
  return {
    id: source.id ?? raw.id,
    hiddenByAdmin,
    disabledByAdmin,
    visibilitySource,
    title: source.name ?? source.title ?? raw.name ?? raw.title ?? '',
    description: source.description ?? raw.description ?? '',
    price: Number(source.price ?? raw.price),
    stock: Number(source.quantity ?? source.stock ?? raw.quantity ?? raw.stock ?? 0),
    businessId,
    sellerId: businessId,
    state: normalizedState,
    isActive,
    category: normalizeCategoryId(source.category ?? raw.category, 'services'),
    views: Number(source.views ?? source.view_count ?? source.viewCount ?? source.visits ?? raw.views ?? raw.view_count ?? raw.viewCount ?? raw.visits ?? 0) || 0,
    imageUrl: resolveMediaUrl(mainImageUrl ?? source.image_url ?? source.imageUrl ?? raw.image_url ?? raw.imageUrl ?? null),
  };
}

function normalizeCategoryTotals(list) {
  if (!list) return [];

  const items = Array.isArray(list)
    ? list.flatMap((item) => {
        if (item && typeof item === 'object' && Array.isArray(item.resultado)) {
          return item.resultado;
        }
        return [item];
      })
    : typeof list === 'object'
      ? Array.isArray(list.resultado)
        ? list.resultado
        : Object.entries(list).map(([category, total]) => ({ category, total }))
      : [];

  return items
    .map((item) => {
      if (item == null) return null;

      if (Array.isArray(item) && item.length >= 2) {
        const [category, total] = item;
        return {
          category: String(category || 'Sin categoria').trim() || 'Sin categoria',
          total: Number(total) || 0,
        };
      }

      if (typeof item !== 'object') return null;

      const entries = Object.entries(item).filter(([key]) => key !== 'resultado');
      if (entries.length === 1) {
        const [category, total] = entries[0];
        return {
          category: String(category || 'Sin categoria').trim() || 'Sin categoria',
          total: Number(total) || 0,
        };
      }

      const category =
        item.category ??
        item.categoria ??
        item.name ??
        item.nombre ??
        item.key ??
        item.id ??
        'Sin categoria';
      const total =
        item.total ??
        item.count ??
        item.cantidad ??
        item.value ??
        item.items ??
        0;

      return {
        category: String(category || 'Sin categoria').trim() || 'Sin categoria',
        total: Number(total) || 0,
      };
    })
    .filter(Boolean);
}

function normalizeAnalyticsSummary(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const results = raw.results ?? raw.result ?? raw.data ?? raw;
  if (!results || typeof results !== 'object') return null;

  return {
    totalMerchants: Number(results.total_comerciantes?.total ?? 0) || 0,
    activeMerchants: Number(results.comerciantes_activos?.total ?? 0) || 0,
    totalBusinesses: Number(results.total_negocios?.total ?? 0) || 0,
    activeBusinesses: Number(results.negocios_activos?.total ?? 0) || 0,
    totalArticles: Number(results.total_articulos?.total ?? 0) || 0,
    activeArticles: Number(results.articulos_activos?.total ?? 0) || 0,
    businessesByCategory: normalizeCategoryTotals(results.total_negocios_por_categoria),
    articlesByCategory: normalizeCategoryTotals(results.total_articulos_por_categoria),
    avgSessionTime: String(results.tiempoPromedioSesion ?? 'N/D'),
  };
}

async function getAnalyticsSummary() {
  const candidates = [ENDPOINTS.analytics.report, '/admin/analytics/get-report', '/admin/metrics', '/metrics', '/analytics/summary'];

  for (const path of candidates) {
    const json = await apiGet(path);
    if (!json) continue;

    const raw = json?.result ?? json?.results ?? json?.data ?? json;
    const normalized = normalizeAnalyticsSummary(Array.isArray(raw) ? raw[0] : raw);
    if (normalized) return normalized;
  }

  return null;
}

export function normalizeBusiness(raw) {
  if (!raw) return null;

  let rrss = raw.rrss;
  if (typeof rrss === 'string') {
    try {
      rrss = JSON.parse(rrss);
    } catch {
      rrss = {};
    }
  }

  const rawState = raw.state ?? raw.is_active ?? raw.isActive;
  const numericState = Number(rawState);
  const normalizedState = Number.isFinite(numericState)
    ? (numericState === 1 ? 1 : 0)
    : (raw.is_active === false || raw.isActive === false ? 0 : 1);

  return {
    id: raw.id,
    ownerId: raw.owner_id ?? raw.ownerId ?? raw.user_id ?? null,
    name: raw.name ?? raw.nombre ?? '',
    sector: normalizeBusinessSector(raw.sector ?? raw.category, 'servicios'),
    description: raw.description ?? '',
    address: raw.address ?? raw.direccion ?? '',
    phone: raw.phone ?? raw.telefono ?? raw.contact_number ?? '',
    whatsapp: raw.whatsapp ?? raw.phone ?? raw.contact_number ?? '',
    email: raw.email ?? raw.contact_email ?? '',
    socialMedia: {
      instagram: raw.instagram ?? raw.socialMedia?.instagram ?? rrss?.instagram ?? '',
      facebook: raw.facebook ?? raw.socialMedia?.facebook ?? rrss?.facebook ?? '',
      tiktok: raw.tiktok ?? raw.socialMedia?.tiktok ?? rrss?.tiktok ?? '',
    },
    imageUrl: resolveMediaUrl(
      raw.imageUrl ??
      raw.image_url ??
      raw.image ??
      raw.photo ??
      raw.logo ??
      raw.mainImage?.image_url ??
      raw.mainImage?.imageUrl ??
      ''
    ),
    state: normalizedState,
    isActive: normalizedState === 1,
  };
}

function buildBusinessRequestData(data = {}, businessId = null) {
  const sector = normalizeBusinessSector(data?.category ?? data?.sector ?? '', 'servicios');
  return {
    business_id: businessId ?? data?.business_id ?? data?.id ?? null,
    name: data?.name ?? '',
    description: data?.description ?? '',
    contact_number: data?.contact_number ?? data?.phone ?? data?.whatsapp ?? '',
    contact_email: data?.contact_email ?? data?.email ?? '',
    category: sector,
    sector,
    rrss: {
      instagram: data?.socialMedia?.instagram ?? data?.instagram ?? '',
      facebook: data?.socialMedia?.facebook ?? data?.facebook ?? '',
      tiktok: data?.socialMedia?.tiktok ?? data?.tiktok ?? '',
    },
  };
}

function isBusinessPayload(raw) {
  if (!raw || typeof raw !== 'object') return false;
  const hasId = raw.id != null;
  const hasName = typeof raw.name === 'string' && raw.name.trim().length > 0;
  const hasCategory = typeof (raw.category ?? raw.sector) === 'string' && String(raw.category ?? raw.sector).trim().length > 0;
  const hasContact = typeof (raw.contact_email ?? raw.contact_number ?? raw.email ?? raw.phone) === 'string' && String(raw.contact_email ?? raw.contact_number ?? raw.email ?? raw.phone).trim().length > 0;
  return hasId || hasName || hasCategory || hasContact;
}

async function fetchArticleRows(includeInactive = false) {
  const json = await apiGet(ENDPOINTS.articles.list, { withAuth: false, allowAnonymousRetry: false });
  if (json == null) return [];
  const rows = unwrapResults(json);
  return rows.filter((a) => {
    if (includeInactive) return true;

    const rawState = a.state ?? a.is_active ?? a.isActive ?? a.status;
    const stateText = String(rawState ?? '').toLowerCase();
    const isActive =
      rawState === 1 ||
      rawState === '1' ||
      rawState === true ||
      stateText === 'active' ||
      stateText === 'activo';

    const stockRaw = a.quantity ?? a.stock ?? a.available_quantity ?? a.inventory;
    const stockNum = Number(stockRaw);
    const hasStock = Number.isFinite(stockNum) ? stockNum > 0 : true;

    return isActive && hasStock;
  });
}

// ----------------------------------------
// PRODUCTOS / ARTÍCULOS
// ----------------------------------------

export const getProducts = async (options = {}) => {
  const rows = await fetchArticleRows(options.includeInactive === true);
  return rows.map(normalizeArticle).filter(Boolean);
};

/**
 * Obtiene todos los productos desde el endpoint admin (/admin/article-list).
 * Utilizado por el AdminDashboard para ver todos los artículos incluyendo inactivos.
 */
export const getProductsAdmin = async () => {
  const json = await apiGet(ENDPOINTS.articles.adminList, { withAuth: true });
  if (json == null) return [];
  const rows = unwrapResults(json);
  if (rows.length) {
    return rows.map(normalizeArticle).filter(Boolean);
  }

  return [];
};

export const getProductsByBusiness = async (businessId, options = {}) => {
  const id = parseInt(businessId, 10);
  const endpointCandidates = [
    ENDPOINTS.businesses.articleList(id),
    ENDPOINTS.businesses.products(id),
  ];
  const attempts = [
    { withAuth: true, allowAnonymousRetry: false },
    { withAuth: false, allowAnonymousRetry: false },
  ];

  for (const endpoint of endpointCandidates) {
    for (const requestOptions of attempts) {
      const json = await apiGet(endpoint, requestOptions);
      if (!json) continue;

      const rows = unwrapResults(json).filter((a) => {
        if (options.includeInactive === true) return true;

        const state = Number(a.state);
        const quantity = Number(a.quantity);
        return state === 1 && quantity > 0;
      });

      const mapped = rows.map(normalizeArticle).filter(Boolean);
      if (mapped.length) return mapped;
    }
  }

  if (options.includeInactive === true) {
    return [];
  }

  const all = await getProducts({ includeInactive: options.includeInactive === true });
  return all.filter((p) => Number(p.businessId) === id);
};

export const getProductById = async (productId) => {
  const id = parseInt(productId, 10);
  if (!id) return null;

  const directCandidates = ENDPOINTS.articles.byIdCandidates(id);
  for (const path of directCandidates) {
    const json = await apiGet(path);
    if (!json) continue;

    const raw = json.result ?? json.results ?? json.data ?? json.article ?? json.product ?? json;
    const candidate = Array.isArray(raw) ? raw[0] : raw;
    const normalized = normalizeArticle(candidate);
    if (normalized && Number(normalized.id) === id) {
      return normalized;
    }
  }

  const all = await getProducts({ includeInactive: true });
  return all.find((product) => Number(product.id) === id) || null;
};

export const getProductsBySeller = async (sellerId) => {
  const business = await getBusinessByOwner(sellerId);
  if (!business) return [];
  return getProductsByBusiness(business.id, { includeInactive: true });
};

export const createProduct = async (productData) => {
  const name = (productData?.title ?? productData?.name ?? '').trim();
  const description = productData?.description ?? '';
  const quantity = String(parseInt(productData?.stock ?? productData?.quantity ?? 0, 10) || 0);
  const price = String(Number(productData?.price ?? 0) || 0);
  const categoryForApi = normalizeBusinessSector(productData?.category, 'servicios');
  const imageFile = productData?.images?.find((img) => img?.file instanceof File)?.file ?? null;

  if (!name) {
    throw new Error('El nombre del producto es obligatorio.');
  }
  if (!imageFile) {
    throw new Error('Debes subir al menos una imagen del producto.');
  }

  const formData = new FormData();
  formData.append('name', name);
  formData.append('description', description);
  formData.append('quantity', quantity);
  formData.append('price', price);
  formData.append('category', categoryForApi);
  formData.append('sector', categoryForApi);
  formData.append('image', imageFile);

  const res = await fetch(`${API_BASE}${ENDPOINTS.products.myCreate}`, {
    method: 'POST',
    headers: {
      ...getAuthHeaders(),
    },
    body: formData,
  });

  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }

  if (!res.ok) {
    throw new Error(json?.message || json?._error || text || `No se pudo crear el producto (HTTP ${res.status}).`);
  }

  return {
    id: json?.result ?? Date.now(),
    title: name,
    description,
    price: Number(price),
    stock: Number(quantity),
    category: categoryForApi,
    sellerId: productData?.sellerId,
    businessId: productData?.businessId ?? null,
    disabledByAdmin: 0,
    hiddenByAdmin: false,
    state: 1,
    isActive: true,
    imageUrl: productData?.images?.[0]?.preview ?? null,
    images: productData?.images ?? [],
  };
};

export const updateProduct = async (productId, productData) => {
  const id = Number(productId);
  const name = (productData?.title ?? productData?.name ?? '').trim();
  const description = productData?.description ?? '';
  const quantity = String(parseInt(productData?.stock ?? productData?.quantity ?? 0, 10) || 0);
  const price = String(Number(productData?.price ?? 0) || 0);
  const categoryForApi = normalizeBusinessSector(productData?.category, 'servicios');
  const imageFile = productData?.images?.find((img) => img?.file instanceof File)?.file ?? null;
  const currentImageUrl = productData?.imageUrl ?? productData?.images?.[0]?.preview ?? '';

  if (!id) {
    throw new Error('No se recibió un identificador válido para editar el producto.');
  }
  if (!name) {
    throw new Error('El nombre del producto es obligatorio.');
  }

  const basePayload = {
    article_id: id,
    name,
    description,
    quantity,
    price,
    category: categoryForApi,
    sector: categoryForApi,
    imageUrl: currentImageUrl || null,
  };

  const formData = new FormData();
  Object.entries(basePayload).forEach(([key, value]) => {
    if (value !== null && value !== undefined) {
      formData.append(key, String(value));
    }
  });

  if (imageFile) {
    formData.append('image', imageFile);
  } else if (currentImageUrl) {
    formData.append('imageUrl', currentImageUrl);
  }

  const endpoints = [`${API_BASE}${ENDPOINTS.products.myEdit}`];
  let res = null;
  let json = null;
  let text = '';

  for (const endpoint of endpoints) {
    res = await fetch(endpoint, {
      method: 'PATCH',
      headers: {
        ...getAuthHeaders(),
      },
      body: formData,
    });

    text = await res.text();
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }

    if (!res.ok && (res.status === 400 || res.status === 415)) {
      res = await fetch(endpoint, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify(basePayload),
      });

      text = await res.text();
      try {
        json = text ? JSON.parse(text) : null;
      } catch {
        json = null;
      }
    }

    if (res.ok) break;
    if (res.status !== 404) {
      throw new Error(json?.message || json?.error || json?._error || `No se pudo editar el producto (HTTP ${res.status}).`);
    }
  }

  if (!res || !res.ok) {
    throw new Error('No se pudo editar el producto. Endpoint no encontrado.');
  }

  const rows = unwrapResults(json || {});
  if (rows.length) {
    const normalized = normalizeArticle(rows[0]);
    if (normalized) return normalized;
  }

  const raw = json?.result ?? json?.results ?? json?.data ?? json?.product ?? json;
  if (Array.isArray(raw) && raw.length > 0) {
    const normalized = normalizeArticle(raw[0]);
    if (normalized) return normalized;
  }

  if (raw && typeof raw === 'object') {
    const normalized = normalizeArticle(raw);
    if (normalized) return normalized;
  }

  const fallbackState = productData?.state != null
    ? Number(productData.state)
    : (productData?.isActive === false ? 0 : 1);

  return {
    id,
    title: name,
    description,
    price: Number(price),
    stock: Number(quantity),
    category,
    sellerId: productData?.sellerId,
    businessId: productData?.businessId ?? null,
    disabledByAdmin: Number(productData?.disabledByAdmin) === 1 ? 1 : 0,
    hiddenByAdmin: productData?.hiddenByAdmin === true,
    state: Number.isFinite(fallbackState) ? fallbackState : 0,
    isActive: Number.isFinite(fallbackState) ? fallbackState === 1 : false,
    imageUrl: currentImageUrl || null,
    images: productData?.images ?? [],
  };
};

export const deleteProduct = async (productId) => {
  return new Promise((resolve) => setTimeout(() => resolve({ success: true }), 300));
};

export const updateProductStatus = async (productId, isActive) => {
  const id = Number(productId);
  if (!id) {
    throw new Error('No se recibió un identificador válido para cambiar el estado del producto.');
  }

  const endpoint = `${API_BASE}${isActive ? ENDPOINTS.products.myEnable : ENDPOINTS.products.myDisable}`;
  const payload = {
    article_id: id,
    product_id: id,
    id,
  };

  const tryPatch = async (headers, body) => {
    const res = await fetch(endpoint, {
      method: 'PATCH',
      headers,
      body,
    });

    const text = await res.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }

    return { res, json, text };
  };

  let result = await tryPatch(
    {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    JSON.stringify(payload)
  );

  if (!result.res.ok && (result.res.status === 400 || result.res.status === 415)) {
    const formData = new FormData();
    formData.append('article_id', String(id));
    formData.append('product_id', String(id));
    formData.append('id', String(id));
    result = await tryPatch(getAuthHeaders(), formData);
  }

  if (!result.res.ok) {
    throw new Error(
      result.json?.message ||
      result.json?.error ||
      result.json?._error ||
      `No se pudo ${isActive ? 'activar' : 'desactivar'} el producto (HTTP ${result.res.status}).`
    );
  }

  return { success: true };
};

export const updateAdminProductStatus = async (productId, isActive) => {
  const id = Number(productId);
  if (!id) {
    throw new Error('No se recibió un identificador válido para cambiar el estado del producto.');
  }

  const endpointCandidates = isActive
    ? [
      `${API_BASE}${ENDPOINTS.products.adminEnable}`,
      `${API_BASE}${ENDPOINTS.products.myEnable}`,
    ]
    : [
      `${API_BASE}${ENDPOINTS.products.adminDisable}`,
      `${API_BASE}${ENDPOINTS.products.myDisable}`,
    ];
  const payload = {
    article_id: id,
    product_id: id,
    id,
  };

  const tryPatch = async (endpoint, headers, body) => {
    const res = await fetch(endpoint, {
      method: 'PATCH',
      headers,
      body,
    });

    const text = await res.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }

    return { res, json, text };
  };

  let lastError = null;

  for (const endpoint of endpointCandidates) {
    let result = await tryPatch(
      endpoint,
      {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      JSON.stringify(payload)
    );

    if (!result.res.ok && (result.res.status === 400 || result.res.status === 415)) {
      const formData = new FormData();
      formData.append('article_id', String(id));
      formData.append('product_id', String(id));
      formData.append('id', String(id));
      result = await tryPatch(endpoint, getAuthHeaders(), formData);
    }

    if (result.res.ok) {
      return { success: true };
    }

    lastError = new Error(
      result.json?.message ||
      result.json?.error ||
      result.json?._error ||
      `No se pudo ${isActive ? 'activar' : 'desactivar'} el producto (HTTP ${result.res.status}).`
    );
    if (result.res.status !== 404) {
      throw lastError;
    }
  }

  throw lastError || new Error('No se pudo cambiar el estado del producto. Endpoint no encontrado.');
};

export const searchProducts = async (query) => {
  const q = (query || '').toLowerCase().trim();
  const products = await getProducts();
  if (!q) return products;
  return products.filter(
    (p) =>
      (p.title && p.title.toLowerCase().includes(q)) ||
      (p.description && p.description.toLowerCase().includes(q)) ||
      (p.category && p.category.toLowerCase().includes(q))
  );
};

/** Búsqueda sobre negocios activos (nombre, descripción, sector, dirección). */
export const searchBusinesses = async (query) => {
  const q = (query || '').toLowerCase().trim();
  const businesses = (await getBusinesses()).filter((b) => b.isActive !== false);
  if (!q) return businesses;
  return businesses.filter(
    (b) =>
      (b.name && b.name.toLowerCase().includes(q)) ||
      (b.description && b.description.toLowerCase().includes(q)) ||
      (b.sector && b.sector.toLowerCase().includes(q)) ||
      (b.address && b.address.toLowerCase().includes(q))
  );
};

// ----------------------------------------
// USUARIOS
// ----------------------------------------

export const getUsers = async () => {
  const res = await fetch(`${API_BASE}${ENDPOINTS.users.list}`, {
    headers: getAuthHeaders(),
  });

  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      throw new Error('No autorizado. Inicia sesión nuevamente.');
    }
    throw new Error('No se pudo cargar la lista de usuarios.');
  }

  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    return [];
  }

  if (!json) return [];

  const rows = unwrapResults(json);
  if (rows.length) {
    return rows.map(normalizeUser).filter(Boolean);
  }

  // Algunos backends devuelven un único usuario como objeto en vez de arreglo.
  const singleUser =
    (json?.id != null && json) ||
    (json?.data?.id != null && json.data) ||
    (json?.results?.id != null && json.results) ||
    (json?.user?.id != null && json.user);

  if (singleUser) {
    const normalized = normalizeUser(singleUser);
    return normalized ? [normalized] : [];
  }

  return [];
};

export const updateUser = async (userId, data) => {
  const endpointCandidates = [
    `${API_BASE}${ENDPOINTS.users.update(userId)}`,
  ];

  let lastError = null;

  for (const endpoint of endpointCandidates) {
    const res = await fetch(endpoint, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify({ id: userId, target_id: userId, ...data }),
    });

    const text = await res.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }

    if (res.ok) {
      return {
        success: true,
        message: json?.message || 'Usuario actualizado correctamente.',
        user: json?.user ?? json?.data ?? json?.result ?? { id: userId, ...data },
      };
    }

    lastError = new Error(json?.message || json?.error || `No se pudo actualizar el usuario (HTTP ${res.status}).`);
    if (res.status !== 404) {
      throw lastError;
    }
  }

  throw lastError || new Error('No se pudo actualizar el usuario. Endpoint no encontrado.');
};

const updateUserStatus = async (userId, isActive) => {
  const id = Number(userId);
  if (!id) {
    throw new Error('No se recibió un identificador válido para cambiar el estado del usuario.');
  }

  const endpointCandidates = isActive
    ? [
      `${API_BASE}${ENDPOINTS.users.enable(id)}`,
    ]
    : [
      `${API_BASE}${ENDPOINTS.users.disable(id)}`,
    ];
  const payload = { id, target_id: id, state: isActive ? 1 : 0 };

  let lastError = null;

  for (const endpoint of endpointCandidates) {
    const res = await fetch(endpoint, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify(payload),
    });

    const text = await res.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }

    if (res.ok) {
      return {
        success: true,
        user: json?.user ?? json?.data ?? json?.result ?? { id, state: isActive ? 1 : 0 },
      };
    }

    lastError = new Error(
      json?.message ||
      json?.error ||
      `No se pudo ${isActive ? 'activar' : 'desactivar'} el usuario (HTTP ${res.status}).`
    );
    if (res.status !== 404) {
      throw lastError;
    }
  }

  throw lastError || new Error('No se pudo cambiar el estado del usuario. Endpoint no encontrado.');
};

export const deleteUser = async (userId) => {
  return updateUserStatus(userId, false);
};

// ----------------------------------------
// NEGOCIOS
// ----------------------------------------

export const getBusinesses = async () => {
  for (const path of [ENDPOINTS.businesses.list]) {
    const json = await apiGet(path);
    if (json) {
      const rows = unwrapResults(json);
      if (rows.length) return rows.map(normalizeBusiness).filter(Boolean);
    }
  }
  return [];
};

export const getMyBusiness = async () => {
  const res = await fetch(`${API_BASE}${ENDPOINTS.businesses.my}`, {
    headers: getAuthHeaders(),
  });

  if (!res.ok) {
    return null;
  }

  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    return null;
  }

  if (!json) return null;

  const rows = unwrapResults(json);
  if (rows.length) {
    return isBusinessPayload(rows[0]) ? normalizeBusiness(rows[0]) : null;
  }

  const raw = json?.result ?? json?.results ?? json?.data ?? json?.business ?? json;
  if (Array.isArray(raw) && raw.length > 0) {
    return isBusinessPayload(raw[0]) ? normalizeBusiness(raw[0]) : null;
  }

  if (raw && typeof raw === 'object') {
    return isBusinessPayload(raw) ? normalizeBusiness(raw) : null;
  }

  return null;
};

export const createMyBusiness = async (data) => {
  const requestData = buildBusinessRequestData(data);
  const name = requestData.name;
  const description = requestData.description;
  const contactEmail = requestData.contact_email;
  const contactNumber = requestData.contact_number;
  const category = requestData.category;
  const rrss = requestData.rrss;
  const logoFile = data?.logo?.[0]?.file ?? null;
  const existingLogoUrl = data?.imageUrl ?? data?.logo?.[0]?.preview ?? '';

  const formData = new FormData();
  formData.append('name', name);
  formData.append('description', description);
  formData.append('contact_email', contactEmail);
  formData.append('contact_number', contactNumber);
  formData.append('category', category);
  formData.append('rrss', JSON.stringify(rrss));
  formData.append('state', '1');

  if (logoFile) {
    formData.append('image', logoFile);
  } else if (existingLogoUrl) {
    // Fallback cuando no se reemplaza la imagen y el backend permite URL.
    formData.append('image', existingLogoUrl);
  }

  const jsonPayload = {
    name,
    description,
    contact_email: contactEmail,
    contact_number: contactNumber,
    category,
    logo: existingLogoUrl,
    rrss,
    state: 1,
  };

  const endpoints = [`${API_BASE}${ENDPOINTS.businesses.myCreate}`];
  let res = null;
  let json = null;
  let text = '';

  for (const endpoint of endpoints) {
    res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        ...getAuthHeaders(),
      },
      body: formData,
    });

    text = await res.text();
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }

    if (!res.ok && (res.status === 400 || res.status === 415)) {
      // Compatibilidad para backends que esperan JSON.
      res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify(jsonPayload),
      });

      text = await res.text();
      try {
        json = text ? JSON.parse(text) : null;
      } catch {
        json = null;
      }
    }

    if (res.ok) break;
    if (res.status !== 404) {
      throw new Error(json?.message || json?.error || `No se pudo crear el negocio (HTTP ${res.status}).`);
    }
  }

  if (!res || !res.ok) {
    throw new Error('No se pudo crear el negocio. Endpoint no encontrado.');
  }

  const rows = unwrapResults(json || {});
  if (rows.length) {
    return normalizeBusiness(rows[0]);
  }

  const raw = json?.result ?? json?.results ?? json?.data ?? json?.business ?? json;
  if (Array.isArray(raw) && raw.length > 0) {
    return normalizeBusiness(raw[0]);
  }

  if (raw && typeof raw === 'object') {
    return normalizeBusiness(raw);
  }

  return normalizeBusiness({
    ...jsonPayload,
    imageUrl: existingLogoUrl,
  });
};

export const getBusinessByOwner = async (ownerId) => {
  const myBusiness = await getMyBusiness();
  if (myBusiness) return myBusiness;

  const businesses = await getBusinesses();
  return businesses.find((b) => b.ownerId === ownerId) || null;
};

export const getBusinessById = async (businessId) => {
  const id = parseInt(businessId, 10);
  const json = await apiGet(ENDPOINTS.businesses.byId(id));
  if (json) {
    const raw = json.results;
    const row = Array.isArray(raw) ? raw[0] : raw ?? json.data ?? (json.id != null ? json : null);
    if (row) {
      const n = normalizeBusiness(row);
      if (n) return n;
    }
  }
  const list = await getBusinesses();
  return list.find((b) => b.id === id) || null;
};

export const updateBusiness = async (businessId, data) => {
  const requestData = buildBusinessRequestData(data, businessId);
  const endpoints = [`${API_BASE}${ENDPOINTS.businesses.myEdit}`, `${API_BASE}${ENDPOINTS.businesses.myEditSlash}`];
  const methods = ['PATCH'];

  let lastError = null;

  for (const endpoint of endpoints) {
    for (const method of methods) {
      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify(requestData),
      });

      const text = await res.text();
      let json = null;
      try {
        json = text ? JSON.parse(text) : null;
      } catch {
        json = null;
      }

      if (res.ok) {
        const raw = json?.result ?? json?.results ?? json?.data ?? json?.business ?? json;
        if (Array.isArray(raw) && raw.length > 0) {
          return normalizeBusiness(raw[0]);
        }
        if (raw && typeof raw === 'object') {
          return normalizeBusiness(raw);
        }
        return normalizeBusiness({
          ...requestData,
          imageUrl: data?.imageUrl ?? data?.logo?.[0]?.preview ?? data?.logo?.preview ?? '',
        });
      }

      lastError = new Error(json?.message || json?.error || `No se pudo actualizar el negocio (HTTP ${res.status}).`);
      if (![404, 405, 501].includes(res.status)) {
        throw lastError;
      }
    }
  }

  throw lastError || new Error('No se pudo actualizar el negocio. Endpoint no encontrado.');
};

export const addBusiness = async (data) => {
  return new Promise((resolve) => setTimeout(() => resolve({ success: true, id: Date.now() }), 300));
};

export const updateBusinessStatus = async (businessId, isActive) => {
  const id = Number(businessId);
  if (!id) {
    throw new Error('No se recibió un identificador válido para cambiar el estado del negocio.');
  }

  const endpointCandidates = isActive
    ? [
      `${API_BASE}${ENDPOINTS.businesses.adminEnable}`,
    ]
    : [
      `${API_BASE}${ENDPOINTS.businesses.adminDisable}`,
    ];
  const payload = {
    business_id: id,
    id,
  };

  const tryPatch = async (endpoint, headers, body) => {
    const res = await fetch(endpoint, {
      method: 'PATCH',
      headers,
      body,
    });

    const text = await res.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }

    return { res, json, text };
  };

  let lastError = null;

  for (const endpoint of endpointCandidates) {
    let result = await tryPatch(
      endpoint,
      {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      JSON.stringify(payload)
    );

    if (!result.res.ok && (result.res.status === 400 || result.res.status === 415)) {
      const formData = new FormData();
      formData.append('business_id', String(id));
      formData.append('id', String(id));
      result = await tryPatch(endpoint, getAuthHeaders(), formData);
    }

    if (result.res.ok) {
      return { success: true };
    }

    lastError = new Error(
      result.json?.message ||
      result.json?.error ||
      result.json?._error ||
      `No se pudo ${isActive ? 'activar' : 'desactivar'} el negocio (HTTP ${result.res.status}).`
    );
    if (result.res.status !== 404) {
      throw lastError;
    }
  }

  throw lastError || new Error('No se pudo cambiar el estado del negocio. Endpoint no encontrado.');
};

// ----------------------------------------
// CATEGORÍAS
// ----------------------------------------

export const getCategories = async () => {
  return [...DEFAULT_CATEGORIES];
};

// ----------------------------------------
// MÉTRICAS
// ----------------------------------------

export const getMetrics = async () => {
  const analyticsSummary = await getAnalyticsSummary().catch(() => null);

  if (!analyticsSummary) {
    return {
      totalMerchants: 0,
      activeMerchants: 0,
      totalBusinesses: 0,
      activeBusinesses: 0,
      totalArticles: 0,
      activeArticles: 0,
      businessesByCategory: [],
      articlesByCategory: [],
      avgSessionTime: 'N/D',
    };
  }

  return analyticsSummary;
};

export const createUser = async (userData) => {
  const endpoint = `${API_BASE}${ENDPOINTS.users.create}`;
  const requestData = {
    name: userData?.name ?? '',
    email: userData?.email ?? '',
    role: userData?.role ?? 'Comerciante',
    phone: userData?.phone ?? undefined,
    state: Number(userData?.state ?? 1),
  };

  const parseResponse = async (res) => {
    const text = await res.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }
    return { res, json };
  };

  const fetchWithTimeout = async (options, timeoutMs = 15000) => {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(endpoint, { ...options, signal: controller.signal });
    } finally {
      window.clearTimeout(timeoutId);
    }
  };

  let result = await parseResponse(
    await fetchWithTimeout({
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify(requestData),
    })
  );

  if (import.meta.env.DEV) {
    console.info('[api:createUser] POST JSON', {
      endpoint,
      requestData,
      status: result.res.status,
      ok: result.res.ok,
      response: result.json,
    });
  }

  if (!result.res.ok && [400, 401, 403, 404, 405, 415, 422].includes(result.res.status)) {
    const formData = new FormData();
    Object.entries(requestData).forEach(([key, value]) => {
      if (value != null && value !== '') {
        formData.append(key, String(value));
      }
    });

    result = await parseResponse(
      await fetchWithTimeout({
        method: 'POST',
        headers: getAuthHeaders(),
        body: formData,
      })
    );

    if (import.meta.env.DEV) {
      console.info('[api:createUser] POST FormData fallback', {
        endpoint,
        requestData,
        status: result.res.status,
        ok: result.res.ok,
        response: result.json,
      });
    }
  }

  if (!result.res.ok) {
    const statusMessage = result.res.status === 408
      ? 'La solicitud tardó demasiado en responder.'
      : `No se pudo crear el usuario (HTTP ${result.res.status}).`;
    const error = new Error(result.json?.message || result.json?.error || statusMessage);
    error.status = result.res.status;
    error.endpoint = endpoint;
    error.requestData = requestData;
    error.responseData = result.json;
    throw error;
  }

  return {
    success: true,
    message: result.json?.message || 'Usuario creado correctamente.',
    user: result.json?.user ?? result.json?.data ?? result.json?.result ?? {
      id: Date.now(),
      name: requestData.name,
      role: requestData.role,
      state: requestData.state,
      phone: requestData.phone ?? '',
    },
  };
};

export const toggleUserStatus = async (userId, isActive) => {
  return updateUserStatus(userId, isActive);
};

// ----------------------------------------
// CRUD ADMIN: CATEGORÍAS
// ----------------------------------------

export const addCategory = async (categoryData) => {
  const normalizedId = normalizeCategoryId(categoryData?.id || categoryData?.name || `cat-${Date.now()}`, 'servicios');
  return {
    id: normalizedId,
    name: String(categoryData?.name || normalizedId).trim(),
  };
};

export const updateCategory = async (categoryId, data) => {
  return {
    success: true,
    id: normalizeCategoryId(categoryId, 'servicios'),
    ...data,
  };
};

export const deleteCategory = async (categoryId) => {
  return {
    success: true,
    id: normalizeCategoryId(categoryId, 'servicios'),
  };
};

// ----------------------------------------
// RESEÑAS / CALIFICACIONES
// ----------------------------------------

export const getReviewsByProduct = async (productId) => {
  const target = String(productId ?? '');
  return readStoredReviews()
    .filter((review) => String(review?.productId ?? '') === target)
    .sort((a, b) => Number(b?.id || 0) - Number(a?.id || 0));
};

export const getReviewsByBusiness = async (businessId) => {
  const target = String(businessId ?? '');
  return readStoredReviews()
    .filter((review) => String(review?.businessId ?? '') === target)
    .sort((a, b) => Number(b?.id || 0) - Number(a?.id || 0));
};

export const addReview = async (reviewData) => {
  let resolvedBusinessId = reviewData?.businessId ?? null;

  if (!resolvedBusinessId && reviewData?.productId != null) {
    try {
      const product = await getProductById(reviewData.productId);
      resolvedBusinessId = product?.businessId ?? product?.sellerId ?? null;
    } catch {
      resolvedBusinessId = null;
    }
  }

  const newReview = {
    id: Date.now(),
    productId: reviewData?.productId ?? null,
    businessId: resolvedBusinessId,
    userName: String(reviewData?.userName || 'Usuario').trim() || 'Usuario',
    rating: Number(reviewData?.rating || 0),
    comment: String(reviewData?.comment || '').trim(),
    date: normalizeReviewDate(reviewData?.date),
  };

  const reviews = readStoredReviews();
  reviews.unshift(newReview);
  writeStoredReviews(reviews);

  return newReview;
};

// ----------------------------------------
// PQRS
// ----------------------------------------

export const getPqrs = async () => {
  return getPqrsAdmin();
};

export const getPqrsAdmin = async (filters = {}) => {
  try {
    const url = new URL(`${API_BASE}${ENDPOINTS.pqrs.adminList}`);

    if (filters.status) {
      url.searchParams.append('status', filters.status);
    }
    if (filters.type) {
      url.searchParams.append('type', filters.type);
    }

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: getAuthHeaders({
        'Content-Type': 'application/json',
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Error en getPqrsAdmin:', errorData.message || 'Error al obtener PQRSs');
      return [];
    }

    const result = await response.json();
    return Array.isArray(result.results) ? result.results : [];
  } catch (error) {
    console.error('Error en getPqrsAdmin:', error);
    return [];
  }
};

export const createPqrs = async (pqrsData) => {
  try {
    const response = await fetch(`${API_BASE}${ENDPOINTS.pqrs.send}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        type: pqrsData.type,
        email: pqrsData.email,
        description: pqrsData.message,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Error al enviar PQRS');
    }

    const result = await response.json();
    return {
      ...pqrsData,
      id: Date.now(),
      date: new Date().toISOString().split('T')[0],
      status: 'Pendiente',
      ...result,
    };
  } catch (error) {
    console.error('Error en createPqrs:', error);
    throw error;
  }
};

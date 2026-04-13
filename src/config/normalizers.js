/**
 * Constantes y mapeos para normalización de datos
 * Lugar único para todas las transformaciones y aliases
 */

export const CATEGORY_ALIASES = {
  fashion: 'fashion',
  moda: 'fashion',
  'health-beauty': 'health-beauty',
  salud: 'health-beauty',
  belleza: 'health-beauty',
  'salud y belleza': 'health-beauty',
  food: 'food',
  alimentos: 'food',
  comida: 'food',
  services: 'services',
  servicio: 'services',
  servicios: 'services',
  home: 'home',
  hogar: 'home',
  restaurants: 'restaurants',
  restaurante: 'restaurants',
  restaurantes: 'restaurants',
};

export const BUSINESS_SECTOR_ALIASES = {
  fashion: 'moda',
  moda: 'moda',
  'health-beauty': 'salud y belleza',
  salud: 'salud y belleza',
  belleza: 'salud y belleza',
  'salud-belleza': 'salud y belleza',
  'salud y belleza': 'salud y belleza',
  food: 'alimentos',
  alimentos: 'alimentos',
  comida: 'alimentos',
  services: 'servicios',
  servicio: 'servicios',
  servicios: 'servicios',
  home: 'hogar',
  hogar: 'hogar',
  restaurants: 'restaurantes',
  restaurante: 'restaurantes',
  restaurantes: 'restaurantes',
};

/**
 * Normaliza un identificador de categoría a su forma canónica
 * @param {string|number|null} value - Valor a normalizar
 * @param {string} fallback - Valor por defecto si no se encuentra (default: 'services')
 * @returns {string} Categoría normalizada
 */
export function normalizeCategoryId(value, fallback = 'services') {
  if (value == null) return fallback;
  const key = String(value)
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  return CATEGORY_ALIASES[key] || CATEGORY_ALIASES[key.replace(/_/g, '-')] || key || fallback;
}

/**
 * Normaliza el sector/categoría de una empresa a su forma canónica en español
 * @param {string|number|null} value - Valor a normalizar
 * @param {string} fallback - Valor por defecto si no se encuentra (default: 'servicios')
 * @returns {string} Sector normalizado
 */
export function normalizeBusinessSector(value, fallback = 'servicios') {
  if (value == null) return fallback;
  const key = String(value)
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/_/g, '-');
  return BUSINESS_SECTOR_ALIASES[key] || key || fallback;
}

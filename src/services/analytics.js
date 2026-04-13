const GA_MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID || 'G-3T1D9QC97V';
const COOKIE_CONSENT_KEY = 'soledad-cookie-consent';

let configured = false;
let configureRetryTimer = null;
let pendingPageView = null;

function isBrowser() {
  return typeof window !== 'undefined';
}

function hasGtag() {
  return isBrowser() && typeof window.gtag === 'function';
}

function readConsent() {
  if (!isBrowser()) return 'denied';
  try {
    return localStorage.getItem(COOKIE_CONSENT_KEY) === 'accepted' ? 'granted' : 'denied';
  } catch {
    return 'denied';
  }
}

function queuePageView(pathname, search) {
  pendingPageView = { pathname: pathname || '/', search: search || '' };
}

function clearConfigureRetry() {
  if (!configureRetryTimer || !isBrowser()) return;
  window.clearTimeout(configureRetryTimer);
  configureRetryTimer = null;
}

export function configureAnalytics() {
  if (!GA_MEASUREMENT_ID || configured) return;

  if (!hasGtag()) {
    if (isBrowser() && !configureRetryTimer) {
      configureRetryTimer = window.setTimeout(() => {
        configureRetryTimer = null;
        configureAnalytics();
      }, 350);
    }
    return;
  }

  clearConfigureRetry();

  const analyticsStorage = readConsent();

  window.gtag('consent', 'default', {
    analytics_storage: analyticsStorage,
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });

  // SPA: desactivamos el page_view automatico para enviarlo manualmente por ruta.
  window.gtag('config', GA_MEASUREMENT_ID, { send_page_view: false });
  configured = true;

  if (pendingPageView && analyticsStorage === 'granted') {
    const { pathname, search } = pendingPageView;
    pendingPageView = null;
    trackPageView(pathname, search);
  }
}

export function updateAnalyticsConsent(status) {
  if (!hasGtag()) return;

  const analyticsStorage = status === 'granted' ? 'granted' : 'denied';
  window.gtag('consent', 'update', {
    analytics_storage: analyticsStorage,
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
}

export function grantAnalyticsConsent() {
  updateAnalyticsConsent('granted');

  if (isBrowser()) {
    trackPageView(window.location.pathname, window.location.search);
  }
}

export function denyAnalyticsConsent() {
  updateAnalyticsConsent('denied');
}

export function trackPageView(pathname, search = '') {
  if (!GA_MEASUREMENT_ID) return;

  configureAnalytics();

  if (readConsent() !== 'granted') {
    queuePageView(pathname, search);
    return;
  }

  if (!configured || !hasGtag()) {
    queuePageView(pathname, search);
    return;
  }

  const pagePath = `${pathname || '/'}${search || ''}`;
  window.gtag('event', 'page_view', {
    page_path: pagePath,
    page_location: window.location.href,
    page_title: document.title,
  });
}

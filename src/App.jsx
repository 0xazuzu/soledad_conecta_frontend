import React, { useEffect, useLayoutEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, matchPath, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { useAppContext } from './context/AppContext';
import { useTokenValidation } from './hooks/useTokenValidation';
import Navbar from './components/Layout/Navbar';
import Footer from './components/Layout/Footer';
import ToastContainer from './components/UI/ToastContainer';
import CookieBanner from './components/UI/CookieBanner';
import { AccountBlockedModal } from './components/UI/AccountBlockedModal';
import { configureAnalytics, trackPageView } from './services/analytics';
import { getBusinessById, getProductById } from './services/api';
import Home from './pages/Home';
import Search from './pages/Search';
import Productos from './pages/Productos';
import ProductDetails from './pages/ProductDetails';
import AdminDashboard from './pages/AdminDashboard';
import EntrepreneurDashboard from './pages/EntrepreneurDashboard';
import MetricsDashboard from './pages/MetricsDashboard';
import Pqrs from './pages/Pqrs';
import BusinessProfile from './pages/BusinessProfile';
import BusinessDirectory from './pages/BusinessDirectory';
import Login from './pages/Login';
import Seguridad from './pages/Seguridad';
import Privacidad from './pages/Privacidad';
import Terminos from './pages/Terminos';
import Contacto from './pages/Contacto';
import Servicio from './pages/Servicio';
import InitialLoader from './components/UI/InitialLoader';

const APP_NAME = 'Soledad Conecta';

function setPageTitle(pageTitle) {
  document.title = pageTitle ? `${APP_NAME} - ${pageTitle}` : APP_NAME;
}

function PageTitleManager() {
  const { pathname } = useLocation();
  const { products } = useAppContext();

  useLayoutEffect(() => {
    const staticRouteTitles = {
      '/': '',
      '/iniciar-sesion': 'Iniciar sesión',
      '/buscar': 'Buscar',
      '/productos': 'Productos',
      '/emprendimientos': 'Emprendimientos',
      '/administrador': 'Panel administrador',
      '/emprendedor': 'Panel emprendedor',
      '/administrador/metricas': 'Métricas',
      '/pqrs': 'PQRS',
      '/seguridad': 'Seguridad',
      '/privacidad': 'Privacidad',
      '/terminos': 'Términos',
      '/contacto': 'Contacto',
      '/servicio': 'Servicio',
    };

    if (Object.prototype.hasOwnProperty.call(staticRouteTitles, pathname)) {
      setPageTitle(staticRouteTitles[pathname]);
      return;
    }

    const isProductRoute =
      Boolean(matchPath('/producto/:id', pathname)) ||
      Boolean(matchPath('/product/:id', pathname));

    if (isProductRoute) {
      setPageTitle('Producto');
      return;
    }

    if (matchPath('/negocio/:id', pathname)) {
      setPageTitle('Emprendimiento');
      return;
    }

    setPageTitle('');
  }, [pathname]);

  useEffect(() => {
    let cancelled = false;

    const productMatch = matchPath('/producto/:id', pathname) || matchPath('/product/:id', pathname);
    const businessMatch = matchPath('/negocio/:id', pathname);

    if (!productMatch && !businessMatch) return undefined;

    const loadDynamicTitle = async () => {
      if (productMatch?.params?.id) {
        const id = Number(productMatch.params.id);
        const localProduct = products.find((p) => Number(p.id) === id);
        if (localProduct?.title) {
          if (!cancelled) setPageTitle(localProduct.title);
          return;
        }

        const product = await getProductById(productMatch.params.id);
        if (!cancelled) {
          setPageTitle(product?.title || `Producto ${productMatch.params.id}`);
        }
        return;
      }

      if (businessMatch?.params?.id) {
        const business = await getBusinessById(businessMatch.params.id);
        if (!cancelled) {
          setPageTitle(business?.name || `Emprendimiento ${businessMatch.params.id}`);
        }
      }
    };

    loadDynamicTitle();

    return () => {
      cancelled = true;
    };
  }, [pathname, products]);

  return null;
}

function ScrollToTop() {
  const { key, pathname } = useLocation();

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      const previous = window.history.scrollRestoration;
      window.history.scrollRestoration = 'manual';
      return () => {
        window.history.scrollRestoration = previous;
      };
    }
    return undefined;
  }, []);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });

    if (document.documentElement) {
      document.documentElement.scrollTop = 0;
      document.documentElement.scrollLeft = 0;
    }
    if (document.body) {
      document.body.scrollTop = 0;
      document.body.scrollLeft = 0;
    }

    const main = document.getElementById('main-content');
    if (main) {
      main.scrollTop = 0;
      main.scrollLeft = 0;
    }

    const raf = window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      if (main) main.scrollTop = 0;
    });

    return () => window.cancelAnimationFrame(raf);
  }, [key, pathname]);

  return null;
}

function AnalyticsTracker() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    configureAnalytics();
    trackPageView(pathname, search);
  }, [pathname, search]);

  return null;
}

/**
 * SessionValidator - Valida periódicamente el estado del token
 * Detecta tokens expirados y usuarios suspendidos
 */
function SessionValidator() {
  const { accountBlockedReason, handleAccountBlocked } = useTokenValidation();
  return (
    <AccountBlockedModal 
      isOpen={!!accountBlockedReason} 
      onLogout={handleAccountBlocked}
    />
  );
}

function isAdminRole(role) {
  return ['admin', 'administrador'].includes(String(role || '').toLowerCase());
}

function isMerchantRole(role) {
  return ['comerciante', 'emprendedor', 'entrepreneur'].includes(String(role || '').toLowerCase());
}

function RequireAuth({ children }) {
  const { currentUser } = useAppContext();
  const { pathname, search } = useLocation();

  if (!currentUser) {
    const next = encodeURIComponent(`${pathname}${search || ''}`);
    return <Navigate to={`/iniciar-sesion?next=${next}`} replace />;
  }

  return children;
}

function RequireRole({ allow, children }) {
  const { currentUser } = useAppContext();

  if (!currentUser) {
    return <Navigate to="/iniciar-sesion" replace />;
  }

  const isAllowed = allow(currentUser.role);
  if (!isAllowed) {
    if (isAdminRole(currentUser.role)) {
      return <Navigate to="/administrador" replace />;
    }
    if (isMerchantRole(currentUser.role)) {
      return <Navigate to="/emprendedor" replace />;
    }
    return <Navigate to="/" replace />;
  }

  return children;
}

function AppLayout() {
  const { pathname } = useLocation();
  const isLoginRoute = pathname === '/iniciar-sesion';

  return (
    <div className="app-container">
      {!isLoginRoute ? (
        <a href="#main-content" className="skip-to-content">
          Ir al contenido principal
        </a>
      ) : null}
      {!isLoginRoute ? <Navbar /> : null}
      <ToastContainer />
      <main className="main-content" id="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/iniciar-sesion" element={<Login />} />
          <Route path="/buscar" element={<Search />} />
          <Route path="/productos" element={<Productos />} />
          <Route path="/emprendimientos" element={<BusinessDirectory />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/producto/:id" element={<ProductDetails />} />
          <Route
            path="/administrador"
            element={(
              <RequireAuth>
                <RequireRole allow={isAdminRole}>
                  <AdminDashboard />
                </RequireRole>
              </RequireAuth>
            )}
          />
          <Route
            path="/emprendedor"
            element={(
              <RequireAuth>
                <RequireRole allow={isMerchantRole}>
                  <EntrepreneurDashboard />
                </RequireRole>
              </RequireAuth>
            )}
          />
          <Route
            path="/administrador/metricas"
            element={(
              <RequireAuth>
                <RequireRole allow={isAdminRole}>
                  <MetricsDashboard />
                </RequireRole>
              </RequireAuth>
            )}
          />
          <Route path="/pqrs" element={<Pqrs />} />
          <Route path="/negocio/:id" element={<BusinessProfile />} />
          <Route path="/seguridad" element={<Seguridad />} />
          <Route path="/privacidad" element={<Privacidad />} />
          <Route path="/terminos" element={<Terminos />} />
          <Route path="/contacto" element={<Contacto />} />
          <Route path="/servicio" element={<Servicio />} />
        </Routes>
      </main>
      {!isLoginRoute ? <Footer /> : null}
      <CookieBanner />
    </div>
  );
}

function App() {
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  if (isInitialLoading) {
    return <InitialLoader onComplete={() => setIsInitialLoading(false)} />;
  }

  return (
    <AppProvider>
      <Router>
        <ScrollToTop />
        <PageTitleManager />
        <AnalyticsTracker />
        <SessionValidator />
        <AppLayout />
      </Router>
    </AppProvider>
  );
}

export default App;

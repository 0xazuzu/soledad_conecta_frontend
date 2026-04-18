import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  getProducts,
  getCategories,
  getAuthSession,
  loginWithPassword,
  logoutFromApi,
  clearAuthSession,
} from '../services/api';

const AppContext = createContext({
  users: [],
  products: [],
  productsLoading: true,
  categories: [],
  currentUser: null,
  theme: 'light',
  toggleTheme: () => {},
  login: async () => null,
  logout: async () => {},
  addProduct: () => {},
  toggleProductStatus: () => {},
  toasts: [],
  addToast: () => {},
  removeToast: () => {},
});

const THEME_STORAGE_KEY = 'soledad-conecta-theme';

function readStoredTheme() {
  try {
    const v = localStorage.getItem(THEME_STORAGE_KEY);
    if (v === 'dark' || v === 'light') return v;
  } catch {
    /* private mode / bloqueo */
  }

  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  return 'light';
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAppContext = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  const [users] = useState([]);
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [toastSequence] = useState({ current: 0 });

  const addToast = (message, type = 'info', duration = 3000) => {
    const id = `${Date.now()}-${toastSequence.current += 1}`;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, duration);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setProductsLoading(true);
      try {
        const data = await getProducts();
        if (!cancelled) setProducts(data);
      } catch (e) {
        console.error('Error cargando productos:', e);
      } finally {
        if (!cancelled) setProductsLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const data = await getCategories();
        if (!cancelled) {
          setCategories(Array.isArray(data) ? data : []);
        }
      } catch (e) {
        console.error('Error cargando categorías:', e);
        if (!cancelled) {
          setCategories([]);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const [currentUser, setCurrentUser] = useState(
    () => getAuthSession()?.user ?? null
  );

  const [theme, setTheme] = useState(readStoredTheme);

  const toggleTheme = () => {
    setTheme((t) => (t === 'light' ? 'dark' : 'light'));
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  const addProduct = (productData) => {
    const newProduct = {
      ...productData,
      sellerId: currentUser.id,
    };
    setProducts([...products, newProduct]);
  };

  const toggleProductStatus = (productId) => {
    setProducts(products.map(p =>
      p.id === productId ? { ...p, isActive: p.isActive === false ? true : false } : p
    ));
  };

  const login = async (email, password) => {
    const authResult = await loginWithPassword(email, password);
    if (!authResult?.requiresPasswordChange) {
      setCurrentUser(authResult.user);
    }
    return authResult;
  };

  const logout = async () => {
    try {
      await logoutFromApi();
    } catch {
      // Si falla el backend, mantenemos cierre local para no bloquear al usuario.
    } finally {
      clearAuthSession();
      setCurrentUser(null);
    }
  };

  const value = {
    users,
    products,
    productsLoading,
    categories,
    currentUser,
    theme,
    toggleTheme,
    login,
    logout,
    addProduct,
    toggleProductStatus,
    toasts,
    addToast,
    removeToast
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

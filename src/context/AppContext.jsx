import React, { createContext, useContext, useState, useEffect } from 'react';
import { mockUsers, mockCategories, mockProducts } from '../data/mockData';

const AppContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useAppContext = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  // Global State
  const [users, setUsers] = useState(mockUsers);
  const [products, setProducts] = useState(mockProducts);
  const [categories] = useState(mockCategories);
  
  // Session State (Simulation - Guest = null)
  const [currentUser, setCurrentUser] = useState(null); 
  
  // Theme State
  const [theme, setTheme] = useState('light');

  // Toggle theme utility
  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  // Initialize theme on mount
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Application actions
  const addProduct = (productData) => {
    const newProduct = {
      ...productData,
      id: Date.now(), // simple id generation
      sellerId: currentUser.id,
    };
    setProducts([...products, newProduct]);
  };

  const toggleProductStatus = (productId) => {
    setProducts(products.map(p => 
      p.id === productId ? { ...p, isActive: p.isActive === false ? true : false } : p
    ));
  };

  const addEntrepreneur = (userData) => {
    const newUser = {
      ...userData,
      id: Date.now(),
      role: 'Entrepreneur',
    };
    setUsers([...users, newUser]);
  };

  const loginAs = (userId) => {
    if (userId === null) {
      setCurrentUser(null);
    } else {
      const user = users.find(u => u.id === userId);
      setCurrentUser(user);
    }
  };

  const value = {
    users,
    products,
    categories,
    currentUser,
    theme,
    toggleTheme,
    loginAs,
    addProduct,
    toggleProductStatus,
    addEntrepreneur
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

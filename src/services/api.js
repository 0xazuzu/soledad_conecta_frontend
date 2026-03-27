// Este archivo centraliza todas las llamadas a tu backend (MySQL + Node.js/PHP/Python, etc.)
// Actualmente usa datos simulados (mockData), pero aquí puedes reemplazar fácilmente todo
// con llamados reales usando fetch o axios cuando tu base de datos y backend estén listos.

import { mockProducts, mockUsers, mockCategories } from '../data/mockData';

// Constante base para tu futura API
const API_URL = 'http://localhost:3000/api'; // Cambia esto por la URL real de tu backend

// ----------------------------------------
// PRODUCTOS (Artículos)
// ----------------------------------------

export const getProducts = async () => {
  // TODO: Reemplazar por llamada a tu API con MySQL:
  // const response = await fetch(`${API_URL}/products`);
  // return await response.json();
  
  // Simulando retardo de red
  return new Promise(resolve => setTimeout(() => resolve([...mockProducts]), 500));
};

export const updateProductStatus = async (productId, isActive) => {
  // TODO: Reemplazar por llamada a tu API:
  // const response = await fetch(`${API_URL}/products/${productId}/status`, {
  //   method: 'PATCH',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ isActive })
  // });
  // return await response.json();

  return new Promise(resolve => setTimeout(() => resolve({ success: true }), 300));
};

export const searchProducts = async (query) => {
  // TODO: Llamada a base de datos usando "LIKE %query%" en MySQL:
  // const response = await fetch(`${API_URL}/products/search?q=${query}`);
  // return await response.json();

  return new Promise(resolve => {
    const q = query.toLowerCase();
    const results = mockProducts.filter(p => 
      p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
    );
    setTimeout(() => resolve(results), 300);
  });
};

// ----------------------------------------
// USUARIOS (Usuarios y Administradores)
// ----------------------------------------

export const getUsers = async () => {
  // TODO: SELECT * FROM users WHERE role != 'Entrepreneur'
  // const response = await fetch(`${API_URL}/users`);
  // return await response.json();
  
  return new Promise(resolve => setTimeout(() => resolve(mockUsers.filter(u => u.role !== 'Entrepreneur')), 500));
};

export const updateUser = async (userId, data) => {
  // TODO: UPDATE users SET ... WHERE id = userId
  return new Promise(resolve => setTimeout(() => resolve({ success: true }), 300));
};

export const deleteUser = async (userId) => {
  // TODO: DELETE FROM users WHERE id = userId
  return new Promise(resolve => setTimeout(() => resolve({ success: true }), 300));
};

// ----------------------------------------
// NEGOCIOS (Emprendedores)
// ----------------------------------------

export const getBusinesses = async () => {
  // TODO: SELECT * FROM users WHERE role = 'Entrepreneur'
  return new Promise(resolve => setTimeout(() => resolve(mockUsers.filter(u => u.role === 'Entrepreneur')), 500));
};

export const addBusiness = async (data) => {
  // TODO: INSERT INTO users ...
  return new Promise(resolve => setTimeout(() => resolve({ success: true, id: Date.now() }), 300));
};

export const updateBusinessStatus = async (businessId, isActive) => {
  // TODO: UPDATE users SET is_active = isActive WHERE id = businessId
  return new Promise(resolve => setTimeout(() => resolve({ success: true }), 300));
};

// ----------------------------------------
// CATEGORÍAS
// ----------------------------------------

export const getCategories = async () => {
  // TODO: SELECT * FROM categories
  return new Promise(resolve => setTimeout(() => resolve([...mockCategories]), 500));
};

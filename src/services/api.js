// Capa de servicios del frontend.
// Centraliza todas las llamadas a datos. Ahora usa mockData,
// pero cuando el backend esté listo solo cambias aquí los fetch().

import { mockProducts, mockUsers, mockCategories, mockBusinesses, mockMetrics, mockReviews, mockPqrs } from '../data/mockData';
const API_URL = 'http://localhost:3000/api';

// ----------------------------------------
// PRODUCTOS
// ----------------------------------------

export const getProducts = async () => {
  return new Promise(resolve => setTimeout(() => resolve([...mockProducts]), 500));
};

export const getProductsBySeller = async (sellerId) => {
  // TODO: fetch(`${API_URL}/products?sellerId=${sellerId}`)
  return new Promise(resolve => {
    const results = mockProducts.filter(p => p.sellerId === sellerId);
    setTimeout(() => resolve(results), 300);
  });
};

export const createProduct = async (productData) => {
  // TODO: fetch POST a ${API_URL}/products
  return new Promise(resolve => {
    const newProduct = { ...productData, id: Date.now() };
    mockProducts.push(newProduct);
    setTimeout(() => resolve(newProduct), 300);
  });
};

export const updateProduct = async (productId, productData) => {
  // TODO: fetch PUT a ${API_URL}/products/${productId}
  return new Promise(resolve => {
    const index = mockProducts.findIndex(p => p.id === productId);
    if (index !== -1) {
      mockProducts[index] = { ...mockProducts[index], ...productData };
    }
    setTimeout(() => resolve({ success: true }), 300);
  });
};

export const deleteProduct = async (productId) => {
  // TODO: fetch DELETE a ${API_URL}/products/${productId}
  return new Promise(resolve => {
    const index = mockProducts.findIndex(p => p.id === productId);
    if (index !== -1) mockProducts.splice(index, 1);
    setTimeout(() => resolve({ success: true }), 300);
  });
};

export const updateProductStatus = async (productId, isActive) => {
  return new Promise(resolve => setTimeout(() => resolve({ success: true }), 300));
};

export const searchProducts = async (query) => {
  return new Promise(resolve => {
    const q = query.toLowerCase();
    const results = mockProducts.filter(p =>
      p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
    );
    setTimeout(() => resolve(results), 300);
  });
};

// ----------------------------------------
// USUARIOS
// ----------------------------------------

export const getUsers = async () => {
  return new Promise(resolve => setTimeout(() => resolve(mockUsers.filter(u => u.role !== 'Entrepreneur')), 500));
};

export const updateUser = async (userId, data) => {
  return new Promise(resolve => setTimeout(() => resolve({ success: true }), 300));
};

export const deleteUser = async (userId) => {
  return new Promise(resolve => setTimeout(() => resolve({ success: true }), 300));
};

// ----------------------------------------
// NEGOCIOS (Emprendedores)
// ----------------------------------------

export const getBusinesses = async () => {
  return new Promise(resolve => setTimeout(() => resolve([...mockBusinesses]), 500));
};

export const getBusinessByOwner = async (ownerId) => {
  // TODO: fetch(`${API_URL}/businesses?ownerId=${ownerId}`)
  return new Promise(resolve => {
    const business = mockBusinesses.find(b => b.ownerId === ownerId);
    setTimeout(() => resolve(business || null), 300);
  });
};
export const getBusinessById = async (businessId) => {
  // TODO: SELECT * FROM businesses WHERE id = ?
  return new Promise(resolve => {
    const business = mockBusinesses.find(b => b.id === parseInt(businessId));
    setTimeout(() => resolve(business || null), 300);
  });
};


export const updateBusiness = async (businessId, data) => {
  // TODO: fetch PUT a ${API_URL}/businesses/${businessId}
  return new Promise(resolve => {
    const index = mockBusinesses.findIndex(b => b.id === businessId);
    if (index !== -1) {
      mockBusinesses[index] = { ...mockBusinesses[index], ...data };
    }
    setTimeout(() => resolve({ success: true }), 300);
  });
};

export const addBusiness = async (data) => {
  return new Promise(resolve => setTimeout(() => resolve({ success: true, id: Date.now() }), 300));
};

export const updateBusinessStatus = async (businessId, isActive) => {
  return new Promise(resolve => setTimeout(() => resolve({ success: true }), 300));
};

// ----------------------------------------
// CATEGORÍAS
// ----------------------------------------

export const getCategories = async () => {
  return new Promise(resolve => setTimeout(() => resolve([...mockCategories]), 500));
};
// ----------------------------------------
// MÉTRICAS
// ----------------------------------------

export const getMetrics = async () => {
  // TODO: Múltiples queries al backend para obtener métricas reales
  // Ej: SELECT COUNT(*) FROM visits, SELECT COUNT(*) FROM users WHERE role='Entrepreneur', etc.
  return new Promise(resolve => {
    const totalEntrepreneurs = mockUsers.filter(u => u.role === 'Entrepreneur').length;
    const activeEntrepreneurs = mockUsers.filter(u => u.role === 'Entrepreneur').length;
    const totalProducts = mockProducts.length;

    const metrics = {
      ...mockMetrics,
      registeredEntrepreneurs: {
        total: totalEntrepreneurs,
        active: activeEntrepreneurs,
      },
      totalProducts,
    };

    setTimeout(() => resolve(metrics), 500);
  });
};
// ----------------------------------------
// CRUD ADMIN: USUARIOS
// ----------------------------------------

export const createUser = async (userData) => {
  // TODO: POST a ${API_URL}/users
  return new Promise(resolve => {
    const newUser = { ...userData, id: Date.now() };
    mockUsers.push(newUser);
    setTimeout(() => resolve(newUser), 300);
  });
};

export const toggleUserStatus = async (userId, isActive) => {
  // TODO: PATCH a ${API_URL}/users/${userId}/status
  return new Promise(resolve => {
    const index = mockUsers.findIndex(u => u.id === userId);
    if (index !== -1) {
      mockUsers[index] = { ...mockUsers[index], isActive };
    }
    setTimeout(() => resolve({ success: true }), 300);
  });
};

// ----------------------------------------
// CRUD ADMIN: CATEGORÍAS
// ----------------------------------------

export const addCategory = async (categoryData) => {
  // TODO: POST a ${API_URL}/categories
  return new Promise(resolve => {
    const newCategory = { ...categoryData, id: categoryData.id || `cat-${Date.now()}` };
    mockCategories.push(newCategory);
    setTimeout(() => resolve(newCategory), 300);
  });
};

export const updateCategory = async (categoryId, data) => {
  // TODO: PUT a ${API_URL}/categories/${categoryId}
  return new Promise(resolve => {
    const index = mockCategories.findIndex(c => c.id === categoryId);
    if (index !== -1) {
      mockCategories[index] = { ...mockCategories[index], ...data };
    }
    setTimeout(() => resolve({ success: true }), 300);
  });
};

export const deleteCategory = async (categoryId) => {
  // TODO: DELETE a ${API_URL}/categories/${categoryId}
  return new Promise(resolve => {
    const index = mockCategories.findIndex(c => c.id === categoryId);
    if (index !== -1) mockCategories.splice(index, 1);
    setTimeout(() => resolve({ success: true }), 300);
  });
};
// ----------------------------------------
// RESEÑAS / CALIFICACIONES
// ----------------------------------------

export const getReviewsByProduct = async (productId) => {
  // TODO: SELECT * FROM reviews WHERE product_id = ?
  return new Promise(resolve => {
    const results = mockReviews.filter(r => r.productId === productId);
    setTimeout(() => resolve(results), 300);
  });
};

export const getReviewsByBusiness = async (businessId) => {
  // TODO: SELECT * FROM reviews WHERE business_id = ?
  return new Promise(resolve => {
    const results = mockReviews.filter(r => r.businessId === businessId);
    setTimeout(() => resolve(results), 300);
  });
};

export const addReview = async (reviewData) => {
  // TODO: INSERT INTO reviews ...
  return new Promise(resolve => {
    const newReview = { ...reviewData, id: Date.now(), date: new Date().toISOString().split('T')[0] };
    mockReviews.push(newReview);
    setTimeout(() => resolve(newReview), 300);
  });
};

// ----------------------------------------
// PQRS
// ----------------------------------------

export const getPqrs = async () => {
  // TODO: SELECT * FROM pqrs
  return new Promise(resolve => setTimeout(() => resolve([...mockPqrs]), 500));
};

export const createPqrs = async (pqrsData) => {
  // TODO: INSERT INTO pqrs ...
  return new Promise(resolve => {
    const newPqrs = {
      ...pqrsData,
      id: Date.now(),
      date: new Date().toISOString().split('T')[0],
      status: 'Pendiente',
    };
    mockPqrs.push(newPqrs);
    setTimeout(() => resolve(newPqrs), 300);
  });
};
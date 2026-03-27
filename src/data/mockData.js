export const mockUsers = [
  { id: 1, role: 'Admin', name: 'Admin User', phone: null },
  { id: 2, role: 'Entrepreneur', name: 'Ana Lopez', phone: '+1234567890' },
  { id: 3, role: 'Entrepreneur', name: 'Carlos Perez', phone: '+0987654321' },
];

export const mockCategories = [
  { id: 'fashion', name: 'Moda', icon: 'Shirt' },
  { id: 'health-beauty', name: 'Salud y Belleza', icon: 'Sparkles' },
  { id: 'food', name: 'Alimentos', icon: 'Utensils' },
  { id: 'services', name: 'Servicios', icon: 'Briefcase' },
  { id: 'home', name: 'Hogar', icon: 'Home' },
  { id: 'restaurants', name: 'Restaurantes', icon: 'Coffee' },
];

export const mockProducts = [
  {
    id: 101,
    sellerId: 2,
    title: 'Auriculares Premium Style',
    description: 'Auriculares con cancelación de ruido activa y diseño elegante minimalista.',
    price: 150.00,
    category: 'fashion',
    stock: 15,
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 102,
    sellerId: 2,
    title: 'Crema Hidratante Bio',
    description: 'Crema facial hidratante 100% natural para todo tipo de pieles.',
    price: 25.50,
    category: 'health-beauty',
    stock: 22,
    imageUrl: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 103,
    sellerId: 3,
    title: 'Mesa Auxiliar Madera',
    description: 'Diseño escandinavo, madera de roble sostenible.',
    price: 85.00,
    category: 'home',
    stock: 4,
    imageUrl: 'https://images.unsplash.com/photo-1532372320572-cda25653dbf2?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 104,
    sellerId: 3,
    title: 'Hamburguesa Artesanal Doble',
    description: 'Doble carne, queso cheddar, cebolla caramelizada y papas.',
    price: 12.00,
    category: 'restaurants',
    stock: 1,
    imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 105,
    sellerId: 2,
    title: 'Consultoría Marketing Digital',
    description: 'Asesoría de 1 hora para optimizar tus redes sociales.',
    price: 50.00,
    category: 'services',
    stock: 0,
    imageUrl: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=400',
  },
  {
    id: 106,
    sellerId: 3,
    title: 'Granola Casera 500g',
    description: 'Mix de avena, nueces, almendras y miel.',
    price: 8.50,
    category: 'food',
    stock: 10,
    imageUrl: 'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&q=80&w=400',
  }
];

export const mockUsers = [
  { id: 1, role: 'Admin', name: 'Admin User', phone: null },
  { id: 2, role: 'Entrepreneur', name: 'Ana Lopez', phone: '+573001234567' },
  { id: 3, role: 'Entrepreneur', name: 'Carlos Perez', phone: '+573009876543' },
];

export const mockCategories = [
  { id: 'fashion', name: 'Moda', icon: 'Shirt' },
  { id: 'health-beauty', name: 'Salud y Belleza', icon: 'Sparkles' },
  { id: 'food', name: 'Alimentos', icon: 'Utensils' },
  { id: 'services', name: 'Servicios', icon: 'Briefcase' },
  { id: 'home', name: 'Hogar', icon: 'Home' },
  { id: 'restaurants', name: 'Restaurantes', icon: 'Coffee' },
];

export const mockMetrics = {
  visitors: {
    total: 12847,
    today: 342,
    thisWeek: 2156,
    thisMonth: 8930,
    daily: [
      { day: 'Lun', count: 310 },
      { day: 'Mar', count: 285 },
      { day: 'Mié', count: 420 },
      { day: 'Jue', count: 390 },
      { day: 'Vie', count: 510 },
      { day: 'Sáb', count: 289 },
      { day: 'Dom', count: 342 },
    ],
  },
  avgTimeOnPlatform: '4m 32s',
  avgTimeSeconds: 272,
  topProducts: [
    { id: 101, title: 'Auriculares Premium Style', views: 1842, category: 'fashion' },
    { id: 104, title: 'Hamburguesa Artesanal Doble', views: 1567, category: 'restaurants' },
    { id: 102, title: 'Crema Hidratante Bio', views: 1203, category: 'health-beauty' },
    { id: 106, title: 'Granola Casera 500g', views: 987, category: 'food' },
    { id: 103, title: 'Mesa Auxiliar Madera', views: 754, category: 'home' },
  ],
  entrepreneursByCategory: [
    { category: 'Moda', count: 12 },
    { category: 'Salud y Belleza', count: 9 },
    { category: 'Alimentos', count: 15 },
    { category: 'Servicios', count: 7 },
    { category: 'Hogar', count: 5 },
    { category: 'Restaurantes', count: 18 },
  ],
  monthlyVisitors: [
    { month: 'Ene', count: 3200 },
    { month: 'Feb', count: 4100 },
    { month: 'Mar', count: 3800 },
    { month: 'Abr', count: 5200 },
    { month: 'May', count: 6100 },
    { month: 'Jun', count: 8930 },
  ],
};
export const mockReviews = [
  {
    id: 1,
    productId: 101,
    businessId: 1,
    userName: 'Laura Martínez',
    rating: 5,
    comment: 'Excelentes auriculares, la cancelación de ruido es increíble. Muy recomendados.',
    date: '2025-06-10',
  },
  {
    id: 2,
    productId: 101,
    businessId: 1,
    userName: 'Pedro Sánchez',
    rating: 4,
    comment: 'Muy buena calidad de sonido. El único detalle es que son un poco pesados.',
    date: '2025-06-08',
  },
  {
    id: 3,
    productId: 102,
    businessId: 1,
    userName: 'María Gómez',
    rating: 5,
    comment: 'Mi piel se siente increíble desde que uso esta crema. 100% natural y se nota.',
    date: '2025-06-12',
  },
  {
    id: 4,
    productId: 104,
    businessId: 2,
    userName: 'Juan Rodríguez',
    rating: 5,
    comment: 'La mejor hamburguesa de Soledad, sin duda. Ingredientes frescos y buen sabor.',
    date: '2025-06-11',
  },
  {
    id: 5,
    productId: 104,
    businessId: 2,
    userName: 'Sofia Torres',
    rating: 3,
    comment: 'Buena hamburguesa pero el tiempo de espera fue largo. Mejorar la rapidez.',
    date: '2025-06-09',
  },
  {
    id: 6,
    productId: 103,
    businessId: 2,
    userName: 'Andrea López',
    rating: 4,
    comment: 'La mesa es hermosa y de muy buena calidad. Llegó bien empacada.',
    date: '2025-06-07',
  },
];

export const mockPqrs = [
  {
    id: 1,
    type: 'Sugerencia',
    name: 'Carlos Mendoza',
    email: 'carlos@email.com',
    message: 'Sería bueno agregar una sección de ofertas o descuentos destacados.',
    date: '2025-06-10',
    status: 'Pendiente',
  },
  {
    id: 2,
    type: 'Queja',
    name: 'Lucia Fernández',
    email: 'lucia@email.com',
    message: 'Intenté contactar a un emprendedor por WhatsApp y el número estaba desactualizado.',
    date: '2025-06-08',
    status: 'En revisión',
  },
];

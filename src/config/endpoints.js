/**
 * Configuración centralizada de todos los endpoints de la API
 * Lugar único para mantener y modificar todas las rutas del backend
 */

export const ENDPOINTS = {
  auth: {
    login: '/login',
    logout: '/logout',
    forgotPassword: '/forgotPassword',
    resetPassword: '/password-recovery/reset',
    updatePassword: '/resetPassword',
  },
  users: {
    create: '/signup',
    update: '/admin/user/edit',
    list: '/admin/user-list',
    enable: (id) => `/admin/enable-user/${id}`,
    disable: (id) => `/admin/disable-user/${id}`,
  },
  articles: {
    list: '/articles',
    adminList: '/admin/article-list',
    byIdCandidates: (id) => [`/articles/${id}`, `/article/${id}`, `/products/${id}`],
  },
  businesses: {
    list: '/businesses',
    byId: (id) => `/business/${id}`,
    products: (id) => `/business/${id}/products`,
    my: '/my-business/',
    myCreate: '/my-business/create',
    myEdit: '/my-business/edit',
    myEditSlash: '/my-business/edit/',
    adminEnable: '/business/admin/enable',
    adminDisable: '/business/admin/disable',
  },
  products: {
    myCreate: '/my-business/products/create',
    myEdit: '/my-business/products/edit',
    myEnable: '/my-business/products/enable',
    myDisable: '/my-business/products/disable',
    adminEnable: '/business/admin/enable',
    adminDisable: '/business/admin/disable',
  },
  pqrs: {
    send: '/pqrs/send',
    adminList: '/pqrs/admin/list',
  },
};

/**
 * Configuración centralizada de todos los endpoints de la API
 * Lugar único para mantener y modificar todas las rutas del backend
 */

export const ENDPOINTS = {
  auth: {
    login: '/login',
    logout: '/logout',
    forgotPassword: '/forgotPassword',
    resetPassword: '/resetPassword',
    updatePassword: '/resetPassword',
  },
  users: {
    create: '/admin/signup',
    update: (id) => `/admin/edit-user/${id}`,
    list: '/admin/user-list',
    enable: (id) => `/admin/enable-user/${id}`,
    disable: (id) => `/admin/disable-user/${id}`,
  },
  articles: {
    list: '/articles',
    adminList: '/admin/article-list',
    byIdCandidates: (id) => [`/articles/${id}`],
  },
  businesses: {
    list: '/businesses',
    byId: (id) => `/business/${id}`,
    articleList: (id) => `/business/${id}/article-list`,
    products: (id) => `/business/${id}/products`,
    my: '/my-business/',
    myCreate: '/my-business/create',
    myEdit: '/my-business/edit',
    myEditSlash: '/my-business/edit/',
    adminEnable: '/admin/business/enable',
    adminDisable: '/admin/business/disable',
  },
  products: {
    myCreate: '/my-business/products/create',
    myEdit: '/my-business/products/edit',
    myEnable: '/my-business/products/enable',
    myDisable: '/my-business/products/disable',
    adminEnable: '/my-business/products/enable',
    adminDisable: '/my-business/products/disable',
  },
  pqrs: {
    send: '/pqrs/send',
    adminList: '/admin/pqrs/list',
    setStatus: '/pqrs/set-status',
  },
  analytics: {
    report: '/admin/analytics/get-report',
  },
};

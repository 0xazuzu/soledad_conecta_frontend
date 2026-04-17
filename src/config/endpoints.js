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
    update: (id) => `/edit-user/${id}`,
    updateLegacy: '/admin/user/edit',
    list: '/user-list',
    listLegacy: '/admin/user-list',
    enable: (id) => `/enable-user/${id}`,
    disable: (id) => `/disable-user/${id}`,
    enableLegacy: (id) => `/admin/enable-user/${id}`,
    disableLegacy: (id) => `/admin/disable-user/${id}`,
  },
  articles: {
    list: '/articles',
    adminList: '/article-list',
    adminListLegacy: '/admin/article-list',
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
    adminEnable: '/business/manage/enable',
    adminDisable: '/business/manage/disable',
    adminEnableLegacy: '/business/admin/enable',
    adminDisableLegacy: '/business/admin/disable',
  },
  products: {
    myCreate: '/my-business/products/create',
    myEdit: '/my-business/products/edit',
    myEnable: '/my-business/products/enable',
    myDisable: '/my-business/products/disable',
    adminEnable: '/business/manage/enable',
    adminDisable: '/business/manage/disable',
    adminEnableLegacy: '/business/admin/enable',
    adminDisableLegacy: '/business/admin/disable',
  },
  pqrs: {
    send: '/pqrs/send',
    adminList: '/pqrs/list',
    adminListLegacy: '/admin/pqrs/list',
    setStatus: '/pqrs/set-status',
  },
  analytics: {
    report: '/analytics/get-report',
  },
};

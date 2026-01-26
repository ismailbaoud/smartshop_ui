// Route paths for the application

export const ROUTES = {
  // Public routes
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',

  // Dashboard
  DASHBOARD: '/dashboard',

  // Client routes
  CLIENTS: '/clients',
  CLIENT_DETAIL: '/clients/:id',
  CLIENT_CREATE: '/clients/create',
  CLIENT_EDIT: '/clients/:id/edit',

  // Product routes
  PRODUCTS: '/products',
  PRODUCT_DETAIL: '/products/:id',
  PRODUCT_CREATE: '/products/create',
  PRODUCT_EDIT: '/products/:id/edit',

  // Order routes
  ORDERS: '/orders',
  ORDER_DETAIL: '/orders/:id',
  ORDER_CREATE: '/orders/create',
  MY_ORDERS: '/my-orders',

  // Payment routes
  PAYMENTS: '/payments',
  ORDER_PAYMENT: '/orders/:id/payment',

  // Promo routes
  PROMOS: '/promos',
  PROMO_CREATE: '/promos/create',

  // Error routes
  UNAUTHORIZED: '/unauthorized',
  NOT_FOUND: '/404'
};

// Helper functions to generate dynamic routes
export const getClientDetailRoute = (id: number) => `/clients/${id}`;
export const getClientEditRoute = (id: number) => `/clients/${id}/edit`;
export const getProductDetailRoute = (id: number) => `/products/${id}`;
export const getProductEditRoute = (id: number) => `/products/${id}/edit`;
export const getOrderDetailRoute = (id: number) => `/orders/${id}`;
export const getOrderPaymentRoute = (id: number) => `/orders/${id}/payment`;

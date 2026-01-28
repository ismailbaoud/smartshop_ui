// Route paths for the application

export const ROUTES = {
  // Public routes
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/register",

  // Dashboard
  DASHBOARD: "/dashboard",

  // Admin - Client Management routes
  CLIENTS: "/clients",
  CLIENT_DETAIL: "/clients/:id",
  CLIENT_CREATE: "/clients/new",
  CLIENT_EDIT: "/clients/:id/edit",

  // Client user routes
  CLIENT_DASHBOARD: "/client/dashboard",
  CLIENT_PROFILE: "/client/profile",
  CLIENT_SHOP: "/client/shop",
  CLIENT_ORDERS: "/client/orders",
  CLIENT_ORDER_DETAIL: "/client/orders/:id",

  // Product routes
  PRODUCTS: "/products",
  PRODUCT_CREATE: "/products/new",
  PRODUCT_DETAIL: "/products/:id",
  PRODUCT_EDIT: "/products/:id/edit",

  // Order routes
  ORDERS: "/orders",
  ORDER_DETAIL: "/orders/:id",
  ORDER_CREATE: "/orders/create",
  MY_ORDERS: "/my-orders",

  // Payment routes
  PAYMENTS: "/payments",
  ORDER_PAYMENT: "/orders/:id/payment",

  // Promo routes
  PROMOS: "/promos",
  PROMO_CREATE: "/promos/create",

  // Error routes
  UNAUTHORIZED: "/unauthorized",
  NOT_FOUND: "/404",
};

// Helper functions to generate dynamic routes
export const getClientDetailRoute = (id: number) => `/clients/${id}`;
export const getClientEditRoute = (id: number) => `/clients/${id}/edit`;
export const getProductDetailRoute = (id: number) => `/products/${id}`;
export const getProductEditRoute = (id: number) => `/products/${id}/edit`;
export const getOrderDetailRoute = (id: number) => `/orders/${id}`;
export const getOrderPaymentRoute = (id: number) => `/orders/${id}/payment`;
export const getClientOrderDetailRoute = (id: number) => `/client/orders/${id}`;

// API Configuration and Endpoints

export const API_BASE_URL =
  process.env.REACT_APP_API_BASE_URL || "http://localhost:8080";

// Auth Endpoints
export const AUTH_ENDPOINTS = {
  LOGIN: "/auth/login",
  LOGOUT: "/auth/logout",
  REGISTER: "/auth/register",
  ME: "/auth/me",
};

// Client Endpoints
export const CLIENT_ENDPOINTS = {
  BASE: "/api/clients",
  BY_ID: (id: number) => `/api/clients/${id}`,
  UPDATE: (id: number) => `/api/clients/${id}`,
  DELETE: (id: number) => `/api/clients/${id}`,
  FIDELITE: (id: number) => `/api/clients/${id}/fidelite`,
};

// Product Endpoints
export const PRODUCT_ENDPOINTS = {
  BASE: "/api/products",
  BY_ID: (id: number) => `/api/products/${id}`,
  UPDATE: (id: number) => `/api/products/${id}`,
  DELETE: (id: number) => `/api/products/${id}`,
};

// Order Endpoints
export const ORDER_ENDPOINTS = {
  BASE: "/api/orders",
  BY_ID: (id: number) => `/api/orders/${id}`,
  BY_CLIENT: (clientId: number) => `/api/orders/${clientId}`,
  CONFIRM: (id: number) => `/api/orders/${id}/confirm`,
  CANCEL: (id: number) => `/api/orders/${id}/cancel`,
};

// Payment Endpoints
export const PAYMENT_ENDPOINTS = {
  CREATE: (orderId: number) => `/api/orders/${orderId}/payments`,
  BY_ORDER: (orderId: number) => `/api/orders/${orderId}/payments`,
  UPDATE_STATUS: (orderId: number, paymentId: number) =>
    `/api/orders/${orderId}/payments/${paymentId}/status`,
};

// Promo Code Endpoints
export const PROMO_ENDPOINTS = {
  BASE: "/api/promocodes",
  VALIDATE: "/api/promocodes/validate",
  BY_CODE: "/api/promocodes",
};

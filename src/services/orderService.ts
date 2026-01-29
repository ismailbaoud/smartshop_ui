// Order service for API calls related to orders

import api, { handleApiError } from "./api";
import { ORDER_ENDPOINTS } from "../constants/api";
import { OrderRequest, OrderResponse } from "../types/order";

/**
 * Create a new order (CLIENT only)
 */
export const createOrder = async (
  orderData: OrderRequest,
): Promise<OrderResponse> => {
  try {
    const response = await api.post<OrderResponse>(
      ORDER_ENDPOINTS.BASE,
      orderData,
    );
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get all orders (ADMIN only)
 */
export const getAllOrders = async (): Promise<OrderResponse[]> => {
  try {
    const response = await api.get<OrderResponse[]>(ORDER_ENDPOINTS.BASE);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get order by ID
 */
export const getOrderById = async (id: number): Promise<OrderResponse> => {
  try {
    const response = await api.get<OrderResponse[]>(ORDER_ENDPOINTS.BASE);
    const order = response.data.find((item) => item.id === id);

    if (!order) {
      throw new Error(`Order with id ${id} not found`);
    }

    return order;
  } catch (error: any) {
    if (error instanceof Error && error.message.includes("not found")) {
      throw error;
    }
    throw new Error(handleApiError(error));
  }
};

/**
 * Get all orders for a specific client
 */
export const getOrdersByClient = async (
  clientId: number,
): Promise<OrderResponse[]> => {
  try {
    const response = await api.get<OrderResponse[]>(
      ORDER_ENDPOINTS.BY_CLIENT(clientId),
    );
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Confirm an order (ADMIN only)
 */
export const confirmOrder = async (id: number): Promise<OrderResponse> => {
  try {
    const response = await api.put<OrderResponse>(ORDER_ENDPOINTS.CONFIRM(id));
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Cancel an order (ADMIN or CLIENT who owns the order)
 */
export const cancelOrder = async (id: number): Promise<OrderResponse> => {
  try {
    const response = await api.put<OrderResponse>(ORDER_ENDPOINTS.CANCEL(id));
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Calculate order summary with discounts
 */
export const calculateOrderSummary = (
  subtotal: number,
  loyaltyDiscount: number = 0,
  promoDiscount: number = 0,
  tvaRate: number = 20,
) => {
  const afterLoyalty = subtotal - loyaltyDiscount;
  const afterPromo = afterLoyalty - promoDiscount;
  const tva = (afterPromo * tvaRate) / 100;
  const total = afterPromo + tva;

  return {
    subtotal,
    loyaltyDiscount,
    promoDiscount,
    tva,
    total,
    totalHT: afterPromo,
  };
};

const orderService = {
  createOrder,
  getAllOrders,
  getOrderById,
  getOrdersByClient,
  confirmOrder,
  cancelOrder,
  calculateOrderSummary,
};

export default orderService;

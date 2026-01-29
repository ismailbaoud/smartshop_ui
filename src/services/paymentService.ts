// Payment service for API calls related to payments

import api, { handleApiError } from './api';
import { PAYMENT_ENDPOINTS } from '../constants/api';
import { PaymentRequest, PaymentResponse, PaymentStatusRequest } from '../types/payment';

/**
 * Create a new payment for an order (CLIENT only)
 */
export const createPayment = async (
  orderId: number,
  paymentData: PaymentRequest
): Promise<PaymentResponse> => {
  try {
    const response = await api.post<PaymentResponse>(
      PAYMENT_ENDPOINTS.CREATE(orderId),
      paymentData
    );
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get all payments for a specific order
 */
export const getPaymentsByOrder = async (orderId: number): Promise<PaymentResponse[]> => {
  try {
    const response = await api.get<PaymentResponse[]>(
      PAYMENT_ENDPOINTS.BY_ORDER(orderId)
    );
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Update payment status (ADMIN only)
 */
export const updatePaymentStatus = async (
  orderId: number,
  paymentId: number,
  statusData: PaymentStatusRequest
): Promise<PaymentResponse> => {
  try {
    const response = await api.put<PaymentResponse>(
      PAYMENT_ENDPOINTS.UPDATE_STATUS(orderId, paymentId),
      statusData
    );
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Calculate remaining payment amount
 */
export const calculateRemainingAmount = (
  totalAmount: number,
  payments: PaymentResponse[]
): number => {
  const totalPaid = payments.reduce((sum, payment) => {
    // Only count payments that are not rejected
    if (payment.status !== 'REJETÉ') {
      return sum + payment.amount;
    }
    return sum;
  }, 0);

  return Math.max(0, totalAmount - totalPaid);
};

/**
 * Validate payment amount
 */
export const validatePaymentAmount = (
  amount: number,
  remainingAmount: number
): { valid: boolean; message?: string } => {
  if (amount <= 0) {
    return {
      valid: false,
      message: 'Payment amount must be greater than 0',
    };
  }

  if (amount > remainingAmount) {
    return {
      valid: false,
      message: `Payment amount cannot exceed remaining amount: ${remainingAmount.toFixed(2)} MAD`,
    };
  }

  return { valid: true };
};

/**
 * Format payment method for display
 */
export const formatPaymentMethod = (method: string): string => {
  const methods: { [key: string]: string } = {
    ESPECES: 'Espèces',
    CHEQUE: 'Chèque',
    VIREMENT: 'Virement',
  };
  return methods[method] || method;
};

/**
 * Format payment status for display
 */
export const formatPaymentStatus = (status: string): string => {
  const statuses: { [key: string]: string } = {
    PENDING: 'En attente',
    ENCAISSE: 'Encaissé',
    REJETÉ: 'Rejeté',
  };
  return statuses[status] || status;
};

/**
 * Get payment status color for UI
 */
export const getPaymentStatusColor = (status: string): string => {
  const colors: { [key: string]: string } = {
    PENDING: '#FFA500',
    ENCAISSE: '#28a745',
    REJETÉ: '#dc3545',
  };
  return colors[status] || '#6c757d';
};

const paymentService = {
  createPayment,
  getPaymentsByOrder,
  updatePaymentStatus,
  calculateRemainingAmount,
  validatePaymentAmount,
  formatPaymentMethod,
  formatPaymentStatus,
  getPaymentStatusColor,
};

export default paymentService;

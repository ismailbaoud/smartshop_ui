// Payment-related types and interfaces

import { PaymentMethod, PaymentStatus } from './enums';
import { OrderResponse } from './order';

export interface PaymentRequest {
  amount: number;
  method: string;
  banque?: string;
}

export interface PaymentResponse {
  id: number;
  order: OrderResponse;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  banque: string;
  datePaiement: string;
  dateEncaissement: string | null;
}

export interface PaymentStatusRequest {
  status: string;
}

export interface PaymentFormData {
  amount: number;
  method: PaymentMethod;
  banque?: string;
}

export interface PaymentFilters {
  status?: PaymentStatus | '';
  method?: PaymentMethod | '';
  startDate?: string;
  endDate?: string;
  minAmount?: number;
  maxAmount?: number;
}

export interface PaymentSummary {
  totalPaid: number;
  totalPending: number;
  totalEncaisse: number;
  totalRejected: number;
  paymentCount: number;
}

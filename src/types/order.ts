// Order-related types and interfaces

import { OrderStatus } from "./enums";
import { ClientResponse } from "./client";
import { ProductResponse } from "./product";

export interface OrderItem {
  id?: number;
  product: ProductResponse;
  quantite: number;
  quantitie?: number;
  prixUnitaire: number;
  prixUnit?: number;
  linkTotal?: number;
  total?: number;
}

export interface OrderItemRequest {
  product_id: number;
  quantite: number;
}

export interface OrderRequest {
  client_id: number;
  items: OrderItemRequest[];
  promo?: string;
  tva?: number;
}

export interface OrderResponse {
  id: number;
  promo?: string | null;
  client: ClientResponse;
  dateOrder: string;
  subTotal: number;
  htAfterDiscount?: number | null;
  tva: number;
  totalTTC: number;
  status: OrderStatus;
  montant_restant: number;
  orderItems: OrderItem[];
}

export interface OrderFormData {
  items: OrderItemRequest[];
  promoCode?: string;
}

export interface OrderFilters {
  status?: OrderStatus | "";
  startDate?: string;
  endDate?: string;
  minAmount?: number;
  maxAmount?: number;
}

export interface OrderSummary {
  subtotal: number;
  loyaltyDiscount: number;
  promoDiscount: number;
  tva: number;
  total: number;
}

export interface CartItem {
  productId: number;
  productName: string;
  productPrice: number;
  quantity: number;
  subtotal: number;
}

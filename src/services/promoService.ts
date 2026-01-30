// Promo service for API calls related to promo codes

import api, { handleApiError } from "./api";
import { PROMO_ENDPOINTS } from "../constants/api";
import { PromoRequest, PromoResponse } from "../types/promo";

/**
 * Create a new promo code (ADMIN only)
 */
export const createPromo = async (
  promoData: PromoRequest,
): Promise<PromoResponse> => {
  try {
    const response = await api.post<PromoResponse>(
      PROMO_ENDPOINTS.BASE,
      promoData,
    );
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get all promo codes (ADMIN only)
 */
export const getAllPromos = async (): Promise<PromoResponse[]> => {
  try {
    const response = await api.get<PromoResponse[]>(PROMO_ENDPOINTS.BASE);
    return response.data;
  } catch (error) {
    // If endpoint doesn't exist, return empty array instead of throwing
    console.warn("Failed to fetch promos:", handleApiError(error));
    return [];
  }
};

/**
 * Get promo code by code string
 */
export const getPromoByCode = async (code: string): Promise<PromoResponse> => {
  try {
    const response = await api.get<PromoResponse>(
      `${PROMO_ENDPOINTS.BY_CODE}/${code}`,
    );
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Validate a promo code (CLIENT can use this)
 */
export const validatePromoCode = async (code: string): Promise<boolean> => {
  try {
    const response = await api.post<boolean>(PROMO_ENDPOINTS.VALIDATE, {
      code,
    });
    return response.data;
  } catch (error) {
    // If validation fails, return false instead of throwing
    console.error("Promo validation error:", error);
    return false;
  }
};

/**
 * Calculate discount amount from promo code
 */
export const calculatePromoDiscount = (
  subtotal: number,
  promoCode?: PromoResponse,
): number => {
  if (!promoCode || !promoCode.isActive) {
    return 0;
  }

  const discountAmount = (subtotal * promoCode.discountPercent) / 100;
  return Math.round(discountAmount * 100) / 100; // Round to 2 decimal places
};

/**
 * Check if promo code is valid for use
 */
export const isPromoCodeValid = (
  promo: PromoResponse,
): { valid: boolean; message?: string } => {
  const now = new Date();
  const startDate = new Date(promo.dateDebut);
  const endDate = new Date(promo.dateFin);

  if (!promo.isActive) {
    return {
      valid: false,
      message: "Ce code promo est désactivé",
    };
  }

  if (now < startDate) {
    return {
      valid: false,
      message: "Ce code promo n'est pas encore actif",
    };
  }

  if (now > endDate) {
    return {
      valid: false,
      message: "Ce code promo a expiré",
    };
  }

  if (promo.usageLimit > 0 && promo.usageCount >= promo.usageLimit) {
    return {
      valid: false,
      message: "Ce code promo a atteint sa limite d'utilisation",
    };
  }

  return { valid: true };
};

/**
 * Format promo code discount for display
 */
export const formatPromoDiscount = (discountPercent: number): string => {
  return `${discountPercent}%`;
};

/**
 * Get promo code status color for UI
 */
export const getPromoStatusColor = (promo: PromoResponse): string => {
  if (!promo.isActive) return "#6c757d"; // Gray for inactive

  const now = new Date();
  const endDate = new Date(promo.dateFin);

  if (now > endDate) return "#dc3545"; // Red for expired
  if (promo.usageLimit > 0 && promo.usageCount >= promo.usageLimit)
    return "#ffc107"; // Yellow for limit reached

  return "#28a745"; // Green for active
};

/**
 * Get promo code status text
 */
export const getPromoStatusText = (promo: PromoResponse): string => {
  if (!promo.isActive) return "Désactivé";

  const now = new Date();
  const startDate = new Date(promo.dateDebut);
  const endDate = new Date(promo.dateFin);

  if (now < startDate) return "Pas encore actif";
  if (now > endDate) return "Expiré";
  if (promo.usageLimit > 0 && promo.usageCount >= promo.usageLimit)
    return "Limite atteinte";

  return "Actif";
};

const promoService = {
  createPromo,
  getAllPromos,
  getPromoByCode,
  validatePromoCode,
  calculatePromoDiscount,
  isPromoCodeValid,
  formatPromoDiscount,
  getPromoStatusColor,
  getPromoStatusText,
};

export default promoService;

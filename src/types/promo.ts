// Promo-related types and interfaces

export interface PromoRequest {
  code: string;
  discountPercent: number;
  dateDebut: string;
  dateFin: string;
  usageLimit?: number;
}

export interface PromoResponse {
  id: number;
  code: string;
  discountPercent: number;
  dateDebut: string;
  dateFin: string;
  usageLimit: number;
  usageCount: number;
  isActive: boolean;
}

export interface PromoFormData {
  code: string;
  discountPercent: number;
  dateDebut: string;
  dateFin: string;
  usageLimit?: number;
}

export interface PromoValidationResponse {
  valid: boolean;
  code?: string;
  discountPercent?: number;
  message?: string;
}

export interface PromoFilters {
  searchTerm?: string;
  isActive?: boolean | '';
  minDiscount?: number;
  maxDiscount?: number;
}

export interface PromoStats {
  totalPromos: number;
  activePromos: number;
  expiredPromos: number;
  totalUsage: number;
  averageDiscount: number;
}

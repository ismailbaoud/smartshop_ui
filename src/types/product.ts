// Product-related types and interfaces

export interface ProductRequest {
  nom: string;
  prixUnit: number;
  stockQuantitie: number;
}

export interface ProductResponse {
  id: number;
  nom: string;
  prixUnit: number;
  stockQuantitie: number;
  createdAt: string;
  updatedAt: string;
  deledAt: string | null;
}

export interface ProductFormData {
  nom: string;
  prixUnit: number;
  stockQuantitie: number;
}

export interface ProductFilters {
  searchTerm?: string;
  minPrice?: number;
  maxPrice?: number;
  minStock?: number;
  maxStock?: number;
  inStock?: boolean;
  outOfStock?: boolean;
}

export enum StockStatus {
  IN_STOCK = 'IN_STOCK',
  LOW_STOCK = 'LOW_STOCK',
  OUT_OF_STOCK = 'OUT_OF_STOCK',
}

export interface ProductStats {
  totalProducts: number;
  totalValue: number;
  averagePrice: number;
  inStock: number;
  lowStock: number;
  outOfStock: number;
}

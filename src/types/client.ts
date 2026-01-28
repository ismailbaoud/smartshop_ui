// Client-related types and interfaces

export enum NiveauFidelite {
  BASIC = 'BASIC',
  SILVER = 'SILVER',
  GOLD = 'GOLD',
  PLATINIUM = 'PLATINIUM'
}

export interface ClientRequest {
  nom: string;
  email: string;
  password?: string;
}

export interface ClientResponse {
  id: number;
  nom: string;
  email: string;
  totalCommandes: number;
  totalDepense: number;
  niveauDeFidelite: NiveauFidelite;
  firstOrderDate: string | null;
  lastOrderDate: string | null;
}

export interface ClientFormData {
  nom: string;
  email: string;
  password?: string;
}

export interface ClientFilters {
  searchTerm?: string;
  niveauFidelite?: NiveauFidelite | '';
  minTotalDepense?: number;
  maxTotalDepense?: number;
  minTotalCommandes?: number;
  maxTotalCommandes?: number;
}

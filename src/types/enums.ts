// Enums matching the backend API

export enum Role {
  CLIENT = "CLIENT",
  ADMIN = "ADMIN",
}

export enum NiveauFidelite {
  BASIC = "BASIC",
  SILVER = "SILVER",
  GOLD = "GOLD",
  PLATINIUM = "PLATINIUM",
}

export enum OrderStatus {
  PANDING = "PANDING",
  CONFIRMED = "CONFIRMED",
  CANCELED = "CANCELED",
  REJECTED = "REJECTED",
}

export enum PaymentMethod {
  ESPECES = "ESPECES",
  CHEQUE = "CHEQUE",
  VIREMENT = "VIREMENT",
}

export enum PaymentStatus {
  PENDING = "PENDING",
  ENCAISSE = "ENCAISSE",
  REJETÉ = "REJETÉ",
}

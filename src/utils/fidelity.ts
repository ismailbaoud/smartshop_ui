import { NiveauFidelite } from "../types/client";

type FidelityMeta = {
  label: string;
  badgeTone: "info" | "success" | "warning" | "neutral";
  description: string;
  minOrders?: number;
  minSpend?: number;
};

const DEFAULT_META: FidelityMeta = {
  label: "Basique",
  badgeTone: "neutral",
  description: "Statut initial accordé à tous les nouveaux clients.",
};

const FIDELITY_META: Record<NiveauFidelite, FidelityMeta> = {
  [NiveauFidelite.BASIC]: {
    label: "Basique",
    badgeTone: "neutral",
    description: "Statut initial accordé à tous les nouveaux clients.",
  },
  [NiveauFidelite.SILVER]: {
    label: "Argent",
    badgeTone: "info",
    description: "Clients réguliers avec une activité soutenue.",
    minOrders: 5,
    minSpend: 5000,
  },
  [NiveauFidelite.GOLD]: {
    label: "Or",
    badgeTone: "success",
    description: "Partenaires premium bénéficiant d’avantages exclusifs.",
    minOrders: 12,
    minSpend: 12000,
  },
  [NiveauFidelite.PLATINIUM]: {
    label: "Platinium",
    badgeTone: "warning",
    description:
      "Top 1% des clients avec un volume d’achats stratégique pour SmartShop.",
    minOrders: 20,
    minSpend: 20000,
  },
};

export const getFidelityLabel = (
  niveau: NiveauFidelite | null | undefined,
): string => {
  if (!niveau) {
    return DEFAULT_META.label;
  }

  return FIDELITY_META[niveau]?.label ?? DEFAULT_META.label;
};

export const getFidelityMeta = (
  niveau: NiveauFidelite | null | undefined,
): FidelityMeta => {
  if (!niveau) {
    return DEFAULT_META;
  }

  return FIDELITY_META[niveau] ?? DEFAULT_META;
};

export const getFidelityBadgeTone = (
  niveau: NiveauFidelite | null | undefined,
): FidelityMeta["badgeTone"] => getFidelityMeta(niveau).badgeTone;

/** Constantes compartilhadas do app */

/** Escala de categorias: tons distintos entre si e do teal da marca; despesa/receita têm cores próprias */
export const CATEGORY_COLORS: Record<string, string> = {
  food: "#E07B39",
  transport: "#5B6BF5",
  shopping: "#B565D9",
  bills: "#2F9BD6",
  entertainment: "#D8A93A",
  health: "#CF5C9E",
  income: "#2FCB9C",
  savings: "#079697",
  transfer: "#7C8EF8",
  other: "#8FA3A4",
};

export const CATEGORY_ICONS: Record<string, string> = {
  food: "🍔",
  transport: "🚗",
  shopping: "🛍️",
  bills: "💡",
  entertainment: "🎬",
  health: "⚕️",
  income: "💰",
  savings: "🏦",
  transfer: "↔️",
  other: "📦",
};

export const GOAL_CATEGORIES = [
  "savings",
  "travel",
  "technology",
  "investment",
  "education",
  "other",
] as const;

export const PAYMENT_METHODS = [
  "creditCard",
  "debitCard",
  "cash",
  "digitalWallet",
] as const;

export const MIN_PASSWORD_LENGTH = 6;

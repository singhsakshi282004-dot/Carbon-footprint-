import { Car, Utensils, Zap, ShoppingBag, Asterisk } from "lucide-react";

export const CATEGORY_COLORS: Record<string, string> = {
  transport: "var(--chart-1)",
  food: "var(--chart-2)",
  energy: "var(--chart-3)",
  shopping: "var(--chart-4)",
  other: "var(--chart-5)",
};

export const CATEGORY_ICONS: Record<string, React.ElementType> = {
  transport: Car,
  food: Utensils,
  energy: Zap,
  shopping: ShoppingBag,
  other: Asterisk,
};

export const CATEGORY_LABELS: Record<string, string> = {
  transport: "Transport",
  food: "Food",
  energy: "Energy",
  shopping: "Shopping",
  other: "Other",
};

export function formatCO2(kg: number): string {
  return `${kg.toLocaleString(undefined, { maximumFractionDigits: 1 })} kg CO₂`;
}

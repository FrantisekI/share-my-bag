export const CATEGORIES = [
  { key: "clothing", label: "Clothing" },
  { key: "cosmetics", label: "Cosmetics" },
  { key: "food_snacks", label: "Food & snacks" },
  { key: "books", label: "Books" },
  { key: "medicine", label: "Medicine" },
  { key: "electronics", label: "Electronics" },
  { key: "alcohol", label: "Alcohol" },
  { key: "tobacco", label: "Tobacco" },
  { key: "liquids", label: "Liquids" },
  { key: "luxury", label: "Luxury" },
  { key: "other", label: "Other" },
] as const;

export type CategoryKey = (typeof CATEGORIES)[number]["key"];

export function categoryLabel(key: string): string {
  return CATEGORIES.find((category) => category.key === key)?.label ?? "Other";
}

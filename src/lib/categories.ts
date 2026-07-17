/** Client-safe category definitions (no DB imports). */
export interface MenuCategory {
  id: string;
  name_es: string;
  name_en: string;
  icon: string;
}

export const CATEGORIES: MenuCategory[] = [
  { id: "espresso", name_es: "Espresso", name_en: "Espresso", icon: "☕" },
  { id: "coldbrew", name_es: "Cold Brew", name_en: "Cold Brew", icon: "🧊" },
  { id: "pastries", name_es: "Repostería", name_en: "Pastries", icon: "🥐" },
  { id: "brunch", name_es: "Brunch", name_en: "Brunch", icon: "🍳" },
];

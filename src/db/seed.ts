/**
 * Cafetero — Menu seed data
 * Specialty coffee prices in HNL (Lempiras), inspired by Siguatepeque cafés.
 */
import type { Database } from "better-sqlite3";

interface SeedItem {
  id: string;
  category: string;
  name_es: string;
  name_en: string;
  description_es: string;
  description_en: string;
  price_hnl: number;
  image_emoji: string;
  customization_options: any[];
  sort_order: number;
}

const MILK = {
  id: "milk",
  label_es: "Tipo de leche",
  label_en: "Milk type",
  type: "choice",
  required: true,
  options: [
    { value_es: "Entera", value_en: "Whole", price_delta: 0 },
    { value_es: "Almendra", value_en: "Almond", price_delta: 8 },
    { value_es: "Avena", value_en: "Oat", price_delta: 8 },
    { value_es: "Sin lactosa", value_en: "Lactose-free", price_delta: 6 },
  ],
};

const SHOTS = {
  id: "shots",
  label_es: "Tiros de espresso",
  label_en: "Espresso shots",
  type: "choice",
  required: false,
  options: [
    { value_es: "1 (estándar)", value_en: "1 (standard)", price_delta: 0 },
    { value_es: "2 (+fuerte)", value_en: "2 (+strong)", price_delta: 12 },
    { value_es: "3 (+extra)", value_en: "3 (+extra)", price_delta: 22 },
  ],
};

const SUGAR = {
  id: "sugar",
  label_es: "Nivel de azúcar",
  label_en: "Sugar level",
  type: "choice",
  required: false,
  options: [
    { value_es: "Sin azúcar", value_en: "No sugar", price_delta: 0 },
    { value_es: "Poco", value_en: "Light", price_delta: 0 },
    { value_es: "Normal", value_en: "Regular", price_delta: 0 },
    { value_es: "Extra", value_en: "Extra", price_delta: 0 },
  ],
};

const ICE = {
  id: "ice",
  label_es: "Hielo",
  label_en: "Ice",
  type: "choice",
  required: false,
  options: [
    { value_es: "Normal", value_en: "Regular ice", price_delta: 0 },
    { value_es: "Poco hielo", value_en: "Light ice", price_delta: 0 },
    { value_es: "Sin hielo", value_en: "No ice", price_delta: 0 },
  ],
};

const SEED: SeedItem[] = [
  // ESPRESSO
  {
    id: "espresso",
    category: "espresso",
    name_es: "Espresso Clásico",
    name_en: "Classic Espresso",
    description_es: "Café de especialidad de tueste medio, 30ml de crema dorada.",
    description_en: "Medium-roast specialty coffee, 30ml of golden crema.",
    price_hnl: 35,
    image_emoji: "☕",
    customization_options: [SHOTS, SUGAR],
    sort_order: 1,
  },
  {
    id: "cappuccino",
    category: "espresso",
    name_es: "Cappuccino",
    name_en: "Cappuccino",
    description_es: "Espresso, leche vaporizada y espuma sedosa.",
    description_en: "Espresso, steamed milk and silky foam.",
    price_hnl: 55,
    image_emoji: "🥛",
    customization_options: [MILK, SHOTS, SUGAR],
    sort_order: 2,
  },
  {
    id: "latte",
    category: "espresso",
    name_es: "Latte de Avena",
    name_en: "Oat Latte",
    description_es: "Espresso suave con leche de avena cremosa.",
    description_en: "Smooth espresso with creamy oat milk.",
    price_hnl: 62,
    image_emoji: "🌾",
    customization_options: [MILK, SHOTS, SUGAR],
    sort_order: 3,
  },
  {
    id: "mocha",
    category: "espresso",
    name_es: "Mocha Terracota",
    name_en: "Terracotta Mocha",
    description_es: "Espresso, chocolate artesanal y leche.",
    description_en: "Espresso, artisan chocolate and milk.",
    price_hnl: 68,
    image_emoji: "🍫",
    customization_options: [MILK, SHOTS, SUGAR],
    sort_order: 4,
  },
  {
    id: "cortado",
    category: "espresso",
    name_es: "Cortado",
    name_en: "Cortado",
    description_es: "Espresso cortado con una gota de leche caliente.",
    description_en: "Espresso cut with a drop of warm milk.",
    price_hnl: 48,
    image_emoji: "☕",
    customization_options: [MILK, SHOTS, SUGAR],
    sort_order: 5,
  },
  // COLD BREW
  {
    id: "coldbrew",
    category: "coldbrew",
    name_es: "Cold Brew Clásico",
    name_en: "Classic Cold Brew",
    description_es: "Maceración 18h, suave y menos ácido.",
    description_en: "18h steep, smooth and less acidic.",
    price_hnl: 58,
    image_emoji: "🧊",
    customization_options: [MILK, ICE, SUGAR],
    sort_order: 6,
  },
  {
    id: "matchalatte",
    category: "coldbrew",
    name_es: "Matcha Latte Helado",
    name_en: "Iced Matcha Latte",
    description_es: "Matcha ceremonial con leche fría.",
    description_en: "Ceremonial matcha with cold milk.",
    price_hnl: 72,
    image_emoji: "🍵",
    customization_options: [MILK, ICE, SUGAR],
    sort_order: 7,
  },
  {
    id: "frappelatte",
    category: "coldbrew",
    name_es: "Frappé de Café",
    name_en: "Coffee Frappé",
    description_es: "Espresso batido con hielo y crema.",
    description_en: "Blended espresso with ice and cream.",
    price_hnl: 65,
    image_emoji: "🥤",
    customization_options: [MILK, ICE, SUGAR],
    sort_order: 8,
  },
  // PASTRIES
  {
    id: "croissant",
    category: "pastries",
    name_es: "Croissant de Mantequilla",
    name_en: "Butter Croissant",
    description_es: "Hojaldre francés horneado diariamente.",
    description_en: "French puff pastry baked fresh daily.",
    price_hnl: 42,
    image_emoji: "🥐",
    customization_options: [],
    sort_order: 9,
  },
  {
    id: "cinnamonroll",
    category: "pastries",
    name_es: "Rollo de Canela",
    name_en: "Cinnamon Roll",
    description_es: "Rollo suave con glaseado de vainilla.",
    description_en: "Soft roll with vanilla glaze.",
    price_hnl: 48,
    image_emoji: "🍥",
    customization_options: [],
    sort_order: 10,
  },
  {
    id: "brownie",
    category: "pastries",
    name_es: "Brownie de Chocolate",
    name_en: "Chocolate Brownie",
    description_es: "Brownie denso con nueces.",
    description_en: "Dense brownie with walnuts.",
    price_hnl: 45,
    image_emoji: "🟫",
    customization_options: [],
    sort_order: 11,
  },
  // BRUNCH
  {
    id: "avotoast",
    category: "brunch",
    name_es: "Toast de Aguacate",
    name_en: "Avocado Toast",
    description_es: "Pan artesanal, aguacate, huevo y chile.",
    description_en: "Sourdough, avocado, egg and chili.",
    price_hnl: 95,
    image_emoji: "🥑",
    customization_options: [],
    sort_order: 12,
  },
  {
    id: "breakfastburrito",
    category: "brunch",
    name_es: "Burrito de Desayuno",
    name_en: "Breakfast Burrito",
    description_es: "Huevo, frijoles, queso y chorizo.",
    description_en: "Egg, beans, cheese and chorizo.",
    price_hnl: 110,
    image_emoji: "🌯",
    customization_options: [],
    sort_order: 13,
  },
  {
    id: "yogurtbowl",
    category: "brunch",
    name_es: "Bowl de Yogur",
    name_en: "Yogurt Bowl",
    description_es: "Yogur griego, granola y fruta.",
    description_en: "Greek yogurt, granola and fruit.",
    price_hnl: 88,
    image_emoji: "🥣",
    customization_options: [],
    sort_order: 14,
  },
];

export function seedMenu(db: Database) {
  const insert = db.prepare(
    `INSERT OR IGNORE INTO menu_items
      (id, category, name_es, name_en, description_es, description_en, price_hnl, available, image_emoji, customization_options, sort_order)
     VALUES (@id, @category, @name_es, @name_en, @description_es, @description_en, @price_hnl, 1, @image_emoji, @customization_options, @sort_order)`
  );
  const tx = db.transaction(() => {
    for (const item of SEED) {
      insert.run({
        id: item.id,
        category: item.category,
        name_es: item.name_es,
        name_en: item.name_en,
        description_es: item.description_es,
        description_en: item.description_en,
        price_hnl: item.price_hnl,
        image_emoji: item.image_emoji,
        customization_options: JSON.stringify(item.customization_options),
        sort_order: item.sort_order,
      });
    }
  });
  tx();
}

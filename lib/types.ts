export type Stock = "in-stock" | "preorder" | "out-of-stock";

export type Product = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  compareAt: number | null;
  image: string;
  tint: string;
  summary: string;
  description: string;
  specs: string[];
  badge: string;
  stock: Stock;
  featured: boolean;
  hidden: boolean;
  order: number;
};

export type Settings = {
  currency: string;
  announcement: string;
  heroTitle: string;
  heroSubtitle: string;
  whatsapp: string;
  instagram: string;
  facebook: string;
  phone: string;
  email: string;
  address: string;
  hours: string;
  footerNote: string;
};

export type ThemeVars = {
  bg: string;
  bgSoft: string;
  surface: string;
  surface2: string;
  border: string;
  text: string;
  muted: string;
  accent: string;
  accent2: string;
  glow: string;
  mode: "dark" | "light";
};

export type ThemePreset = {
  id: string;
  name: string;
  description: string;
  occasion: string;
  vars: ThemeVars;
};

export type ThemeState = {
  active: string;
  overrides: Partial<ThemeVars>;
};

export type StoreFile = {
  products: Product[];
  settings: Settings;
  theme: ThemeState;
};

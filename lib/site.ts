export const CATEGORY_ORDER = ["Laptops", "Peripherals", "Displays", "Audio", "Software"];

export function sortCategories(list: string[]): string[] {
  return [...list].sort((a, b) => {
    const ia = CATEGORY_ORDER.indexOf(a);
    const ib = CATEGORY_ORDER.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });
}

export function whatsappHref(number: string, message: string): string {
  const digits = number.replace(/[^\d]/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function categoryHref(category: string): string {
  return `/products?category=${encodeURIComponent(category)}`;
}

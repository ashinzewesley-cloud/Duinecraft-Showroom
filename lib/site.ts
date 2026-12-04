export const CATEGORY_ORDER = ["Laptops", "Desktops", "Monitors"];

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

export function instagramHref(handle: string): string {
  const raw = handle.trim();
  if (!raw) return "https://instagram.com";
  if (/^https?:\/\//i.test(raw)) return raw;
  const key = raw
    .replace(/^@+/, "")
    .replace(/^(?:www\.)?instagram\.com\//i, "")
    .replace(/\/+$/, "");
  return `https://instagram.com/${encodeURIComponent(key)}`;
}

export function facebookHref(page: string): string {
  const raw = page.trim();
  if (!raw) return "https://www.facebook.com";
  if (/^https?:\/\//i.test(raw)) return raw;
  const key = raw
    .replace(/^@+/, "")
    .replace(/^(?:www\.)?facebook\.com\//i, "")
    .replace(/\/+$/, "");
  return `https://www.facebook.com/${encodeURIComponent(key)}`;
}

/** The handle shown under a social link, whether settings hold a URL or an @handle. */
export function socialLabel(value: string, fallback: string): string {
  const key = value
    .trim()
    .replace(/^https?:\/\/(?:www\.)?(?:instagram|facebook)\.com\/?/i, "")
    .replace(/^@+/, "")
    .replace(/\/+$/, "");
  return `@${key || fallback}`;
}

export function categoryHref(category: string): string {
  return `/products?category=${encodeURIComponent(category)}`;
}

export function brandHref(brand: string): string {
  return `/products?brand=${encodeURIComponent(brand)}`;
}

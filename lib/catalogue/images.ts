/**
 * Product photography for the catalogue, keyed by product slug.
 *
 * Each file in `public/images/products` was taken from the model's own product
 * page — the manufacturer's shop or a retailer selling that exact part number —
 * so it shows the machine the price belongs to rather than a stock "laptop".
 * `scripts/fetch-product-images.mjs` finds them and
 * `scripts/optimise-product-images.mjs` shrinks them to a 1,000px JPEG.
 *
 * A slug with no entry here renders the tinted brand tile, which is the honest
 * thing to show until a real photo of that model turns up.
 */
export const PRODUCT_IMAGES: Record<string, string> = {
  "hp-hyperx-omen-15-ga0070wm-15-3-gaming-laptop": "/images/products/hp-hyperx-omen-15-ga0070wm-15-3-gaming-laptop.jpg",
  "hp-victus-15-fa2027nia-15-6-gaming-laptop": "/images/products/hp-victus-15-fa2027nia-15-6-gaming-laptop.jpg",
  "hp-omen-16-an0119-16-gaming-laptop": "/images/products/hp-omen-16-an0119-16-gaming-laptop.jpg",
  "hp-omnistudio-x-all-in-one-31-5-9s8v5av-2": "/images/products/hp-omnistudio-x-all-in-one-31-5-9s8v5av-2.jpg",
  "dell-xps-13-dx13260-13-4-premium-laptop": "/images/products/dell-xps-13-dx13260-13-4-premium-laptop.jpg",
  "dell-alienware-18-area-51": "/images/products/dell-alienware-18-area-51.jpg",
  "lenovo-legion-pro-7-16irx9h": "/images/products/lenovo-legion-pro-7-16irx9h.jpg",
  "apple-macbook-air-13-m5-24gb-1tb": "/images/products/apple-macbook-air-13-m5-24gb-1tb.jpg",
  "hisense-34g6q-34-curved-ultrawide-gaming-monitor":
    "/images/products/hisense-34g6q-34-curved-ultrawide-gaming-monitor.jpg",
};

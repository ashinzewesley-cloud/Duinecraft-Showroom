import type { Product } from "./types";
import { readSpecs, storageLabel } from "./specs";

/**
 * A small on-device "assistant": it asks what the customer needs, then ranks the
 * showroom by how well each machine fits. No external model or network call —
 * the rules below are readable and predictable.
 */
export type Preferences = {
  category: string;
  brand: string;
  use: string;
  budget: number;
  minRam: number;
  minStorage: number;
  screenMin: number;
  screenMax: number;
};

export const USE_CASES = [
  { id: "any", label: "Anything goes" },
  { id: "study", label: "Study & everyday" },
  { id: "work", label: "Business & office" },
  { id: "creative", label: "Design & creative" },
  { id: "gaming", label: "Gaming" },
] as const;

export type Match = {
  product: Product;
  score: number;
  reasons: string[];
};

const BUSINESS = /thinkpad|elitebook|probook|latitude|thinkbook|precision|workstation|business/i;
const CREATIVE = /rtx|radeon|arc|qhd|uhd|4k|oled|dci-p3|retina|studio/i;
const GAMING = /gaming|legion|omen|alienware|cyborg|katana|pulse|vector|tuf|rog|rtx/i;

function hasDiscreteGpu(product: Product): boolean {
  return /(?:NVIDIA\s+)?GeForce\s+RTX|Radeon\s+RX/i.test(product.specs.join(" "));
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function rankProducts(products: Product[], prefs: Preferences): Match[] {
  const matches: Match[] = [];

  for (const product of products) {
    if (prefs.category && product.category !== prefs.category) continue;
    if (prefs.brand && product.brand !== prefs.brand) continue;

    const facts = readSpecs(product);
    const isMonitor = product.category === "Monitors";
    let score = 52;
    const reasons: string[] = [];
    /** Use-case reasons come first: they are what actually differs between matches. */
    const highlights: string[] = [];

    if (prefs.budget > 0) {
      if (product.price <= prefs.budget) {
        score += 20;
        reasons.push("Inside your budget");
      } else if (product.price <= prefs.budget * 1.15) {
        score += 4;
        reasons.push("Slightly above budget");
      } else {
        continue;
      }
    }

    if (!isMonitor && prefs.minRam > 0) {
      if ((facts.ram ?? 0) < prefs.minRam) continue;
      score += 10;
      reasons.push(`${facts.ram}GB RAM`);
    }

    if (!isMonitor && prefs.minStorage > 0) {
      if ((facts.storage ?? 0) < prefs.minStorage) continue;
      score += 8;
      const label = storageLabel(facts.storage);
      if (label) reasons.push(label);
    }

    if (prefs.screenMin > 0 || prefs.screenMax > 0) {
      const screen = facts.screen ?? 0;
      if (prefs.screenMin > 0 && screen < prefs.screenMin) continue;
      if (prefs.screenMax > 0 && screen > prefs.screenMax) continue;
      score += 6;
      if (facts.screen) reasons.push(`${facts.screen}" screen`);
    }

    if (prefs.use === "gaming") {
      if (hasDiscreteGpu(product)) {
        score += 16;
        highlights.push("Dedicated graphics");
      } else if (!isMonitor) {
        score -= 10;
      }
      if ((facts.refresh ?? 0) >= 120) {
        score += 10;
        highlights.push(`${facts.refresh}Hz display`);
      }
      if (GAMING.test(`${product.name} ${product.summary} ${product.badge}`)) score += 6;
    } else if (prefs.use === "creative") {
      if (hasDiscreteGpu(product)) {
        score += 10;
        highlights.push("Dedicated graphics");
      }
      if ((facts.ram ?? 0) >= 16) score += 8;
      if (CREATIVE.test(product.specs.join(" "))) score += 8;
      if (/QHD|UHD|4K|2560|3840/.test(facts.resolution ?? "")) {
        score += 6;
        highlights.push(`${facts.resolution} panel`);
      }
    } else if (prefs.use === "work") {
      if (BUSINESS.test(`${product.name} ${product.summary} ${product.badge}`)) {
        score += 12;
        highlights.push("Built for business");
      }
      if ((facts.ram ?? 0) >= 16) score += 6;
      if ((facts.storage ?? 0) >= 512) score += 4;
    } else if (prefs.use === "study") {
      if (hasDiscreteGpu(product)) score += 4;
      if ((facts.ram ?? 0) >= 8) score += 6;
      if (product.price <= 1500000) {
        score += 10;
        highlights.push("Friendly price");
      }
    }

    if (product.featured) score += 3;
    if (product.stock === "in-stock") score += 6;
    else if (product.stock === "preorder") score += 2;
    else score -= 10;

    if (prefs.use !== "gaming" && facts.gpu && /RTX|Arc/i.test(facts.gpu)) {
      highlights.push(facts.gpu);
    }
    if (facts.screen && !isMonitor) {
      highlights.push(`${facts.screen}" display`);
    }

    matches.push({
      product,
      score,
      reasons: [...new Set([...highlights, ...reasons])].slice(0, 3),
    });
  }

  // Rank on the raw score so the strongest fits lead, then spread the shortlist
  // across a readable 70-99 range instead of showing every good match as 99.
  matches.sort((a, b) => b.score - a.score || a.product.price - b.product.price);
  const top = matches[0]?.score ?? 0;
  const bottom = matches[matches.length - 1]?.score ?? 0;
  const spread = top - bottom || 1;

  return matches.map((match) => ({
    ...match,
    score: Math.round(clamp(70 + ((match.score - bottom) / spread) * 29, 30, 99)),
  }));
}

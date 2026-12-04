import type { Product } from "./types";

/**
 * Specs are stored as human sentences ("16GB DDR5-5600 (upgradable)") because
 * that is how the price list reads. These helpers pull the numbers back out for
 * the comparer and the at-a-glance chips on cards and product pages.
 */
export type SpecFacts = {
  cpu: string | null;
  ram: number | null;
  storage: number | null;
  gpu: string | null;
  screen: number | null;
  resolution: string | null;
  refresh: number | null;
  os: string | null;
};

function firstSegment(spec: string): string {
  return spec.split("·")[0].trim();
}

const CPU_LINE =
  /^(?:\d+(?:st|nd|rd|th)\s+Gen\s+)?(?:Intel\s+(?:Core|Processor|Pentium|Celeron|N\d)|AMD\s+Ryzen|Apple\s+M)/i;

function cpuFrom(specs: string[]): string | null {
  const line = specs.find((spec) => CPU_LINE.test(firstSegment(spec)));
  if (!line) return null;
  return firstSegment(line)
    .replace(/,\s*up to.*$/i, "")
    .replace(/,\s*\d+ cores?.*$/i, "")
    .replace(/\s+processor$/i, "")
    .trim();
}

function gpuFrom(specs: string[]): string | null {
  const joined = specs.join(" · ");
  const match = joined.match(
    /((?:NVIDIA\s+)?GeForce\s+RTX\s+\d{4}(?:\s+\d+GB)?|Radeon\s+(?:RX\s+)?[A-Z0-9]{3,}(?:\s+\d+GB)?|Intel\s+Arc(?:\s+\d+\w*)?|Intel\s+Iris\s+Xe|Intel\s+UHD|Apple\s+M\d+\s+GPU)/i,
  );
  return match ? match[1].replace(/\s+\d+GB\s+dedicated/i, "").trim() : null;
}

function ramFrom(specs: string[]): number | null {
  const joined = specs.join(" · ");
  const match = joined.match(/(\d+)\s*GB(?:\s+of)?[^·;]*?(?:DDR|LPDDR|RAM)/i);
  return match ? Number(match[1]) : null;
}

function storageFrom(specs: string[]): number | null {
  const joined = specs.join(" · ");
  const match = joined.match(/(\d+)\s*(TB|GB)[^·;]*?(?:SSD|NVMe|UFS|eMMC|HDD)/i);
  if (!match) return null;
  const value = Number(match[1]);
  return match[2].toUpperCase() === "TB" ? value * 1024 : value;
}

function screenFrom(specs: string[]): number | null {
  const joined = specs.join(" · ");
  const match = joined.match(/(\d{1,2}(?:\.\d+)?)\s*(?:"|”|″)/);
  return match ? Number(match[1]) : null;
}

function resolutionFrom(specs: string[]): string | null {
  const joined = specs.join(" · ");
  const exact = joined.match(/(\d{3,4})\s*[×x]\s*(\d{3,4})/);
  if (exact) return `${exact[1]}×${exact[2]}`;
  const label = joined.match(/\b(WUXGA|QHD\+?|UHD|4K|FHD|Full HD)\b/i);
  return label ? label[1].toUpperCase() : null;
}

function refreshFrom(specs: string[]): number | null {
  const match = specs.join(" · ").match(/(\d{2,3})\s*Hz/i);
  return match ? Number(match[1]) : null;
}

function osFrom(specs: string[]): string | null {
  const match = specs.join(" · ").match(/(Windows 11(?:\s+(?:Pro|Home))?|FreeDOS|macOS)/i);
  return match ? match[1] : null;
}

export function readSpecs(product: Product): SpecFacts {
  return {
    cpu: cpuFrom(product.specs),
    ram: ramFrom(product.specs),
    storage: storageFrom(product.specs),
    gpu: gpuFrom(product.specs),
    screen: screenFrom(product.specs),
    resolution: resolutionFrom(product.specs),
    refresh: refreshFrom(product.specs),
    os: osFrom(product.specs),
  };
}

export function storageLabel(gb: number | null): string | null {
  if (!gb) return null;
  return gb >= 1024 ? `${Math.round((gb / 1024) * 10) / 10}TB SSD` : `${gb}GB SSD`;
}

/** The short, eye-catching specs shown without opening the product page. */
export function specChips(product: Product, limit = 3): string[] {
  const facts = readSpecs(product);
  const chips: string[] = [];

  if (product.category === "Monitors") {
    const text = product.specs.join(" ");
    if (facts.screen) chips.push(`${facts.screen}"`);
    if (facts.resolution && facts.refresh) chips.push(`${facts.resolution} · ${facts.refresh}Hz`);
    else if (facts.resolution) chips.push(facts.resolution);
    else if (facts.refresh) chips.push(`${facts.refresh}Hz`);
    if (/curved/i.test(text)) chips.push("Curved");
    if (/ips/i.test(text)) chips.push("IPS panel");
    return chips.slice(0, limit);
  }

  const cpu = facts.cpu?.replace(/^Intel\s+/i, "");
  if (cpu) chips.push(cpu);
  if (facts.ram) chips.push(`${facts.ram}GB RAM`);
  const storage = storageLabel(facts.storage);
  if (storage) chips.push(storage);
  if (facts.gpu && /RTX|Radeon RX|Arc/i.test(facts.gpu)) chips.push(facts.gpu);
  else if (facts.refresh && facts.refresh >= 120) chips.push(`${facts.refresh}Hz display`);

  return chips.slice(0, limit);
}

import type { ThemePreset, ThemeState, ThemeVars } from "./types";

const core: ThemeVars = {
  bg: "#05080c",
  bgSoft: "#080d13",
  surface: "#0c1319",
  surface2: "#111a23",
  border: "rgba(148, 184, 199, 0.14)",
  text: "#e9f3f7",
  muted: "#8ba2ae",
  accent: "#22d3ee",
  accent2: "#3ddc84",
  glow: "rgba(34, 211, 238, 0.28)",
  mode: "dark",
};

export const themePresets: ThemePreset[] = [
  {
    id: "core",
    name: "Duinecraft Core",
    description: "The signature showroom look — deep graphite with cyan and circuit green.",
    occasion: "Everyday",
    vars: core,
  },
  {
    id: "aurora",
    name: "Aurora",
    description: "Electric violet and indigo for a bolder, night-lab feel.",
    occasion: "Everyday",
    vars: {
      ...core,
      bg: "#07060f",
      bgSoft: "#0b0917",
      surface: "#100d1d",
      surface2: "#161327",
      border: "rgba(167, 148, 220, 0.16)",
      text: "#f1ecff",
      muted: "#a294c4",
      accent: "#a78bfa",
      accent2: "#22d3ee",
      glow: "rgba(167, 139, 250, 0.3)",
    },
  },
  {
    id: "studio",
    name: "Studio Light",
    description: "Crisp off-white showroom with graphite type and cyan accents.",
    occasion: "Everyday",
    vars: {
      bg: "#f6f7f5",
      bgSoft: "#eef1ee",
      surface: "#ffffff",
      surface2: "#f2f5f3",
      border: "rgba(13, 40, 52, 0.1)",
      text: "#0b1a20",
      muted: "#5b6f78",
      accent: "#0ea5b7",
      accent2: "#199e60",
      glow: "rgba(14, 165, 183, 0.18)",
      mode: "light",
    },
  },
  {
    id: "black-friday",
    name: "Black Friday",
    description: "Sovereign gold on jet black — built for deal season.",
    occasion: "Black Friday",
    vars: {
      ...core,
      bg: "#050505",
      bgSoft: "#0a0908",
      surface: "#100e0b",
      surface2: "#181510",
      border: "rgba(226, 184, 106, 0.18)",
      text: "#f7f0e2",
      muted: "#a9997f",
      accent: "#e2b86a",
      accent2: "#f6d99b",
      glow: "rgba(226, 184, 106, 0.28)",
    },
  },
  {
    id: "christmas",
    name: "Christmas",
    description: "Pine green, warm crimson and snow-white highlights.",
    occasion: "Christmas",
    vars: {
      ...core,
      bg: "#04100b",
      bgSoft: "#061711",
      surface: "#0a1d15",
      surface2: "#0e251b",
      border: "rgba(146, 210, 173, 0.16)",
      text: "#f2fbf5",
      muted: "#92b9a4",
      accent: "#e2483f",
      accent2: "#39c98a",
      glow: "rgba(226, 72, 63, 0.26)",
    },
  },
  {
    id: "new-year",
    name: "New Year Gold",
    description: "Champagne gold and emerald for a fresh-start season.",
    occasion: "New Year",
    vars: {
      ...core,
      bg: "#060a08",
      bgSoft: "#0a120e",
      surface: "#0d1712",
      surface2: "#122019",
      border: "rgba(206, 180, 120, 0.18)",
      text: "#fbf7ec",
      muted: "#b0a58c",
      accent: "#e6c67a",
      accent2: "#1fbd8a",
      glow: "rgba(230, 198, 122, 0.26)",
    },
  },
  {
    id: "valentine",
    name: "Valentine",
    description: "Rose quartz, plum and soft pink glow for gifting season.",
    occasion: "Valentine's",
    vars: {
      ...core,
      bg: "#0e0609",
      bgSoft: "#15080d",
      surface: "#1c0c13",
      surface2: "#251018",
      border: "rgba(240, 160, 185, 0.18)",
      text: "#fff2f5",
      muted: "#c79aa9",
      accent: "#f472b6",
      accent2: "#fda4af",
      glow: "rgba(244, 114, 182, 0.28)",
    },
  },
  {
    id: "easter",
    name: "Easter",
    description: "Mint, lilac and buttery lemon — a light, airy seasonal palette.",
    occasion: "Easter",
    vars: {
      bg: "#f8f8f2",
      bgSoft: "#f1f3ec",
      surface: "#ffffff",
      surface2: "#f4f2fb",
      border: "rgba(60, 90, 90, 0.12)",
      text: "#17232a",
      muted: "#63757c",
      accent: "#7c5cf0",
      accent2: "#2fb98b",
      glow: "rgba(124, 92, 240, 0.16)",
      mode: "light",
    },
  },
  {
    id: "independence",
    name: "Independence",
    description: "Deep green, white and emerald for national celebration days.",
    occasion: "Independence",
    vars: {
      ...core,
      bg: "#04110b",
      bgSoft: "#06180f",
      surface: "#0a2015",
      surface2: "#0e2a1b",
      border: "rgba(160, 220, 180, 0.16)",
      text: "#f4fdf7",
      muted: "#96bda7",
      accent: "#22c55e",
      accent2: "#a7f3d0",
      glow: "rgba(34, 197, 94, 0.28)",
    },
  },
];

export const defaultThemeState: ThemeState = { active: "core", overrides: {} };

export function resolveTheme(state: ThemeState): ThemeVars {
  const preset = themePresets.find((p) => p.id === state.active) ?? themePresets[0];
  const vars: ThemeVars = { ...preset.vars, ...state.overrides };
  if (state.overrides.accent && !state.overrides.glow) {
    vars.glow = hexToRgba(state.overrides.accent, 0.28);
  }
  return vars;
}

export function themeCss(state: ThemeState): string {
  const v = resolveTheme(state);
  return [
    `--bg:${v.bg}`,
    `--bg-soft:${v.bgSoft}`,
    `--surface:${v.surface}`,
    `--surface-2:${v.surface2}`,
    `--border:${v.border}`,
    `--text:${v.text}`,
    `--muted:${v.muted}`,
    `--accent:${v.accent}`,
    `--accent-2:${v.accent2}`,
    `--glow:${v.glow}`,
  ].join(";");
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "").trim();
  if (clean.length !== 6) return hex;
  const n = parseInt(clean, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

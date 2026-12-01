"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { ThemePreset, ThemeVars } from "@/lib/types";
import { IconCheck } from "@/components/Icons";

const TUNABLE: { key: keyof ThemeVars; label: string }[] = [
  { key: "bg", label: "Background" },
  { key: "surface", label: "Cards" },
  { key: "accent", label: "Accent" },
  { key: "accent2", label: "Secondary accent" },
  { key: "text", label: "Text" },
];

export default function ThemeManager({
  presets,
  active,
  overrides,
  resolved,
}: {
  presets: ThemePreset[];
  active: string;
  overrides: Partial<ThemeVars>;
  resolved: ThemeVars;
}) {
  const router = useRouter();
  const [activeId, setActiveId] = useState(active);
  const [colours, setColours] = useState<Partial<ThemeVars>>(overrides);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function post(payload: Record<string, unknown>, message: string) {
    setBusy(true);
    setStatus("");
    const response = await fetch("/api/theme", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setBusy(false);
    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      setStatus(data.error ?? "Could not save the theme.");
      return;
    }
    setStatus(message);
    router.refresh();
  }

  async function apply(id: string) {
    setActiveId(id);
    setColours({});
    await post({ active: id, overrides: {} }, "Theme applied to the live showroom.");
  }

  async function saveColours() {
    await post({ overrides: colours }, "Colour overrides saved.");
  }

  async function resetColours() {
    setColours({});
    await post({ overrides: {} }, "Reset to the preset palette.");
  }

  return (
    <>
      {status ? <div className="alert ok">{status}</div> : null}

      <div className="panel">
        <div className="panel-head">
          <div>
            <h2>Seasonal palettes</h2>
            <p>Click a theme to apply it instantly across the storefront and this dashboard.</p>
          </div>
        </div>
        <div className="panel-body">
          <div className="theme-grid">
            {presets.map((preset) => {
              const isActive = preset.id === activeId;
              return (
                <button
                  type="button"
                  key={preset.id}
                  className={`theme-card ${isActive ? "is-active" : ""}`}
                  onClick={() => apply(preset.id)}
                  disabled={busy}
                >
                  <div
                    className="theme-preview"
                    style={{ background: `linear-gradient(140deg, ${preset.vars.bg}, ${preset.vars.surface2})` }}
                  >
                    <span className="swatch" style={{ background: preset.vars.accent }} />
                    <span className="swatch" style={{ background: preset.vars.accent2 }} />
                    <span className="swatch" style={{ background: preset.vars.text }} />
                  </div>
                  <div className="theme-card-body">
                    <strong>{preset.name}</strong>
                    <span>{preset.description}</span>
                    <div className="theme-card-foot">
                      <span>{preset.occasion}</span>
                      {isActive ? (
                        <span style={{ display: "inline-flex", gap: 5, alignItems: "center", color: "var(--accent)" }}>
                          <IconCheck size={13} /> Active
                        </span>
                      ) : (
                        <span>Apply →</span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div>
            <h2>Fine-tune colours</h2>
            <p>
              Optional overrides on top of the active palette. Leave blank to keep the preset
              colours.
            </p>
          </div>
        </div>
        <div className="panel-body">
          <div className="color-row">
            {TUNABLE.map(({ key, label }) => {
              const value = (colours[key] as string) || resolved[key];
              return (
                <div className="color-field" key={String(key)}>
                  <input
                    type="color"
                    value={value}
                    aria-label={label}
                    onChange={(event) =>
                      setColours((current) => ({ ...current, [key]: event.target.value }))
                    }
                  />
                  <span>
                    <label htmlFor={`colour-${String(key)}`}>{label}</label>
                    <code id={`colour-${String(key)}`}>{value}</code>
                  </span>
                </div>
              );
            })}
          </div>
          <div className="form-actions" style={{ marginTop: 18 }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={saveColours} disabled={busy}>
              Save colours
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={resetColours} disabled={busy}>
              Reset to preset
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

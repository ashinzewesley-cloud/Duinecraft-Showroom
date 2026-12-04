"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Settings } from "@/lib/types";

export default function SettingsForm({ settings }: { settings: Settings }) {
  const router = useRouter();
  const [form, setForm] = useState<Settings>(settings);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  function set<K extends keyof Settings>(key: K, value: Settings[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setStatus("");
    setError("");
    const response = await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? "Could not save settings.");
      return;
    }
    setStatus("Settings saved — the showroom is updated.");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="admin-container" style={{ padding: 0 }}>
      <div className="panel">
        <div className="panel-head">
          <div>
            <h2>Storefront copy</h2>
            <p>The headline and message customers see first.</p>
          </div>
        </div>
        <div className="panel-body">
          <div className="form-grid">
            <div className="field span-2">
              <label htmlFor="heroTitle">Hero headline</label>
              <input
                id="heroTitle"
                className="input"
                value={form.heroTitle}
                onChange={(event) => set("heroTitle", event.target.value)}
              />
              <span className="hint">The final word is automatically highlighted in colour.</span>
            </div>
            <div className="field span-2">
              <label htmlFor="heroSubtitle">Hero subtitle</label>
              <textarea
                id="heroSubtitle"
                className="textarea"
                style={{ minHeight: 80 }}
                value={form.heroSubtitle}
                onChange={(event) => set("heroSubtitle", event.target.value)}
              />
            </div>
            <div className="field span-2">
              <label htmlFor="announcement">Announcement bar</label>
              <input
                id="announcement"
                className="input"
                value={form.announcement}
                onChange={(event) => set("announcement", event.target.value)}
              />
              <span className="hint">Leave empty to hide the announcement bar.</span>
            </div>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div>
            <h2>Currency &amp; contact</h2>
            <p>Used for prices and every contact link on the site.</p>
          </div>
        </div>
        <div className="panel-body">
          <div className="form-grid">
            <div className="field">
              <label htmlFor="currency">Currency symbol</label>
              <input
                id="currency"
                className="input"
                value={form.currency}
                onChange={(event) => set("currency", event.target.value)}
                placeholder="₦, $, £, €"
              />
            </div>
            <div className="field">
              <label htmlFor="whatsapp">WhatsApp number</label>
              <input
                id="whatsapp"
                className="input"
                value={form.whatsapp}
                onChange={(event) => set("whatsapp", event.target.value)}
                placeholder="+234 801 234 5678"
              />
              <span className="hint">Order buttons send customers here.</span>
            </div>
            <div className="field">
              <label htmlFor="phone">Phone</label>
              <input
                id="phone"
                className="input"
                value={form.phone}
                onChange={(event) => set("phone", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                className="input"
                type="email"
                value={form.email}
                onChange={(event) => set("email", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="address">Showroom address</label>
              <input
                id="address"
                className="input"
                value={form.address}
                onChange={(event) => set("address", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="hours">Opening hours</label>
              <input
                id="hours"
                className="input"
                value={form.hours}
                onChange={(event) => set("hours", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="instagram">Instagram handle or URL</label>
              <input
                id="instagram"
                className="input"
                value={form.instagram}
                onChange={(event) => set("instagram", event.target.value)}
                placeholder="@duinecraft-showroom"
              />
              <span className="hint">Shown beside the WhatsApp call to action and in the footer.</span>
            </div>
            <div className="field">
              <label htmlFor="facebook">Facebook page or URL</label>
              <input
                id="facebook"
                className="input"
                value={form.facebook}
                onChange={(event) => set("facebook", event.target.value)}
                placeholder="@duinecraftshowroom"
              />
              <span className="hint">Shown beside the WhatsApp call to action and in the footer.</span>
            </div>
            <div className="field span-2">
              <label htmlFor="footerNote">Footer note</label>
              <textarea
                id="footerNote"
                className="textarea"
                style={{ minHeight: 74 }}
                value={form.footerNote}
                onChange={(event) => set("footerNote", event.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {error ? <div className="alert error">{error}</div> : null}
      {status ? <div className="alert ok">{status}</div> : null}

      <div className="form-actions">
        <button className="btn btn-primary" type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save settings"}
        </button>
      </div>
    </form>
  );
}

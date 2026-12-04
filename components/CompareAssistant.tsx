"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { readSpecs, specChips, storageLabel } from "@/lib/specs";
import { rankProducts, USE_CASES, type Preferences } from "@/lib/compare";
import { IconArrow, IconCheck, IconSpark } from "./Icons";

const EMPTY: Preferences = {
  category: "",
  brand: "",
  use: "any",
  budget: 0,
  minRam: 0,
  minStorage: 0,
  screenMin: 0,
  screenMax: 0,
};

type Cell = { value: string; best?: boolean };

export default function CompareAssistant({
  products,
  currency,
}: {
  products: Product[];
  currency: string;
}) {
  const [prefs, setPrefs] = useState<Preferences>(EMPTY);
  const [submitted, setSubmitted] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [picker, setPicker] = useState("");

  const categories = useMemo(
    () => [...new Set(products.map((p) => p.category))].sort(),
    [products],
  );
  const brands = useMemo(
    () => [...new Set(products.map((p) => p.brand).filter(Boolean))].sort(),
    [products],
  );

  const matches = useMemo(
    () => (submitted ? rankProducts(products, prefs).slice(0, 9) : []),
    [submitted, prefs, products],
  );

  const selected = picked
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  const isMonitor = prefs.category === "Monitors";

  function set<K extends keyof Preferences>(key: K, value: Preferences[K]) {
    setPrefs((current) => ({ ...current, [key]: value }));
  }

  function toggle(id: string) {
    setPicked((current) => {
      if (current.includes(id)) return current.filter((value) => value !== id);
      if (current.length >= 3) return current;
      return [...current, id];
    });
  }

  function addFromPicker(id: string) {
    if (!id) return;
    toggle(id);
    setPicker("");
  }

  const rows = buildRows(selected);
  const priceBest = bestPrice(selected);

  return (
    <div className="assist">
      <form
        className="panel assist-form"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(true);
        }}
      >
        <div className="panel-head">
          <div>
            <h2>Tell us what you need</h2>
            <p>Answer a few questions and we will shortlist the closest machines in stock.</p>
          </div>
        </div>
        <div className="panel-body">
          <div className="assist-grid">
            <div className="field">
              <label htmlFor="assist-category">What are you shopping for?</label>
              <select
                id="assist-category"
                className="input"
                value={prefs.category}
                onChange={(event) => set("category", event.target.value)}
              >
                <option value="">Anything</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="assist-use">What will it be used for?</label>
              <select
                id="assist-use"
                className="input"
                value={prefs.use}
                onChange={(event) => set("use", event.target.value)}
              >
                {USE_CASES.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="assist-budget">Budget (₦)</label>
              <input
                id="assist-budget"
                className="input"
                inputMode="numeric"
                placeholder="e.g. 1500000 — leave empty for any"
                value={prefs.budget || ""}
                onChange={(event) =>
                  set("budget", Number(event.target.value.replace(/[^0-9]/g, "")) || 0)
                }
              />
            </div>

            <div className="field">
              <label htmlFor="assist-brand">Preferred brand</label>
              <select
                id="assist-brand"
                className="input"
                value={prefs.brand}
                onChange={(event) => set("brand", event.target.value)}
              >
                <option value="">No preference</option>
                {brands.map((brand) => (
                  <option key={brand} value={brand}>
                    {brand}
                  </option>
                ))}
              </select>
            </div>

            {!isMonitor ? (
              <>
                <div className="field">
                  <label htmlFor="assist-ram">Minimum RAM</label>
                  <select
                    id="assist-ram"
                    className="input"
                    value={prefs.minRam}
                    onChange={(event) => set("minRam", Number(event.target.value))}
                  >
                    <option value={0}>Any</option>
                    {[8, 16, 32, 64].map((value) => (
                      <option key={value} value={value}>
                        {value}GB
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="assist-storage">Minimum storage</label>
                  <select
                    id="assist-storage"
                    className="input"
                    value={prefs.minStorage}
                    onChange={(event) => set("minStorage", Number(event.target.value))}
                  >
                    <option value={0}>Any</option>
                    <option value={256}>256GB</option>
                    <option value={512}>512GB</option>
                    <option value={1024}>1TB</option>
                    <option value={2048}>2TB</option>
                  </select>
                </div>
              </>
            ) : null}

            <div className="field">
              <label htmlFor="assist-screen-min">Smallest screen (inches)</label>
              <input
                id="assist-screen-min"
                className="input"
                inputMode="decimal"
                placeholder="Any"
                value={prefs.screenMin || ""}
                onChange={(event) => set("screenMin", Number(event.target.value) || 0)}
              />
            </div>

            <div className="field">
              <label htmlFor="assist-screen-max">Largest screen (inches)</label>
              <input
                id="assist-screen-max"
                className="input"
                inputMode="decimal"
                placeholder="Any"
                value={prefs.screenMax || ""}
                onChange={(event) => set("screenMax", Number(event.target.value) || 0)}
              />
            </div>
          </div>
        </div>

        <div className="assist-actions">
          <button className="btn btn-primary" type="submit">
            <IconSpark /> Find my matches
          </button>
          <button
            className="btn btn-outline"
            type="button"
            onClick={() => {
              setPrefs(EMPTY);
              setSubmitted(false);
            }}
          >
            Start over
          </button>
        </div>
      </form>

      {submitted ? (
        <section className="assist-results" aria-live="polite">
          <div className="section-head">
            <div>
              <span className="eyebrow">Your shortlist</span>
              <h2 className="section-title">
                {matches.length
                  ? `${matches.length} closest ${matches.length === 1 ? "match" : "matches"}`
                  : "Nothing matched those limits"}
              </h2>
              <p className="section-sub">
                Ranked by how well each system fits your brief. Tick two or three to compare them
                side by side.
              </p>
            </div>
          </div>

          {matches.length ? (
            <div className="assist-list">
              {matches.map(({ product, score, reasons }) => {
                const chips = specChips(product, 4);
                const isPicked = picked.includes(product.id);
                return (
                  <article
                    className={`assist-card ${isPicked ? "is-picked" : ""}`}
                    key={product.id}
                  >
                    <div className="assist-score">
                      <strong>{score}</strong>
                      <span>match</span>
                    </div>
                    <div className="assist-card-body">
                      <span className="product-brand">
                        {product.brand} · {product.category}
                      </span>
                      <h3>
                        <Link href={`/products/${product.slug}`}>{product.name}</Link>
                      </h3>
                      <span className="price">{formatPrice(product.price, currency)}</span>
                      {chips.length ? (
                        <ul className="product-specs">
                          {chips.map((chip) => (
                            <li key={chip}>{chip}</li>
                          ))}
                        </ul>
                      ) : null}
                      {reasons.length ? (
                        <p className="assist-reasons">
                          {reasons.map((reason) => (
                            <span key={reason}>
                              <IconCheck size={12} /> {reason}
                            </span>
                          ))}
                        </p>
                      ) : null}
                    </div>
                    <div className="assist-card-foot">
                      <button
                        className={`btn btn-sm ${isPicked ? "btn-primary" : "btn-outline"}`}
                        type="button"
                        onClick={() => toggle(product.id)}
                        disabled={!isPicked && picked.length >= 3}
                      >
                        {isPicked ? "In comparison" : "Compare"}
                      </button>
                      <Link className="link-arrow" href={`/products/${product.slug}`}>
                        View <IconArrow size={13} />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="empty">
              <h3>No system fits every limit</h3>
              <p>Loosen the budget, RAM or screen size and run the search again.</p>
            </div>
          )}
        </section>
      ) : null}

      <section className="compare-panel">
        <div className="section-head">
          <div>
            <span className="eyebrow">Head to head</span>
            <h2 className="section-title">Compare any three systems</h2>
            <p className="section-sub">
              Pick up to three machines — laptops, desktops or monitors — and see the specs that
              actually differ.
            </p>
          </div>
          <span className="compare-count">{selected.length}/3 selected</span>
        </div>

        <div className="compare-picker">
          <select
            className="input"
            value={picker}
            onChange={(event) => addFromPicker(event.target.value)}
            aria-label="Add a system to compare"
            disabled={selected.length >= 3}
          >
            <option value="">Add a system…</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.brand} {product.name} — {formatPrice(product.price, currency)}
              </option>
            ))}
          </select>
          {selected.length ? (
            <button className="btn btn-outline btn-sm" type="button" onClick={() => setPicked([])}>
              Clear
            </button>
          ) : null}
        </div>

        {selected.length ? (
          <div className="compare-table-wrap">
            <table className="compare-table">
              <thead>
                <tr>
                  <th scope="col">Spec</th>
                  {selected.map((product) => (
                    <th scope="col" key={product.id}>
                      <Link href={`/products/${product.slug}`}>{product.name}</Link>
                      <span>{formatPrice(product.price, currency)}</span>
                      <button
                        className="compare-remove"
                        type="button"
                        onClick={() => toggle(product.id)}
                        aria-label={`Remove ${product.name}`}
                      >
                        ×
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    {row.cells.map((cell, index) => (
                      <td key={`${row.label}-${selected[index]?.id ?? index}`}>
                        <span className={cell.best ? "compare-best" : undefined}>
                          {cell.value}
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <th scope="row">Price</th>
                  {selected.map((product) => (
                    <td key={`price-${product.id}`}>
                      <span
                        className={
                          selected.length > 1 && product.id === priceBest
                            ? "compare-best"
                            : undefined
                        }
                      >
                        {formatPrice(product.price, currency)}
                      </span>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
            {selected.length === 1 ? (
              <p className="compare-hint">Add one or two more systems to see them side by side.</p>
            ) : null}
          </div>
        ) : (
          <div className="empty compare-empty">
            <h3>Nothing selected yet</h3>
            <p>Use the list above, or add a system from the menu.</p>
          </div>
        )}
      </section>
    </div>
  );
}

type Row = { label: string; cells: Cell[] };

function buildRows(products: Product[]): Row[] {
  const facts = products.map(readSpecs);
  const labels: {
    label: string;
    value: (index: number) => string;
    best?: (values: number[]) => number;
    numeric?: (index: number) => number | null;
  }[] = [
    { label: "Processor", value: (i) => facts[i].cpu ?? "—" },
    { label: "Graphics", value: (i) => facts[i].gpu ?? "Integrated" },
    {
      label: "Memory",
      value: (i) => (facts[i].ram ? `${facts[i].ram}GB` : "—"),
      numeric: (i) => facts[i].ram,
    },
    {
      label: "Storage",
      value: (i) => storageLabel(facts[i].storage) ?? "—",
      numeric: (i) => facts[i].storage,
    },
    {
      label: "Display",
      value: (i) => {
        const screen = facts[i].screen ? `${facts[i].screen}"` : "";
        const resolution = facts[i].resolution ?? "";
        return [screen, resolution].filter(Boolean).join(" ") || "—";
      },
    },
    {
      label: "Refresh rate",
      value: (i) => (facts[i].refresh ? `${facts[i].refresh}Hz` : "—"),
      numeric: (i) => facts[i].refresh,
    },
    { label: "Operating system", value: (i) => facts[i].os ?? "—" },
    {
      label: "Availability",
      value: (i) => {
        const stock = products[i]?.stock;
        if (stock === "in-stock") return "In stock";
        if (stock === "preorder") return "Pre-order";
        return "Sold out";
      },
    },
  ];

  return labels.map(({ label, value, numeric }) => {
    const numbers = products.map((_, index) => numeric?.(index) ?? null);
    const valid = numbers.filter((n): n is number => n !== null && n > 0);
    const top = valid.length > 1 ? Math.max(...valid) : null;
    return {
      label,
      cells: products.map((_, index) => ({
        value: value(index),
        best: top !== null && numbers[index] === top,
      })),
    };
  });
}

function bestPrice(products: Product[]): string | null {
  if (products.length < 2) return null;
  return products.reduce((cheapest, product) =>
    product.price < cheapest.price ? product : cheapest,
  ).id;
}

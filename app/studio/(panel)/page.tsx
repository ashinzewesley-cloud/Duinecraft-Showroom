import Link from "next/link";
import { getProducts, getSettings, getTheme } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { resolveTheme, themePresets } from "@/lib/themes";
import { twoFactorStatus } from "@/lib/otp";
import { IconArrow, IconPalette, IconPlus, IconSettings } from "@/components/Icons";

export const dynamic = "force-dynamic";

export default async function AdminOverview() {
  const [products, settings, theme] = await Promise.all([getProducts(), getSettings(), getTheme()]);
  const categories = [...new Set(products.map((p) => p.category))];
  const featured = products.filter((p) => p.featured).length;
  const preset = themePresets.find((p) => p.id === theme.active) ?? themePresets[0];
  const recent = [...products].sort((a, b) => b.order - a.order).slice(0, 5);
  const security = twoFactorStatus();

  return (
    <>
      <div className="admin-topbar">
        <div>
          <h1>Overview</h1>
          <p>Everything you change here goes live on the showroom immediately.</p>
        </div>
        <Link className="btn btn-primary btn-sm" href="/studio/products/new">
          <IconPlus /> Add product
        </Link>
      </div>

      <div className="admin-container">
        <div className="stat-cards">
          <div className="stat-card">
            <span>Products</span>
            <strong>{products.length}</strong>
            <small>{categories.length} categories in the showroom</small>
          </div>
          <div className="stat-card">
            <span>Featured</span>
            <strong>{featured}</strong>
            <small>Shown on the homepage</small>
          </div>
          <div className="stat-card">
            <span>Software licences</span>
            <strong>{products.filter((p) => p.category === "Software").length}</strong>
            <small>Microsoft, Adobe, Autodesk &amp; more</small>
          </div>
          <div className="stat-card">
            <span>Active theme</span>
            <strong style={{ fontSize: "1.15rem" }}>{preset.name}</strong>
            <small>{preset.occasion} palette</small>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <div>
              <h2>Security</h2>
              <p>Every admin session needs your password plus a one-time code.</p>
            </div>
            <span className={security.configured ? "tag accent" : "tag"}>
              {security.configured ? "Two-factor active" : "Development fallback"}
            </span>
          </div>
          <div className="panel-body" style={{ display: "grid", gap: 12 }}>
            <span className="security-line">
              <span className={`status-dot ${security.configured ? "" : "warn"}`} />
              {security.configured
                ? security.channel === "sms"
                  ? `Sign-in codes are texted to ${security.target}.`
                  : `Sign-in codes are emailed to ${security.target}.`
                : "No SMS or email provider is set. Codes are shown on the sign-in screen and written to the server log — add RESEND_API_KEY or TERMII_API_KEY before going live."}
            </span>
            <span className="security-line">
              <span className="status-dot" />
              Sessions expire after 8 hours and cookies are HTTP-only, strict and signed.
            </span>
            <span className="security-line">
              <span className="status-dot" />
              Five wrong codes cancel a sign-in attempt; admin pages are never cached.
            </span>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <div>
              <h2>Recently added</h2>
              <p>Newest products in the catalogue</p>
            </div>
            <Link className="link-arrow" href="/studio/products">
              Manage all <IconArrow size={13} />
            </Link>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {recent.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="row-product">
                        <span className="thumb" style={{ background: product.tint }}>
                          {product.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={product.image} alt="" />
                          ) : (
                            product.brand.slice(0, 2)
                          )}
                        </span>
                        <span>
                          <span className="row-name">{product.name}</span>
                          <span className="row-sub">{product.brand}</span>
                        </span>
                      </div>
                    </td>
                    <td>{product.category}</td>
                    <td>{formatPrice(product.price, settings.currency)}</td>
                    <td style={{ textAlign: "right" }}>
                      <Link className="btn btn-outline btn-sm" href={`/studio/products/${product.id}`}>
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="stat-cards">
          <Link className="stat-card" href="/studio/theme" style={{ color: "inherit" }}>
            <IconPalette size={18} />
            <span style={{ display: "block", marginTop: 10 }}>Theme</span>
            <strong style={{ fontSize: "1.1rem" }}>Switch shop style</strong>
            <small>Seasonal palettes for every festivity</small>
          </Link>
          <Link className="stat-card" href="/studio/settings" style={{ color: "inherit" }}>
            <IconSettings size={18} />
            <span style={{ display: "block", marginTop: 10 }}>Settings</span>
            <strong style={{ fontSize: "1.1rem" }}>Store details</strong>
            <small>Currency, contact numbers, hero copy</small>
          </Link>
          <Link className="stat-card" href="/" target="_blank" style={{ color: "inherit" }}>
            <IconArrow size={18} />
            <span style={{ display: "block", marginTop: 10 }}>Live site</span>
            <strong style={{ fontSize: "1.1rem" }}>Open showroom</strong>
            <small>See exactly what customers see</small>
          </Link>
        </div>
      </div>
    </>
  );
}

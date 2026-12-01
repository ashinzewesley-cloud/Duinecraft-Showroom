import Link from "next/link";
import { getSettings, getVisibleProducts } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { categoryHref, sortCategories, whatsappHref } from "@/lib/site";
import ProductCard, { SoftwareTile } from "@/components/ProductCard";
import {
  IconArrow,
  IconCheck,
  IconHeadphones,
  IconKey,
  IconLaptop,
  IconMonitor,
  IconMouse,
  IconShield,
  IconSoftware,
  IconSpark,
  IconSupport,
  IconTruck,
  IconWhatsapp,
} from "@/components/Icons";

export const dynamic = "force-dynamic";

function CategoryIcon({ category }: { category: string }) {
  switch (category) {
    case "Laptops":
      return <IconLaptop />;
    case "Peripherals":
      return <IconMouse />;
    case "Displays":
      return <IconMonitor />;
    case "Audio":
      return <IconHeadphones />;
    case "Software":
      return <IconSoftware />;
    default:
      return <IconSpark />;
  }
}

const BRANDS = ["Apple", "Dell", "Lenovo", "Microsoft", "Adobe", "Autodesk", "Sony", "Logitech"];

export default async function HomePage() {
  const [products, settings] = await Promise.all([getVisibleProducts(), getSettings()]);
  const currency = settings.currency;

  const categories = sortCategories([...new Set(products.map((p) => p.category))]);
  const counts = categories.map((category) => ({
    category,
    count: products.filter((p) => p.category === category).length,
  }));

  const featured = products.filter((p) => p.featured);
  const highlights = (featured.length >= 4 ? featured : products).slice(0, 8);
  const software = products.filter((p) => p.category === "Software").slice(0, 5);
  const hero = featured[0] ?? products[0];
  const words = settings.heroTitle.trim().split(" ");
  const lastWord = words.length > 1 ? words.pop() : "";

  const wa = whatsappHref(settings.whatsapp, "Hi Duinecraft, I would like to make an enquiry.");

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="hero-pill">
              <b>New</b> 2025 arrivals in stock
            </div>
            <h1 className="hero-title">
              {words.join(" ")}
              {" "}
              {lastWord ? <em>{lastWord}</em> : null}
            </h1>
            <p className="hero-sub">{settings.heroSubtitle}</p>

            <div className="hero-actions">
              <Link className="btn btn-primary" href="/products">
                Explore the showroom <IconArrow />
              </Link>
              <Link className="btn btn-outline" href="/products?category=Software">
                <IconKey /> Software licences
              </Link>
            </div>

            <div className="hero-meta">
              <span className="hero-meta-item">
                <IconShield size={16} /> Genuine stock only
              </span>
              <span className="hero-meta-item">
                <IconTruck size={16} /> 1–3 day delivery
              </span>
              <span className="hero-meta-item">
                <IconSupport size={16} /> Setup &amp; activation support
              </span>
            </div>
          </div>

          <div className="hero-visual">
            {hero ? (
              <div className="hero-panel">
                <div className="hero-panel-top">
                  <span className="hero-tag">
                    <span className="dot" /> In the showroom
                  </span>
                  <span className="hero-tag">{hero.brand}</span>
                </div>
                {hero.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={hero.image} alt={hero.name} />
                ) : (
                  <SoftwareTile product={hero} />
                )}
                <div className="float-card one">
                  <span className="icon-chip">
                    <IconSpark size={16} />
                  </span>
                  <span>
                    <strong>{hero.name}</strong>
                    {formatPrice(hero.price, currency)}
                  </span>
                </div>
                <div className="float-card two">
                  <span className="icon-chip">
                    <IconCheck size={16} />
                  </span>
                  <span>
                    <strong>Genuine &amp; sealed</strong>
                    Warranty on every unit
                  </span>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <div className="brand-strip">
        <div className="container brand-strip-inner">
          <span className="brand-strip-label">Brands we stock</span>
          <ul>
            {BRANDS.map((brand) => (
              <li key={brand}>{brand}</li>
            ))}
          </ul>
        </div>
      </div>

      <section className="section section-tight">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Browse</span>
              <h2 className="section-title">Shop by category</h2>
            </div>
            <Link className="link-arrow" href="/products">
              All {products.length} products <IconArrow />
            </Link>
          </div>

          <div className="cat-grid">
            {counts.map(({ category, count }) => (
              <Link className="cat-card" key={category} href={categoryHref(category)}>
                <span className="cat-icon">
                  <CategoryIcon category={category} />
                </span>
                <span className="cat-name">{category}</span>
                <span className="cat-count">
                  {count} {count === 1 ? "product" : "products"}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Featured</span>
              <h2 className="section-title">In the showroom this week</h2>
              <p className="section-sub">
                Hand-picked machines and accessories that we would happily use ourselves —
                every unit inspected before it ships.
              </p>
            </div>
            <Link className="link-arrow" href="/products">
              View all <IconArrow />
            </Link>
          </div>

          <div className="product-grid">
            {highlights.map((product) => (
              <ProductCard key={product.id} product={product} currency={currency} />
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="software-panel">
            <div className="software-copy">
              <span className="eyebrow">Software</span>
              <h2>Genuine licences, activated the same day.</h2>
              <p>
                Microsoft 365, Adobe Creative Cloud, Autodesk AutoCAD, Photoshop and Windows —
                supplied as official licence keys with invoice, and set up for you over a call if
                you need it.
              </p>
              <ul style={{ display: "grid", gap: 10, marginTop: 4 }}>
                {["Retail & business licences", "Instant activation support", "Invoice for company use"].map(
                  (item) => (
                    <li
                      key={item}
                      style={{ display: "flex", gap: 9, alignItems: "center", fontSize: "0.86rem" }}
                    >
                      <span style={{ color: "var(--accent-2)", display: "flex" }}>
                        <IconCheck size={15} />
                      </span>
                      {item}
                    </li>
                  ),
                )}
              </ul>
              <Link className="btn btn-primary btn-sm" href="/products?category=Software">
                Browse software <IconArrow />
              </Link>
            </div>

            <div className="software-list">
              {software.map((item) => (
                <Link className="software-row" key={item.id} href={`/products/${item.slug}`}>
                  <span className="software-mark" style={{ background: item.tint }}>
                    {item.brand.slice(0, 2)}
                  </span>
                  <span className="software-row-body">
                    <strong>{item.name}</strong>
                    <span>{item.brand} · genuine licence</span>
                  </span>
                  <span className="price">{formatPrice(item.price, currency)}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section section-tight">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Why Duinecraft</span>
              <h2 className="section-title">Bought properly, supported properly.</h2>
            </div>
          </div>
          <div className="feature-grid">
            <div className="feature">
              <span className="feature-icon">
                <IconShield />
              </span>
              <h3>Genuine, sealed stock</h3>
              <p>
                Every device is sourced new and sealed. Software is licensed to your own account —
                never a shared or grey-market key.
              </p>
            </div>
            <div className="feature">
              <span className="feature-icon">
                <IconTruck />
              </span>
              <h3>Fast nationwide delivery</h3>
              <p>
                Same-day dispatch on in-stock items, with tracked delivery in 1–3 working days and
                showroom pickup available.
              </p>
            </div>
            <div className="feature">
              <span className="feature-icon">
                <IconKey />
              </span>
              <h3>Activation handled</h3>
              <p>
                Buying Microsoft 365 or Adobe? We activate it with you, confirm the term and send
                the invoice for your records.
              </p>
            </div>
            <div className="feature">
              <span className="feature-icon">
                <IconSupport />
              </span>
              <h3>After-sales that answers</h3>
              <p>
                A real person on WhatsApp for setup, warranty claims and advice on upgrades — long
                after the sale.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cta-band">
            <div>
              <h2>Fitting out an office, a studio or a whole team?</h2>
              <p>
                Tell us the brief and we will put together a quote with fleet pricing, staged
                delivery and licence management — laptops, docks, monitors and software in one
                invoice.
              </p>
            </div>
            <div className="cta-actions">
              <a className="btn btn-primary" href={wa} target="_blank" rel="noreferrer">
                <IconWhatsapp /> Chat on WhatsApp
              </a>
              <a className="btn btn-outline" href={`mailto:${settings.email}?subject=Bulk%20order%20enquiry`}>
                Email the showroom
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

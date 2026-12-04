import Link from "next/link";
import { getSettings, getVisibleProducts } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import {
  brandHref,
  categoryHref,
  facebookHref,
  instagramHref,
  sortCategories,
  whatsappHref,
} from "@/lib/site";
import ProductCard, { SoftwareTile } from "@/components/ProductCard";
import {
  IconArrow,
  IconCheck,
  IconFacebook,
  IconGrid,
  IconInstagram,
  IconKey,
  IconLaptop,
  IconMonitor,
  IconShield,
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
    case "Desktops":
      return <IconGrid />;
    case "Monitors":
      return <IconMonitor />;
    default:
      return <IconSpark />;
  }
}

const BRANDS = ["HP", "Dell", "Lenovo", "MSI", "Apple", "Hisense", "Samsung", "LG"];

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
              <b>New</b> December 2026 stock listed
            </div>
            <h1 className="hero-title">
              {words.join(" ")}
              {" "}
              {lastWord ? <em>{lastWord}</em> : null}
            </h1>
            <p className="hero-sub">{settings.heroSubtitle}</p>

            <div className="hero-actions">
              <a className="btn btn-primary" href={wa} target="_blank" rel="noreferrer">
                <IconWhatsapp /> Order on WhatsApp
              </a>
              <a
                className="btn btn-outline btn-instagram"
                href={instagramHref(settings.instagram)}
                target="_blank"
                rel="noreferrer"
              >
                <IconInstagram /> Instagram
              </a>
              <a
                className="btn btn-outline btn-facebook"
                href={facebookHref(settings.facebook)}
                target="_blank"
                rel="noreferrer"
              >
                <IconFacebook /> Facebook
              </a>
              <Link className="btn btn-outline" href="/products?category=Monitors">
                <IconMonitor /> Shop monitors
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
                <IconSupport size={16} /> Setup before pickup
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
              <li key={brand}>
                <Link href={brandHref(brand)}>{brand}</Link>
              </li>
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
                Hand-picked machines that we would happily use ourselves — every unit inspected
                before it ships.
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
                Every device is sourced new and sealed, with the manufacturer warranty intact and
                the serial number printed on your invoice.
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
              <h3>Set up before handover</h3>
              <p>
                We finish the Windows or FreeDOS install, run first-boot checks and add your
                software before the machine leaves the showroom.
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
                delivery and setup — laptops, monitors and all-in-ones on one invoice.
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

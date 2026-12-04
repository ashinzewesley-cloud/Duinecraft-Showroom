import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProductBySlug, getSettings, getVisibleProducts } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { whatsappHref, instagramHref, facebookHref } from "@/lib/site";
import { specChips } from "@/lib/specs";
import ProductCard, { SoftwareTile } from "@/components/ProductCard";
import { IconArrow,
  IconCheck,
  IconFacebook,
  IconInstagram,
  IconKey,
  IconShield,
  IconSupport,
  IconTruck,
  IconWhatsapp,
} from "@/components/Icons";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

const STOCK_LABEL: Record<string, string> = {
  "in-stock": "In stock — ready to ship",
  preorder: "Pre-order — arriving soon",
  "out-of-stock": "Sold out",
};

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  return { title: product.name, description: product.summary };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const [product, settings, all] = await Promise.all([
    getProductBySlug(slug),
    getSettings(),
    getVisibleProducts(),
  ]);

  if (!product) notFound();

  const currency = settings.currency;
  const highlights = specChips(product, 4);
  const related = all
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, 3);
  const wa = whatsappHref(
    settings.whatsapp,
    `Hi Duinecraft, I would like to order the ${product.name} (${formatPrice(product.price, currency)}). Is it available?`,
  );
  const mailto = `mailto:${settings.email}?subject=${encodeURIComponent(
    `Enquiry: ${product.name}`,
  )}&body=${encodeURIComponent(
    `Hi Duinecraft,\n\nI would like to know more about the ${product.name} (${formatPrice(
      product.price,
      currency,
    )}).\n\nThank you.`,
  )}`;

  return (
    <div className="container">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <Link href="/products">Showroom</Link>
        <span>/</span>
        <Link href={`/products?category=${encodeURIComponent(product.category)}`}>
          {product.category}
        </Link>
        <span>/</span>
        <span style={{ color: "var(--text)" }}>{product.name}</span>
      </nav>

      <div className="pdp">
        <div className="pdp-media">
          {product.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.image} alt={product.name} />
          ) : (
            <SoftwareTile product={product} />
          )}
        </div>

        <div className="pdp-info">
          <span className="eyebrow">
            {product.brand} · {product.category}
          </span>
          <h1>{product.name}</h1>
          <p className="pdp-summary">{product.summary}</p>

          {highlights.length ? (
            <ul className="pdp-spec-strip">
              {highlights.map((chip) => (
                <li key={chip}>{chip}</li>
              ))}
            </ul>
          ) : null}

          <div className="pdp-price">
            <span className="price">{formatPrice(product.price, currency)}</span>
            {product.compareAt ? (
              <span className="price-was">{formatPrice(product.compareAt, currency)}</span>
            ) : null}
            {product.compareAt && product.compareAt > product.price ? (
              <span className="tag accent">
                Save {formatPrice(product.compareAt - product.price, currency)}
              </span>
            ) : null}
          </div>

          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <span className="stock" data-stock={product.stock}>
              <span className="stock-dot" />
              {STOCK_LABEL[product.stock] ?? product.stock}
            </span>
            {product.badge ? <span className="tag">{product.badge}</span> : null}
          </div>

          <div className="pdp-actions">
            <a className="btn btn-primary" href={wa} target="_blank" rel="noreferrer">
              <IconWhatsapp /> Order on WhatsApp
            </a>
            <div className="pdp-actions-row">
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
              <a className="btn btn-outline" href={mailto}>
                Email an enquiry
              </a>
              <Link className="btn btn-outline" href={`/products?category=${encodeURIComponent(product.category)}`}>
                More {product.category} <IconArrow />
              </Link>
            </div>
          </div>

          <ul className="pdp-trust">
            <li>
              <IconShield size={15} /> Genuine, sealed and covered by manufacturer warranty
            </li>
            <li>
              <IconTruck size={15} /> Tracked delivery in 1–3 working days, nationwide
            </li>
            <li>
              <IconKey size={15} /> Free setup and first-run checks
            </li>
            <li>
              <IconSupport size={15} /> After-sales support on WhatsApp, not a ticket queue
            </li>
          </ul>
        </div>
      </div>

      <section className="pdp-section">
        <div className="pdp-cols">
          <div>
            <h2>About this product</h2>
            <p>{product.description || product.summary}</p>
          </div>
          {product.specs.length ? (
            <div>
              <h2>Key specifications</h2>
              <ul className="spec-list">
                {product.specs.map((spec) => (
                  <li key={spec}>{spec}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </section>

      <section className="pdp-section" style={{ paddingBottom: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--muted)", fontSize: "0.85rem" }}>
          <IconCheck size={15} />
          Buying for a team? Ask us about volume pricing and staged delivery.
        </div>
      </section>

      {related.length ? (
        <section className="section related">
          <div className="section-head">
            <div>
              <span className="eyebrow">Keep looking</span>
              <h2 className="section-title">More in {product.category}</h2>
            </div>
            <Link className="link-arrow" href={`/products?category=${encodeURIComponent(product.category)}`}>
              View all <IconArrow />
            </Link>
          </div>
          <div className="product-grid">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} currency={currency} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

import Link from "next/link";
import type { CSSProperties } from "react";
import type { Product } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { specChips } from "@/lib/specs";
import { IconArrow } from "./Icons";

const STOCK_LABEL: Record<Product["stock"], string> = {
  "in-stock": "In stock",
  preorder: "Pre-order",
  "out-of-stock": "Sold out",
};

export function SoftwareTile({ product }: { product: Product }) {
  return (
    <div className="sw-tile" style={{ "--tint": product.tint } as CSSProperties}>
      <span className="sw-kind">{product.category}</span>
      <span className="sw-brand">{product.brand || "Duinecraft"}</span>
      <span className="sw-label">{product.name}</span>
    </div>
  );
}

export default function ProductCard({
  product,
  currency,
}: {
  product: Product;
  currency: string;
}) {
  const chips = specChips(product, 3);

  return (
    <Link className="product-card" href={`/products/${product.slug}`}>
      <div className="product-media">
        {product.badge ? <span className="product-badge">{product.badge}</span> : null}
        {product.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.image} alt={product.name} loading="lazy" />
        ) : (
          <SoftwareTile product={product} />
        )}
        <span className="product-view">
          View details <IconArrow size={13} />
        </span>
      </div>
      <div className="product-body">
        <span className="product-brand">{product.brand}</span>
        <h3 className="product-name">{product.name}</h3>
        {chips.length ? (
          <ul className="product-specs">
            {chips.map((chip) => (
              <li key={chip}>{chip}</li>
            ))}
          </ul>
        ) : null}
        <div className="product-foot">
          <span className="price">{formatPrice(product.price, currency)}</span>
          {product.compareAt ? (
            <span className="price-was">{formatPrice(product.compareAt, currency)}</span>
          ) : null}
          <span className="stock" data-stock={product.stock}>
            <span className="stock-dot" />
            {STOCK_LABEL[product.stock]}
          </span>
        </div>
      </div>
    </Link>
  );
}

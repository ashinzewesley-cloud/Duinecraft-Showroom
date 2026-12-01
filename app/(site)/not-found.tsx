import Link from "next/link";
import { IconArrow } from "@/components/Icons";

export default function NotFound() {
  return (
    <section className="page-head">
      <div className="container" style={{ textAlign: "center", paddingBlock: 40 }}>
        <span className="eyebrow" style={{ justifyContent: "center" }}>
          404
        </span>
        <h1 style={{ marginTop: 16 }}>This page has left the showroom.</h1>
        <p style={{ marginInline: "auto" }}>
          The link may be out of date, or the product may no longer be listed. Everything currently
          in stock is one click away.
        </p>
        <div
          style={{
            display: "flex",
            gap: 10,
            justifyContent: "center",
            flexWrap: "wrap",
            marginTop: 26,
          }}
        >
          <Link className="btn btn-primary" href="/products">
            Browse the showroom <IconArrow />
          </Link>
          <Link className="btn btn-outline" href="/">
            Back to the homepage
          </Link>
        </div>
      </div>
    </section>
  );
}

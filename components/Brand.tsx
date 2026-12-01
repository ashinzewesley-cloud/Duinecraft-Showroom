import Link from "next/link";

export default function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="brand" aria-label="Duinecraft Showroom home">
      <span className="brand-logo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/duinecraft-logo.webp" alt="Duinecraft logo" />
      </span>
      <span className="brand-text">
        <span className="brand-name">DUINECRAFT</span>
        <span className="brand-sub">Showroom</span>
      </span>
    </Link>
  );
}

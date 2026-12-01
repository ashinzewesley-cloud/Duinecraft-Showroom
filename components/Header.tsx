import Link from "next/link";
import Brand from "./Brand";
import type { Settings } from "@/lib/types";
import { whatsappHref } from "@/lib/site";
import { IconWhatsapp } from "./Icons";

const NAV = [
  { href: "/products", label: "Showroom" },
  { href: "/products?category=Laptops", label: "Laptops" },
  { href: "/products?category=Peripherals", label: "Peripherals" },
  { href: "/products?category=Software", label: "Software" },
  { href: "/products?category=Displays", label: "Displays" },
];

export default function Header({ settings }: { settings: Settings }) {
  const wa = whatsappHref(settings.whatsapp, "Hi Duinecraft, I have a question about a product.");

  return (
    <>
      {settings.announcement ? (
        <div className="announce">
          <span>{settings.announcement}</span>
        </div>
      ) : null}
      <header className="site-header">
        <div className="container header-inner">
          <Brand />

          <nav className="nav" aria-label="Primary">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="header-actions">
            <a className="btn btn-outline btn-sm" href={wa} target="_blank" rel="noreferrer">
              <IconWhatsapp /> WhatsApp
            </a>
            <Link className="btn btn-primary btn-sm" href="/products">
              Browse store
            </Link>
          </div>

          <details className="mobile-menu">
            <summary>Menu</summary>
            <nav aria-label="Mobile">
              {NAV.map((item) => (
                <Link key={item.href} href={item.href}>
                  {item.label}
                </Link>
              ))}
              <a href={wa} target="_blank" rel="noreferrer">
                WhatsApp us
              </a>
            </nav>
          </details>
        </div>
      </header>
    </>
  );
}

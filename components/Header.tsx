import Link from "next/link";
import Brand from "./Brand";
import type { Settings } from "@/lib/types";
import { facebookHref, instagramHref, whatsappHref } from "@/lib/site";
import { IconFacebook, IconInstagram, IconWhatsapp } from "./Icons";

const NAV = [
  { href: "/products", label: "Showroom" },
  { href: "/assistant", label: "Comparer" },
  { href: "/products?category=Laptops", label: "Laptops" },
  { href: "/products?category=Desktops", label: "Desktops" },
  { href: "/products?category=Monitors", label: "Monitors" },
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
            <a
              className="btn btn-outline btn-sm social-icon-btn"
              href={instagramHref(settings.instagram)}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              title="Instagram"
            >
              <IconInstagram />
            </a>
            <a
              className="btn btn-outline btn-sm social-icon-btn"
              href={facebookHref(settings.facebook)}
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              title="Facebook"
            >
              <IconFacebook />
            </a>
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
              <Link href="/assistant">Comparer</Link>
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

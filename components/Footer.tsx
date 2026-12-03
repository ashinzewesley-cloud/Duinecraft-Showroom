import Link from "next/link";
import Brand from "./Brand";
import type { Settings } from "@/lib/types";
import { IconClock, IconMail, IconPin } from "./Icons";

export default function Footer({ settings }: { settings: Settings }) {
  return (
    <footer className="site-footer" id="contact">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Brand />
            <p>
              A technology showroom for laptops, all-in-one desktops and monitors — sold with
              warranty, set up properly, delivered nationwide.
            </p>
          </div>

          <div className="footer-col">
            <h4>Shop</h4>
            <ul>
              <li>
                <Link href="/products">All products</Link>
              </li>
              <li>
                <Link href="/products?category=Laptops">Laptops</Link>
              </li>
              <li>
                <Link href="/products?category=Desktops">Desktops</Link>
              </li>
              <li>
                <Link href="/products?category=Monitors">Monitors</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Support</h4>
            <ul>
              <li>Delivery &amp; pickup</li>
              <li>Warranty &amp; returns</li>
              <li>Setup &amp; upgrades</li>
              <li>Corporate &amp; bulk orders</li>
              <li>Trade-in enquiries</li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Visit the showroom</h4>
            <ul>
              <li style={{ display: "flex", gap: 9 }}>
                <IconPin /> {settings.address}
              </li>
              <li style={{ display: "flex", gap: 9 }}>
                <IconClock /> {settings.hours}
              </li>
              <li style={{ display: "flex", gap: 9 }}>
                <IconMail />
                <a href={`mailto:${settings.email}`}>{settings.email}</a>
              </li>
              <li>
                <a href={`tel:${settings.phone.replace(/\s/g, "")}`}>{settings.phone}</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Duinecraft Showroom. All rights reserved.</span>
          <span className="foot-note">{settings.footerNote}</span>
        </div>
      </div>
    </footer>
  );
}

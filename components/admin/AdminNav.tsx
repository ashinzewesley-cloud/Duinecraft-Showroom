"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconGrid, IconPalette, IconPlus, IconSettings, IconSoftware } from "@/components/Icons";

const LINKS = [
  { href: "/studio", label: "Overview", icon: IconGrid, exact: true },
  { href: "/studio/products", label: "Products", icon: IconSoftware, exact: false },
  { href: "/studio/products/new", label: "Add product", icon: IconPlus, exact: true },
  { href: "/studio/theme", label: "Themes", icon: IconPalette, exact: false },
  { href: "/studio/settings", label: "Store settings", icon: IconSettings, exact: false },
];

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="admin-nav" aria-label="Admin">
      <span className="admin-nav-label">Manage</span>
      {LINKS.map(({ href, label, icon: Icon, exact }) => {
        const nested = pathname === href || pathname.startsWith(`${href}/`);
        const isActive = exact
          ? pathname === href
          : nested && !(href === "/studio/products" && pathname === "/studio/products/new");
        return (
          <Link key={href} href={href} className={isActive ? "is-active" : undefined}>
            <Icon size={17} /> {label}
          </Link>
        );
      })}
    </nav>
  );
}

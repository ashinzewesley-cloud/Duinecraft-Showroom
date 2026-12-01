"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconGrid, IconPalette, IconPlus, IconSettings, IconSoftware } from "@/components/Icons";

const LINKS = [
  { href: "/admin", label: "Overview", icon: IconGrid, exact: true },
  { href: "/admin/products", label: "Products", icon: IconSoftware, exact: false },
  { href: "/admin/products/new", label: "Add product", icon: IconPlus, exact: true },
  { href: "/admin/theme", label: "Themes", icon: IconPalette, exact: false },
  { href: "/admin/settings", label: "Store settings", icon: IconSettings, exact: false },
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
          : nested && !(href === "/admin/products" && pathname === "/admin/products/new");
        return (
          <Link key={href} href={href} className={isActive ? "is-active" : undefined}>
            <Icon size={17} /> {label}
          </Link>
        );
      })}
    </nav>
  );
}

import type { Metadata } from "next";
import "./globals.css";
import { getTheme } from "@/lib/db";
import { resolveTheme, themeCss } from "@/lib/themes";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Duinecraft Showroom — Laptops, desktops & monitors",
    template: "%s · Duinecraft Showroom",
  },
  description:
    "Duinecraft Showroom: genuine HP, Dell, Lenovo, MSI and Apple laptops, all-in-one desktops and monitors, priced in naira and delivered nationwide.",
  icons: { icon: "/duinecraft-logo.webp" },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const theme = await getTheme();
  const vars = resolveTheme(theme);

  return (
    <html lang="en" data-mode={vars.mode} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap"
        />
        <style dangerouslySetInnerHTML={{ __html: `:root{${themeCss(theme)}}` }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

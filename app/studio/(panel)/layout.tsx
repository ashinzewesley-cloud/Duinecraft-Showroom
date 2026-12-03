import { redirect } from "next/navigation";
import Brand from "@/components/Brand";
import AdminNav from "@/components/admin/AdminNav";
import LogoutButton from "@/components/admin/LogoutButton";
import { isAuthenticated } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Studio · Duinecraft Showroom",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAuthenticated())) redirect("/studio/login");

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Brand href="/studio" />
        <AdminNav />
        <div className="admin-sidebar-foot">
          <a href="/" target="_blank" rel="noreferrer">
            View live showroom ↗
          </a>
          <LogoutButton />
        </div>
      </aside>
      <div className="admin-main">{children}</div>
    </div>
  );
}

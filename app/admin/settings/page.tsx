import SettingsForm from "@/components/admin/SettingsForm";
import { getSettings } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await getSettings();

  return (
    <>
      <div className="admin-topbar">
        <div>
          <h1>Store settings</h1>
          <p>Brand copy, currency and contact details used across the showroom.</p>
        </div>
      </div>
      <div className="admin-container">
        <SettingsForm settings={settings} />
      </div>
    </>
  );
}

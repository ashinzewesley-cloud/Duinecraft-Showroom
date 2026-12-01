import ThemeManager from "@/components/admin/ThemeManager";
import { getTheme } from "@/lib/db";
import { resolveTheme, themePresets } from "@/lib/themes";

export const dynamic = "force-dynamic";

export default async function AdminThemePage() {
  const theme = await getTheme();
  const resolved = resolveTheme(theme);

  return (
    <>
      <div className="admin-topbar">
        <div>
          <h1>Themes</h1>
          <p>Switch the whole showroom palette for a season, festival or campaign.</p>
        </div>
      </div>
      <div className="admin-container">
        <ThemeManager
          presets={themePresets}
          active={theme.active}
          overrides={theme.overrides}
          resolved={resolved}
        />
      </div>
    </>
  );
}

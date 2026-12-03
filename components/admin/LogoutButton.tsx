"use client";

import { useRouter } from "next/navigation";
import { IconLogout } from "@/components/Icons";

export default function LogoutButton() {
  const router = useRouter();

  return (
    <button
      type="button"
      className="btn btn-ghost btn-sm"
      style={{ justifyContent: "flex-start", paddingLeft: 0 }}
      onClick={async () => {
        await fetch("/api/logout", { method: "POST" });
        router.push("/studio/login");
        router.refresh();
      }}
    >
      <IconLogout /> Sign out
    </button>
  );
}

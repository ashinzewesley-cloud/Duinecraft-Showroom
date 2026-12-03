import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";
import { isAuthenticated } from "@/lib/auth";
import { twoFactorStatus } from "@/lib/otp";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin sign in · Duinecraft Showroom",
  robots: { index: false, follow: false },
};

export default async function LoginPage() {
  if (await isAuthenticated()) redirect("/studio");
  const status = twoFactorStatus();

  return (
    <LoginForm
      delivery={{
        channel: status.channel,
        target: status.target,
        configured: status.configured,
        devFallback: status.devFallback,
      }}
    />
  );
}

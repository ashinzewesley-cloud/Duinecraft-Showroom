import type { Metadata } from "next";
import { getSettings, getVisibleProducts } from "@/lib/db";
import CompareAssistant from "@/components/CompareAssistant";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Comparer · Duinecraft Showroom",
  description:
    "Tell us the specs you need and compare up to three systems side by side at Duinecraft Showroom.",
};

export default async function AssistantPage() {
  const [products, settings] = await Promise.all([getVisibleProducts(), getSettings()]);

  return (
    <>
      <section className="page-head">
        <div className="container">
          <span className="eyebrow">Duinecraft Comparer</span>
          <h1>Find the right machine, then compare it.</h1>
          <p>
            Describe the specs that matter to you — budget, memory, storage, screen — and we will
            bring out the closest systems from the showroom. Shortlist up to three and see them
            head to head.
          </p>
        </div>
      </section>

      <div className="container">
        <CompareAssistant products={products} currency={settings.currency} />
      </div>
    </>
  );
}

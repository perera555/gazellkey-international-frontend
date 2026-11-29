import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/site/PageHero";
import WorldTimeExplorer from "@/components/site/WorldTimeExplorer";
import { getWorldClockData } from "@/lib/world-clock";

export const metadata: Metadata = {
  title: "World time & weather",
  description:
    "Live local time, date and weather - hot, warm, mild, cold or rainy - in Sri Lanka, the Middle East, Asia, Europe, Australia and the USA.",
};

// Public page: world clocks, a climate map and the weather where we work
// and where our customers travel (cities in lib/world-clock.ts)
export default async function WorldTimePage() {
  const data = await getWorldClockData();
  return (
    <>
      <PageHero
        eyebrow="World time & weather"
        title="What time is it around the world?"
        text="Live clocks and today's weather - hot, warm, mild, cold or rainy - in the countries we work with and where our customers travel."
        image="/images/travel-sigiriya.jpg"
      />
      <section className="bg-linear-to-b from-navy-50 to-ivory-100">
        <div className="container-page py-14">
          <WorldTimeExplorer data={data} />
          <div className="mt-14 flex flex-col items-start justify-between gap-4 rounded-3xl bg-linear-to-r from-navy-950 to-navy-900 p-8 text-white sm:flex-row sm:items-center">
            <div>
              <h2 className="text-3d font-display text-2xl">Planning a trip or a call abroad?</h2>
              <p className="mt-1 text-white/70">Our team plans tours, tickets and work visas around the world.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/travel" className="btn-gold">Browse tours</Link>
              <Link href="/appointments" className="btn-glass">Talk to us</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

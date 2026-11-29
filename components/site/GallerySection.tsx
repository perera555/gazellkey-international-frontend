import Link from "next/link";
import PhotoGallery from "@/components/site/PhotoGallery";
import { apiGetBody } from "@/lib/api";
import { GalleryPhoto } from "@/lib/types";

type PlaceCount = { country: string | null; place: string | null; count: number };

// "Moments from our trips" (home page): a dark band with the countries in the
// gallery as buttons and a photo mosaic. Shows nothing when the gallery is empty.
export default async function GallerySection({
  heading = "Moments from our trips",
  text = "Photos from holidays and tours our customers took with Gazellekey.",
}: {
  heading?: string;
  text?: string;
}) {
  const result = await apiGetBody<{ data: GalleryPhoto[]; places?: PlaceCount[] }>("/api/gallery?division=TRAVEL&pageSize=10");
  if (!result.ok || result.body.data.length == 0) {
    return null;
  }

  // photos per country, most first
  const countries = new Map<string, number>();
  for (const row of result.body.places ?? []) {
    if (row.country) countries.set(row.country, (countries.get(row.country) ?? 0) + row.count);
  }
  const countryList = [...countries.entries()].sort((a, b) => b[1] - a[1]);
  const total = countryList.reduce((sum, [, count]) => sum + count, 0);

  return (
    <section className="reveal relative overflow-hidden bg-linear-to-br from-navy-950 via-navy-900 to-navy-950 py-20 text-white">
      <div className="grid-floor" aria-hidden="true" />
      <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-gold-500/10 blur-3xl" aria-hidden="true" />
      <div className="container-page relative">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Gallery</p>
            <h2 className="text-3d mt-2 font-display text-3xl sm:text-5xl">{heading}</h2>
            <p className="mt-3 max-w-2xl text-white/70">{text}</p>
          </div>
          {total > 0 ? (
            <div className="flex gap-6 text-right">
              <div>
                <p className="font-display text-4xl text-gold-400">{total}</p>
                <p className="text-xs tracking-wide text-white/60 uppercase">photos</p>
              </div>
              <div>
                <p className="font-display text-4xl text-gold-400">{countryList.length}</p>
                <p className="text-xs tracking-wide text-white/60 uppercase">{countryList.length == 1 ? "country" : "countries"}</p>
              </div>
            </div>
          ) : null}
        </div>

        {countryList.length > 0 ? (
          <ul className="mt-8 flex flex-wrap gap-2">
            {countryList.map(([country, count]) => (
              <li key={country}>
                <Link
                  href={`/gallery?country=${encodeURIComponent(country)}`}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium backdrop-blur transition hover:border-gold-400 hover:bg-gold-500 hover:text-navy-950"
                >
                  <span aria-hidden="true">📍</span>
                  {country}
                  <span className="text-xs opacity-60">{count}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-8">
          <PhotoGallery photos={result.body.data} layout="mosaic" />
        </div>

        <div className="mt-8 text-center">
          <Link href="/gallery" className="btn-gold">
            Explore the full gallery →
          </Link>
        </div>
      </div>
    </section>
  );
}

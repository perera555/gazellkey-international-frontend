import type { Metadata } from "next";
import Link from "next/link";
import EmptyState from "@/components/site/EmptyState";
import ErrorNote from "@/components/site/ErrorNote";
import PageHero from "@/components/site/PageHero";
import Pagination from "@/components/site/Pagination";
import PhotoGallery from "@/components/site/PhotoGallery";
import { apiGetBody, toQuery } from "@/lib/api";
import { param } from "@/lib/format";
import { GalleryPhoto, Pagination as PageInfo } from "@/lib/types";

export const metadata: Metadata = {
  title: "Travel gallery",
  description: "Photos from holidays and tours our customers took with Gazellekey International.",
};

type PlaceCount = { country: string | null; place: string | null; count: number };
type GalleryBody = {
  data: GalleryPhoto[];
  countries: string[];
  places?: PlaceCount[];
  years?: { year: number; count: number }[];
  pagination: PageInfo;
};
type Destination = { country: string; count: number; places: { name: string; count: number }[] };

// Country -> places tree for the side list. Older APIs send only "countries".
function destinationsOf(body: GalleryBody): Destination[] {
  if (!body.places) {
    return body.countries.map((name) => ({ country: name, count: 0, places: [] }));
  }
  const byCountry = new Map<string, Destination>();
  for (const row of body.places) {
    if (!row.country) continue;
    const entry = byCountry.get(row.country) ?? { country: row.country, count: 0, places: [] };
    entry.count += row.count;
    if (row.place) {
      entry.places.push({ name: row.place, count: row.count });
    }
    byCountry.set(row.country, entry);
  }
  return [...byCountry.values()];
}

function galleryHref(country?: string, place?: string, year?: string) {
  const query = new URLSearchParams();
  if (country) query.set("country", country);
  if (place) query.set("place", place);
  if (year) query.set("year", year);
  const text = query.toString();
  return text ? `/gallery?${text}` : "/gallery";
}

// "All years · 2024 · 2023" buttons (for the whole gallery or one country)
function YearButtons({
  years,
  active,
  country,
  place,
}: {
  years: { year: number; count: number }[];
  active?: string;
  country?: string;
  place?: string;
}) {
  if (years.length == 0) return null;
  const chip = (selected: boolean) =>
    `inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
      selected ? "bg-navy-900 text-gold-400" : "bg-white text-navy-900 ring-1 ring-navy-100 hover:bg-navy-50"
    }`;
  return (
    <nav aria-label="Filter by year" className="flex flex-wrap items-center gap-2">
      <span className="mr-1 text-xs font-semibold tracking-wide text-slate-500 uppercase">Year</span>
      <Link href={galleryHref(country, place)} className={chip(!active)} aria-current={!active ? "page" : undefined}>
        All years
      </Link>
      {years.map((row) => (
        <Link
          key={row.year}
          href={galleryHref(country, place, String(row.year))}
          className={chip(active == String(row.year))}
          aria-current={active == String(row.year) ? "page" : undefined}
        >
          {row.year} <span className="text-xs opacity-60">{row.count}</span>
        </Link>
      ))}
    </nav>
  );
}

// "Sri Lanka" -> "country-sri-lanka" (in-page link to its section)
function countryAnchor(country: string) {
  return `country-${country.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")}`;
}

function same(a: string | undefined, b: string) {
  return a?.toLowerCase() == b.toLowerCase();
}

// /gallery?country=Sri Lanka&place=Ella
export default async function GalleryPage({ searchParams }: PageProps<"/gallery">) {
  const params = await searchParams;
  const country = param(params.country);
  const place = param(params.place);
  const year = param(params.year);
  const result = await apiGetBody<GalleryBody>(
    `/api/gallery${toQuery(params, ["country", "place", "year", "pageNumber"], { division: "TRAVEL", pageSize: "30" })}`,
  );
  const destinations = result.ok ? destinationsOf(result.body) : [];
  const total = result.ok ? result.body.places?.reduce((sum, row) => sum + row.count, 0) : undefined;
  const years = result.ok ? (result.body.years ?? []) : [];

  // No filter chosen: show the gallery country by country (cover cards, then a
  // section per country). A chosen country, place or year shows all its photos.
  const showcase = result.ok && !country && !place && !year && destinations.length > 0;
  const sections = showcase
    ? await Promise.all(
        destinations.slice(0, 12).map(async (destination) => {
          const photos = await apiGetBody<GalleryBody>(
            `/api/gallery?division=TRAVEL&pageSize=6&country=${encodeURIComponent(destination.country)}`,
          );
          return { ...destination, photos: photos.ok ? photos.body.data : [] };
        }),
      )
    : [];
  const withoutCountry = showcase ? result.body.data.filter((photo) => !photo.country) : [];

  return (
    <>
      <PageHero
        eyebrow="Gallery"
        title="Moments from our trips"
        text="Tea country trains, island lagoons and city lights - a few memories from holidays planned by Gazellekey."
        image="/images/travel-sigiriya.jpg"
      />

      <section className="bg-linear-to-b from-navy-50 to-ivory-100">
        <div className="container-page py-14">
          {!result.ok ? (
            <ErrorNote message={result.message} />
          ) : showcase ? (
            <>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="eyebrow">Destinations</p>
                  <h2 className="heading-display mt-1 text-3xl sm:text-4xl">Explore by country</h2>
                </div>
                {total ? <p className="text-sm text-slate-500">{total} photos from {destinations.length} {destinations.length == 1 ? "country" : "countries"}</p> : null}
              </div>
              <div className="mt-5">
                <YearButtons years={years} />
              </div>

              <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
                {sections.map((section) => (
                  <li key={section.country}>
                    <Link
                      href={`#${countryAnchor(section.country)}`}
                      className="group relative block aspect-4/5 overflow-hidden rounded-3xl bg-navy-900 shadow-[0_24px_48px_-28px_rgba(6,11,26,0.9)] ring-1 ring-black/5"
                    >
                      {section.photos[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={section.photos[0].src}
                          alt=""
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110"
                        />
                      ) : null}
                      <span className="absolute inset-0 bg-linear-to-t from-navy-950 via-navy-950/30 to-transparent" aria-hidden="true" />
                      <span className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-5">
                        <span className="block font-display text-xl font-semibold sm:text-2xl">{section.country}</span>
                        <span className="mt-1 block text-xs text-white/75">
                          {section.count || section.photos.length} photo{(section.count || section.photos.length) == 1 ? "" : "s"}
                          {section.places.length > 0 ? ` · ${section.places.length} place${section.places.length == 1 ? "" : "s"}` : ""}
                        </span>
                      </span>
                      <span className="absolute top-3 right-3 rounded-full bg-white/15 px-2.5 py-1 text-[0.65rem] font-semibold tracking-wide text-white uppercase backdrop-blur transition group-hover:bg-gold-500 group-hover:text-navy-950">
                        View
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>

              {sections.map((section) => (
                <section key={section.country} id={countryAnchor(section.country)} className="mt-16 scroll-mt-28">
                  <div className="flex flex-wrap items-end justify-between gap-4 border-b border-navy-100 pb-4">
                    <div className="min-w-0">
                      <p className="eyebrow">{section.count || section.photos.length} photos</p>
                      <h2 className="heading-display mt-1 text-3xl">{section.country}</h2>
                      {section.places.length > 0 ? (
                        <ul className="mt-3 flex flex-wrap gap-2">
                          {section.places.map((item) => (
                            <li key={item.name}>
                              <Link
                                href={galleryHref(section.country, item.name)}
                                className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-medium text-navy-900 ring-1 ring-navy-100 transition hover:bg-navy-900 hover:text-gold-400"
                              >
                                {item.name}
                                <span className="opacity-60">{item.count}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                    <Link href={galleryHref(section.country)} className="btn-navy btn-sm shrink-0">
                      View all {section.country} photos →
                    </Link>
                  </div>
                  <div className="mt-6">
                    <PhotoGallery photos={section.photos} layout="mosaic" />
                  </div>
                </section>
              ))}

              {withoutCountry.length > 0 ? (
                <section className="mt-16">
                  <h2 className="heading-display border-b border-navy-100 pb-4 text-3xl">More moments</h2>
                  <div className="mt-6">
                    <PhotoGallery photos={withoutCountry} layout="masonry" />
                  </div>
                </section>
              ) : null}
            </>
          ) : (
            <div className={destinations.length > 0 ? "grid gap-8 lg:grid-cols-[260px_1fr]" : ""}>
              {destinations.length > 0 ? (
                <aside className="lg:sticky lg:top-28 lg:self-start">
                  <div className="card p-4">
                    <p className="eyebrow px-2">Countries & places</p>
                    <nav aria-label="Filter by destination" className="mt-3 max-h-80 overflow-y-auto lg:max-h-[calc(100vh-14rem)]">
                      <DestinationLink href="/gallery" label="All places" count={total} active={!country && !place} />
                      <ul className="mt-1 space-y-1">
                        {destinations.map((destination) => {
                          const countryActive = same(country, destination.country);
                          return (
                            <li key={destination.country}>
                              <DestinationLink
                                href={galleryHref(destination.country)}
                                label={destination.country}
                                count={destination.count || undefined}
                                active={countryActive && !place}
                                strong
                              />
                              {destination.places.length > 0 ? (
                                <ul className="mt-0.5 mb-2 ml-3 border-l border-slate-200 pl-2">
                                  {destination.places.map((item) => (
                                    <li key={item.name}>
                                      <DestinationLink
                                        href={galleryHref(destination.country, item.name)}
                                        label={item.name}
                                        count={item.count}
                                        active={countryActive && same(place, item.name)}
                                        pin
                                      />
                                    </li>
                                  ))}
                                </ul>
                              ) : null}
                            </li>
                          );
                        })}
                      </ul>
                    </nav>
                  </div>
                </aside>
              ) : null}

              <div className="min-w-0">
                {country || place || year ? (
                  <div className="mb-6 flex flex-wrap items-center gap-3">
                    <h2 className="text-xl font-bold tracking-tight text-navy-950">
                      {[place, country].filter(Boolean).join(", ") || "All countries"}
                      {year ? ` · ${year}` : ""}
                    </h2>
                    <span className="text-sm text-slate-500">
                      {result.body.pagination.totalCount} photo{result.body.pagination.totalCount == 1 ? "" : "s"}
                    </span>
                    <Link href="/gallery" className="text-sm font-medium text-gold-500 hover:text-gold-600">
                      Clear filter ✕
                    </Link>
                  </div>
                ) : null}
                {years.length > 0 ? (
                  <div className="mb-6">
                    <YearButtons years={years} active={year} country={country} place={place} />
                  </div>
                ) : null}

                {result.body.data.length == 0 ? (
                  <EmptyState title="No photos here yet" text="Our team adds new trip photos regularly." />
                ) : (
                  <PhotoGallery photos={result.body.data} layout="masonry" />
                )}
                <Pagination pagination={result.body.pagination} basePath="/gallery" searchParams={params} />
              </div>
            </div>
          )}

          <div className="mt-14 flex flex-col items-start justify-between gap-4 rounded-3xl bg-linear-to-r from-navy-950 to-navy-900 p-8 text-white sm:flex-row sm:items-center">
            <div>
              <h2 className="text-3d font-display text-2xl">Your trip could be next</h2>
              <p className="mt-1 text-white/70">Tell us where you want to go and we will plan it for you.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/travel" className="btn-gold">Browse tours</Link>
              <Link href="/appointments?division=TRAVEL" className="btn-glass">Talk to us</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function DestinationLink({
  href,
  label,
  count,
  active,
  strong = false,
  pin = false,
}: {
  href: string;
  label: string;
  count?: number;
  active: boolean;
  strong?: boolean;
  pin?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition ${
        active ? "bg-navy-900 text-gold-400" : "text-slate-600 hover:bg-navy-50 hover:text-navy-950"
      } ${strong ? "font-semibold" : ""}`}
    >
      {pin ? (
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="shrink-0 opacity-70" aria-hidden="true">
          <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
          <circle cx="12" cy="9.5" r="2.5" />
        </svg>
      ) : null}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {count != null ? (
        <span className={`text-xs ${active ? "text-gold-400/80" : "text-slate-400"}`}>{count}</span>
      ) : null}
    </Link>
  );
}

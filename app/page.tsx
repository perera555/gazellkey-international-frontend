import BannerSlider from "@/components/ads/BannerSlider";
import { getBanners } from "@/lib/banners";
import { Suspense } from "react";
import WishCards from "@/components/site/WishCards";
import Image from "next/image";
import Link from "next/link";
import BusinessShowcase from "@/components/site/BusinessShowcase";
import GallerySection from "@/components/site/GallerySection";
import StaffTripsBand from "@/components/site/StaffTripsBand";
import HomeSpotlight, { WhyGazellekey } from "@/components/site/HomeSpotlight";
import { apiGetBodyPublic } from "@/lib/api";
import HeroSearch from "@/components/site/HeroSearch";
import PersonalitiesBand from "@/components/stories/PersonalitiesBand";
import SuccessStoriesBand from "@/components/stories/SuccessStoriesBand";
import ReviewsBand from "@/components/site/ReviewsBand";
import WorldClockBox from "@/components/site/WorldClockBox";
import WorldTimeStrip from "@/components/site/WorldTimeStrip";
import { getWorldClockData } from "@/lib/world-clock";
import ItemCard from "@/components/site/ItemCard";
import PhotoTile from "@/components/site/PhotoTile";
import { apiGetPublic } from "@/lib/api";
import { mergePlaces, TravelPlaces } from "@/lib/places";
import { DIVISIONS, labelOf, EVENT_TYPES, GEM_CHIPS } from "@/lib/divisions";
import { formatDateRange, priceLabel } from "@/lib/format";
import { CATEGORY_IMAGES, DESTINATIONS, fallbackImage, homeHeroOfDay } from "@/lib/media";
import { EventItem, GemItem, Tour } from "@/lib/types";
import { fill } from "@/lib/i18n";
import { getDictionary } from "@/lib/i18n-server";
import { PAGE_WORDS } from "@/lib/i18n-pages";

type ContentBlock = { key: string; title: string; body: { text?: string } | null };

// Trade tiles: Sri Lankan exports first, then what we import
const TRADE_TILES = [
  { category: "TEA", title: "Ceylon Tea", text: "Export product", href: "/export?category=TEA" },
  { category: "SPICES", title: "Spices & Cinnamon", text: "Export product", href: "/export?category=SPICES" },
  { category: "COFFEE", title: "Coffee", text: "Export product", href: "/export?category=COFFEE" },
  { category: "FRUITS_VEGETABLES", title: "Fruits & Vegetables", text: "Export product", href: "/export?category=FRUITS_VEGETABLES" },
  { category: "ELECTRICAL_ITEMS", title: "Electronics", text: "Import product", href: "/import?category=ELECTRICAL_ITEMS" },
  { category: "HEAVY_MACHINERY", title: "Machinery", text: "Import product", href: "/vehicles?listingType=HEAVY_MACHINERY" },
];

export default async function HomePage() {
  // Hero text is editable by staff (content key "home.hero"); fall back to the default
  const [{ lang }, hero, events, tours, gems, places] = await Promise.all([
    getDictionary(),
    apiGetPublic<ContentBlock>("/api/content/home.hero"),
    // status=PUBLISHED: signed-in staff would otherwise also get drafts
    apiGetPublic<EventItem[]>("/api/events?pageSize=3&status=PUBLISHED"),
    apiGetPublic<Tour[]>("/api/travel/tours?pageSize=3&status=PUBLISHED"),
    apiGetPublic<GemItem[]>("/api/gems?pageSize=4&status=PUBLISHED"),
    apiGetPublic<TravelPlaces>("/api/travel/places"), // country -> place lists for the search
  ]);
  // live numbers for the spotlight band
  const [openJobs, fertilizer, worldClock, homeBanners, backgrounds] = await Promise.all([
    apiGetPublic<{ country: string }[]>("/api/jobs/vacancies?view=public&pageSize=100"),
    apiGetBodyPublic<{ data: { price: number; currency: string }[] }>("/api/shop/catalogue?category=Fertilizer&sort=price-asc&pageSize=1"),
    getWorldClockData(), // live clocks + weather band under the hero
    getBanners("HOME_SLIDER"), // offers and ads from the admin
    getBanners("HOME_BACKGROUND", 50), // photos for the hero, one a day
  ]);
  const heroPhoto = homeHeroOfDay(backgrounds.flatMap((photo) => photo.image || []));
  const jobList = openJobs.ok ? openJobs.data : [];
  const fertilizerPrice = fertilizer.ok ? (fertilizer.body.data[0] ?? null) : null;

  const w = PAGE_WORDS[lang].home;
  // staff can edit the English hero text in the admin; other languages use ours
  const heroTitle = lang == "en" && hero.ok ? hero.data.title : w.heroTitle;
  const heroText = lang == "en" && hero.ok && typeof hero.data.body?.text == "string" ? hero.data.body.text : w.heroText;

  return (
    <>
      {/* Hero: photo of the day, title and the tabbed search panel */}
      <section className="relative isolate overflow-hidden bg-navy-950 text-white">
        <Image
          src={heroPhoto}
          // uploaded photos were made web-size in the admin; only our own files go through the optimizer
          unoptimized={!heroPhoto.startsWith("/images/")}
          alt=""
          fill
          preload
          sizes="100vw"
          className="-z-20 animate-hero-zoom object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-navy-950/95 via-navy-950/80 to-navy-950/55" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-linear-to-t from-navy-950 to-transparent" />
        <div className="grid-floor -z-10" aria-hidden="true" />

        <div className="container-page relative pt-20 pb-20 sm:pt-28">
          {/* small world clock box (wide screens; the strip below covers phones) */}
          <div className="absolute top-10 right-4 z-10 hidden xl:block">
            <WorldClockBox data={worldClock} />
          </div>
          <p className="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-gold-500/5 px-4 py-1.5 text-xs font-semibold tracking-[0.25em] text-gold-400 uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-gold-400" aria-hidden="true" />
            Gazellekey International
          </p>
          <h1 className="text-3d mt-6 max-w-3xl text-4xl leading-[1.05] sm:text-6xl lg:text-7xl">
            {heroTitle}
          </h1>
          <p className="mt-6 max-w-xl text-lg text-white/70">{heroText}</p>
          <div className="mt-12 sm:mt-16">
            <HeroSearch
              tourPlaces={mergePlaces(places.ok ? places.data.tours : [], "tours")}
              hotelPlaces={mergePlaces(places.ok ? places.data.hotels : [], "hotels")}
            />
          </div>
        </div>
      </section>

      {/* today's greeting card (New Year, Poya, Tamil festivals); the page does not wait for it */}
      <Suspense fallback={null}>
        <WishCards />
      </Suspense>

      {/* Offers and paid ads from the admin (Ads & banners > Home page slider) */}
      <BannerSlider banners={homeBanners} />

      {/* every section below has a gold line above it (globals.css .home-sections) */}
      <div className="home-sections">
      {/* Row: What we do | Why Gazellekey + One team, one simple process
          (both explain how we work; side by side on wide screens) */}
      <section className="stage-3d py-16">
        <div className="container-page grid items-start gap-10 lg:grid-cols-[1fr_auto_1fr] lg:gap-12">
          <BusinessShowcase lang={lang} half />
          <SplitLine />
          <div className="space-y-12">
            <WhyGazellekey lang={lang} />
            <div>
              <h2 className="heading-display text-3xl sm:text-4xl">{w.processTitle}</h2>
              <ol className="mt-8 space-y-4">
                {w.process.map(([title, text], index) => (
                  <li key={title} className="card-3d flex items-start gap-4 p-5">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-navy-900 text-lg font-bold text-gold-400">
                      {index + 1}
                    </span>
                    <span>
                      <span className="block text-lg font-semibold tracking-tight text-navy-950">{title}</span>
                      <span className="mt-1 block text-sm text-slate-600">{text}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Main businesses: work visa + fertilizer (full width) */}
      <HomeSpotlight
        lang={lang}
        jobs={jobList.length}
        countries={new Set(jobList.map((job) => job.country)).size}
        fertilizer={fertilizerPrice ? { price: Number(fertilizerPrice.price), currency: fertilizerPrice.currency } : null}
        withWhy={false}
      />

      {/* Well-known personalities who got their visa with us */}
      <PersonalitiesBand lang={lang} />

      {/* Tours (full width), then "Track everything in one place" */}
      <section className="reveal container-page py-16">
        <div className="min-w-0">
        <SectionHeading
          title={tours.ok && tours.data.length > 0 ? w.popularTours : w.popularDestinations}
          text={w.toursText}
          viewAll={w.viewAll}
          href="/travel"
        />
        {tours.ok && tours.data.length > 0 ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {tours.data.slice(0, 3).map((tour) => (
              <ItemCard
                key={tour.id}
                href={`/travel/${tour.slug}`}
                color={DIVISIONS.TRAVEL.color}
                image={tour.images[0]}
                fallbackImage={fallbackImage("TRAVEL")}
                eyebrow={tour.destination}
                title={tour.title}
                details={[fill(w.days, { count: tour.durationDays })]}
                price={priceLabel(tour)}
              />
            ))}
          </div>
        ) : null}
        <div className="mt-5 grid grid-cols-2 gap-5 lg:grid-cols-4">
          {DESTINATIONS.map((place) => (
            <PhotoTile key={place.name} href={place.href} image={place.image} title={place.name} text={place.text} />
          ))}
        </div>
        </div>

        {/* Free member card: sign up (light card with a gold corner shape) */}
        <div className="relative mt-10 overflow-hidden rounded-[1.75rem] border border-white bg-linear-to-br from-white via-sky-50 to-amber-50 px-7 py-10 shadow-[0_30px_60px_-35px_rgba(6,11,26,0.45)] ring-1 ring-slate-200/70 sm:px-14 sm:py-14">
          <div
            aria-hidden="true"
            className="absolute -right-10 -top-12 h-40 w-40 rotate-45 rounded-[2.25rem] bg-linear-to-br from-gold-400 to-gold-600 shadow-[0_20px_40px_-15px_rgba(160,120,20,0.6)] sm:-right-8 sm:-top-14 sm:h-52 sm:w-52"
          />
          <div className="relative max-w-2xl">
            <h2 className="heading-display text-4xl leading-[1.05] font-extrabold text-navy-950 sm:text-5xl">{w.trackTitle}</h2>
            <p className="mt-4 text-lg text-slate-600">{w.trackText}</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/register"
                className="rounded-2xl bg-linear-to-b from-navy-700 to-navy-900 px-6 py-3.5 font-semibold text-white shadow-[0_6px_0_0_rgba(6,11,26,0.85),0_18px_30px_-10px_rgba(30,64,175,0.6)] transition hover:-translate-y-0.5"
              >
                {w.createAccount}
              </Link>
              <Link
                href="/appointments"
                className="rounded-2xl bg-white px-6 py-3.5 font-semibold text-navy-900 shadow-[0_4px_0_0_rgba(203,213,225,1)] ring-1 ring-slate-200 transition hover:-translate-y-0.5"
              >
                {w.bookAppointment}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Highlight: customers who got their work visa with us */}
      <SuccessStoriesBand />

      {/* Complement / Recommendations: every review, moving (the only reviews section) */}
      <ReviewsBand lang={lang} />

      {/* Moments from our trips (moving gallery) */}
      <GallerySection />

      {/* Staff trips abroad + director's visits (/staff-trips) */}
      <StaffTripsBand lang={lang} />

      {/* Gems */}
      <section className="reveal relative overflow-hidden bg-linear-to-br from-navy-900 to-navy-950 py-24 text-white">
        <div className="grid-floor" aria-hidden="true" />
        <div className="container-page relative grid items-center gap-12 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <p className="eyebrow">{w.gemsEyebrow}</p>
            <h2 className="text-3d mt-4 text-4xl sm:text-5xl">{w.gemsTitle}</h2>
            <p className="mt-4 text-white/70">{w.gemsText}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {GEM_CHIPS.map((chip) => (
                <Link
                  key={chip.href}
                  href={chip.href}
                  className="rounded-full border border-gold-500/40 px-4 py-1.5 text-sm font-medium text-gold-400 transition hover:border-gold-400 hover:bg-gold-500/10"
                >
                  {chip.label}
                </Link>
              ))}
            </div>
            <Link href="/gems" className="btn-gold mt-8">{w.viewCollection}</Link>
          </div>
          {gems.ok && gems.data.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2">
              {gems.data.slice(0, 4).map((item) => (
                <ItemCard
                  key={item.id}
                  href={`/gems/${encodeURIComponent(item.sku)}`}
                  color={DIVISIONS.GEMS.color}
                  image={item.images[0]}
                  fallbackImage={fallbackImage("GEMS", item.itemType)}
                  title={item.name}
                  details={[item.origin, item.weight ? `${Number(item.weight)} ${item.weightUnit}` : null]}
                  price={priceLabel(item)}
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-5">
              <PhotoTile href="/gems?itemType=GEMSTONE" image="/images/gems-rough-ruby.jpg" title={w.gemstones} text={w.gemstonesText} tall />
              <PhotoTile href="/gems?itemType=JEWELLERY" image="/images/gems-pink-sapphire.jpg" title={w.jewellery} text={w.jewelleryText} tall />
            </div>
          )}
        </div>
      </section>

      {/* Trade */}
      <section className="reveal container-page py-20">
        <SectionHeading
          title={w.tradeTitle}
          text={w.tradeText}
          viewAll={w.viewAll}
          href="/export"
        />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {TRADE_TILES.map((tile, index) => (
            <PhotoTile key={tile.title} href={tile.href} image={CATEGORY_IMAGES[tile.category]} title={w.trade[index].title} text={w.trade[index].text} />
          ))}
        </div>
      </section>

      {events.ok && events.data.length > 0 ? (
        <section className="reveal border-y border-slate-200 bg-navy-50 py-20">
          <div className="container-page">
            <SectionHeading title={w.upcomingEvents} href="/events" viewAll={w.viewAll} />
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {events.data.map((event) => (
                <ItemCard
                  key={event.id}
                  href={`/events/${event.slug}`}
                  color={DIVISIONS.EVENTS.color}
                  image={event.images[0]}
                  fallbackImage={fallbackImage("EVENTS", event.eventType)}
                  eyebrow={labelOf(EVENT_TYPES, event.eventType)}
                  title={event.name}
                  details={[formatDateRange(event.startDate, event.endDate), event.city ?? event.venue]}
                />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Live world clocks and weather (full page: /world-time) */}
      <WorldTimeStrip data={worldClock} />
      </div>
    </>
  );
}

// The soft gold line between two side-by-side sections: down the middle on
// wide screens, across between them on phones (where they stack)
function SplitLine() {
  return (
    <div
      aria-hidden="true"
      className="h-px w-full bg-linear-to-r from-transparent via-gold-400/70 to-transparent lg:h-auto lg:w-px lg:self-stretch lg:bg-linear-to-b"
    />
  );
}

function SectionHeading({ title, text, href, viewAll }: { title: string; text?: string; href: string; viewAll: string }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <h2 className="heading-display text-3xl sm:text-4xl">{title}</h2>
        {text ? <p className="mt-3 max-w-2xl text-slate-500">{text}</p> : null}
      </div>
      <Link href={href} className="btn-outline btn-sm shrink-0">{viewAll}</Link>
    </div>
  );
}

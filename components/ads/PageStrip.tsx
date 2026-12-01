import { getBanners, isExternal } from "@/lib/banners";

// Ad strip above the footer on every page (admin: Ads & banners > "Ad strip").
// Shows one banner, a different one on each visit when there are several.
export default async function PageStrip() {
  const banners = await getBanners("PAGE_STRIP");
  if (banners.length == 0) {
    return null;
  }
  const banner = banners[Math.floor(Math.random() * banners.length)];
  const external = banner.linkUrl ? isExternal(banner.linkUrl) : false;

  return (
    <aside aria-label={banner.sponsor ? "Advertisement" : "Offer"} className="container-page py-8 print:hidden">
      <div className="relative flex min-h-36 items-center overflow-hidden rounded-3xl bg-linear-to-r from-navy-900 to-navy-950 text-white shadow-[0_24px_48px_-28px_rgba(6,11,26,0.8)]">
        {banner.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={banner.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        ) : null}
        <div className="absolute inset-0 bg-linear-to-r from-navy-950/90 via-navy-950/60 to-navy-950/20" />
        <div className="relative flex w-full flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="max-w-2xl">
            <p className="text-[0.65rem] font-semibold tracking-[0.2em] text-gold-400 uppercase">
              {banner.sponsor ? `Sponsored · ${banner.sponsor}` : "Special offer"}
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl">{banner.title}</h2>
            {banner.text ? <p className="mt-1 text-white/80">{banner.text}</p> : null}
          </div>
          {banner.linkUrl ? (
            <a
              href={banner.linkUrl}
              target={external ? "_blank" : undefined}
              rel={external ? "noopener sponsored" : undefined}
              className="btn-gold shrink-0"
            >
              {banner.buttonText || "See more"} →
            </a>
          ) : null}
        </div>
      </div>
    </aside>
  );
}

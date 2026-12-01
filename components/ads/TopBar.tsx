import { getBanners, isExternal } from "@/lib/banners";

// Announcement bar at the very top of every page (admin: Ads & banners >
// "Announcement bar"). Shows the first one; nothing when there is none.
export default async function TopBar() {
  const [banner] = await getBanners("TOP_BAR");
  if (!banner) {
    return null;
  }
  const external = banner.linkUrl ? isExternal(banner.linkUrl) : false;
  return (
    <div className="bg-linear-to-r from-navy-950 via-navy-900 to-navy-950 px-4 py-2 text-center text-sm text-white print:hidden">
      {banner.sponsor ? <span className="mr-2 rounded bg-white/15 px-1.5 py-0.5 text-[0.65rem] tracking-wide uppercase">Sponsored</span> : null}
      <span className="font-semibold text-gold-400">{banner.title}</span>
      {banner.text ? <span className="ml-2 text-white/80">{banner.text}</span> : null}
      {banner.linkUrl ? (
        <a
          href={banner.linkUrl}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener sponsored" : undefined}
          className="ml-3 inline-flex rounded-full bg-gold-500 px-3 py-0.5 text-xs font-bold text-navy-950 hover:bg-gold-400"
        >
          {banner.buttonText || "See more"} →
        </a>
      ) : null}
    </div>
  );
}

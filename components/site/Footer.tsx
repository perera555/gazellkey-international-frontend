import Link from "next/link";
import { DIVISION_LIST } from "@/lib/divisions";
import { ADMIN_URL, getSessionUser } from "@/lib/session";
import Logo from "@/components/site/Logo";
import SocialIcon from "@/components/site/SocialIcon";
import ContactLines from "@/components/site/ContactLines";
import { SOCIAL_LABELS, socialProfiles } from "@/lib/social";
import { Lang } from "@/lib/i18n";
import { apiGet } from "@/lib/api";
import CookieSettingsButton from "@/components/legal/CookieSettingsButton";
import { FOOTER_POLICIES, POLICY_TITLES } from "@/lib/policies";

// Link to our previous website. Management shows or hides it in the admin
// (Website > Show / hide on website); hidden = not on the website at all.
type SwitchBlock = { status: string; body: { url?: unknown } | null };
async function previousSiteUrl() {
  const result = await apiGet<SwitchBlock>("/api/content/footer.previous-site");
  if (!result.ok || result.data.status != "PUBLISHED") return null; // staff also get drafts, so check
  const url = result.data.body?.url;
  return typeof url == "string" && /^https?:\/\//.test(url) ? url : null;
}

const PREVIOUS_SITE: Record<Lang, string> = {
  en: "Our previous website",
  si: "අපගේ පෙර වෙබ් අඩවිය",
  ta: "எங்கள் முந்தைய இணையதளம்",
  es: "Nuestro sitio web anterior",
};
import { getDictionary } from "@/lib/i18n-server";
import { PAGE_WORDS } from "@/lib/i18n-pages";
import { NAV_WORDS } from "@/lib/i18n-nav";

// A compact footer: logo, social and enquiry button on one line; the hotline,
// email and office as three cards; the divisions and pages as short rows.
export default async function Footer() {
  const [user, { lang }, previousSite] = await Promise.all([getSessionUser(), getDictionary(), previousSiteUrl()]);
  const profiles = socialProfiles();
  const w = PAGE_WORDS[lang].footer;
  const names = PAGE_WORDS[lang].divisionNames;

  const pages = [
    { href: "/about", label: w.aboutUs },
    { href: "/appointments", label: w.bookAppointment },
    { href: "/gallery", label: w.gallery },
    { href: "/reviews", label: w.reviews },
    { href: "/branches", label: NAV_WORDS[lang].branches },
    { href: "/partners", label: NAV_WORDS[lang].partners },
    { href: "/staff-trips", label: NAV_WORDS[lang].staffTrips },
    { href: "/guide", label: w.guide },
    ...(user
      ? [{ href: "/account", label: w.myAccount }]
      : [
          { href: "/login", label: w.signIn },
          { href: "/register", label: w.createAccount },
        ]),
  ];
  const link = "rounded-full px-2.5 py-1 text-[0.85rem] text-white/70 transition hover:bg-white/10 hover:text-gold-400";

  return (
    <footer className="relative overflow-hidden bg-linear-to-b from-navy-900 to-navy-950 text-white/65 print:hidden">
      {/* gold edge and a soft glow from the logo colours */}
      <span className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-gold-500/70 to-transparent" aria-hidden="true" />
      <span
        className="pointer-events-none absolute -top-40 right-[-10%] h-96 w-96 rounded-full opacity-20 blur-3xl"
        style={{ background: "radial-gradient(circle, #fdb71a, #ee6523 60%, transparent 70%)" }}
        aria-hidden="true"
      />

      <div className="container-page relative py-8">
        {/* logo, social icons, enquiry */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Logo light />
          <div className="flex flex-wrap items-center gap-3">
            {profiles.length > 0 ? (
              <ul className="flex gap-2" aria-label={w.followUs}>
                {profiles.map((profile) => (
                  <li key={profile.network}>
                    <a
                      href={profile.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Gazellekey on ${SOCIAL_LABELS[profile.network]}`}
                      title={SOCIAL_LABELS[profile.network]}
                      className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-white/5 text-white/80 transition hover:-translate-y-0.5 hover:border-gold-400 hover:bg-gold-500 hover:text-navy-950"
                    >
                      <SocialIcon network={profile.network} className="h-4.5 w-4.5" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
            <Link href="/contact" className="btn-gold btn-sm">{w.sendEnquiry} →</Link>
          </div>
        </div>

        {/* hotline, email, office */}
        <div className="mt-6">
          <ContactLines lang={lang} dark cards />
        </div>

        {/* divisions and pages, one short row each */}
        {/* (phones: these pages are in the ☰ menu, so the footer stays short) */}
        <nav className="mt-6 hidden space-y-1 border-t border-white/10 pt-4 sm:block" aria-label={w.company}>
          <div className="flex flex-wrap items-center gap-x-0.5">
            <h3 className="eyebrow mr-2 w-full sm:w-auto">{w.divisions}</h3>
            {DIVISION_LIST.map((division) => (
              <Link key={division.key} href={division.href} className={link}>{names[division.key]}</Link>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-x-0.5">
            <h3 className="eyebrow mr-2 w-full sm:w-auto">{w.company}</h3>
            {pages.map((page) => (
              <Link key={page.href} href={page.href} className={link}>{page.label}</Link>
            ))}
          </div>
        </nav>

        {/* policies: on every screen size (phones too), as customers must find them */}
        <nav className="mt-4 flex flex-wrap items-center gap-x-0.5 border-t border-white/10 pt-4 sm:mt-1 sm:border-0 sm:pt-0" aria-label="Policies">
          <h3 className="eyebrow mr-2 w-full sm:w-auto">Policies</h3>
          {FOOTER_POLICIES.map((slug) => (
            <Link key={slug} href={`/policies/${slug}`} className={link}>
              {POLICY_TITLES[slug].replace(/ Policy$/, "").replace(" and Dispute Resolution", "")}
            </Link>
          ))}
          <Link href="/policies" className={`${link} font-semibold text-gold-400`}>All policies →</Link>
          <CookieSettingsButton className={link} />
        </nav>
      </div>

      <div className="relative border-t border-white/5">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-4 text-xs text-white/45 sm:flex-row">
          <p>© {new Date().getFullYear()} Gazellekey International (Pvt) Ltd. {w.rights}</p>
          {previousSite ? (
            <a href={previousSite} target="_blank" rel="noopener noreferrer" className="hover:text-gold-400">
              {PREVIOUS_SITE[lang]}: <span className="font-medium text-white/70">{previousSite.replace(/^https?:\/\//, "").replace(/\/$/, "")}</span> ↗
            </a>
          ) : null}
          {/* Staff sign in to the separate admin portal */}
          <a href={ADMIN_URL} className="inline-flex items-center gap-1.5 hover:text-gold-400">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="5" y="11" width="14" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
            {w.staffPortal}
          </a>
        </div>
      </div>
    </footer>
  );
}

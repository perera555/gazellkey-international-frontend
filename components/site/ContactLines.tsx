import { Lang } from "@/lib/i18n";
import { COMPANY } from "@/lib/social";

// The company's hotline, email and office (lib/social.ts), for the footer
// (dark) and the Contact page (light). Empty details are left out.
const WORDS: Record<Lang, { hotline: string; email: string; office: string; map: string }> = {
  en: { hotline: "24 × 7 hotline", email: "Email", office: "Office", map: "Open in Google Maps" },
  si: { hotline: "පැය 24 × දින 7 දුරකථනය", email: "විද්‍යුත් තැපෑල", office: "කාර්යාලය", map: "Google Maps හි බලන්න" },
  ta: { hotline: "24 × 7 அழைப்பு எண்", email: "மின்னஞ்சல்", office: "அலுவலகம்", map: "Google Maps இல் திறக்க" },
  es: { hotline: "Línea 24 × 7", email: "Correo", office: "Oficina", map: "Abrir en Google Maps" },
};

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

const PHONE = "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z";
const MAIL = "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm18 2-10 7L2 6";
const PIN = "M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12zm0-9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z";

export default function ContactLines({ lang, dark = false, cards = false }: { lang: Lang; dark?: boolean; cards?: boolean }) {
  const w = WORDS[lang];
  const label = dark ? "text-white/45" : "text-slate-500";
  const value = dark ? "text-white hover:text-gold-400" : "text-navy-900 hover:text-gold-600";
  const icon = dark ? "bg-white/5 text-gold-400 ring-1 ring-white/10" : "icon-3d text-white";
  const address = [COMPANY.streetAddress, COMPANY.city].filter(Boolean).join(", ");
  const rows = [
    COMPANY.phone ? { key: "phone", label: w.hotline, text: COMPANY.phone, href: `tel:${COMPANY.phone.replace(/\s+/g, "")}`, path: PHONE } : null,
    COMPANY.email ? { key: "email", label: w.email, text: COMPANY.email, href: `mailto:${COMPANY.email}`, path: MAIL } : null,
    address ? { key: "office", label: w.office, text: address, href: COMPANY.mapUrl || null, path: PIN } : null,
  ].filter((row) => row != null);
  if (rows.length == 0) {
    return null;
  }
  return (
    <ul className={cards ? "grid gap-3 text-sm sm:grid-cols-3" : "space-y-4 text-sm"}>
      {rows.map((row) => (
        <li
          key={row.key}
          className={
            cards
              ? "flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 backdrop-blur transition hover:-translate-y-0.5 hover:border-gold-400/50 hover:bg-white/[0.07]"
              : "flex items-start gap-3"
          }
        >
          <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${icon}`} style={dark ? undefined : ({ "--tone": "#0b1530" } as React.CSSProperties)}>
            <Icon path={row.path} />
          </span>
          <span className="min-w-0">
            <span className={`block text-xs ${label}`}>{row.label}</span>
            {row.href ? (
              <a href={row.href} target={row.key == "office" ? "_blank" : undefined} rel={row.key == "office" ? "noopener noreferrer" : undefined} className={`font-medium break-words transition ${value}`}>
                {row.text}
              </a>
            ) : (
              <span className={`font-medium ${dark ? "text-white" : "text-navy-900"}`}>{row.text}</span>
            )}
            {row.key == "office" && row.href && !cards ? <span className={`mt-0.5 block text-xs ${label}`}>{w.map} ↗</span> : null}
          </span>
        </li>
      ))}
    </ul>
  );
}

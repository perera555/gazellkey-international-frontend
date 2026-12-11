import { Lang } from "@/lib/i18n";
import { COMPANY } from "@/lib/social";
import ExternalEmbed from "@/components/legal/ExternalEmbed";

// "Find our office": a Google map of the Kottawa office (no key needed) and
// a button that opens directions in Google Maps (phones open the Maps app).
const WORDS: Record<Lang, { title: string; directions: string }> = {
  en: { title: "Find our office", directions: "Get directions" },
  si: { title: "අපේ කාර්යාලය සොයන්න", directions: "මාර්ගය බලන්න" },
  ta: { title: "எங்கள் அலுவலகத்தைக் கண்டறியுங்கள்", directions: "வழி காட்டு" },
  es: { title: "Encuentre nuestra oficina", directions: "Cómo llegar" },
};

export default function OfficeMap({ lang }: { lang: Lang }) {
  const address = [COMPANY.streetAddress, COMPANY.city, "Sri Lanka"].filter(Boolean).join(", ");
  if (!COMPANY.streetAddress) return null;
  const w = WORDS[lang];
  const query = encodeURIComponent(`Gazelle Key Travels, ${address}`);

  return (
    <div className="card-3d overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div>
          <h2 className="font-semibold text-navy-950">📍 {w.title}</h2>
          <p className="mt-0.5 text-sm text-slate-600">{address}</p>
        </div>
        <a href={COMPANY.mapUrl || `https://www.google.com/maps/search/?api=1&query=${query}`} target="_blank" rel="noopener noreferrer" className="btn-gold btn-sm">
          {w.directions} ↗
        </a>
      </div>
      <ExternalEmbed provider="Google Maps" openUrl={COMPANY.mapUrl || `https://www.google.com/maps/search/?api=1&query=${query}`} className="h-72 sm:h-80">
        <iframe
          title={w.title}
          src={`https://www.google.com/maps?q=${query}&z=16&output=embed`}
          className="block h-72 w-full border-0 sm:h-80"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </ExternalEmbed>
    </div>
  );
}

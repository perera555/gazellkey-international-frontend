import Link from "next/link";
import Tilt from "@/components/site/Tilt";
import { apiGet } from "@/lib/api";
import { Lang } from "@/lib/i18n";

type Testimonial = { id: string; name: string; text: string; photo: string | null; source: string | null };

// "Complement / Recommendations": what customers said about us (testimonials
// in the database - admin: Website > Testimonials). The first one is shown
// large; the rest as 3D quote cards. Shows nothing when there are none.
const COPY: Record<Lang, { eyebrow: string; title: string; text: string; all: string }> = {
  en: {
    eyebrow: "Complement / Recommendations",
    title: "What our customers say",
    text: "Visas, tickets and journeys - in our customers' own words.",
    all: "Read all recommendations",
  },
  si: {
    eyebrow: "ප්‍රශංසා / නිර්දේශ",
    title: "අපේ පාරිභෝගිකයින් පවසන දේ",
    text: "වීසා, ටිකට්පත් සහ ගමන් - අපේ පාරිභෝගිකයින්ගේම වචනවලින්.",
    all: "සියලු නිර්දේශ කියවන්න",
  },
  ta: {
    eyebrow: "பாராட்டுகள் / பரிந்துரைகள்",
    title: "எங்கள் வாடிக்கையாளர்கள் சொல்வது",
    text: "விசாக்கள், டிக்கெட்டுகள் மற்றும் பயணங்கள் - எங்கள் வாடிக்கையாளர்களின் சொந்த வார்த்தைகளில்.",
    all: "அனைத்து பரிந்துரைகளையும் படியுங்கள்",
  },
  es: {
    eyebrow: "Elogios / Recomendaciones",
    title: "Lo que dicen nuestros clientes",
    text: "Visados, billetes y viajes, en palabras de nuestros clientes.",
    all: "Leer todas las recomendaciones",
  },
};

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).map((word) => word[0]).join("").slice(0, 2).toUpperCase();
}

function Avatar({ item, size }: { item: Testimonial; size: string }) {
  return item.photo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={item.photo} alt="" className={`${size} shrink-0 rounded-full object-cover ring-2 ring-gold-400/60`} />
  ) : (
    <span className={`${size} grid shrink-0 place-items-center rounded-full bg-navy-950 font-bold text-gold-400 ring-2 ring-gold-400/60`} aria-hidden="true">
      {initials(item.name)}
    </span>
  );
}

export default async function TestimonialsBand({ lang, limit, showAllLink = true }: { lang: Lang; limit?: number; showAllLink?: boolean }) {
  const result = await apiGet<Testimonial[]>(`/api/testimonials?view=public&pageSize=${limit ?? 100}`);
  const items = result.ok ? result.data : [];
  if (items.length == 0) {
    return null;
  }
  const c = COPY[lang];
  // the most detailed recommendation is shown large
  // (the first long one with a photo); the rest keep the admin's order
  const featured = items.find((item) => item.photo && item.text.length > 280) ?? items.find((item) => item.text.length > 280) ?? items[0];
  const rest = items.filter((item) => item.id != featured.id);

  return (
    <section id="testimonials" className="stage-3d scroll-mt-28 py-20">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">{c.eyebrow}</p>
          <h2 className="heading-display mt-3 text-3xl sm:text-5xl">{c.title}</h2>
          <p className="mt-4 text-slate-600">{c.text}</p>
        </div>

        {/* the featured recommendation */}
        <figure className="card-3d relative mx-auto mt-12 max-w-4xl overflow-hidden p-8 sm:p-12">
          <span className="pointer-events-none absolute -top-6 left-6 font-serif text-[9rem] leading-none text-gold-400/30 select-none" aria-hidden="true">
            &ldquo;
          </span>
          <blockquote className="relative text-lg leading-8 whitespace-pre-line text-navy-900 sm:text-xl sm:leading-9">{featured.text}</blockquote>
          <figcaption className="relative mt-8 flex items-center gap-4">
            <Avatar item={featured} size="h-14 w-14 text-lg" />
            <span>
              <span className="block font-semibold text-navy-950">{featured.name}</span>
              <span className="text-sm text-gold-600">★★★★★</span>
            </span>
          </figcaption>
        </figure>

        {/* the others as 3D quote cards */}
        {rest.length > 0 ? (
          <ul className="mt-10 columns-1 gap-6 md:columns-2 lg:columns-3">
            {rest.map((item, index) => (
              <li key={item.id} className="rise mb-6 break-inside-avoid" style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}>
                <Tilt className="rounded-[1.75rem]" max={5}>
                  <figure className="card-3d hoverable p-6">
                    <span className="font-serif text-4xl leading-none text-gold-400" aria-hidden="true">&ldquo;</span>
                    <blockquote className="mt-1 text-[0.95rem] leading-7 whitespace-pre-line text-slate-700">{item.text}</blockquote>
                    <figcaption className="mt-5 flex items-center gap-3 border-t border-ivory-200 pt-4">
                      <Avatar item={item} size="h-10 w-10 text-sm" />
                      <span className="font-semibold text-navy-950">{item.name}</span>
                    </figcaption>
                  </figure>
                </Tilt>
              </li>
            ))}
          </ul>
        ) : null}

        {showAllLink ? (
          <div className="mt-8 text-center">
            <Link href="/reviews#testimonials" className="btn-gold">{c.all} →</Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}

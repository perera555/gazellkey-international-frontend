import Link from "next/link";
import { apiGetBody } from "@/lib/api";
import { Lang } from "@/lib/i18n";
import { GalleryPhoto } from "@/lib/types";

// Home page teaser for /staff-trips: the yearly staff trip abroad (a staff
// benefit) and the director's business visits, with a few photos.
const COPY: Record<Lang, { eyebrow: string; title: string; text: string; button: string }> = {
  en: {
    eyebrow: "Our people",
    title: "Staff trips abroad",
    text: "Every year Gazellekey sends its staff on a trip abroad - our thank-you for their hard work. And our director travels to open new destinations for Sri Lankans, like the business visit to Cambodia.",
    button: "See our staff trips",
  },
  si: {
    eyebrow: "අපේ කණ්ඩායම",
    title: "කාර්ය මණ්ඩල විදේශ චාරිකා",
    text: "සෑම වසරකම Gazellekey සිය කාර්ය මණ්ඩලය විදේශ චාරිකාවකට යවයි - ඔවුන්ගේ කැපවීමට අපගේ ස්තූතිය. කාම්බෝජ ව්‍යාපාරික සංචාරය වැනි, ශ්‍රී ලාංකිකයින්ට නව ගමනාන්ත විවෘත කිරීමට අපේ අධ්‍යක්ෂද සංචාරය කරයි.",
    button: "අපේ කාර්ය මණ්ඩල චාරිකා බලන්න",
  },
  ta: {
    eyebrow: "எங்கள் குழு",
    title: "ஊழியர் வெளிநாட்டுப் பயணங்கள்",
    text: "ஒவ்வொரு ஆண்டும் Gazellekey தனது ஊழியர்களை வெளிநாட்டுப் பயணத்துக்கு அனுப்புகிறது - அவர்களின் உழைப்புக்கு எங்கள் நன்றி. கம்போடியா வணிகப் பயணம் போல, இலங்கையர்களுக்கு புதிய இடங்களைத் திறக்க எங்கள் இயக்குநரும் பயணிக்கிறார்.",
    button: "எங்கள் ஊழியர் பயணங்களைப் பாருங்கள்",
  },
  es: {
    eyebrow: "Nuestro equipo",
    title: "Viajes del personal al extranjero",
    text: "Cada año Gazellekey envía a su personal de viaje al extranjero, como agradecimiento por su trabajo. Y la dirección viaja para abrir nuevos destinos a los ceilandeses, como la visita de negocios a Camboya.",
    button: "Ver los viajes del personal",
  },
};

export default async function StaffTripsBand({ lang }: { lang: Lang }) {
  const result = await apiGetBody<{ data: GalleryPhoto[] }>("/api/gallery?division=TRAVEL&album=STAFF_TRIP,COMPANY_VISIT&pageSize=4");
  const photos = result.ok ? result.body.data : [];
  if (photos.length == 0) {
    return null;
  }
  const c = COPY[lang];

  return (
    <section className="reveal relative overflow-hidden bg-linear-to-br from-navy-900 to-navy-950 py-20 text-white">
      <div className="grid-floor opacity-60" aria-hidden="true" />
      <div className="container-page relative grid items-center gap-10 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <p className="eyebrow">{c.eyebrow}</p>
          <h2 className="text-3d mt-2 font-display text-3xl sm:text-5xl">✈️ {c.title}</h2>
          <p className="mt-4 max-w-xl leading-7 text-white/75">{c.text}</p>
          <Link href="/staff-trips" className="btn-gold mt-7">{c.button} →</Link>
        </div>
        <Link href="/staff-trips" className="stage-3d grid grid-cols-2 gap-3" aria-label={c.button}>
          {photos.map((photo, index) => (
            <span key={photo.id} className={`rise block overflow-hidden rounded-2xl ring-1 ring-gold-400/30 shadow-[0_25px_50px_-25px_rgba(0,0,0,0.8)] ${index % 2 == 1 ? "translate-y-6" : ""}`} style={{ animationDelay: `${index * 90}ms` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.src} alt={photo.title} loading="lazy" className="aspect-[4/3] w-full object-cover transition duration-700 hover:scale-105" />
            </span>
          ))}
        </Link>
      </div>
    </section>
  );
}

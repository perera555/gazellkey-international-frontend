import type { Metadata } from "next";
import Link from "next/link";
import GalleryMover from "@/components/site/GalleryMover";
import PageHero from "@/components/site/PageHero";
import { apiGetBody } from "@/lib/api";
import { Lang } from "@/lib/i18n";
import { getDictionary } from "@/lib/i18n-server";
import { GalleryPhoto } from "@/lib/types";

export const metadata: Metadata = {
  title: "Staff trips abroad",
  description: "Every year Gazellekey sends its staff on a trip abroad - a thank-you from the company. Photos and videos by year, and our directors' business visits.",
};

// /staff-trips: the yearly staff trip abroad (a staff benefit) and the
// directors' business visits. Photos and videos come from the admin gallery
// (album "Staff trip abroad" / "Company visit").
const COPY: Record<Lang, {
  eyebrow: string; title: string; text: string;
  benefitTitle: string; benefits: [string, string, string][];
  visitEyebrow: string; visitTitle: string; visitText: string;
  tripsEyebrow: string; tripsTitle: string; tripsText: string; allYears: string;
  photos: string; years: string; countries: string;
  soonTitle: string; soonText: string; join: string;
}> = {
  en: {
    eyebrow: "Our people",
    title: "Staff trips abroad",
    text: "Every year Gazellekey sends its staff to a new country - our way of saying thank you for their hard work.",
    benefitTitle: "A benefit for every staff member",
    benefits: [
      ["✈️", "A trip every year", "The company plans and pays for a trip abroad each year for our staff."],
      ["🌏", "A new country each time", "Our team gets to know the destinations we send our customers to."],
      ["🤝", "One team", "Travelling together builds a stronger, happier team that serves you better."],
    ],
    visitEyebrow: "Director's business visits",
    visitTitle: "Opening new doors for Sri Lankans",
    visitText: "Director of Gazelle Key Travels, Thamara Perera, visits Cambodia on business and tourism - for further discussion to promote Cambodia to Sri Lankans for tourism!",
    tripsEyebrow: "Year by year",
    tripsTitle: "Where our staff travelled",
    tripsText: "Choose a year to see the photos and videos from that trip.",
    allYears: "All years",
    photos: "photos & videos",
    years: "years",
    countries: "countries",
    soonTitle: "Photos coming soon",
    soonText: "Photos and videos from our staff trips will be shown here.",
    join: "Meet our team",
  },
  si: {
    eyebrow: "අපේ කණ්ඩායම",
    title: "කාර්ය මණ්ඩල විදේශ චාරිකා",
    text: "සෑම වසරකම Gazellekey සිය කාර්ය මණ්ඩලය නව රටකට යවයි - ඔවුන්ගේ කැපවීමට අපගේ ස්තූතිය.",
    benefitTitle: "සෑම සේවකයෙකුටම ප්‍රතිලාභයක්",
    benefits: [
      ["✈️", "සෑම වසරකම චාරිකාවක්", "සමාගම සෑම වසරකම කාර්ය මණ්ඩලය සඳහා විදේශ චාරිකාවක් සංවිධානය කර ගෙවයි."],
      ["🌏", "සෑම වරම නව රටක්", "අපේ පාරිභෝගිකයින් යවන ගමනාන්ත අපේ කණ්ඩායමද හඳුනා ගනී."],
      ["🤝", "එක කණ්ඩායමක්", "එකට ගමන් කිරීමෙන් ඔබට වඩා හොඳින් සේවය කරන ශක්තිමත් කණ්ඩායමක් ගොඩනැගේ."],
    ],
    visitEyebrow: "අධ්‍යක්ෂ ව්‍යාපාරික සංචාර",
    visitTitle: "ශ්‍රී ලාංකිකයින්ට නව දොරටු විවෘත කරමින්",
    visitText: "Gazelle Key Travels අධ්‍යක්ෂ තාමරා පෙරේරා ව්‍යාපාරික හා සංචාරක කටයුතු සඳහා කාම්බෝජයට ගොස්, ශ්‍රී ලාංකිකයින් අතර කාම්බෝජ සංචාරක ව්‍යාපාරය ප්‍රවර්ධනය කිරීම ගැන සාකච්ඡා කළා!",
    tripsEyebrow: "වසරින් වසර",
    tripsTitle: "අපේ කාර්ය මණ්ඩලය ගිය රටවල්",
    tripsText: "එම චාරිකාවේ ඡායාරූප සහ වීඩියෝ බැලීමට වසරක් තෝරන්න.",
    allYears: "සියලු වසර",
    photos: "ඡායාරූප සහ වීඩියෝ",
    years: "වසර",
    countries: "රටවල්",
    soonTitle: "ඡායාරූප ළඟදීම",
    soonText: "අපේ කාර්ය මණ්ඩල චාරිකාවල ඡායාරූප සහ වීඩියෝ මෙහි පෙන්වනු ඇත.",
    join: "අපේ කණ්ඩායම හමුවන්න",
  },
  ta: {
    eyebrow: "எங்கள் குழு",
    title: "ஊழியர் வெளிநாட்டுப் பயணங்கள்",
    text: "ஒவ்வொரு ஆண்டும் Gazellekey தனது ஊழியர்களை ஒரு புதிய நாட்டுக்கு அனுப்புகிறது - அவர்களின் உழைப்புக்கு எங்கள் நன்றி.",
    benefitTitle: "ஒவ்வொரு ஊழியருக்கும் ஒரு நன்மை",
    benefits: [
      ["✈️", "ஒவ்வொரு ஆண்டும் ஒரு பயணம்", "நிறுவனம் ஒவ்வொரு ஆண்டும் ஊழியர்களுக்கான வெளிநாட்டுப் பயணத்தை ஏற்பாடு செய்து செலவை ஏற்கிறது."],
      ["🌏", "ஒவ்வொரு முறையும் புதிய நாடு", "எங்கள் வாடிக்கையாளர்களை அனுப்பும் இடங்களை எங்கள் குழுவும் அறிந்துகொள்கிறது."],
      ["🤝", "ஒரே குழு", "ஒன்றாகப் பயணிப்பது உங்களுக்கு சிறப்பாகச் சேவை செய்யும் வலுவான குழுவை உருவாக்குகிறது."],
    ],
    visitEyebrow: "இயக்குநரின் வணிகப் பயணங்கள்",
    visitTitle: "இலங்கையர்களுக்கு புதிய வாய்ப்புகள்",
    visitText: "Gazelle Key Travels இயக்குநர் தாமரா பெரேரா வணிகம் மற்றும் சுற்றுலாவுக்காக கம்போடியா சென்று, இலங்கையர்களிடையே கம்போடியா சுற்றுலாவை மேம்படுத்துவது பற்றி கலந்துரையாடினார்!",
    tripsEyebrow: "ஆண்டுவாரியாக",
    tripsTitle: "எங்கள் ஊழியர்கள் சென்ற இடங்கள்",
    tripsText: "அந்தப் பயணத்தின் புகைப்படங்கள் மற்றும் வீடியோக்களைப் பார்க்க ஒரு ஆண்டைத் தேர்வுசெய்யுங்கள்.",
    allYears: "அனைத்து ஆண்டுகளும்",
    photos: "புகைப்படங்கள் & வீடியோக்கள்",
    years: "ஆண்டுகள்",
    countries: "நாடுகள்",
    soonTitle: "புகைப்படங்கள் விரைவில்",
    soonText: "எங்கள் ஊழியர் பயணங்களின் புகைப்படங்களும் வீடியோக்களும் இங்கே காட்டப்படும்.",
    join: "எங்கள் குழுவைச் சந்தியுங்கள்",
  },
  es: {
    eyebrow: "Nuestro equipo",
    title: "Viajes del personal al extranjero",
    text: "Cada año Gazellekey envía a su personal a un nuevo país: nuestra forma de agradecer su trabajo.",
    benefitTitle: "Un beneficio para todo el personal",
    benefits: [
      ["✈️", "Un viaje cada año", "La empresa organiza y paga cada año un viaje al extranjero para el personal."],
      ["🌏", "Un país nuevo cada vez", "Nuestro equipo conoce los destinos a los que enviamos a nuestros clientes."],
      ["🤝", "Un solo equipo", "Viajar juntos crea un equipo más unido que le atiende mejor."],
    ],
    visitEyebrow: "Visitas de negocios de la dirección",
    visitTitle: "Abriendo nuevas puertas a los ceilandeses",
    visitText: "Thamara Perera, de la dirección de Gazelle Key Travels, visita Camboya por negocios y turismo, para seguir promoviendo Camboya como destino turístico para los ceilandeses.",
    tripsEyebrow: "Año por año",
    tripsTitle: "A dónde viajó nuestro personal",
    tripsText: "Elija un año para ver las fotos y vídeos de ese viaje.",
    allYears: "Todos los años",
    photos: "fotos y vídeos",
    years: "años",
    countries: "países",
    soonTitle: "Fotos muy pronto",
    soonText: "Aquí se mostrarán las fotos y vídeos de los viajes de nuestro personal.",
    join: "Conozca a nuestro equipo",
  },
};

type Body = { data: GalleryPhoto[] };

export default async function StaffTripsPage() {
  const { lang } = await getDictionary();
  const c = COPY[lang];
  const [visits, trips] = await Promise.all([
    apiGetBody<Body>("/api/gallery?division=TRAVEL&album=COMPANY_VISIT&pageSize=100"),
    apiGetBody<Body>("/api/gallery?division=TRAVEL&album=STAFF_TRIP&pageSize=100"),
  ]);
  const visitPhotos = visits.ok ? visits.body.data : [];
  const tripPhotos = trips.ok ? trips.body.data : [];

  // year buttons (newest first) and the country of each year's trip
  const years = new Map<string, { count: number; countries: Set<string> }>();
  for (const photo of tripPhotos) {
    const year = photo.takenAt?.slice(0, 4);
    if (!year) continue;
    const entry = years.get(year) ?? { count: 0, countries: new Set<string>() };
    entry.count += 1;
    if (photo.country) entry.countries.add(photo.country);
    years.set(year, entry);
  }
  const yearList = [...years.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  const countryCount = new Set(tripPhotos.map((photo) => photo.country).filter(Boolean)).size;

  return (
    <div className="flex flex-col">
      <PageHero eyebrow={c.eyebrow} title={c.title} text={c.text} image={visitPhotos[0]?.src ?? "/images/travel-plane.jpg"} />

      {/* the staff benefit */}
      <section className="stage-3d bg-linear-to-b from-navy-50 to-ivory-100 py-16">
        <div className="container-page">
          <h2 className="heading-display text-center text-3xl sm:text-4xl">{c.benefitTitle}</h2>
          <ul className="mt-10 grid gap-6 md:grid-cols-3">
            {c.benefits.map(([icon, title, text], index) => (
              <li key={title} className="rise card-3d hoverable p-7 text-center" style={{ animationDelay: `${index * 90}ms` }}>
                <span className="icon-3d mx-auto grid h-16 w-16 place-items-center rounded-2xl text-3xl" style={{ "--tone": "#C9A227" } as React.CSSProperties} aria-hidden="true">
                  {icon}
                </span>
                <h3 className="mt-5 text-lg font-semibold text-navy-950">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* staff trips, year by year (moving pictures); below the director's
          visits while there are no staff trip photos yet */}
      <section className={`relative overflow-hidden bg-linear-to-br from-navy-950 via-navy-900 to-navy-950 py-20 text-white ${tripPhotos.length == 0 ? "order-last" : ""}`}>
        <div className="grid-floor" aria-hidden="true" />
        <div className="container-page relative">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">{c.tripsEyebrow}</p>
              <h2 className="text-3d mt-2 font-display text-3xl sm:text-5xl">{c.tripsTitle}</h2>
              <p className="mt-3 max-w-2xl text-white/70">{c.tripsText}</p>
            </div>
            {tripPhotos.length > 0 ? (
              <div className="flex gap-6 text-right">
                <Stat value={tripPhotos.length} label={c.photos} />
                <Stat value={yearList.length} label={c.years} />
                <Stat value={countryCount} label={c.countries} />
              </div>
            ) : null}
          </div>

          {tripPhotos.length > 0 ? (
            <>
              {/* each year's destination */}
              <ul className="mt-8 flex flex-wrap gap-3">
                {yearList.map(([year, entry]) => (
                  <li key={year} className="rounded-2xl border border-gold-400/30 bg-white/5 px-4 py-2.5 text-sm">
                    <span className="font-bold text-gold-400">{year}</span>
                    <span className="text-white/80"> · {[...entry.countries].join(", ") || "-"}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8">
                <GalleryMover photos={tripPhotos} countries={yearList.map(([year, entry]) => [year, entry.count])} allLabel={c.allYears} groupBy="year" />
              </div>
            </>
          ) : (
            <div className="mt-10 rounded-3xl border border-dashed border-white/20 bg-white/5 p-10 text-center">
              <p className="text-4xl" aria-hidden="true">📸</p>
              <h3 className="mt-3 text-xl font-semibold">{c.soonTitle}</h3>
              <p className="mt-2 text-white/70">{c.soonText}</p>
            </div>
          )}
        </div>
      </section>

      {/* director's business visits (Cambodia ...) */}
      {visitPhotos.length > 0 ? (
        <section className="relative overflow-hidden bg-linear-to-br from-navy-900 to-navy-950 py-20 text-white">
          <div className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-gold-500/10 blur-3xl" aria-hidden="true" />
          <div className="container-page relative">
            <div className="max-w-3xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-gold-400/50 bg-gold-500/10 px-4 py-1.5 text-xs font-semibold tracking-[0.2em] text-gold-400 uppercase">
                ⭐ {c.visitEyebrow}
              </p>
              <h2 className="text-3d mt-4 font-display text-3xl sm:text-5xl">{c.visitTitle}</h2>
              <p className="mt-4 text-lg leading-8 text-white/80">{c.visitText}</p>
            </div>
            <div className="mt-8">
              <GalleryMover photos={visitPhotos} countries={[]} allLabel={c.visitEyebrow} />
            </div>
          </div>
        </section>
      ) : null}

      <section className="container-page order-last py-14 text-center">
        <Link href="/team" className="btn-gold">{c.join} →</Link>
      </section>
    </div>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div>
      <p className="font-display text-4xl text-gold-400">{value}</p>
      <p className="text-xs tracking-wide text-white/60 uppercase">{label}</p>
    </div>
  );
}

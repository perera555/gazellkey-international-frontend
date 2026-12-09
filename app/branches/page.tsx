import type { Metadata } from "next";
import Link from "next/link";
import BranchExplorer, { BranchWords } from "@/components/site/BranchExplorer";
import PageHero from "@/components/site/PageHero";
import { apiGet } from "@/lib/api";
import { Branch, isHomeCountry } from "@/lib/branches";
import { Lang } from "@/lib/i18n";
import { getDictionary } from "@/lib/i18n-server";
import { PAGE_WORDS } from "@/lib/i18n-pages";
import { COMPANY } from "@/lib/social";

export const metadata: Metadata = {
  title: "Our branches",
  description: "Gazellekey International offices in Sri Lanka and around the world - addresses, phone numbers, opening hours and maps.",
};

type PageWords = BranchWords & {
  eyebrow: string;
  title: string;
  text: string;
  statOffices: string;
  statCountries: string;
  statHotline: string;
  empty: string;
  ctaTitle: string;
  ctaText: string;
  ctaContact: string;
  ctaAppointment: string;
};

const WORDS: Record<Lang, PageWords> = {
  en: {
    eyebrow: "Our branches",
    title: "Gazellekey offices in Sri Lanka and around the world",
    text: "Visit the office nearest to you, call the team, or get directions. Every branch gives the same trusted service.",
    statOffices: "Offices",
    statCountries: "Countries",
    statHotline: "24 × 7 hotline",
    empty: "Our branch list is being updated. Please contact our head office.",
    ctaTitle: "Not sure which office to visit?",
    ctaText: "Call our hotline or send an enquiry - we will connect you with the right branch.",
    ctaContact: "Contact us",
    ctaAppointment: "Book an appointment",
    all: "All offices",
    sriLanka: "Sri Lanka",
    world: "Around the world",
    search: "Search city or country...",
    noMatch: "No office matches your search.",
    headOffice: "Head office",
    branch: "Branch",
    partner: "Partner office",
    call: "Call",
    whatsapp: "WhatsApp",
    email: "Email",
    directions: "Get directions",
    showMap: "Show on map",
    onMap: "On the map",
    hours: "Open",
    manager: "In charge",
    services: "Services",
    allServices: "All our services",
    offices: "office(s)",
  },
  si: {
    eyebrow: "අපගේ ශාඛා",
    title: "ශ්‍රී ලංකාවේ සහ ලොව පුරා Gazellekey කාර්යාල",
    text: "ඔබට ළඟම කාර්යාලයට පැමිණෙන්න, කණ්ඩායමට කතා කරන්න, නැතහොත් මාර්ගය බලන්න.",
    statOffices: "කාර්යාල",
    statCountries: "රටවල්",
    statHotline: "පැය 24 × දින 7 දුරකථනය",
    empty: "ශාඛා ලැයිස්තුව යාවත්කාලීන වෙමින් පවතී. කරුණාකර ප්‍රධාන කාර්යාලය අමතන්න.",
    ctaTitle: "කුමන කාර්යාලයට යා යුතුදැයි විශ්වාස නැද්ද?",
    ctaText: "අපගේ දුරකථන අංකයට අමතන්න හෝ විමසීමක් එවන්න - නිවැරදි ශාඛාවට අපි ඔබව සම්බන්ධ කරන්නෙමු.",
    ctaContact: "අප අමතන්න",
    ctaAppointment: "හමුවීමක් වෙන් කරන්න",
    all: "සියලු කාර්යාල",
    sriLanka: "ශ්‍රී ලංකාව",
    world: "ලොව පුරා",
    search: "නගරය හෝ රට සොයන්න...",
    noMatch: "ඔබගේ සෙවීමට ගැළපෙන කාර්යාලයක් නැත.",
    headOffice: "ප්‍රධාන කාර්යාලය",
    branch: "ශාඛාව",
    partner: "හවුල්කාර කාර්යාලය",
    call: "අමතන්න",
    whatsapp: "WhatsApp",
    email: "ඊමේල්",
    directions: "මාර්ගය බලන්න",
    showMap: "සිතියමේ පෙන්වන්න",
    onMap: "සිතියමේ ඇත",
    hours: "විවෘත",
    manager: "භාරකරු",
    services: "සේවා",
    allServices: "අපගේ සියලු සේවා",
    offices: "කාර්යාල",
  },
  ta: {
    eyebrow: "எங்கள் கிளைகள்",
    title: "இலங்கையிலும் உலகெங்கிலும் Gazellekey அலுவலகங்கள்",
    text: "உங்களுக்கு அருகிலுள்ள அலுவலகத்திற்கு வாருங்கள், எங்கள் குழுவை அழையுங்கள் அல்லது வழியைப் பாருங்கள்.",
    statOffices: "அலுவலகங்கள்",
    statCountries: "நாடுகள்",
    statHotline: "24 × 7 அழைப்பு எண்",
    empty: "கிளைப் பட்டியல் புதுப்பிக்கப்படுகிறது. தலைமை அலுவலகத்தைத் தொடர்பு கொள்ளுங்கள்.",
    ctaTitle: "எந்த அலுவலகம் என்று தெரியவில்லையா?",
    ctaText: "எங்கள் அழைப்பு எண்ணை அழையுங்கள் அல்லது விசாரணை அனுப்புங்கள் - சரியான கிளையுடன் இணைப்போம்.",
    ctaContact: "தொடர்பு கொள்ள",
    ctaAppointment: "சந்திப்பை முன்பதிவு செய்க",
    all: "அனைத்து அலுவலகங்கள்",
    sriLanka: "இலங்கை",
    world: "உலகெங்கிலும்",
    search: "நகரம் அல்லது நாட்டைத் தேடுக...",
    noMatch: "உங்கள் தேடலுக்கு அலுவலகம் இல்லை.",
    headOffice: "தலைமை அலுவலகம்",
    branch: "கிளை",
    partner: "கூட்டாளர் அலுவலகம்",
    call: "அழை",
    whatsapp: "WhatsApp",
    email: "மின்னஞ்சல்",
    directions: "வழி காட்டு",
    showMap: "வரைபடத்தில் காட்டு",
    onMap: "வரைபடத்தில்",
    hours: "திறந்திருக்கும்",
    manager: "பொறுப்பாளர்",
    services: "சேவைகள்",
    allServices: "எங்கள் அனைத்து சேவைகளும்",
    offices: "அலுவலகம்",
  },
  es: {
    eyebrow: "Nuestras sucursales",
    title: "Oficinas de Gazellekey en Sri Lanka y en todo el mundo",
    text: "Visite la oficina más cercana, llame al equipo u obtenga indicaciones. Cada sucursal ofrece el mismo servicio de confianza.",
    statOffices: "Oficinas",
    statCountries: "Países",
    statHotline: "Línea 24 × 7",
    empty: "Estamos actualizando la lista de sucursales. Contacte con nuestra oficina central.",
    ctaTitle: "¿No sabe qué oficina visitar?",
    ctaText: "Llame a nuestra línea o envíe una consulta: le pondremos en contacto con la sucursal adecuada.",
    ctaContact: "Contáctenos",
    ctaAppointment: "Reservar una cita",
    all: "Todas las oficinas",
    sriLanka: "Sri Lanka",
    world: "En el mundo",
    search: "Buscar ciudad o país...",
    noMatch: "Ninguna oficina coincide con su búsqueda.",
    headOffice: "Oficina central",
    branch: "Sucursal",
    partner: "Oficina asociada",
    call: "Llamar",
    whatsapp: "WhatsApp",
    email: "Correo",
    directions: "Cómo llegar",
    showMap: "Ver en el mapa",
    onMap: "En el mapa",
    hours: "Abierto",
    manager: "Responsable",
    services: "Servicios",
    allServices: "Todos nuestros servicios",
    offices: "oficina(s)",
  },
};

// Our branches: every office staff add in the admin (Website > Branches).
// Sri Lanka first, then the overseas offices by country, with a map.
export default async function BranchesPage() {
  const [result, { lang }] = await Promise.all([apiGet<Branch[]>("/api/branches?pageSize=100"), getDictionary()]);
  const w = WORDS[lang];
  const branches = result.ok ? result.data : [];
  const countries = new Set(branches.map((branch) => (isHomeCountry(branch) ? "sri lanka" : branch.country.trim().toLowerCase())));

  const stats = [
    { value: String(branches.length), label: w.statOffices },
    { value: String(countries.size), label: w.statCountries },
    ...(COMPANY.phone ? [{ value: COMPANY.phone, label: w.statHotline, href: `tel:${COMPANY.phone.replace(/\s/g, "")}` }] : []),
  ];

  return (
    <>
      <PageHero eyebrow={w.eyebrow} title={w.title} text={w.text} image="/images/travel-singapore.jpg" />

      <section className="bg-linear-to-b from-navy-50 to-ivory-100">
        {/* numbers band */}
        {branches.length > 0 ? (
          <div className="container-page -mt-10 relative z-10">
            <dl className="card-3d grid divide-y divide-navy-100 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {stats.map((stat) => (
                <div key={stat.label} className="px-6 py-5 text-center">
                  <dt className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{stat.label}</dt>
                  <dd className="mt-1 text-2xl font-bold text-navy-950 sm:text-3xl">
                    {"href" in stat && stat.href ? (
                      <a href={stat.href} className="hover:text-gold-600">{stat.value}</a>
                    ) : (
                      stat.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ) : null}

        <div className="container-page py-14">
          {branches.length == 0 ? (
            <p className="card px-6 py-12 text-center text-slate-600">{w.empty}</p>
          ) : (
            <BranchExplorer branches={branches} words={w} divisionNames={PAGE_WORDS[lang].divisionNames} />
          )}
        </div>

        {/* help choosing */}
        <div className="container-page pb-16">
          <div className="relative isolate overflow-hidden rounded-3xl bg-navy-950 px-6 py-10 text-white sm:px-10">
            <div className="grid-floor -z-10 opacity-50" aria-hidden="true" />
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-2xl font-bold">{w.ctaTitle}</h2>
                <p className="mt-2 max-w-xl text-white/70">{w.ctaText}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href="/contact" className="btn-gold">{w.ctaContact}</Link>
                <Link href="/appointments" className="btn-glass">{w.ctaAppointment}</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

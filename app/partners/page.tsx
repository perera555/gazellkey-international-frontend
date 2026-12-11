import type { Metadata } from "next";
import Link from "next/link";
import EnquiryForm from "@/components/forms/EnquiryForm";
import PageHero from "@/components/site/PageHero";
import { apiGet } from "@/lib/api";
import { Branch, countryFlag } from "@/lib/branches";
import { Lang } from "@/lib/i18n";
import { getDictionary } from "@/lib/i18n-server";

export const metadata: Metadata = {
  title: "Our partners",
  description: "The airlines, hotels, tour operators, universities and agents Gazellekey International works with - and how to become our partner.",
};

// Added by staff in the admin (Website > Partners; backend /api/partners)
type Partner = {
  id: string;
  name: string;
  category: string;
  country: string | null;
  logo: string | null;
  website: string | null;
  description: string | null;
  featured: boolean;
};

type Words = {
  eyebrow: string;
  title: string;
  text: string;
  businessTitle: string;
  businessText: string;
  empty: string;
  visit: string;
  featured: string;
  agentsTitle: string;
  agentsText: string;
  allOffices: string;
  joinEyebrow: string;
  joinTitle: string;
  joinText: string;
  benefits: string[];
  formTitle: string;
};

const WORDS: Record<Lang, Words> = {
  en: {
    eyebrow: "Our partners",
    title: "Working together with trusted partners",
    text: "Airlines, hotels, tour operators, universities and agents around the world help us give our customers a complete service.",
    businessTitle: "Business partners",
    businessText: "Companies we work with for travel, education, jobs and trade.",
    empty: "Our partner list is being updated. Please check back soon.",
    visit: "Visit website",
    featured: "Featured partner",
    agentsTitle: "Overseas agent offices",
    agentsText: "Our partner offices abroad - talk to them in your destination country.",
    allOffices: "See all our offices",
    joinEyebrow: "Become our partner",
    joinTitle: "Grow your business with Gazellekey",
    joinText: "Are you a hotel, tour operator, airline agent, university, employer or agency? Send us your details and our partnerships team will contact you.",
    benefits: [
      "Customers from Sri Lanka and around the world",
      "Six divisions: travel, events, gems, vehicles, import and export",
      "Offices in Sri Lanka and overseas",
      "A friendly team that answers quickly",
    ],
    formTitle: "Partnership request",
  },
  si: {
    eyebrow: "අපගේ හවුල්කරුවන්",
    title: "විශ්වාසවන්ත හවුල්කරුවන් සමඟ එක්ව",
    text: "ලොව පුරා ගුවන් සේවා, හෝටල්, සංචාරක සමාගම්, විශ්වවිද්‍යාල සහ නියෝජිතයින් අපගේ පාරිභෝගිකයින්ට සම්පූර්ණ සේවාවක් ලබා දීමට උපකාර කරයි.",
    businessTitle: "ව්‍යාපාරික හවුල්කරුවන්",
    businessText: "සංචාරක, අධ්‍යාපන, රැකියා සහ වෙළඳාම සඳහා අප සමඟ වැඩ කරන සමාගම්.",
    empty: "අපගේ හවුල්කරුවන්ගේ ලැයිස්තුව යාවත්කාලීන වෙමින් පවතී.",
    visit: "වෙබ් අඩවියට",
    featured: "විශේෂ හවුල්කරු",
    agentsTitle: "විදේශ නියෝජිත කාර්යාල",
    agentsText: "විදේශයන්හි අපගේ හවුල්කාර කාර්යාල.",
    allOffices: "සියලුම කාර්යාල බලන්න",
    joinEyebrow: "අපගේ හවුල්කරු වන්න",
    joinTitle: "Gazellekey සමඟ ඔබේ ව්‍යාපාරය වර්ධනය කරන්න",
    joinText: "ඔබ හෝටලයක්, සංචාරක සමාගමක්, විශ්වවිද්‍යාලයක්, සේවා යෝජකයෙක් හෝ නියෝජිතයෙක්ද? ඔබේ විස්තර එවන්න - අපගේ කණ්ඩායම ඔබව සම්බන්ධ කර ගනු ඇත.",
    benefits: [
      "ශ්‍රී ලංකාවෙන් සහ ලොව පුරා පාරිභෝගිකයින්",
      "අංශ හයක්: සංචාරක, උත්සව, මැණික්, වාහන, ආනයන සහ අපනයන",
      "ශ්‍රී ලංකාවේ සහ විදේශයන්හි කාර්යාල",
      "ඉක්මනින් පිළිතුරු දෙන කණ්ඩායමක්",
    ],
    formTitle: "හවුල්කාරිත්ව ඉල්ලීම",
  },
  ta: {
    eyebrow: "எங்கள் கூட்டாளர்கள்",
    title: "நம்பகமான கூட்டாளர்களுடன் இணைந்து",
    text: "உலகெங்கிலும் உள்ள விமான நிறுவனங்கள், ஹோட்டல்கள், சுற்றுலா நிறுவனங்கள், பல்கலைக்கழகங்கள் மற்றும் முகவர்கள் எங்கள் வாடிக்கையாளர்களுக்கு முழுமையான சேவையை வழங்க உதவுகின்றனர்.",
    businessTitle: "வணிகக் கூட்டாளர்கள்",
    businessText: "பயணம், கல்வி, வேலை மற்றும் வர்த்தகத்திற்காக நாங்கள் இணைந்து பணியாற்றும் நிறுவனங்கள்.",
    empty: "எங்கள் கூட்டாளர் பட்டியல் புதுப்பிக்கப்படுகிறது.",
    visit: "இணையதளம்",
    featured: "சிறப்புக் கூட்டாளர்",
    agentsTitle: "வெளிநாட்டு முகவர் அலுவலகங்கள்",
    agentsText: "வெளிநாடுகளில் உள்ள எங்கள் கூட்டாளர் அலுவலகங்கள்.",
    allOffices: "எல்லா அலுவலகங்களையும் காண்க",
    joinEyebrow: "எங்கள் கூட்டாளராகுங்கள்",
    joinTitle: "Gazellekey உடன் உங்கள் வணிகத்தை வளர்த்துக் கொள்ளுங்கள்",
    joinText: "நீங்கள் ஹோட்டல், சுற்றுலா நிறுவனம், பல்கலைக்கழகம், முதலாளி அல்லது முகவரா? உங்கள் விவரங்களை அனுப்புங்கள் - எங்கள் குழு உங்களைத் தொடர்பு கொள்ளும்.",
    benefits: [
      "இலங்கை மற்றும் உலகெங்கிலும் இருந்து வாடிக்கையாளர்கள்",
      "ஆறு பிரிவுகள்: பயணம், நிகழ்வுகள், இரத்தினக்கற்கள், வாகனங்கள், இறக்குமதி, ஏற்றுமதி",
      "இலங்கையிலும் வெளிநாட்டிலும் அலுவலகங்கள்",
      "விரைவாக பதிலளிக்கும் குழு",
    ],
    formTitle: "கூட்டாண்மை கோரிக்கை",
  },
  es: {
    eyebrow: "Nuestros socios",
    title: "Trabajando junto a socios de confianza",
    text: "Aerolíneas, hoteles, operadores turísticos, universidades y agentes de todo el mundo nos ayudan a dar un servicio completo a nuestros clientes.",
    businessTitle: "Socios comerciales",
    businessText: "Empresas con las que trabajamos en viajes, educación, empleo y comercio.",
    empty: "Estamos actualizando nuestra lista de socios. Vuelva pronto.",
    visit: "Visitar web",
    featured: "Socio destacado",
    agentsTitle: "Oficinas de agentes en el extranjero",
    agentsText: "Nuestras oficinas asociadas en otros países.",
    allOffices: "Ver todas nuestras oficinas",
    joinEyebrow: "Hágase nuestro socio",
    joinTitle: "Haga crecer su negocio con Gazellekey",
    joinText: "¿Es usted un hotel, operador turístico, universidad, empleador o agencia? Envíenos sus datos y nuestro equipo le contactará.",
    benefits: [
      "Clientes de Sri Lanka y de todo el mundo",
      "Seis divisiones: viajes, eventos, gemas, vehículos, importación y exportación",
      "Oficinas en Sri Lanka y en el extranjero",
      "Un equipo que responde rápido",
    ],
    formTitle: "Solicitud de colaboración",
  },
};

// What the company would like to do with us (saved as the enquiry's service type)
const PARTNER_TYPES = [
  { value: "PARTNER_AGENT", label: "Overseas agent / sub-agent" },
  { value: "PARTNER_HOTEL", label: "Hotel / resort" },
  { value: "PARTNER_TOUR", label: "Tour operator / DMC" },
  { value: "PARTNER_AIRLINE", label: "Airline / ticketing" },
  { value: "PARTNER_EDUCATION", label: "University / college" },
  { value: "PARTNER_EMPLOYER", label: "Employer / recruitment agency" },
  { value: "PARTNER_TRADE", label: "Supplier / buyer (trade)" },
  { value: "PARTNER_OTHER", label: "Other partnership" },
];

// Our partners: business partners (admin: Website > Partners), the overseas
// agent offices (admin: Website > Branches, type "Partner / agent office")
// and a "Become our partner" form that arrives as an enquiry.
export default async function PartnersPage() {
  const [partnersResult, agentsResult, { lang }] = await Promise.all([
    apiGet<Partner[]>("/api/partners?pageSize=100"),
    apiGet<Branch[]>("/api/branches?type=PARTNER&pageSize=100"),
    getDictionary(),
  ]);
  const w = WORDS[lang];
  const partners = partnersResult.ok ? partnersResult.data : [];
  const agents = agentsResult.ok ? agentsResult.data : [];

  // featured first, then grouped by category in the order staff set
  const featured = partners.filter((partner) => partner.featured);
  const groups = new Map<string, Partner[]>();
  for (const partner of partners.filter((item) => !item.featured)) {
    groups.set(partner.category, [...(groups.get(partner.category) ?? []), partner]);
  }

  return (
    <>
      <PageHero eyebrow={w.eyebrow} title={w.title} text={w.text} image="/images/travel-singapore.jpg" />

      <section className="bg-linear-to-b from-navy-50 to-ivory-100">
        {/* business partners */}
        <div className="container-page py-14">
          <h2 className="text-2xl font-bold text-navy-950 sm:text-3xl">{w.businessTitle}</h2>
          <p className="mt-2 max-w-2xl text-slate-600">{w.businessText}</p>

          {partners.length == 0 ? (
            <p className="card mt-8 px-6 py-12 text-center text-slate-600">{w.empty}</p>
          ) : (
            <div className="mt-8 space-y-10">
              {featured.length > 0 ? (
                <div className="grid gap-5 md:grid-cols-2">
                  {featured.map((partner) => (
                    <PartnerCard key={partner.id} partner={partner} w={w} large />
                  ))}
                </div>
              ) : null}
              {[...groups].map(([category, list]) => (
                <div key={category}>
                  <h3 className="mb-4 text-sm font-semibold tracking-wide text-gold-600 uppercase">{category}</h3>
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {list.map((partner) => (
                      <PartnerCard key={partner.id} partner={partner} w={w} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* overseas agent offices */}
        {agents.length > 0 ? (
          <div className="container-page pb-14">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-navy-950 sm:text-3xl">{w.agentsTitle}</h2>
                <p className="mt-2 max-w-2xl text-slate-600">{w.agentsText}</p>
              </div>
              <Link href="/branches" className="btn-outline">{w.allOffices}</Link>
            </div>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {agents.map((agent) => (
                <div key={agent.id} className="card p-5">
                  <p className="text-sm font-semibold text-gold-600">
                    <span aria-hidden="true">{countryFlag(agent.country)} </span>
                    {agent.city}, {agent.country}
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-navy-950">{agent.name}</h3>
                  {agent.address ? <p className="mt-2 text-sm text-slate-600">{agent.address}</p> : null}
                  <div className="mt-3 space-y-1 text-sm">
                    {agent.phone ? (
                      <a href={`tel:${agent.phone.replace(/\s/g, "")}`} className="block text-navy-800 hover:text-gold-600">{agent.phone}</a>
                    ) : null}
                    {agent.email ? (
                      <a href={`mailto:${agent.email}`} className="block break-all text-navy-800 hover:text-gold-600">{agent.email}</a>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* become our partner */}
        <div id="become-a-partner" className="container-page scroll-mt-24 pb-16">
          <div className="grid gap-8 rounded-3xl bg-navy-950 p-6 text-white sm:p-10 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <p className="text-sm font-semibold tracking-wide text-gold-400 uppercase">{w.joinEyebrow}</p>
              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">{w.joinTitle}</h2>
              <p className="mt-3 text-white/70">{w.joinText}</p>
              <ul className="mt-6 space-y-3">
                {w.benefits.map((benefit) => (
                  <li key={benefit} className="flex gap-3 text-white/85">
                    <span className="mt-0.5 text-gold-400" aria-hidden="true">✓</span>
                    {benefit}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-white p-5 text-slate-800 sm:p-6 lg:col-span-3">
              <h3 className="mb-4 text-lg font-bold text-navy-950">{w.formTitle}</h3>
              <EnquiryForm
                defaultDivision="TRAVEL"
                services={PARTNER_TYPES}
                defaultService="PARTNER_AGENT"
                showCompany
                defaultSubject="Partnership request"
                submitLabel="Send partnership request"
                messagePlaceholder="Tell us about your company, the countries you cover and how you would like to work with us."
                consentNote={null}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function PartnerCard({ partner, w, large = false }: { partner: Partner; w: Words; large?: boolean }) {
  return (
    <div className={`card flex h-full flex-col p-5 ${large ? "ring-2 ring-gold-400/60 sm:flex-row sm:gap-6" : ""}`}>
      <div className={`flex shrink-0 items-center justify-center rounded-xl bg-white ring-1 ring-slate-200 ${large ? "h-32 sm:w-48" : "h-24"}`}>
        {partner.logo ? (
          // uploaded or linked logo, so a plain <img>
          // eslint-disable-next-line @next/next/no-img-element
          <img src={partner.logo} alt={partner.name} className="max-h-full max-w-full object-contain p-3" loading="lazy" />
        ) : (
          <span className="px-3 text-center text-lg font-bold text-navy-800">{partner.name}</span>
        )}
      </div>
      <div className="mt-4 flex flex-1 flex-col sm:mt-0">
        {large ? <p className="text-xs font-semibold tracking-wide text-gold-600 uppercase">{w.featured} · {partner.category}</p> : null}
        <h4 className={`font-bold text-navy-950 ${large ? "mt-1 text-xl" : "mt-3"}`}>{partner.name}</h4>
        {partner.country ? <p className="text-sm text-slate-500">{countryFlag(partner.country)} {partner.country}</p> : null}
        {partner.description ? <p className="mt-2 text-sm text-slate-600">{partner.description}</p> : null}
        {partner.website ? (
          <a
            href={partner.website}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="mt-auto pt-3 text-sm font-semibold text-navy-800 hover:text-gold-600"
          >
            {w.visit} →
          </a>
        ) : null}
      </div>
    </div>
  );
}

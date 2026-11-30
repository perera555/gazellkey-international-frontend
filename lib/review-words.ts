import { Lang } from "@/lib/i18n";

// "Complement / Recommendations - What our customers say": the one reviews
// section (home page band and the /reviews page)
export const REVIEW_WORDS: Record<Lang, {
  eyebrow: string; title: string; text: string;
  basedOn: string; reviews: string; all: string; write: string; previous: string; sharedOn: string;
}> = {
  en: {
    eyebrow: "Complement / Recommendations",
    title: "What our customers say",
    text: "Visas, tickets and journeys - in our customers' own words. Written on this website, or shared with us on Facebook, Google and our previous website.",
    basedOn: "Based on",
    reviews: "reviews",
    all: "Read all reviews",
    write: "Write a review",
    previous: "From our previous website",
    sharedOn: "Shared on",
  },
  si: {
    eyebrow: "ප්‍රශංසා / නිර්දේශ",
    title: "අපේ පාරිභෝගිකයින් පවසන දේ",
    text: "වීසා, ටිකට්පත් සහ ගමන් - අපේ පාරිභෝගිකයින්ගේම වචනවලින්. මෙම වෙබ් අඩවියේ ලියූ, හෝ Facebook, Google සහ අපේ පැරණි වෙබ් අඩවියේ බෙදාගත්.",
    basedOn: "සමාලෝචන",
    reviews: "ක් අනුව",
    all: "සියලු සමාලෝචන කියවන්න",
    write: "සමාලෝචනයක් ලියන්න",
    previous: "අපේ පැරණි වෙබ් අඩවියෙන්",
    sharedOn: "බෙදාගත්තේ",
  },
  ta: {
    eyebrow: "பாராட்டுகள் / பரிந்துரைகள்",
    title: "எங்கள் வாடிக்கையாளர்கள் சொல்வது",
    text: "விசாக்கள், டிக்கெட்டுகள் மற்றும் பயணங்கள் - எங்கள் வாடிக்கையாளர்களின் சொந்த வார்த்தைகளில். இந்த இணையதளத்தில் எழுதியவை, அல்லது Facebook, Google மற்றும் எங்கள் பழைய இணையதளத்தில் பகிரப்பட்டவை.",
    basedOn: "",
    reviews: "மதிப்புரைகளின் அடிப்படையில்",
    all: "அனைத்து மதிப்புரைகளையும் படியுங்கள்",
    write: "மதிப்புரை எழுதுங்கள்",
    previous: "எங்கள் பழைய இணையதளத்திலிருந்து",
    sharedOn: "பகிரப்பட்டது:",
  },
  es: {
    eyebrow: "Elogios / Recomendaciones",
    title: "Lo que dicen nuestros clientes",
    text: "Visados, billetes y viajes, en palabras de nuestros clientes. Escritas en esta web o compartidas en Facebook, Google y nuestra web anterior.",
    basedOn: "Basado en",
    reviews: "opiniones",
    all: "Leer todas las opiniones",
    write: "Escribir una opinión",
    previous: "De nuestra web anterior",
    sharedOn: "Compartido en",
  },
};

// "Previous website (gazellekey.com)" -> "From our previous website"; "Facebook" -> "Shared on Facebook"
export function sourceText(source: string, lang: Lang) {
  const w = REVIEW_WORDS[lang];
  return /previous website|gazellekey\.com/i.test(source) ? w.previous : `${w.sharedOn} ${source}`;
}

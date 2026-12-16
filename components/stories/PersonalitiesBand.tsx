import Link from "next/link";
import Tilt from "@/components/site/Tilt";
import { apiGetBodyPublic } from "@/lib/api";
import { Lang } from "@/lib/i18n";
import { SuccessStory } from "@/lib/success-stories";

// "Trusted by well-known Sri Lankans": cricketers, film stars ... who got their
// visa with Gazellekey (success stories marked as a personality in the admin,
// published only with their written permission). Shows nothing until there is one.
const COPY: Record<Lang, { eyebrow: string; title: string; text: string; all: string; visa: string }> = {
  en: {
    eyebrow: "Trusted by well-known Sri Lankans",
    title: "Stars who travelled with Gazellekey",
    text: "Sportsmen, artists and public figures chose us for their visas. Here is what they say.",
    all: "See all success stories",
    visa: "Visa",
  },
  si: {
    eyebrow: "ප්‍රසිද්ධ ශ්‍රී ලාංකිකයින්ගේ විශ්වාසය",
    title: "Gazellekey සමඟ ගමන් කළ තරු",
    text: "ක්‍රීඩකයින්, කලාකරුවන් සහ ප්‍රසිද්ධ පුද්ගලයින් ඔවුන්ගේ වීසා සඳහා අපව තෝරා ගත්තා. ඔවුන් පවසන දේ මෙන්න.",
    all: "සියලු සාර්ථක කතා බලන්න",
    visa: "වීසා",
  },
  ta: {
    eyebrow: "பிரபல இலங்கையர்களின் நம்பிக்கை",
    title: "Gazellekey உடன் பயணித்த நட்சத்திரங்கள்",
    text: "விளையாட்டு வீரர்கள், கலைஞர்கள் மற்றும் பிரபலங்கள் தங்கள் விசாவுக்கு எங்களைத் தேர்ந்தெடுத்தனர். அவர்கள் சொல்வது இதோ.",
    all: "அனைத்து வெற்றிக் கதைகளையும் பாருங்கள்",
    visa: "விசா",
  },
  es: {
    eyebrow: "La confianza de srilanqueses conocidos",
    title: "Estrellas que viajaron con Gazellekey",
    text: "Deportistas, artistas y figuras públicas nos eligieron para sus visados. Esto es lo que dicen.",
    all: "Ver todas las historias de éxito",
    visa: "Visado",
  },
};

export default async function PersonalitiesBand({ lang, showAllLink = true }: { lang: Lang; showAllLink?: boolean }) {
  const result = await apiGetBodyPublic<{ data: SuccessStory[] }>(
    "/api/success-stories?featured=true&pageSize=12",
  );
  const people = result.ok ? result.body.data : [];
  if (people.length == 0) {
    return null;
  }
  const c = COPY[lang];

  return (
    <section className="relative isolate overflow-hidden bg-navy-950 py-24 text-white">
      <div className="grid-floor -z-10 opacity-60" aria-hidden="true" />
      <div
        className="absolute inset-0 -z-10"
        style={{ background: "radial-gradient(50rem 26rem at 50% -10%, rgb(212 166 74 / 0.32), transparent 65%), radial-gradient(34rem 20rem at 100% 100%, rgb(212 166 74 / 0.14), transparent 60%)" }}
      />
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-gold-400/50 bg-gold-500/10 px-4 py-1.5 text-xs font-semibold tracking-[0.2em] text-gold-400 uppercase">
            ⭐ {c.eyebrow}
          </p>
          <h2 className="text-3d mt-5 text-4xl sm:text-5xl">{c.title}</h2>
          <p className="mt-4 text-white/70">{c.text}</p>
        </div>

        <ul className={`mt-14 grid gap-8 ${people.length == 1 ? "mx-auto max-w-md" : people.length == 2 ? "mx-auto max-w-4xl md:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-3"}`}>
          {people.map((person, index) => {
            const details = [person.visaType ?? c.visa, person.country, person.visaYear].filter(Boolean).join(" · ");
            return (
              <li key={person.id} className="rise" style={{ animationDelay: `${index * 90}ms` }}>
                <Tilt className="h-full rounded-[2rem]" max={7}>
                  <article className="flex h-full flex-col overflow-hidden rounded-[2rem] border border-gold-400/40 bg-linear-to-b from-navy-800 to-navy-900 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.1)]">
                    <div className="relative aspect-[4/5] overflow-hidden">
                      {person.photos[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={person.photos[0]} alt={person.name} loading="lazy" className="h-full w-full object-cover object-[50%_20%]" />
                      ) : (
                        <div className="grid h-full place-items-center bg-navy-800 text-6xl font-bold text-gold-400">
                          {person.name.split(/\s+/).map((word) => word[0]).join("").slice(0, 2)}
                        </div>
                      )}
                      <span className="absolute inset-0 bg-linear-to-t from-navy-950 via-navy-950/20 to-transparent" />
                      <span className="absolute top-4 left-4 rounded-full bg-gold-500 px-3 py-1 text-xs font-bold text-navy-950 shadow-lg">⭐ {person.knownAs}</span>
                      <div className="absolute inset-x-0 bottom-0 p-6">
                        <h3 className="text-2xl font-bold">{person.name}</h3>
                        <p className="text-sm text-gold-400">{details}</p>
                      </div>
                    </div>
                    {/* more photos from the same day */}
                    {person.photos.length > 1 ? (
                      <div className={`grid gap-2 px-5 pt-5 ${person.photos.length == 2 ? "grid-cols-1" : person.photos.length == 3 ? "grid-cols-2" : "grid-cols-3"}`}>
                        {person.photos.slice(1, 4).map((photo) => (
                          <a key={photo} href={photo} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-2xl ring-1 ring-gold-400/40">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={photo} alt={person.name} loading="lazy" className={`w-full object-cover object-top transition duration-500 hover:scale-105 ${person.photos.length == 2 ? "aspect-[16/10]" : "aspect-[4/3]"}`} />
                          </a>
                        ))}
                      </div>
                    ) : null}
                    {person.quote ? (
                      <blockquote className="flex-1 px-6 py-6">
                        <p className="text-lg leading-7 text-white/90 italic">
                          <span className="mr-1 font-serif text-3xl leading-none text-gold-400">&ldquo;</span>
                          {person.quote}
                          <span className="ml-1 font-serif text-3xl leading-none text-gold-400">&rdquo;</span>
                        </p>
                      </blockquote>
                    ) : person.story ? (
                      <p className="flex-1 px-6 py-5 text-[0.95rem] leading-7 text-white/80">{person.story}</p>
                    ) : null}
                  </article>
                </Tilt>
              </li>
            );
          })}
        </ul>

        {showAllLink ? (
          <div className="mt-12 text-center">
            <Link href="/success-stories" className="btn-gold">{c.all} →</Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}

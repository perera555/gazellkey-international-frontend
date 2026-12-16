import Link from "next/link";
import ReviewsMover from "@/components/site/ReviewsMover";
import Stars from "@/components/site/Stars";
import { apiGetBodyPublic } from "@/lib/api";
import { Lang } from "@/lib/i18n";
import { REVIEW_WORDS } from "@/lib/review-words";
import { Review, ReviewSummary } from "@/lib/types";

// Home page "Complement / Recommendations - What our customers say": the star
// summary and every review (customers' own and the ones staff added from
// Facebook, Google and the old website) gliding across the screen.
export default async function ReviewsBand({ lang }: { lang: Lang }) {
  const result = await apiGetBodyPublic<{ data: Review[]; summary: ReviewSummary }>("/api/reviews?pageSize=40");
  if (!result.ok || result.body.data.length == 0) {
    return null;
  }
  const { data: reviews, summary } = result.body;
  const w = REVIEW_WORDS[lang];

  return (
    <section id="reviews" className="stage-3d scroll-mt-28 overflow-hidden bg-linear-to-b from-ivory-100 to-navy-50 py-20">
      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="eyebrow">{w.eyebrow}</p>
            <h2 className="heading-display mt-3 text-3xl sm:text-5xl">{w.title}</h2>
            <p className="mt-4 text-slate-600">{w.text}</p>
          </div>
          {summary.count > 0 ? (
            <div className="card-3d flex items-center gap-4 px-6 py-4">
              <p className="font-display text-5xl font-semibold text-navy-950">{summary.average?.toFixed(1)}</p>
              <div>
                <Stars rating={summary.average ?? 0} size={20} />
                <p className="mt-1 text-sm text-slate-500">
                  {w.basedOn} {summary.count} {w.reviews}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-10">
        <ReviewsMover reviews={reviews} lang={lang} />
      </div>

      <div className="container-page mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/reviews" className="btn-gold">{w.all} →</Link>
        <Link href="/travel#reviews" className="btn-outline">{w.write}</Link>
      </div>
    </section>
  );
}

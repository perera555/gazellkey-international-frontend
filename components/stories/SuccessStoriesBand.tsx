import Link from "next/link";
import StoryCard from "@/components/stories/StoryCard";
import { apiGetBodyPublic } from "@/lib/api";
import { SITE_URL } from "@/lib/social";
import { SuccessStory } from "@/lib/success-stories";

// Highlight band (home page and Work visa page): the latest visa success
// stories. Shows an invitation to share when there are none yet.
export default async function SuccessStoriesBand() {
  const result = await apiGetBodyPublic<{ data: SuccessStory[]; pagination?: { totalCount: number } }>("/api/success-stories?pageSize=3");
  const stories = result.ok ? result.body.data : [];
  const total = result.ok ? (result.body.pagination?.totalCount ?? stories.length) : 0;

  return (
    <section className="reveal relative overflow-hidden bg-linear-to-br from-emerald-900 via-navy-900 to-navy-950 py-20 text-white">
      <div className="grid-floor" aria-hidden="true" />
      <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-emerald-400/15 blur-3xl" aria-hidden="true" />
      <div className="container-page relative">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full bg-emerald-400/15 px-4 py-1.5 text-xs font-semibold tracking-[0.2em] text-emerald-200 uppercase ring-1 ring-emerald-300/30">
              ✅ Visa success stories
            </p>
            <h2 className="text-3d mt-4 font-display text-3xl sm:text-5xl">They got their visa with Gazellekey</h2>
            <p className="mt-3 text-white/75">
              Real people, real jobs abroad. Read how we helped them - and share your own story when your visa comes through.
            </p>
          </div>
          {total > 0 ? (
            <div className="text-right">
              <p className="font-display text-5xl text-gold-400">{total}</p>
              <p className="text-xs tracking-wide text-white/60 uppercase">happy {total == 1 ? "story" : "stories"}</p>
            </div>
          ) : null}
        </div>

        {stories.length > 0 ? (
          <div className="mt-10 grid gap-6 text-left md:grid-cols-2 lg:grid-cols-3">
            {stories.map((story) => (
              <StoryCard key={story.id} story={story} siteUrl={SITE_URL} compact />
            ))}
          </div>
        ) : null}

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/success-stories" className="btn-gold">
            See all success stories →
          </Link>
          <Link href="/account/success-story" className="btn-glass">
            Got your visa? Share your story
          </Link>
        </div>
      </div>
    </section>
  );
}

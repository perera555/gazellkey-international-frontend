import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/site/PageHero";
import Pagination from "@/components/site/Pagination";
import PersonalitiesBand from "@/components/stories/PersonalitiesBand";
import StoryCard from "@/components/stories/StoryCard";
import { getDictionary } from "@/lib/i18n-server";
import { apiGetBody, toQuery } from "@/lib/api";
import { SITE_URL } from "@/lib/social";
import { SuccessStory } from "@/lib/success-stories";
import { Pagination as PageInfo } from "@/lib/types";

export const metadata: Metadata = {
  title: "Visa success stories",
  description: "Customers who got their work visa abroad with Gazellekey International share their stories, photos and videos.",
};

// Public: published visa success stories (customers agreed to show them)
export default async function SuccessStoriesPage({ searchParams }: PageProps<"/success-stories">) {
  const params = await searchParams;
  const result = await apiGetBody<{ data: SuccessStory[]; pagination: PageInfo }>(
    `/api/success-stories${toQuery(params, ["pageNumber"], { pageSize: "12" })}`,
  );
  const stories = result.ok ? result.body.data : [];
  const { lang } = await getDictionary();

  return (
    <>
      <PageHero
        eyebrow="Visa success stories"
        title="They got their visa with Gazellekey"
        text="Real people who went to work abroad with our help - in their own words, with their photos and videos."
        image="/images/travel-plane.jpg"
      />
      {/* well-known personalities first */}
      <PersonalitiesBand lang={lang} showAllLink={false} />

      <section className="bg-linear-to-b from-navy-50 to-ivory-100">
        <div className="container-page py-14">
          <div className="mb-10 flex flex-col items-start justify-between gap-4 rounded-3xl bg-linear-to-r from-emerald-700 to-emerald-900 p-6 text-white sm:flex-row sm:items-center sm:p-8">
            <div>
              <h2 className="font-display text-2xl">Got your visa with us?</h2>
              <p className="mt-1 text-white/80">Share your story, photos or a short video - it helps others trust us and follow your path.</p>
            </div>
            <Link href="/account/success-story" className="btn-gold shrink-0">
              Share your success story
            </Link>
          </div>

          {stories.length == 0 ? (
            <p className="card px-6 py-12 text-center text-slate-600">The first stories are coming soon.</p>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {stories.map((story) => (
                <StoryCard key={story.id} story={story} siteUrl={SITE_URL} />
              ))}
            </div>
          )}
          {result.ok ? <Pagination pagination={result.body.pagination} basePath="/success-stories" searchParams={params} /> : null}

          <div className="mt-14 flex flex-col items-start justify-between gap-4 rounded-3xl bg-linear-to-r from-navy-950 to-navy-900 p-8 text-white sm:flex-row sm:items-center">
            <div>
              <h2 className="text-3d font-display text-2xl">Your story could be next</h2>
              <p className="mt-1 text-white/70">See the jobs abroad we are hiring for now.</p>
            </div>
            <Link href="/jobs" className="btn-gold">Browse jobs abroad</Link>
          </div>
        </div>
      </section>
    </>
  );
}

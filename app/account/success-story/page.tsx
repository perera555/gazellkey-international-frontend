import type { Metadata } from "next";
import Link from "next/link";
import { AccountHeading } from "@/components/account/AccountTable";
import SuccessStoryForm from "@/components/stories/SuccessStoryForm";
import { apiGetMine } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { requireCustomer } from "@/lib/session";
import { SuccessStory, storyAnchor } from "@/lib/success-stories";

export const metadata: Metadata = { title: "Share your success story" };

const STATUS: Record<SuccessStory["status"], { text: string; tone: string }> = {
  DRAFT: { text: "Waiting for our team to check", tone: "bg-amber-100 text-amber-800" },
  PUBLISHED: { text: "On our website", tone: "bg-emerald-100 text-emerald-800" },
  ARCHIVED: { text: "Not shown", tone: "bg-slate-100 text-slate-600" },
};

// My account: share a visa success story, and see the ones already sent
export default async function MySuccessStoryPage() {
  const [user, mine] = await Promise.all([
    requireCustomer("/account/success-story"),
    apiGetMine<SuccessStory[]>("/api/success-stories?mine=true&pageSize=20", "/account/success-story"),
  ]);
  const stories = mine.ok ? mine.data : [];

  return (
    <>
      <AccountHeading
        title="Share your success story"
        text="Got your work visa with Gazellekey? Tell others how we helped - with photos and a short video if you like."
      />
      <SuccessStoryForm defaultName={`${user.firstName} ${user.lastName ?? ""}`.trim()} />

      {stories.length > 0 ? (
        <section className="mt-10">
          <h2 className="text-lg font-semibold text-navy-950">Your stories</h2>
          <ul className="card mt-4 divide-y divide-slate-100">
            {stories.map((story) => (
              <li key={story.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
                <div>
                  <p className="font-medium text-navy-900">{story.country}</p>
                  <p className="text-xs text-slate-500">Sent {formatDate(story.createdAt)}</p>
                </div>
                <span className="flex items-center gap-3">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS[story.status].tone}`}>{STATUS[story.status].text}</span>
                  {story.status == "PUBLISHED" ? (
                    <Link href={`/success-stories#${storyAnchor(story.id)}`} className="text-xs font-semibold text-navy-800 underline">
                      View
                    </Link>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}

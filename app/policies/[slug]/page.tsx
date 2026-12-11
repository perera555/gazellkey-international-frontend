import type { Metadata } from "next";
import Link from "next/link";
import Markdown, { headingsOf } from "@/components/legal/Markdown";
import PrintButton from "@/components/site/PrintButton";
import { apiGet, apiGetItem } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { CATEGORY_LABELS, Policy, PolicySummary } from "@/lib/policies";
import { COMPANY } from "@/lib/social";

export async function generateMetadata({ params }: PageProps<"/policies/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const result = await apiGet<Policy>(`/api/policies/${encodeURIComponent(slug)}`);
  if (!result.ok) return { title: "Policy" };
  return {
    title: result.data.title,
    description: result.data.summary ?? undefined,
    alternates: { canonical: `/policies/${slug}` },
  };
}

// One policy: version, effective date, "On this page", the text, print
export default async function PolicyPage({ params }: PageProps<"/policies/[slug]">) {
  const { slug } = await params;
  const [policy, list] = await Promise.all([
    apiGetItem<Policy>(`/api/policies/${encodeURIComponent(slug)}`),
    apiGet<PolicySummary[]>("/api/policies"),
  ]);
  const headings = headingsOf(policy.body);
  const others = list.ok ? list.data.filter((each) => each.slug != policy.slug) : [];

  return (
    <div className="bg-navy-50 print:bg-white">
      <div className="container-page py-10 sm:py-14">
        <nav className="text-sm text-slate-500 print:hidden" aria-label="Breadcrumb">
          <Link href="/policies" className="hover:text-gold-600">Policies and terms</Link>
          <span className="mx-2">/</span>
          <span className="text-navy-900">{policy.title}</span>
        </nav>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_17rem]">
          <article className="card p-6 sm:p-10 print:p-0 print:shadow-none print:ring-0">
            <p className="eyebrow">{CATEGORY_LABELS[policy.category] ?? "Policy"}</p>
            <h1 className="heading-display mt-2 text-3xl text-navy-950 sm:text-4xl">{policy.title}</h1>
            <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500">
              <span>Version <b className="text-navy-900">{policy.version}</b></span>
              <span>Effective from <b className="text-navy-900">{formatDate(policy.effectiveDate)}</b></span>
              <span>{COMPANY.legalName}</span>
            </p>
            {policy.summary ? <p className="mt-5 rounded-xl bg-navy-50 px-4 py-3 text-navy-900">{policy.summary}</p> : null}
            <div className="mt-6">
              <Markdown text={policy.body} />
            </div>
          </article>

          <aside className="space-y-4 print:hidden lg:sticky lg:top-28 lg:self-start">
            {headings.length > 2 ? (
              <nav className="card p-5" aria-label="On this page">
                <h2 className="text-xs font-bold tracking-wide text-slate-500 uppercase">On this page</h2>
                <ol className="mt-3 space-y-1.5 text-sm">
                  {headings.map((heading) => (
                    <li key={heading.id}>
                      <a href={`#${heading.id}`} className="text-slate-600 hover:text-gold-600">{heading.text}</a>
                    </li>
                  ))}
                </ol>
              </nav>
            ) : null}
            <div className="card space-y-2 p-5">
              <PrintButton />
              <Link href="/account/requests" className="btn-outline btn-sm w-full">Ask a question / make a request</Link>
            </div>
            {others.length > 0 ? (
              <nav className="card p-5" aria-label="Other policies">
                <h2 className="text-xs font-bold tracking-wide text-slate-500 uppercase">Other policies</h2>
                <ul className="mt-3 space-y-1.5 text-sm">
                  {others.map((other) => (
                    <li key={other.slug}>
                      <Link href={`/policies/${other.slug}`} className="text-slate-600 hover:text-gold-600">{other.title}</Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}
          </aside>
        </div>
      </div>
    </div>
  );
}

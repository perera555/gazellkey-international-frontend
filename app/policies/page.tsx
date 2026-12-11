import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/site/PageHero";
import CookieSettingsButton from "@/components/legal/CookieSettingsButton";
import ErrorNote from "@/components/site/ErrorNote";
import { apiGet } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { CATEGORY_LABELS, CATEGORY_ORDER, PolicySummary } from "@/lib/policies";
import { COMPANY } from "@/lib/social";

export const metadata: Metadata = {
  title: "Policies and terms",
  description:
    "Terms and Conditions, Privacy Policy, Cookie Policy, Payment, Cancellation and Refund policies, flight, hotel and tour package terms and the visa consultation disclaimer of Gazellekey International.",
  alternates: { canonical: "/policies" },
};

// Every customer policy, grouped (the texts are edited in the admin)
export default async function PoliciesPage() {
  const result = await apiGet<PolicySummary[]>("/api/policies");
  const groups = result.ok
    ? CATEGORY_ORDER.map((category) => ({
        category,
        policies: result.data.filter((policy) => (CATEGORY_ORDER.includes(policy.category) ? policy.category : "GENERAL") == category),
      })).filter((group) => group.policies.length > 0)
    : [];

  return (
    <>
      <PageHero
        eyebrow="Customer policies"
        title="Policies and terms"
        text="Clear rules for bookings, payments, cancellations and refunds, and how we look after your personal information."
      />
      <div className="container-page py-14">
        <div className="grid gap-10 lg:grid-cols-[1fr_18rem]">
          <div className="space-y-10">
            {!result.ok ? <ErrorNote message={result.message} /> : null}
            {groups.map((group) => (
              <section key={group.category}>
                <h2 className="eyebrow">{CATEGORY_LABELS[group.category]}</h2>
                <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                  {group.policies.map((policy) => (
                    <li key={policy.slug}>
                      <Link
                        href={`/policies/${policy.slug}`}
                        className="card group flex h-full flex-col p-5 transition hover:-translate-y-0.5 hover:ring-gold-400"
                      >
                        <span className="font-semibold text-navy-950 group-hover:text-gold-600">{policy.title}</span>
                        {policy.summary ? <span className="mt-1.5 text-sm text-slate-600">{policy.summary}</span> : null}
                        <span className="mt-auto pt-3 text-xs text-slate-500">
                          Version {policy.version} · effective {formatDate(policy.effectiveDate)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
            <div className="card space-y-3 p-5 text-sm text-slate-600">
              <h2 className="font-semibold text-navy-950">Questions about a policy?</h2>
              <p>Our team will explain anything before you book.</p>
              <p>
                <a href={`tel:${COMPANY.phone.replace(/\s+/g, "")}`} className="font-medium text-navy-900 hover:text-gold-600">
                  📞 {COMPANY.phone}
                </a>
                <br />
                <a href={`mailto:${COMPANY.email}`} className="font-medium text-navy-900 hover:text-gold-600">
                  ✉️ {COMPANY.email}
                </a>
              </p>
              <Link href="/account/requests" className="btn-outline btn-sm w-full">
                Cancellation, refund or complaint
              </Link>
            </div>
            <div className="card space-y-3 p-5 text-sm text-slate-600">
              <h2 className="font-semibold text-navy-950">Cookies</h2>
              <p>Choose which optional cookies this website may use.</p>
              <CookieSettingsButton className="btn-outline btn-sm w-full" />
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}

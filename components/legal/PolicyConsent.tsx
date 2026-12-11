"use client";

import { POLICY_TITLES } from "@/lib/policies";

// "I have read and accept ..." with links to each policy (open in a new tab,
// so the form keeps what the customer typed). The backend refuses the step
// without it and records which policy versions were accepted.
export default function PolicyConsent({
  slugs,
  checked,
  onChange,
  intro = "I have read and accept the",
  note,
  id = "policy-consent",
  dark = false,
}: {
  slugs: readonly string[];
  checked: boolean;
  onChange: (checked: boolean) => void;
  intro?: string;
  note?: string;
  id?: string;
  dark?: boolean;
}) {
  const unique = [...new Set(slugs)];
  return (
    <div className={`rounded-xl px-4 py-3 text-sm ${dark ? "bg-white/5 text-white/80 ring-1 ring-white/15" : "bg-navy-50 text-slate-700 ring-1 ring-slate-200"}`}>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3">
        <input
          id={id}
          type="checkbox"
          required
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 accent-gold-500"
        />
        <span>
          {intro}{" "}
          {unique.map((slug, index) => (
            <span key={slug}>
              <a
                href={`/policies/${slug}`}
                target="_blank"
                rel="noopener"
                className={`font-medium underline underline-offset-2 ${dark ? "text-gold-400" : "text-navy-900 hover:text-gold-600"}`}
              >
                {POLICY_TITLES[slug] ?? slug}
              </a>
              {index < unique.length - 2 ? ", " : index == unique.length - 2 ? " and " : ""}
            </span>
          ))}
          .
        </span>
      </label>
      {note ? <p className={`mt-2 pl-8 text-xs ${dark ? "text-white/60" : "text-slate-500"}`}>{note}</p> : null}
    </div>
  );
}

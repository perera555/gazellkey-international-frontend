"use client";

import { ReactNode, useState } from "react";
import { saveConsent, useConsent } from "@/lib/consent";

// Wraps a Google Map or a YouTube / Facebook video. Until the visitor allows
// external content (cookie settings), a placeholder is shown instead, with
// "Load once", "Always allow" and a link to open it on the provider's site.
export default function ExternalEmbed({
  children,
  provider,
  openUrl,
  className = "",
  dark = false,
}: {
  children: ReactNode;
  provider: string; // "Google Maps", "YouTube" ...
  openUrl?: string | null;
  className?: string;
  dark?: boolean;
}) {
  const consent = useConsent();
  const [loadOnce, setLoadOnce] = useState(false);

  if (consent == "external" || loadOnce) {
    return <>{children}</>;
  }

  return (
    <div
      className={`grid place-items-center px-6 py-8 text-center ${dark ? "bg-navy-950 text-white/80" : "bg-navy-50 text-slate-600"} ${className}`}
    >
      <div className="max-w-sm space-y-3">
        <p className={`font-semibold ${dark ? "text-white" : "text-navy-950"}`}>{provider}</p>
        <p className="text-sm">
          This content is provided by {provider}, which may set cookies when it loads.
        </p>
        {consent == "unknown" ? null : (
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" className="btn-gold btn-sm" onClick={() => setLoadOnce(true)}>
              Show {provider}
            </button>
            <button type="button" className={dark ? "btn-glass btn-sm" : "btn-outline btn-sm"} onClick={() => saveConsent(true)}>
              Always allow
            </button>
          </div>
        )}
        {openUrl ? (
          <a href={openUrl} target="_blank" rel="noopener noreferrer" className="inline-block text-sm font-medium underline">
            Open on {provider} ↗
          </a>
        ) : null}
      </div>
    </div>
  );
}

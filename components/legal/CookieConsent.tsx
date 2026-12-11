"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { OPEN_SETTINGS, readConsent, saveConsent, useConsent } from "@/lib/consent";

// The cookie banner (first visit) and the "Cookie settings" window (footer
// link, any time). Strictly necessary cookies cannot be switched off.
export default function CookieConsent() {
  const consent = useConsent();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [external, setExternal] = useState(false);

  useEffect(() => {
    const open = () => {
      setExternal(readConsent()?.external ?? false);
      setSettingsOpen(true);
    };
    window.addEventListener(OPEN_SETTINGS, open);
    return () => window.removeEventListener(OPEN_SETTINGS, open);
  }, []);

  function choose(allowExternal: boolean) {
    saveConsent(allowExternal);
    setSettingsOpen(false);
  }

  if (settingsOpen) {
    return (
      <div className="fixed inset-0 z-[70] grid place-items-center bg-navy-950/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="cookie-settings-title">
        <div className="card max-h-[90vh] w-full max-w-lg overflow-y-auto p-6">
          <h2 id="cookie-settings-title" className="heading-display text-xl text-navy-950">Cookie settings</h2>
          <p className="mt-2 text-sm text-slate-600">
            Choose which cookies this website may use. You can change this any time with “Cookie settings” at the bottom of every page.{" "}
            <Link href="/policies/cookies" className="font-medium text-gold-600 underline" onClick={() => setSettingsOpen(false)}>
              Cookie Policy
            </Link>
          </p>
          <ul className="mt-5 space-y-3">
            <li className="rounded-xl bg-navy-50 p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold text-navy-950">Strictly necessary</span>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">Always on</span>
              </div>
              <p className="mt-1 text-sm text-slate-600">Keep you signed in, remember your cart, language and these choices, and keep the website secure.</p>
            </li>
            <li className="rounded-xl bg-navy-50 p-4">
              <label className="flex cursor-pointer items-center justify-between gap-3">
                <span className="font-semibold text-navy-950">External content: maps and videos</span>
                <input
                  type="checkbox"
                  className="h-5 w-5 accent-gold-500"
                  checked={external}
                  onChange={(event) => setExternal(event.target.checked)}
                />
              </label>
              <p className="mt-1 text-sm text-slate-600">
                Shows Google Maps and YouTube / Facebook videos inside our pages. Google, YouTube and Facebook may then set their own cookies.
              </p>
            </li>
          </ul>
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <button type="button" className="btn-outline btn-sm" onClick={() => choose(false)}>Necessary only</button>
            <button type="button" className="btn-gold btn-sm" onClick={() => choose(external)}>Save my choice</button>
          </div>
        </div>
      </div>
    );
  }

  if (consent != "none") return null; // already chosen (or not loaded yet)

  return (
    <div className="fixed inset-x-3 bottom-3 z-[60] sm:inset-x-auto sm:right-4 sm:bottom-4 sm:max-w-md print:hidden" role="region" aria-label="Cookie choices">
      <div className="card p-5 shadow-[0_30px_60px_-20px_rgba(6,11,26,0.55)] ring-1 ring-slate-200">
        <p className="font-semibold text-navy-950">🍪 Cookies on this website</p>
        <p className="mt-1.5 text-sm text-slate-600">
          We use necessary cookies to run the website. With your permission we also show Google Maps and videos, which set their own cookies. No advertising cookies.{" "}
          <Link href="/policies/cookies" className="font-medium text-gold-600 underline">Cookie Policy</Link>
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="btn-gold btn-sm" onClick={() => choose(true)}>Accept all</button>
          <button type="button" className="btn-outline btn-sm" onClick={() => choose(false)}>Necessary only</button>
          <button
            type="button"
            className="px-2 text-sm font-medium text-slate-600 underline hover:text-navy-900"
            onClick={() => {
              setExternal(false);
              setSettingsOpen(true);
            }}
          >
            Settings
          </button>
        </div>
      </div>
    </div>
  );
}

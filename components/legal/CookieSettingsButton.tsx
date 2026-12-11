"use client";

import { openCookieSettings } from "@/lib/consent";

// "Cookie settings" - opens the cookie choices window (components/legal/CookieConsent)
export default function CookieSettingsButton({ className, label = "Cookie settings" }: { className?: string; label?: string }) {
  return (
    <button type="button" onClick={openCookieSettings} className={className}>
      {label}
    </button>
  );
}

"use client";

import { useSyncExternalStore } from "react";

// Cookie consent (see the Cookie Policy). Strictly necessary cookies are
// always on; the only optional category is external content - Google Maps
// and YouTube / Facebook videos, which set their own cookies.
// The choice is kept in the "gk-consent" cookie for 12 months.

export const CONSENT_COOKIE = "gk-consent";
const CHANGED = "gk-consent-changed";
export const OPEN_SETTINGS = "gk-open-cookie-settings";
const VERSION = "1";

export type Consent = { external: boolean; date: string };

export function readConsent(): Consent | null {
  if (typeof document == "undefined") return null;
  const raw = document.cookie.split("; ").find((part) => part.startsWith(`${CONSENT_COOKIE}=`));
  if (!raw) return null;
  const params = new URLSearchParams(decodeURIComponent(raw.slice(CONSENT_COOKIE.length + 1)));
  if (params.get("v") != VERSION) return null; // asked again when the categories change
  return { external: params.get("external") == "1", date: params.get("date") ?? "" };
}

export function saveConsent(external: boolean) {
  const value = new URLSearchParams({ v: VERSION, external: external ? "1" : "0", date: new Date().toISOString().slice(0, 10) });
  const secure = location.protocol == "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(value.toString())}; Max-Age=${60 * 60 * 24 * 365}; Path=/; SameSite=Lax${secure}`;
  window.dispatchEvent(new Event(CHANGED));
}

export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_SETTINGS));
}

// The current choice, kept up to date in every component that uses it.
// "unknown" before the page has loaded in the browser.
function subscribe(callback: () => void) {
  window.addEventListener(CHANGED, callback);
  return () => window.removeEventListener(CHANGED, callback);
}
function snapshot() {
  const consent = readConsent();
  return consent == null ? "none" : consent.external ? "external" : "necessary";
}
export function useConsent(): "unknown" | "none" | "necessary" | "external" {
  return useSyncExternalStore(subscribe, snapshot, () => "unknown");
}

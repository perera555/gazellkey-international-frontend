import { Division } from "@/lib/types";

// Our offices in Sri Lanka and around the world, added by staff in the admin
// (Website > Branches; backend: /api/branches). The API only returns published ones.
export type Branch = {
  id: string;
  name: string;
  type: "HEAD_OFFICE" | "BRANCH" | "PARTNER";
  country: string;
  city: string;
  address: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  openingHours: string | null;
  managerName: string | null;
  mapUrl: string | null;
  photo: string | null;
  description: string | null;
  divisions: Division[];
};

export const HOME_COUNTRY = "Sri Lanka";

export function isHomeCountry(branch: Pick<Branch, "country">) {
  return branch.country.trim().toLowerCase() == HOME_COUNTRY.toLowerCase();
}

// Flag emoji for the countries we are most likely to have offices in
const COUNTRY_CODES: Record<string, string> = {
  "sri lanka": "LK",
  "united arab emirates": "AE",
  uae: "AE",
  dubai: "AE",
  qatar: "QA",
  "saudi arabia": "SA",
  kuwait: "KW",
  oman: "OM",
  bahrain: "BH",
  maldives: "MV",
  india: "IN",
  malaysia: "MY",
  singapore: "SG",
  japan: "JP",
  "south korea": "KR",
  korea: "KR",
  israel: "IL",
  cyprus: "CY",
  romania: "RO",
  poland: "PL",
  italy: "IT",
  "united kingdom": "GB",
  uk: "GB",
  australia: "AU",
  canada: "CA",
  "new zealand": "NZ",
  germany: "DE",
  france: "FR",
  "united states": "US",
  usa: "US",
  jordan: "JO",
  lebanon: "LB",
  thailand: "TH",
  china: "CN",
  "hong kong": "HK",
};

export function countryFlag(country: string) {
  const code = COUNTRY_CODES[country.trim().toLowerCase()];
  if (!code) return "🌍";
  return String.fromCodePoint(...[...code].map((letter) => 0x1f1e6 + letter.charCodeAt(0) - 65));
}

// Google Maps: the link staff pasted, or a search for the address
export function directionsUrl(branch: Branch) {
  if (branch.mapUrl) return branch.mapUrl;
  const query = [branch.name.includes("Gazellekey") ? branch.name : `Gazellekey ${branch.name}`, branch.address, branch.city, branch.country]
    .filter(Boolean)
    .join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

// A map that can sit in the page (no API key needed)
export function embedMapUrl(branch: Branch) {
  const query = [branch.address, branch.city, branch.country].filter(Boolean).join(", ");
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`;
}

// "+94 77 123 4567" -> "94771234567" for tel: / wa.me links
export function digits(phone: string) {
  return phone.replace(/[^\d+]/g, "");
}

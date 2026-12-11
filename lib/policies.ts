// Customer policies (edited in the admin: Website > Policies & terms) and
// what the customer accepts at each step. The backend keeps the same lists
// (gazellkey-international lib/policies.ts) and records each acceptance.

export type PolicySummary = {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  category: string;
  version: string;
  effectiveDate: string;
  updatedAt: string;
};

export type Policy = PolicySummary & { body: string };

// Names used in the "I accept" checkbox, so it can show before the list loads
export const POLICY_TITLES: Record<string, string> = {
  terms: "Terms and Conditions",
  privacy: "Privacy Policy",
  cookies: "Cookie Policy",
  payment: "Payment Policy",
  cancellation: "Cancellation Policy",
  refund: "Refund Policy",
  "flight-booking": "Flight Booking and Ticketing Policy",
  "hotel-reservation": "Hotel Reservation Policy",
  "tour-package": "Tour Package Terms and Conditions",
  "visa-disclaimer": "Visa Consultation Disclaimer",
  "travel-insurance": "Travel Insurance Disclaimer",
  complaints: "Complaints and Dispute Resolution Policy",
  copyright: "Website Copyright and Intellectual Property Policy",
  "data-protection": "Customer Data Protection Policy",
};

export const CATEGORY_LABELS: Record<string, string> = {
  GENERAL: "General",
  BOOKINGS: "Bookings, payments and refunds",
  TRAVEL: "Travel services",
  DATA: "Privacy and your data",
};
export const CATEGORY_ORDER = ["GENERAL", "BOOKINGS", "TRAVEL", "DATA"];

export const CONSENT_SETS = {
  REGISTER: ["terms", "privacy"],
  ENQUIRY: ["privacy"],
  VISA_ENQUIRY: ["privacy", "visa-disclaimer"],
  QUOTATION_ACCEPT: ["terms", "cancellation", "refund", "payment"],
  CHECKOUT: ["terms", "payment", "refund", "cancellation"],
  RENTAL_BOOKING: ["terms", "payment", "cancellation", "refund"],
} as const;

// The extra policy for a kind of travel booking (same rules as the backend)
export function travelPoliciesFor(serviceType: string | null | undefined): string[] {
  const type = (serviceType ?? "").toUpperCase();
  if (/TICKET|FLIGHT|AIR/.test(type)) return ["flight-booking", "travel-insurance"];
  if (/HOTEL/.test(type)) return ["hotel-reservation", "travel-insurance"];
  if (/TOUR|HOLIDAY|PACKAGE/.test(type)) return ["tour-package", "travel-insurance"];
  if (/VISA/.test(type)) return ["visa-disclaimer"];
  if (/INSURANCE/.test(type)) return ["travel-insurance"];
  return ["travel-insurance"];
}

// Footer links: the policies customers look for most
export const FOOTER_POLICIES = ["terms", "privacy", "cookies", "refund", "cancellation", "complaints"];

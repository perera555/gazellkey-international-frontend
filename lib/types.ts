// Shapes returned by the backend API. Kept to the fields the website uses.
// Decimal columns (price, total ...) arrive as strings.

export type Role = "CUSTOMER" | "STAFF" | "FINANCE" | "ADMIN" | "SUPPLIER";

export type Division =
  | "TRAVEL"
  | "EVENTS"
  | "GEMS"
  | "VEHICLES"
  | "IMPORT"
  | "EXPORT";

export type PricingMode = "FIXED" | "ON_REQUEST";
export type Availability = "AVAILABLE" | "RESERVED" | "SOLD";

export interface SessionUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  privileges: string[];
  divisions: Division[];
  photoUrl?: string | null; // profile photo for <img src>, null = show initials
}

export interface Pagination {
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalCount: number;
}

// ─────────────── Public catalogue ───────────────

export interface Tour {
  id: string;
  slug: string;
  title: string;
  tourType: "OUTBOUND" | "INBOUND";
  destination: string;
  country: string | null;
  summary: string;
  itinerary: { day?: number; title?: string; description?: string }[] | null;
  durationDays: number;
  departureDates: string[];
  isCustomisable: boolean;
  inclusions: string[];
  exclusions: string[];
  minGroupSize: number | null;
  maxGroupSize: number | null;
  pricingMode: PricingMode;
  price: string | null;
  currency: string | null;
  images: string[];
}

export interface Hotel {
  id: string;
  slug: string;
  name: string;
  city: string;
  country: string;
  starRating: number | null;
  address: string | null;
  summary: string;
  facilities: string[];
  roomTypes: string[];
  checkInTime: string | null;
  checkOutTime: string | null;
  pricingMode: PricingMode;
  price: string | null; // "from" price per night
  currency: string | null;
  images: string[];
}

export interface EventItem {
  id: string;
  slug: string;
  name: string;
  eventType: string;
  description: string;
  venue: string;
  city: string | null;
  country: string | null;
  startDate: string;
  endDate: string;
  organiser: string | null;
  capacity: number | null;
  registrationOpen: boolean;
  fee: string | null;
  currency: string | null;
  terms: string | null;
  images: string[];
  seatsLeft: number | null;
}

export interface PublicDocument {
  id: string;
  type: string;
  title: string;
  fileName: string;
  mimeType: string;
  size: number;
  createdAt: string;
}

export interface GemItem {
  id: string;
  sku: string;
  name: string;
  itemType: "GEMSTONE" | "JEWELLERY";
  category: string;
  description: string;
  weight: string | null;
  weightUnit: string;
  colour: string | null;
  cut: string | null;
  shape: string | null;
  clarity: string | null;
  origin: string | null;
  treatment: string | null;
  metal: string | null;
  pricingMode: PricingMode;
  price: string | null;
  currency: string | null;
  availability: Availability;
  images: string[];
  certificates?: PublicDocument[];
}

export interface Vehicle {
  id: string;
  sku: string;
  listingType: "NEW_VEHICLE" | "USED_VEHICLE" | "SPARE_PART" | "HEAVY_MACHINERY";
  title: string;
  description: string;
  make: string | null;
  model: string | null;
  year: number | null;
  condition: string | null;
  mileageKm: number | null;
  operatingHours: number | null;
  fuelType: string | null;
  transmission: string | null;
  partNumber: string | null;
  compatibleWith: string[];
  specifications: Record<string, unknown> | null;
  stock: number;
  pricingMode: PricingMode;
  price: string | null;
  currency: string | null;
  availability: Availability;
  images: string[];
}

export interface TradeProduct {
  id: string;
  sku: string;
  direction: "IMPORT" | "EXPORT";
  category: string;
  name: string;
  description: string;
  origin: string | null;
  specifications: Record<string, unknown> | null;
  packaging: string | null;
  unit: string;
  minimumOrderQty: string | null;
  stockQty: string | null;
  requiresPermit: boolean;
  pricingMode: PricingMode;
  price: string | null;
  compareAtPrice: string | null; // labelled ("was") price, crossed out
  currency: string | null;
  images: string[];
}

// ─────────────── Customer account (/api/me/...) ───────────────

export interface MyEnquiry {
  id: string;
  reference: string;
  division: Division;
  serviceType: string | null;
  subject: string;
  status: string;
  createdAt: string;
}

export interface LineItem {
  id: string;
  description: string;
  quantity: string;
  unit: string;
  unitPrice: string;
  lineTotal: string;
}

export interface MyQuotation {
  id: string;
  reference: string;
  division: Division;
  status: string;
  currency: string;
  subtotal: string;
  discount: string;
  tax: string;
  total: string;
  validUntil: string;
  terms: string | null;
  shippingTerms: string | null;
  notes: string | null;
  createdAt: string;
  items: LineItem[];
  enquiry?: { serviceType: string | null } | null; // decides which booking policy applies
}

export interface MyOrder {
  id: string;
  reference: string;
  division: Division;
  status: string;
  currency: string;
  total: string;
  amountPaid: string;
  createdAt: string;
  items: LineItem[];
  payments?: { id: string; method: string; provider: string | null; status: string; slipDocumentId: string | null; rejectionReason: string | null }[];
  shipments: {
    id: string;
    reference: string;
    status: string;
    carrier: string | null;
    trackingNumber: string | null;
    origin: string | null;
    destination: string | null;
    expectedArrival: string | null;
    isDelayed: boolean;
    delayReason: string | null;
    milestones: {
      id: string;
      status: string;
      location: string | null;
      note: string | null;
      occurredAt: string;
    }[];
  }[];
}

export interface MyPayment {
  id: string;
  reference: string;
  amount: string;
  currency: string;
  method: string;
  status: string;
  provider: string | null;
  slipDocumentId: string | null;
  paidAt: string | null;
  createdAt: string;
  order: { reference: string };
}

// GET /api/bank-transfers/{paymentId}/slip: what to pay, and where the slip stands
export interface MyBankTransfer {
  paymentId: string;
  reference: string; // to write on the transfer
  status: string;
  amount: number;
  currency: string;
  orders: { reference: string; status: string; paymentId: string; paymentStatus: string }[];
  slip: { documentId: string; fileName: string; submittedAt: string; transferDate: string } | null;
  rejectionReason: string | null;
  approvedAt: string | null;
  canSubmit: boolean;
  problem: string | null; // why no slip can be sent now
  payBefore: string | null;
  bank: Omit<BankTransferDetails, "payBefore"> | null;
}

export type ShopPaymentMethod = "PAYHERE" | "STRIPE" | "BANK_TRANSFER";

// ─────────────── Rentals (backend lib/rentals.ts) ───────────────

export interface RentalItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  description: string;
  highlights: string[];
  specifications: Record<string, unknown> | null;
  unit: string;
  pricePerDay: string;
  currency: string;
  quantityOwned: number;
  minQuantity: number;
  deposit: string | null;
  featured: boolean;
  images: string[];
}

export type RentalStatus = "REQUESTED" | "CONFIRMED" | "DELIVERED" | "RETURNED" | "CANCELLED";

// GET /api/me/rentals
export interface MyRental {
  id: string;
  reference: string;
  status: RentalStatus;
  eventType: string;
  startDate: string; // "2026-11-14T00:00:00.000Z" = that calendar day
  endDate: string;
  venue: string;
  city: string;
  needsDelivery: boolean;
  needsSetup: boolean;
  currency: string;
  estimatedTotal: string;
  quotedTotal: string | null;
  cancelReason: string | null;
  createdAt: string;
  items: { id: string; name: string; quantity: number; lineTotal: string }[];
}

// Shop page "collections": retail shop products, or a division's fixed-price items
export type ShopKind = "SHOP" | "GEMS" | "VEHICLES" | "IMPORT" | "EXPORT";

// One entry of GET /api/shop/catalogue (backend lib/shop-catalogue.ts)
export interface ShopListItem {
  itemType: "SHOP_PRODUCT" | "GEM_ITEM" | "VEHICLE_LISTING" | "TRADE_PRODUCT";
  itemId: string;
  kind: ShopKind;
  sku: string;
  name: string;
  category: string;
  brand: string | null;
  summary: string | null;
  image: string | null;
  price: number;
  compareAtPrice: number | null; // only while a sale is running
  discountPercent: number;
  saleEndsAt: string | null;
  currency: string;
  unit: string;
  stock: number | null; // null = not counted
  minQuantity: number;
  wholeNumbers: boolean;
  featured: boolean;
  createdAt: string;
}

export interface ShopCatalogueBody {
  data: ShopListItem[];
  categories: { name: string; count: number }[];
  currencies: string[];
  pagination: Pagination;
}

// GET /api/shop/products/{sku} - a retail shop product
export interface ShopProduct {
  id: string;
  sku: string;
  name: string;
  category: string;
  brand: string | null;
  summary: string | null;
  description: string;
  highlights: string[];
  specifications: Record<string, unknown> | null;
  unit: string;
  price: string;
  currency: string;
  stockQty: number;
  division: Division;
  images: string[];
  sale: { compareAtPrice: number | null; discountPercent: number; saleEndsAt: string | null };
}

// GET /api/shop/options - payment methods switched on in the backend
export interface ShopPaymentOption {
  id: ShopPaymentMethod;
  label: string;
  description: string;
  currencies: string[] | null; // null = every currency
}

// Our bank account, each value shown on its own line
export interface BankTransferDetails {
  accountName: string | null;
  accountNumber: string | null;
  bankName: string | null;
  branch: string | null;
  swiftCode: string | null;
  bankAddress: string | null;
  note: string | null;
  payBefore: string;
}

// GET /api/shop/checkout?checkout=CHK-... (thank-you page)
export interface CheckoutResult {
  checkoutReference: string;
  status: "PAID" | "PENDING" | "FAILED";
  paymentMethod: ShopPaymentMethod;
  bankTransfer: BankTransferDetails | null; // bank transfer still to be made
  currency: string;
  total: number;
  orders: {
    id: string;
    reference: string;
    division: Division;
    status: string;
    total: string;
    currency: string;
    paymentId: string;
    paymentReference: string;
    paymentStatus: string;
    items: {
      itemType: string | null;
      itemId: string | null;
      description: string;
      quantity: string;
      unit: string;
      lineTotal: string;
    }[];
  }[];
}

export interface MyDocument extends PublicDocument {
  division: Division | null;
  // Some uploads (passport, permit ...) wait for an admin's approval
  approval: "NOT_REQUIRED" | "PENDING" | "APPROVED" | "CANCELLED";
  reviewNote: string | null; // reason when not accepted
}

export interface MyEventRegistration {
  id: string;
  reference: string;
  seats: number;
  status: string;
  createdAt: string;
  event: {
    id: string;
    slug: string;
    name: string;
    venue: string;
    startDate: string;
    endDate: string;
  };
}

export interface MyMessage {
  id: string;
  channel: string;
  subject: string | null;
  body: string;
  status: string;
  createdAt: string;
}

export type AppointmentMode = "IN_PERSON" | "PHONE" | "VIDEO";

export interface MyAppointment {
  id: string;
  reference: string;
  division: Division;
  serviceType: string | null;
  subject: string;
  message: string | null;
  mode: AppointmentMode;
  startAt: string;
  endAt: string;
  status: "REQUESTED" | "CONFIRMED" | "REJECTED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
  location: string | null;
  meetingLink: string | null;
  cancelReason: string | null;
  createdAt: string;
  place: string; // where to go / how we connect
  googleCalendarUrl: string | null; // "Add to Google Calendar", confirmed only
}

// GET /api/appointments/slots
export interface AppointmentSlots {
  date: string;
  division: Division;
  timeZone: string;
  slotMinutes: number;
  maxDaysAhead: number;
  slots: string[];
}

export interface MyTravel {
  visaCases: {
    id: string;
    reference: string;
    destinationCountry: string;
    visaType: string;
    stage: string;
    decision: string | null;
    createdAt: string;
  }[];
  tickets: {
    id: string;
    reference: string;
    tripType: string;
    passengerCount: number;
    status: string;
    airline: string | null;
    pnr: string | null;
    createdAt: string;
  }[];
  insurance: {
    id: string;
    reference: string;
    destination: string;
    startDate: string;
    endDate: string;
    status: string;
    policyNumber: string | null;
    createdAt: string;
  }[];
}

// ─────────────── Gallery & reviews ───────────────

export interface GalleryPhoto {
  id: string;
  title: string;
  caption: string | null;
  place: string | null;
  country: string | null;
  takenAt: string | null;
  takenYearOnly?: boolean; // show only the year of takenAt
  src: string; // ready for <img src>
  album?: "TRIPS" | "STAFF_TRIP" | "COMPANY_VISIT";
  videoUrl?: string | null; // YouTube / Facebook video; the photo is its cover
}

export interface Review {
  id: string;
  rating: number;
  title: string | null;
  body: string;
  tripDate: string | null;
  createdAt: string;
  author: string; // "Nimali P."
  country: string | null;
  photo?: string | null; // reviews staff added from elsewhere can have a photo
  source?: string | null; // where it was given: "Facebook", "Previous website (gazellekey.com)"
  tour: { id: string; slug: string; title: string } | null;
}

export interface ReviewSummary {
  average: number | null;
  count: number;
  stars: { stars: number; count: number }[];
}

export interface MyReview {
  id: string;
  rating: number;
  title: string | null;
  body: string;
  tripDate: string | null;
  status: "PUBLISHED" | "HIDDEN";
  removedReason: string | null;
  createdAt: string;
  tour: { id: string; slug: string; title: string } | null;
}

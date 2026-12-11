import type { Metadata } from "next";
import Link from "next/link";
import { AccountHeading } from "@/components/account/AccountTable";
import CustomerRequestForm from "@/components/account/CustomerRequestForm";
import ErrorNote from "@/components/site/ErrorNote";
import StatusBadge from "@/components/site/StatusBadge";
import { apiGetMine } from "@/lib/api";
import { formatDateTime, formatMoney } from "@/lib/format";
import { MyOrder } from "@/lib/types";

export const metadata: Metadata = { title: "Requests & complaints" };

type MyRequest = {
  id: string;
  reference: string;
  type: "CANCELLATION" | "REFUND" | "SUPPORT" | "COMPLAINT";
  status: string;
  subject: string;
  message: string;
  amount: string | null;
  staffResponse: string | null;
  respondedAt: string | null;
  createdAt: string;
  order: { id: string; reference: string; currency: string } | null;
};

const TYPE_LABELS: Record<MyRequest["type"], string> = {
  CANCELLATION: "Cancellation",
  REFUND: "Refund",
  SUPPORT: "Support",
  COMPLAINT: "Complaint",
};

const STATUS_LABELS: Record<string, string> = {
  OPEN: "Received",
  IN_REVIEW: "Being reviewed",
  APPROVED: "Approved",
  REJECTED: "Not approved",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
};

// Cancellation and refund requests, support questions and complaints
export default async function MyRequestsPage({ searchParams }: PageProps<"/account/requests">) {
  const params = await searchParams;
  const [requests, orders] = await Promise.all([
    apiGetMine<MyRequest[]>("/api/me/requests", "/account/requests"),
    apiGetMine<MyOrder[]>("/api/me/orders?pageSize=50", "/account/requests"),
  ]);
  const type = typeof params.type == "string" ? params.type : undefined;
  const order = typeof params.order == "string" ? params.order : undefined;

  return (
    <>
      <AccountHeading
        title="Requests & complaints"
        text="Ask to cancel or change a booking, ask for a refund, get help, or tell us about a problem. Every request gets a reference and a written answer."
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <section className="card p-6">
          <h2 className="heading-display text-lg text-navy-950">New request</h2>
          <CustomerRequestForm
            orders={orders.ok ? orders.data.map((each) => ({ id: each.id, reference: each.reference, status: each.status, currency: each.currency, total: each.total })) : []}
            defaultType={type}
            defaultOrder={order}
          />
        </section>

        <aside className="card space-y-3 p-6 text-sm text-slate-600">
          <h2 className="font-semibold text-navy-950">Before you send</h2>
          <p>
            Charges and refunds follow the conditions of your booking and of the airline, hotel or other supplier. Non-refundable fares and rates
            cannot be refunded.
          </p>
          <ul className="space-y-1.5">
            <li><Link href="/policies/cancellation" className="text-navy-900 underline hover:text-gold-600">Cancellation Policy</Link></li>
            <li><Link href="/policies/refund" className="text-navy-900 underline hover:text-gold-600">Refund Policy</Link></li>
            <li><Link href="/policies/complaints" className="text-navy-900 underline hover:text-gold-600">Complaints and Dispute Resolution Policy</Link></li>
          </ul>
          <p>We reply within 2 working days (complaints: a full answer within 14 working days). Urgent, close to departure? Please also call us.</p>
        </aside>
      </div>

      <h2 className="heading-display mt-10 text-xl text-navy-950">My requests</h2>
      {!requests.ok ? (
        <ErrorNote message={requests.message} />
      ) : requests.data.length == 0 ? (
        <p className="card mt-4 px-6 py-10 text-center text-sm text-slate-600">No requests yet.</p>
      ) : (
        <ul className="mt-4 space-y-4">
          {requests.data.map((request) => (
            <li key={request.id} className="card overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-navy-50 px-5 py-3">
                <div>
                  <p className="font-mono font-semibold text-navy-900">{request.reference}</p>
                  <p className="text-xs text-slate-500">
                    {TYPE_LABELS[request.type]}
                    {request.order ? ` · booking ${request.order.reference}` : ""} · {formatDateTime(request.createdAt)}
                  </p>
                </div>
                <StatusBadge value={request.status} label={STATUS_LABELS[request.status]} />
              </div>
              <div className="space-y-3 px-5 py-4 text-sm">
                <p className="font-semibold text-navy-950">{request.subject}</p>
                <p className="whitespace-pre-line text-slate-700">{request.message}</p>
                {request.amount && request.order ? (
                  <p className="text-slate-600">Amount asked for: {formatMoney(request.amount, request.order.currency)}</p>
                ) : null}
                {request.staffResponse ? (
                  <div className="rounded-xl bg-emerald-50 px-4 py-3 text-emerald-900 ring-1 ring-emerald-200">
                    <p className="text-xs font-semibold tracking-wide uppercase">Our reply{request.respondedAt ? ` · ${formatDateTime(request.respondedAt)}` : ""}</p>
                    <p className="mt-1 whitespace-pre-line">{request.staffResponse}</p>
                  </div>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

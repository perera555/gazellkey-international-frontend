"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api-client";
import { formatMoney } from "@/lib/format";

type OrderChoice = { id: string; reference: string; status: string; currency: string; total: string };

const TYPES = [
  { value: "CANCELLATION", label: "Cancel or change a booking", needsOrder: true },
  { value: "REFUND", label: "Ask for a refund", needsOrder: true },
  { value: "SUPPORT", label: "Question / help", needsOrder: false },
  { value: "COMPLAINT", label: "Complaint", needsOrder: false },
] as const;

// New cancellation / refund / support request or complaint (POST /api/me/requests)
export default function CustomerRequestForm({
  orders,
  defaultType,
  defaultOrder,
}: {
  orders: OrderChoice[];
  defaultType?: string;
  defaultOrder?: string;
}) {
  const router = useRouter();
  const [type, setType] = useState<string>(TYPES.some((each) => each.value == defaultType) ? defaultType! : "SUPPORT");
  const [orderId, setOrderId] = useState(orders.some((order) => order.id == defaultOrder) ? defaultOrder! : "");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const chosen = TYPES.find((each) => each.value == type)!;
  const order = orders.find((each) => each.id == orderId);
  const choices = type == "CANCELLATION" ? orders.filter((each) => each.status != "CANCELLED" && each.status != "COMPLETED") : orders;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const amount = String(form.get("amount") ?? "").trim();
    setSending(true);
    const result = await apiRequest("POST", "/api/me/requests", {
      type,
      orderId: orderId || undefined,
      subject: String(form.get("subject") ?? "").trim(),
      message: String(form.get("message") ?? "").trim(),
      amount: type == "REFUND" && amount ? Number(amount) : undefined,
    });
    setSending(false);
    if (!result.ok) {
      setError(result.data.message ?? "Could not send your request.");
      return;
    }
    toast.success(result.data.message ?? "Request sent.");
    (event.target as HTMLFormElement).reset();
    router.replace("/account/requests");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="mt-4 space-y-4">
      <fieldset>
        <legend className="label">What do you need?</legend>
        <div className="mt-1 grid gap-2 sm:grid-cols-2">
          {TYPES.map((each) => (
            <label
              key={each.value}
              className={`flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2.5 text-sm ring-1 transition ${
                type == each.value ? "bg-navy-900 font-semibold text-gold-400 ring-navy-900" : "bg-white text-navy-900 ring-slate-200 hover:ring-gold-400"
              }`}
            >
              <input type="radio" name="type" value={each.value} checked={type == each.value} onChange={() => setType(each.value)} className="sr-only" />
              {each.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label className="label" htmlFor="request-order">Booking / order {chosen.needsOrder ? "*" : "(optional)"}</label>
        <select id="request-order" className="input" value={orderId} onChange={(event) => setOrderId(event.target.value)} required={chosen.needsOrder}>
          <option value="">{choices.length == 0 ? "You have no bookings yet" : "Choose a booking..."}</option>
          {choices.map((each) => (
            <option key={each.id} value={each.id}>
              {each.reference} · {formatMoney(each.total, each.currency)} · {each.status.replace(/_/g, " ").toLowerCase()}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="label" htmlFor="request-subject">Subject *</label>
        <input id="request-subject" name="subject" required minLength={3} maxLength={200} className="input" placeholder={type == "CANCELLATION" ? "e.g. Please cancel my Bali tour" : ""} />
      </div>
      <div>
        <label className="label" htmlFor="request-message">Details *</label>
        <textarea
          id="request-message"
          name="message"
          required
          minLength={10}
          maxLength={5000}
          rows={5}
          className="input"
          placeholder={
            type == "CANCELLATION"
              ? "Which part of the booking (all travellers? which dates?) and why. For a change, give the new dates or details."
              : type == "REFUND"
                ? "What should be refunded and why."
                : "Tell us what happened and what you would like us to do."
          }
        />
      </div>
      {type == "REFUND" ? (
        <div>
          <label className="label" htmlFor="request-amount">Amount you ask for (optional{order ? `, ${order.currency}` : ""})</label>
          <input id="request-amount" name="amount" type="number" min={0} step="0.01" className="input" />
        </div>
      ) : null}
      {error ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      <button type="submit" disabled={sending} className="btn-gold">
        {sending ? "Sending..." : "Send request"}
      </button>
    </form>
  );
}

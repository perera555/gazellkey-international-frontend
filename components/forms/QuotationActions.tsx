"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api-client";
import PolicyConsent from "@/components/legal/PolicyConsent";
import { CONSENT_SETS, travelPoliciesFor } from "@/lib/policies";

type Action = "ACCEPT" | "REJECT" | "REQUEST_CHANGES";

const CONFIRM: Record<Action, string> = {
  ACCEPT: "Accept this quotation? We will create your booking / order with the terms and policies you accepted.",
  REJECT: "Decline this quotation?",
  REQUEST_CHANGES: "Ask us to change this quotation?",
};

// Customer answers a SENT quotation (POST /api/quotations/{id}/respond)
export default function QuotationActions({
  quotationId,
  division,
  serviceType,
}: {
  quotationId: string;
  division?: string;
  serviceType?: string | null;
}) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [accepted, setAccepted] = useState(false);
  // booking terms for this kind of service (flights, hotels, tours ...)
  const policies = [...CONSENT_SETS.QUOTATION_ACCEPT, ...(division == "TRAVEL" ? travelPoliciesFor(serviceType) : [])];

  async function respond(action: Action) {
    if (action == "REQUEST_CHANGES" && note.trim() == "") {
      setMessage({ ok: false, text: "Tell us what you would like changed." });
      return;
    }
    if (action == "ACCEPT" && !accepted) {
      setMessage({ ok: false, text: "Please tick the box to accept the booking terms before you accept the quotation." });
      return;
    }
    if (!window.confirm(CONFIRM[action])) {
      return;
    }
    setBusy(true);
    setMessage(null);
    const result = await apiRequest("POST", `/api/quotations/${quotationId}/respond`, {
      action: action,
      note: note.trim() || undefined,
      ...(action == "ACCEPT" ? { acceptTerms: accepted } : {}),
    });
    setBusy(false);
    setMessage({
      ok: result.ok,
      text: result.data.message ?? (result.ok ? "Done." : "Something went wrong."),
    });
    if (result.ok) {
      setNote("");
      toast.success(
        action == "ACCEPT" ? "Quotation accepted." : action == "REJECT" ? "Quotation declined." : "Change request sent.",
      );
      router.refresh();
    }
  }

  return (
    <div className="space-y-3">
      <label className="label" htmlFor={`note-${quotationId}`}>
        Note to our team (optional, required when asking for changes)
      </label>
      <textarea
        id={`note-${quotationId}`}
        rows={2}
        maxLength={2000}
        className="input"
        value={note}
        onChange={(event) => setNote(event.target.value)}
      />
      <PolicyConsent
        id={`accept-${quotationId}`}
        slugs={policies}
        checked={accepted}
        onChange={setAccepted}
        intro="To accept this quotation, I confirm that the names and details are correct and I accept the"
        note="Your booking is confirmed only when we send the booking confirmation. Non-refundable fares and rates cannot be refunded."
      />
      {message ? (
        <p
          role="alert"
          className={`rounded-lg px-3 py-2 text-sm ${message.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}
        >
          {message.text}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={() => respond("ACCEPT")} className="btn-gold">
          Accept quotation
        </button>
        <button type="button" disabled={busy} onClick={() => respond("REQUEST_CHANGES")} className="btn-outline">
          Request changes
        </button>
        <button type="button" disabled={busy} onClick={() => respond("REJECT")} className="btn-danger">
          Decline
        </button>
      </div>
    </div>
  );
}

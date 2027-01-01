"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api-client";

export type GiftCard = { id: string; points: number; value: number; status: "REQUESTED" | "APPROVED" | "USED" | "REJECTED"; code: string | null };

const STATUS: Record<GiftCard["status"], { text: string; style: string }> = {
  REQUESTED: { text: "Waiting for approval", style: "bg-amber-100 text-amber-900" },
  APPROVED: { text: "Ready to use", style: "bg-emerald-100 text-emerald-800" },
  USED: { text: "Used", style: "bg-slate-200 text-slate-700" },
  REJECTED: { text: "Not approved - no points taken", style: "bg-red-100 text-red-800" },
};

const number = (value: number) => value.toLocaleString("en-US");

// My account > Membership: apply for a gift card with points, and the
// customer's gift cards with their codes
export default function GiftCards({ levels, available, cards }: { levels: { points: number; value: number }[]; available: number; cards: GiftCard[] }) {
  const router = useRouter();
  const [chosen, setChosen] = useState<number | null>(null); // asks once more before sending
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function apply(points: number) {
    setBusy(true);
    setError("");
    const result = await apiRequest("POST", "/api/me/gift-cards", { points });
    setBusy(false);
    setChosen(null);
    if (!result.ok) {
      setError(result.data.message ?? "Something went wrong. Please try again.");
      return;
    }
    toast.success("Application sent. We will email you when it is approved.");
    router.refresh();
  }

  return (
    <section className="mt-10">
      <h2 className="text-lg font-semibold text-navy-950">Gift cards</h2>
      <p className="mt-1 text-sm text-slate-600">
        Use your points for a gift card. You can use <strong>{number(available)}</strong> points now. Points are taken off when our team approves.
      </p>
      {error ? <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      <ul className="mt-4 grid gap-4 sm:grid-cols-3">
        {levels.map((level) => (
          <li key={level.points} className="card flex flex-col p-5">
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Gift card</p>
            <p className="heading-display mt-1 text-2xl">LKR {number(level.value)}</p>
            <p className="mt-1 mb-4 text-sm text-slate-600">{number(level.points)} points</p>
            <div className="mt-auto">
              {available < level.points ? (
                <p className="text-sm font-medium text-slate-600">{number(level.points - available)} more points needed</p>
              ) : chosen == level.points ? (
                <div className="flex flex-wrap gap-2">
                  <button type="button" disabled={busy} onClick={() => apply(level.points)} className="btn-gold btn-sm">
                    {busy ? "Sending..." : `Yes, use ${number(level.points)} points`}
                  </button>
                  <button type="button" disabled={busy} onClick={() => setChosen(null)} className="text-sm text-slate-600 underline">
                    Cancel
                  </button>
                </div>
              ) : (
                <button type="button" disabled={busy} onClick={() => setChosen(level.points)} className="btn-gold btn-sm">
                  Apply
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {cards.length > 0 ? (
        <ul className="card mt-4 divide-y divide-slate-100">
          {cards.map((card) => (
            <li key={card.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
              <div>
                <p className="font-medium text-navy-900">LKR {number(card.value)} gift card</p>
                {card.code ? (
                  <p className="text-slate-600">
                    Code <strong className="font-mono text-navy-950">{card.code}</strong>
                    {card.status == "APPROVED" ? " - give it to our team when you book or buy" : ""}
                  </p>
                ) : null}
              </div>
              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS[card.status].style}`}>{STATUS[card.status].text}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

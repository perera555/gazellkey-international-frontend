"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { formatFileSize, officeDay } from "@/lib/format";
import { shrinkImage } from "@/lib/shrink-image";

const MAX_SIZE = 4 * 1024 * 1024; // same limit as the API (lib/bank-transfers.ts)
const ACCEPTED = ["application/pdf", "image/jpeg", "image/png", "image/webp"];

// Customer sends the slip of a bank transfer (POST /api/bank-transfers/{id}/slip)
export default function SlipUploadForm({ paymentId }: { paymentId: string }) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function choose(picked: File | undefined) {
    setError("");
    setFile(null);
    if (!picked) return;
    // phone photos are made smaller, still sharp enough to read
    const ready = picked.type == "application/pdf" ? picked : ((await shrinkImage(picked, 2200)) ?? picked);
    if (!ACCEPTED.includes(ready.type)) {
      setError("Please choose a PDF, JPG, PNG or WEBP file.");
    } else if (ready.size > MAX_SIZE) {
      setError("The file is larger than 4 MB. Please send a photo or a smaller PDF.");
    } else {
      setFile(ready);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      setError("Please choose your payment slip.");
      return;
    }
    const form = new FormData(event.currentTarget);
    form.set("file", file);
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/bank-transfers/${paymentId}/slip`, { method: "POST", body: form });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(response.status == 401 ? "Please sign in again." : (body.message ?? "The upload did not work. Please try again."));
        return;
      }
      toast.success(body.message);
      router.refresh(); // shows "awaiting approval" instead of this form
    } catch {
      setError("Network error. Please check your connection.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label className="label" htmlFor="slip-file">Payment slip *</label>
        <input
          id="slip-file"
          type="file"
          accept=".pdf,image/*"
          onChange={(event) => choose(event.target.files?.[0])}
          className="input file:mr-3 file:rounded-lg file:border-0 file:bg-navy-900 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-gold-400"
        />
        <p className="mt-1 text-xs text-slate-500">
          {file ? `Ready: ${file.name} (${formatFileSize(file.size)})` : "Photo, screenshot or PDF, up to 4 MB. Only you and our team can see it."}
        </p>
      </div>
      <div>
        <label className="label" htmlFor="slip-date">Date you paid *</label>
        <input id="slip-date" name="transferDate" type="date" required className="input" max={officeDay(new Date())} suppressHydrationWarning />
      </div>
      <div>
        <label className="label" htmlFor="slip-number">Number on the slip</label>
        <input id="slip-number" name="bankReference" maxLength={200} className="input" placeholder="Optional" />
      </div>
      {error ? <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 sm:col-span-2">{error}</p> : null}
      <button type="submit" disabled={busy || !file} className="btn-gold sm:col-span-2 sm:justify-self-start">
        {busy ? "Sending..." : "Submit payment slip"}
      </button>
    </form>
  );
}

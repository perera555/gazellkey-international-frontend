import Link from "next/link";
import SlipUploadForm from "@/components/forms/SlipUploadForm";
import BankDetails from "@/components/shop/BankDetails";
import StatusBadge from "@/components/site/StatusBadge";
import { formatDate, formatDateTime } from "@/lib/format";
import { MyBankTransfer } from "@/lib/types";

// Everything about one bank transfer: our bank account and the slip upload,
// "awaiting approval", rejected with the reason, or approved.
// Shown after checkout and under My account > Payments.
export default function BankTransferPanel({ transfer }: { transfer: MyBankTransfer }) {
  if (transfer.status == "PAID") {
    const released = transfer.orders.every((order) => order.status != "PENDING");
    return (
      <section role="status" className="card border-emerald-300 bg-emerald-50 p-6">
        <h2 className="text-xl font-bold text-emerald-900">Payment Approved!</h2>
        <p className="mt-2 text-emerald-900">
          {released
            ? "Your payment has been verified and your purchased service is now available."
            : "Your payment has been verified. Your order is released as soon as the rest of the balance is paid."}
        </p>
        <p className="mt-1 text-sm text-emerald-800">Approved on {formatDateTime(transfer.approvedAt)}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/account/orders" className="btn-gold btn-sm">View my orders</Link>
          {transfer.orders
            .filter((order) => order.paymentStatus == "PAID")
            .map((order) => (
              <a key={order.paymentId} href={`/api/payments/${order.paymentId}/receipt?download=1`} className="btn-outline btn-sm">
                Receipt {order.reference}
              </a>
            ))}
        </div>
      </section>
    );
  }

  if (!transfer.canSubmit) {
    return transfer.status == "PENDING" && transfer.slip ? (
      <section role="status" className="card border-amber-300 bg-amber-50 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-navy-900">Payment slip received</h2>
          <StatusBadge value="PENDING" />
        </div>
        <p className="mt-2 text-slate-800">Your payment slip has been submitted successfully. Awaiting admin approval.</p>
        <p className="mt-2 text-sm text-slate-600">
          <a href={`/api/documents/${transfer.slip.documentId}/download`} target="_blank" rel="noreferrer" className="font-medium break-all underline">
            {transfer.slip.fileName}
          </a>{" "}
          · sent {formatDateTime(transfer.slip.submittedAt)} · paid on {formatDate(transfer.slip.transferDate)}
        </p>
        <p className="mt-2 text-sm text-slate-600">We check the transfer in our bank account. Your order is held for you until then.</p>
      </section>
    ) : (
      <p className="card p-6 text-slate-700">{transfer.problem}</p>
    );
  }

  return (
    <>
      {transfer.status == "REJECTED" ? (
        <section role="alert" className="card border-red-300 bg-red-50 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-red-900">Your payment slip was not accepted</h2>
            <StatusBadge value="REJECTED" />
          </div>
          <p className="mt-2 whitespace-pre-line text-red-900">{transfer.rejectionReason}</p>
          <p className="mt-2 text-sm text-red-800">
            Please send a new slip below{transfer.payBefore ? ` before ${formatDate(transfer.payBefore)}` : ""}. If you already paid, do not pay again.
          </p>
        </section>
      ) : null}
      {transfer.bank ? <BankDetails transfer={transfer} bank={transfer.bank} /> : null}
      <section id="slip" className="card p-6">
        <h2 className="text-lg font-bold text-navy-900">{transfer.bank ? "2. Send us your payment slip" : "Send us your payment slip"}</h2>
        <p className="mt-1 mb-5 text-sm text-slate-600">
          After paying, upload the slip or a screenshot of the transfer. Your order is released when our administrator has approved the payment.
        </p>
        <SlipUploadForm paymentId={transfer.paymentId} />
      </section>
    </>
  );
}

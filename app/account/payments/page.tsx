import type { Metadata } from "next";
import Link from "next/link";
import AccountTable, { AccountHeading } from "@/components/account/AccountTable";
import ErrorNote from "@/components/site/ErrorNote";
import Pagination from "@/components/site/Pagination";
import StatusBadge from "@/components/site/StatusBadge";
import { apiGetMine, toQuery } from "@/lib/api";
import { formatDate, formatMoney, humanize } from "@/lib/format";
import { MyPayment } from "@/lib/types";

export const metadata: Metadata = { title: "Payments" };

// Payments that have a receipt (GET /api/payments/{id}/receipt)
const RECEIPT_STATUSES = ["PAID", "PARTIALLY_REFUNDED", "REFUNDED"];

// A slip can only be sent for an order, so say how to get one
function NoPayments() {
  return (
    <div className="card p-6 sm:p-8">
      <h2 className="text-lg font-semibold text-navy-900">No payments yet</h2>
      <p className="mt-1 text-sm text-slate-600">Want to send a payment slip? Place your order first, then the payment appears here:</p>
      <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-slate-700">
        <li>Add an item to your cart and open the cart.</li>
        <li>Choose <b>Bank transfer</b> and press <b>Place order</b>. You will see our bank details.</li>
        <li>Pay at your bank, then come back to this page and press <b>Send slip</b>.</li>
      </ol>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/shop" className="btn-gold btn-sm">Go to the shop</Link>
        <Link href="/cart" className="btn-outline btn-sm">Open my cart</Link>
      </div>
      <p className="mt-4 text-xs text-slate-500">
        Paid for something you arranged with our team? <Link href="/contact" className="underline">Contact us</Link> and we will add the payment.
      </p>
    </div>
  );
}

export default async function MyPaymentsPage({ searchParams }: PageProps<"/account/payments">) {
  const params = await searchParams;
  const payments = await apiGetMine<MyPayment[]>(
    `/api/me/payments${toQuery(params, ["pageNumber"], { pageSize: "20" })}`,
    "/account/payments",
  );

  return (
    <>
      <AccountHeading
        title="My payments"
        text="Card payments are confirmed straight away. For a bank transfer, send us your payment slip; it shows as pending until our administrator approves it. Download a receipt for any confirmed payment."
      />
      {!payments.ok ? (
        <ErrorNote message={payments.message} />
      ) : payments.data.length == 0 && !params.pageNumber ? (
        <NoPayments />
      ) : (
        <>
          <AccountTable
            rows={payments.data}
            empty="No payments yet."
            columns={[
              { header: "Reference", cell: (row) => <span className="font-mono">{row.reference}</span>, className: "whitespace-nowrap" },
              { header: "Order", cell: (row) => <span className="font-mono">{row.order.reference}</span>, className: "whitespace-nowrap" },
              { header: "Amount", cell: (row) => formatMoney(row.amount, row.currency), className: "whitespace-nowrap" },
              { header: "Method", cell: (row) => humanize(row.method) },
              { header: "Status", cell: (row) => <StatusBadge value={row.status} /> },
              {
                header: "Payment slip",
                cell: (row) =>
                  row.method != "BANK_TRANSFER" || row.provider || row.status == "FAILED" ? null : (
                    <Link
                      href={`/account/payments/${row.id}`}
                      className={`${row.status == "REJECTED" || (row.status == "PENDING" && !row.slipDocumentId) ? "btn-gold" : "btn-outline"} btn-sm whitespace-nowrap`}
                    >
                      {row.status == "REJECTED" ? "Send a new slip" : row.status == "PENDING" && !row.slipDocumentId ? "Send slip" : "Details"}
                    </Link>
                  ),
              },
              { header: "Date", cell: (row) => formatDate(row.paidAt ?? row.createdAt), className: "whitespace-nowrap" },
              {
                header: "Receipt",
                cell: (row) =>
                  RECEIPT_STATUSES.includes(row.status) ? (
                    <a href={`/api/payments/${row.id}/receipt?download=1`} className="font-medium text-navy-900 underline">
                      PDF
                    </a>
                  ) : null,
              },
            ]}
          />
          <Pagination pagination={payments.pagination} basePath="/account/payments" searchParams={params} />
        </>
      )}
    </>
  );
}

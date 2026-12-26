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

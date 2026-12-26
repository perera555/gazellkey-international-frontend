import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AccountHeading } from "@/components/account/AccountTable";
import BankTransferPanel from "@/components/shop/BankTransferPanel";
import ErrorNote from "@/components/site/ErrorNote";
import { apiGetMine } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { MyBankTransfer } from "@/lib/types";

export const metadata: Metadata = { title: "Bank transfer" };

// One bank transfer: pay, send the slip, see the answer
export default async function MyBankTransferPage({ params }: PageProps<"/account/payments/[id]">) {
  const { id } = await params;
  const result = await apiGetMine<MyBankTransfer>(`/api/bank-transfers/${encodeURIComponent(id)}/slip`, `/account/payments/${id}`);
  if (!result.ok && result.status == 404) {
    notFound();
  }

  return (
    <>
      <Link href="/account/payments" className="text-sm font-semibold text-navy-700 hover:underline">← My payments</Link>
      <div className="mt-3">
        <AccountHeading
          title="Bank transfer"
          text={result.ok ? `${result.data.orders.map((order) => order.reference).join(", ")} · ${formatMoney(result.data.amount, result.data.currency)}` : undefined}
        />
      </div>
      <div className="space-y-6">{result.ok ? <BankTransferPanel transfer={result.data} /> : <ErrorNote message={result.message} />}</div>
    </>
  );
}

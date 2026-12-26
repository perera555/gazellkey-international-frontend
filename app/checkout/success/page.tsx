import type { Metadata } from "next";
import Link from "next/link";
import ClearPurchased from "@/components/shop/ClearPurchased";
import ErrorNote from "@/components/site/ErrorNote";
import PageHero from "@/components/site/PageHero";
import StatusBadge from "@/components/site/StatusBadge";
import { apiGetMine } from "@/lib/api";
import { cartKey } from "@/lib/cart";
import { DIVISIONS } from "@/lib/divisions";
import BankTransferPanel from "@/components/shop/BankTransferPanel";
import { formatDate, formatMoney, param } from "@/lib/format";
import { CheckoutResult, MyBankTransfer } from "@/lib/types";

export const metadata: Metadata = { title: "Thank you" };

// After checkout: /checkout/success?checkout=CHK-2026-00001
// (PayHere and Stripe send the customer back here; bank transfer comes
// straight here and shows our bank details)
export default async function CheckoutSuccessPage({ searchParams }: PageProps<"/checkout/success">) {
  const checkout = param((await searchParams).checkout) ?? "";
  const thisPage = `/checkout/success?checkout=${encodeURIComponent(checkout)}`;
  const result = await apiGetMine<CheckoutResult>(
    `/api/shop/checkout?checkout=${encodeURIComponent(checkout)}`,
    thisPage,
  );

  const transfer =
    result.ok && result.data.paymentMethod == "BANK_TRANSFER"
      ? await apiGetMine<MyBankTransfer>(`/api/bank-transfers/${result.data.orders[0].paymentId}/slip`, thisPage)
      : null;
  const slipSent = transfer?.ok == true && transfer.data.status == "PENDING" && transfer.data.slip != null;

  const heading = !result.ok
    ? "Checkout"
    : result.data.status == "PAID"
      ? "Thank you for your order"
      : result.data.bankTransfer
        ? slipSent
          ? "Payment slip received"
          : "Order placed - please transfer the payment"
        : result.data.status == "PENDING"
          ? "We are confirming your payment"
          : "Payment not completed";

  return (
    <>
      <PageHero eyebrow="Online shop" title={heading} />
      <div className="bg-[#f8f9fb]">
        <div className="container-page max-w-3xl space-y-6 py-12">
          {!result.ok ? (
            <ErrorNote message={result.message} />
          ) : (
            <Result result={result.data} thisPage={thisPage} transfer={transfer?.ok ? transfer.data : null} slipSent={slipSent} />
          )}
        </div>
      </div>
    </>
  );
}

function Result({
  result,
  thisPage,
  transfer,
  slipSent,
}: {
  result: CheckoutResult;
  thisPage: string;
  transfer: MyBankTransfer | null;
  slipSent: boolean;
}) {
  const purchased = result.orders.flatMap((order) =>
    order.items
      .filter((item) => item.itemType && item.itemId)
      .map((item) => cartKey({ itemType: item.itemType!, itemId: item.itemId! })),
  );
  const bank = result.bankTransfer;

  return (
    <>
      {/* the order is placed: bought items leave the cart */}
      {result.status == "PAID" || bank ? <ClearPurchased keys={purchased} /> : null}

      {transfer ? <BankTransferPanel transfer={transfer} /> : null}

      <div className="card p-6">
        {result.status == "PAID" ? (
          <p className="text-slate-700">
            We received your payment of{" "}
            <strong className="text-navy-900">{formatMoney(result.total, result.currency)}</strong>. A
            confirmation email is on its way and our team will contact you about delivery.
          </p>
        ) : slipSent ? (
          <p className="text-slate-700">
            Your items are held for you. As soon as our administrator approves the payment, your order
            is confirmed and your receipt is ready under Payments.
          </p>
        ) : bank ? (
          <p className="text-slate-700">
            Your items are held for you until{" "}
            <strong className="text-navy-900">{formatDate(transfer?.payBefore ?? bank.payBefore)}</strong>. You can also
            send the slip later: open Payments in your account.
          </p>
        ) : result.status == "PENDING" ? (
          <p className="text-slate-700">
            We are still waiting for the payment provider to confirm your payment. This usually takes
            a few seconds.{" "}
            <a href={thisPage} className="font-semibold underline">
              Refresh this page
            </a>{" "}
            to check again.
          </p>
        ) : (
          <p className="text-slate-700">
            The payment was not completed, so nothing was charged and the items are available
            again. You can <Link href="/cart" className="font-semibold underline">try again from your cart</Link>.
          </p>
        )}
      </div>

      {result.orders.map((order) => (
        <article key={order.id} className="card overflow-hidden">
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-navy-50 px-5 py-4">
            <div>
              <p className="font-mono font-semibold text-navy-900">{order.reference}</p>
              <p className="text-xs text-slate-500">{DIVISIONS[order.division]?.name}</p>
            </div>
            <StatusBadge value={order.status} />
          </header>
          <ul className="divide-y divide-slate-100 px-5 text-sm">
            {order.items.map((item, index) => (
              <li key={index} className="flex justify-between gap-4 py-2.5">
                <span>
                  {item.description}{" "}
                  <span className="text-slate-500">
                    × {Number(item.quantity)} {item.unit}
                  </span>
                </span>
                <span className="whitespace-nowrap">{formatMoney(item.lineTotal, order.currency)}</span>
              </li>
            ))}
          </ul>
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
            <p className="font-semibold text-navy-900">Total {formatMoney(order.total, order.currency)}</p>
            {order.paymentStatus == "PAID" ? (
              <a href={`/api/payments/${order.paymentId}/receipt?download=1`} className="btn-outline btn-sm">
                Download receipt (PDF)
              </a>
            ) : null}
          </footer>
        </article>
      ))}

      <div className="flex flex-wrap gap-3">
        <Link href="/account/orders" className="btn-gold">View my orders</Link>
        <Link href="/account/payments" className="btn-outline">Payments & receipts</Link>
      </div>
    </>
  );
}

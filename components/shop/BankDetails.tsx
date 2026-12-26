import CopyValue from "@/components/shop/CopyValue";
import { formatDate, formatMoney } from "@/lib/format";
import { MyBankTransfer } from "@/lib/types";

// Our bank account, each detail on its own line with a Copy button
export default function BankDetails({ transfer, bank }: { transfer: MyBankTransfer; bank: NonNullable<MyBankTransfer["bank"]> }) {
  const rows: [string, string | null][] = [
    ["Account name", bank.accountName],
    ["Account number", bank.accountNumber],
    ["Bank", bank.bankName],
    ["Branch", bank.branch],
    ["SWIFT / BIC code (transfers from abroad)", bank.swiftCode],
    ["Bank address", bank.bankAddress],
  ];

  return (
    <section className="card overflow-hidden">
      <span className="block h-1.5 bg-gold-500" />
      <div className="p-6">
        <h2 className="text-lg font-bold text-navy-900">1. Transfer the money</h2>
        <div className="mt-4 grid gap-3 rounded-xl bg-navy-50 p-4 sm:grid-cols-2">
          <div>
            <p className="text-xs text-slate-500">Amount to pay</p>
            <p className="text-2xl font-bold text-navy-900">{formatMoney(transfer.amount, transfer.currency)}</p>
          </div>
          {transfer.payBefore ? (
            <div>
              <p className="text-xs text-slate-500">Pay before</p>
              <p className="text-lg font-semibold text-navy-900">{formatDate(transfer.payBefore)}</p>
            </div>
          ) : null}
        </div>

        <dl className="mt-4 divide-y divide-slate-100">
          {rows
            .filter((row): row is [string, string] => Boolean(row[1]))
            .map(([label, value]) => (
              <CopyValue key={label} label={label} value={value} />
            ))}
          <CopyValue label="Payment reference (write this on the transfer)" value={transfer.reference} />
        </dl>

        {bank.note ? <p className="mt-4 text-sm whitespace-pre-line text-slate-700">{bank.note}</p> : null}
        <p className="mt-4 rounded-lg border border-gold-400/40 bg-gold-100 px-3 py-2 text-sm text-navy-900">
          Please use the payment reference above so we can match your transfer. International
          transfers can take 2-5 working days; bank charges are paid by the sender.
        </p>
      </div>
    </section>
  );
}

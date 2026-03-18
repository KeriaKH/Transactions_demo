import { formatCurrency, formatDateTime } from "../utils/formatters";

export default function TransactionCard({ tx }) {
  const isIncome = (tx.amount || 0) > 0;
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full ${isIncome ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}
            aria-hidden="true"
          >
            {isIncome ? (
              <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
                <path d="M12 4 5 11h4v9h6v-9h4z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
                <path d="m12 20 7-7h-4V4H9v9H5z" />
              </svg>
            )}
          </span>

        </div>

        <p className={`text-xl font-bold ${isIncome ? "text-emerald-600" : "text-rose-600"}`}>
          {isIncome ? `+${formatCurrency(tx.amount)}` : formatCurrency(tx.amount)}
        </p>
      </div>

      <p className="mb-4 rounded-xl bg-slate-50 px-3 py-2 text-sm leading-relaxed text-slate-700">
        {tx.description || "-"}
      </p>

      <div className="grid gap-2 text-sm text-slate-600 sm:grid-cols-2 lg:grid-cols-3">
        <p className="inline-flex items-center gap-2">
          <svg viewBox="0 0 24 24" className="h-4 w-4 fill-slate-500" aria-hidden="true">
            <path d="M7 2h2v2h6V2h2v2h3v18H4V4zM6 10v10h12V10z" />
          </svg>
          <span>
            <span className="font-medium text-slate-800">Ngày giao dịch:</span>{" "}
            {formatDateTime(tx.transactionDateTime || tx.transactionDate)}
          </span>
        </p>

        <p className="inline-flex items-center gap-2">
          <svg viewBox="0 0 24 24" className="h-4 w-4 fill-slate-500" aria-hidden="true">
            <path d="M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2H3zm0 4h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm11 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6" />
          </svg>
          <span>
            <span className="font-medium text-slate-800">Số dư:</span>{" "}
            {formatCurrency(tx.runningBalance)}
          </span>
        </p>
      </div>
    </article>
  );
}

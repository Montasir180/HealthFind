"use client";

import { useEffect, useState } from "react";
import { CreditCard, Search, X } from "lucide-react";

const EMPTY_RESULT = {
  transactions: [],
  pagination: { page: 1, total: 0, totalPages: 1 },
  summary: { totalTransactions: 0, totalPaidAmount: 0 },
};

const inputClass =
  "min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-[#123EAD]";

function formatAmount(amount, currency = "bdt") {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: (currency || "bdt").toUpperCase(),
    minimumFractionDigits: 2,
  }).format(Number(amount || 0));
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-BD", {
        dateStyle: "medium",
        timeStyle: "short",
      });
}

function statusClass(status) {
  if (status === "paid") return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  if (status === "refunded") return "bg-purple-50 text-purple-700 ring-purple-200";
  return "bg-red-50 text-red-600 ring-red-200";
}

function PaymentStatus({ status }) {
  const label = status ? status.charAt(0).toUpperCase() + status.slice(1) : "Unknown";
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusClass(status)}`}>
      {label}
    </span>
  );
}

function TransactionDetails({ transaction, onClose }) {
  if (!transaction) return null;

  const details = [
    ["Transaction ID", transaction.transactionId],
    ["Patient", transaction.patientName],
    ["Patient email", transaction.patientEmail || "—"],
    ["Doctor", transaction.doctorName],
    ["Appointment ID", transaction.appointmentId],
    ["Amount", formatAmount(transaction.amount, transaction.currency)],
    ["Payment method", transaction.paymentMethod || "Unknown"],
    ["Stripe Payment Intent", transaction.stripePaymentIntentId || "—"],
    ["Payment status", transaction.paymentStatus],
    ["Transaction date", formatDate(transaction.transactionDate)],
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        aria-labelledby="transaction-details-title"
        aria-modal="true"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-7"
        role="dialog"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="transaction-details-title" className="text-xl font-bold text-[#102A56]">
              Transaction details
            </h2>
            <p className="mt-1 break-all text-sm text-slate-400">{transaction.transactionId}</p>
          </div>
          <button
            aria-label="Close transaction details"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            onClick={onClose}
            type="button"
          >
            <X size={20} />
          </button>
        </div>
        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          {details.map(([label, value]) => (
            <div className="min-w-0 rounded-xl bg-slate-50 p-4" key={label}>
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</dt>
              <dd className="mt-1 break-all text-sm font-medium text-slate-800">
                {label === "Payment status" ? <PaymentStatus status={value} /> : value}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}

export default function AdminTransactionsTable() {
  const [result, setResult] = useState(EMPTY_RESULT);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [draft, setDraft] = useState({ q: "", status: "", from: "", to: "" });
  const [filters, setFilters] = useState(draft);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ page: String(page) });
    for (const [key, value] of Object.entries(filters)) {
      if (value) params.set(key, value);
    }

    async function loadTransactions() {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`/api/admin/transactions?${params.toString()}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.message || "Failed to load transactions");
        setResult(payload.data || EMPTY_RESULT);
      } catch (loadError) {
        if (loadError.name !== "AbortError") {
          setError(loadError.message || "Failed to load transactions");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadTransactions();
    return () => controller.abort();
  }, [filters, page]);

  function applyFilters(event) {
    event.preventDefault();
    setPage(1);
    setFilters({ ...draft });
  }

  function resetFilters() {
    const emptyFilters = { q: "", status: "", from: "", to: "" };
    setDraft(emptyFilters);
    setFilters(emptyFilters);
    setPage(1);
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2">
        <article className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Total transactions</p>
          <p className="mt-2 text-2xl font-bold text-[#102A56]">
            {result.summary.totalTransactions.toLocaleString()}
          </p>
        </article>
        <article className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Total paid amount</p>
          <p className="mt-2 text-2xl font-bold text-emerald-700">
            {formatAmount(result.summary.totalPaidAmount)}
          </p>
          <p className="mt-1 text-xs text-slate-400">Paid transactions only; no commission or payout calculations.</p>
        </article>
      </section>

      <form
        className="grid gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:grid-cols-2 xl:grid-cols-[minmax(220px,1fr)_150px_160px_160px_auto_auto]"
        onSubmit={applyFilters}
      >
        <label className="relative min-w-0">
          <span className="sr-only">Search transactions</span>
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
          <input
            className={`${inputClass} w-full pl-10`}
            onChange={(event) => setDraft({ ...draft, q: event.target.value })}
            placeholder="Search ID, patient, doctor..."
            value={draft.q}
          />
        </label>
        <label>
          <span className="sr-only">Payment status</span>
          <select
            className={`${inputClass} w-full`}
            onChange={(event) => setDraft({ ...draft, status: event.target.value })}
            value={draft.status}
          >
            <option value="">All statuses</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </label>
        <label>
          <span className="sr-only">From date</span>
          <input
            aria-label="From date"
            className={`${inputClass} w-full`}
            onChange={(event) => setDraft({ ...draft, from: event.target.value })}
            type="date"
            value={draft.from}
          />
        </label>
        <label>
          <span className="sr-only">To date</span>
          <input
            aria-label="To date"
            className={`${inputClass} w-full`}
            onChange={(event) => setDraft({ ...draft, to: event.target.value })}
            type="date"
            value={draft.to}
          />
        </label>
        <button
          className="rounded-xl bg-[#123EAD] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#102A56]"
          type="submit"
        >
          Filter
        </button>
        <button
          className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          onClick={resetFilters}
          type="button"
        >
          Reset
        </button>
      </form>

      {error && (
        <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700" role="alert">
          {error}
        </div>
      )}

      {loading && result.transactions.length === 0 ? (
        <div className="rounded-2xl border border-slate-100 bg-white p-8 text-center text-sm text-slate-400">
          Loading transactions...
        </div>
      ) : result.transactions.length === 0 ? (
        <div className="rounded-2xl border border-slate-100 bg-white p-10 text-center shadow-sm">
          <CreditCard className="mx-auto text-slate-300" size={32} />
          <h2 className="mt-3 font-semibold text-[#102A56]">No transactions found</h2>
          <p className="mt-1 text-sm text-slate-400">Verified Stripe payment records will appear here.</p>
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-2xl border border-slate-100 bg-white shadow-sm md:block">
            <table className="w-full min-w-330 text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
                  <th className="px-4 py-3 font-semibold">Transaction ID</th>
                  <th className="px-4 py-3 font-semibold">Stripe Payment Intent ID</th>
                  <th className="px-4 py-3 font-semibold">Patient</th>
                  <th className="px-4 py-3 font-semibold">Doctor</th>
                  <th className="px-4 py-3 font-semibold">Appointment</th>
                  <th className="px-4 py-3 font-semibold">Amount</th>
                  <th className="px-4 py-3 font-semibold">Method</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Date &amp; time</th>
                  <th className="px-4 py-3 font-semibold">Details</th>
                </tr>
              </thead>
              <tbody>
                {result.transactions.map((transaction) => (
                  <tr className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60" key={transaction.transactionId}>
                    <td className="max-w-48 truncate px-4 py-4 font-medium text-slate-700" title={transaction.transactionId}>
                      {transaction.transactionId}
                    </td>
                    <td className="max-w-48 truncate px-4 py-4 text-slate-600" title={transaction.stripePaymentIntentId || ""}>
                      {transaction.stripePaymentIntentId || "—"}
                    </td>
                    <td className="px-4 py-4">
                      <span className="font-medium text-slate-800">{transaction.patientName}</span>
                      <span className="block text-xs text-slate-400">{transaction.patientEmail || "—"}</span>
                    </td>
                    <td className="px-4 py-4 text-slate-600">{transaction.doctorName}</td>
                    <td className="max-w-36 truncate px-4 py-4 text-slate-600" title={transaction.appointmentId}>
                      {transaction.appointmentId}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 font-semibold text-slate-700">
                      {formatAmount(transaction.amount, transaction.currency)}
                    </td>
                    <td className="px-4 py-4 capitalize text-slate-600">{transaction.paymentMethod || "Unknown"}</td>
                    <td className="px-4 py-4"><PaymentStatus status={transaction.paymentStatus} /></td>
                    <td className="whitespace-nowrap px-4 py-4 text-slate-600">{formatDate(transaction.transactionDate)}</td>
                    <td className="px-4 py-4">
                      <button
                        className="font-semibold text-[#123EAD] hover:underline"
                        onClick={() => setSelected(transaction)}
                        type="button"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 md:hidden">
            {result.transactions.map((transaction) => (
              <article className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm" key={transaction.transactionId}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#102A56]">{transaction.patientName}</p>
                    <p className="truncate text-xs text-slate-400">{transaction.patientEmail || "—"}</p>
                  </div>
                  <PaymentStatus status={transaction.paymentStatus} />
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div><dt className="text-xs text-slate-400">Amount</dt><dd className="mt-1 font-semibold">{formatAmount(transaction.amount, transaction.currency)}</dd></div>
                  <div><dt className="text-xs text-slate-400">Doctor</dt><dd className="mt-1 truncate text-slate-700">{transaction.doctorName}</dd></div>
                  <div><dt className="text-xs text-slate-400">Method</dt><dd className="mt-1 capitalize text-slate-700">{transaction.paymentMethod || "Unknown"}</dd></div>
                  <div><dt className="text-xs text-slate-400">Date</dt><dd className="mt-1 text-slate-700">{formatDate(transaction.transactionDate)}</dd></div>
                </dl>
                <button
                  className="mt-4 text-sm font-semibold text-[#123EAD] hover:underline"
                  onClick={() => setSelected(transaction)}
                  type="button"
                >
                  View transaction details
                </button>
              </article>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p aria-live="polite" className="text-sm text-slate-400">
              {loading ? "Updating..." : `${result.pagination.total} transaction(s) found · Page ${result.pagination.page} of ${result.pagination.totalPages}`}
            </p>
            <div className="flex gap-2">
              <button
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-blue-50 disabled:opacity-40"
                disabled={page <= 1 || loading}
                onClick={() => setPage((current) => current - 1)}
                type="button"
              >
                Previous
              </button>
              <button
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-blue-50 disabled:opacity-40"
                disabled={page >= result.pagination.totalPages || loading}
                onClick={() => setPage((current) => current + 1)}
                type="button"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}

      <TransactionDetails transaction={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

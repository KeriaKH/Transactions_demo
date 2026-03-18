import { useState } from "react";
import FilterForm from "./components/filterForm";
import InformationCard from "./components/informationCard";
import Pagination from "./components/pagination";
import TransactionCard from "./components/transactionCard";
import useCassoAuth from "./hooks/useCassoAuth";
import useTransactions from "./hooks/useTransactions";
import { formatCurrency } from "./utils/formatters";

function App() {
  const [errorMessage, setErrorMessage] = useState("");
  const [needsAuth, setNeedsAuth] = useState(false);

  const {
    account,
    bankInfo,
    transactions,
    sortOrder,
    transactionType,
    currentPage,
    fromDate,
    toDate,
    isLoading,
    totalPages,
    filteredTransactionsCount,
    paginatedTransactions,
    fetchTransactions,
    handleFilterSubmit,
    resetTransactionsState,
    setSortOrder,
    setTransactionType,
    setCurrentPage,
    setFromDate,
    setToDate,
  } = useTransactions({ setErrorMessage, setNeedsAuth });

  const { isGrantLoading, isCheckingSession, getGrantToken, logout } = useCassoAuth({
    fetchTransactions,
    resetTransactionsState,
    setErrorMessage,
    setNeedsAuth,
  });

  const isAuthenticated = !isCheckingSession && !needsAuth;
  const { totalIncome, totalExpense } = transactions.reduce(
    (acc, tx) => {
      const amount = Number(tx?.amount || 0);
      if (amount > 0) {
        acc.totalIncome += amount;
      } else if (amount < 0) {
        acc.totalExpense += Math.abs(amount);
      }
      return acc;
    },
    { totalIncome: 0, totalExpense: 0 },
  );

  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl p-6">
      <section className="space-y-6">
        <InformationCard
          bankInfo={bankInfo}
          account={account}
          isAuthenticated={isAuthenticated}
          onLogout={logout}
        />
        <div className="rounded-2xl bg-white p-8 shadow-xl ring-1 ring-slate-200">
          <h2 className="mb-2 text-2xl font-bold text-slate-900">
            Lịch sử giao dịch
          </h2>

          {errorMessage ? (
            <div className="mb-4 mt-4 rounded-xl bg-rose-50 p-3 text-rose-700 ring-1 ring-rose-200">
              {errorMessage}
            </div>
          ) : null}

          {!isCheckingSession && needsAuth ? (
            <div className="mb-6 rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200">
              <button
                type="button"
                onClick={() => getGrantToken()}
                disabled={isGrantLoading}
                className="rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isGrantLoading
                  ? "Đang mở luồng xác thực..."
                  : "Kết nối lại BankHub"}
              </button>
            </div>
          ) : null}

          {isAuthenticated ? (
            <>
              <div className="mb-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <p className="text-sm font-medium text-emerald-700">Tổng thu</p>
                  <p className="mt-1 text-xl font-bold text-emerald-800">
                    {formatCurrency(totalIncome)}
                  </p>
                </div>

                <div className="rounded-xl border border-rose-200 bg-rose-50 p-4">
                  <p className="text-sm font-medium text-rose-700">Tổng chi</p>
                  <p className="mt-1 text-xl font-bold text-rose-800">
                    {formatCurrency(totalExpense)}
                  </p>
                </div>
              </div>

              <FilterForm
                fromDate={fromDate}
                toDate={toDate}
                totalTransactions={filteredTransactionsCount}
                sortOrder={sortOrder}
                transactionType={transactionType}
                isLoading={isLoading}
                handleFilterSubmit={handleFilterSubmit}
                setCurrentPage={setCurrentPage}
                setFromDate={setFromDate}
                setSortOrder={setSortOrder}
                setTransactionType={setTransactionType}
                setToDate={setToDate}
              />

              <div className="grid gap-4">
                {paginatedTransactions.map((tx, index) => (
                  <TransactionCard
                    key={`${tx.reference || "tx"}-${tx.transactionDateTime || tx.transactionDate || index}`}
                    tx={tx}
                  />
                ))}
              </div>

              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                setCurrentPage={setCurrentPage}
              />
            </>
          ) : null}
        </div>
      </section>
    </main>
  );
}

export default App;
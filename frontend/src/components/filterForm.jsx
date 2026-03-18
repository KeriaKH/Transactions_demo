export default function FilterForm({
  fromDate,
  toDate,
  totalTransactions,
  sortOrder,
  transactionType,
  isLoading,
  handleFilterSubmit,
  setCurrentPage,
  setFromDate,
  setSortOrder,
  setTransactionType,
  setToDate
}) {
  return (
    <>
      <form
        onSubmit={handleFilterSubmit}
        className="mb-6 grid gap-3 rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200 sm:grid-cols-3"
      >
        <label className="text-sm text-slate-700">
          <span className="mb-1 block font-medium">Từ ngày</span>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-emerald-500"
            required
          />
        </label>

        <label className="text-sm text-slate-700">
          <span className="mb-1 block font-medium">Đến ngày</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => {
              setToDate(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-emerald-500"
            required
          />
        </label>

        <div className="flex items-end">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white transition hover:bg-emerald-700"
          >
            {isLoading ? "Đang tải..." : "Áp dụng lọc"}
          </button>
        </div>
      </form>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-700">
        <p className="font-medium text-slate-600">
          Số lượng giao dịch: <span className="text-slate-900">{totalTransactions}</span>
        </p>

        <div className="flex items-center gap-2">
          <select
            value={transactionType}
            onChange={(e) => {
              setTransactionType(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-emerald-500"
          >
            <option value="all">Tất cả</option>
            <option value="income">Thu</option>
            <option value="expense">Chi</option>
          </select>

          <select
            value={sortOrder}
            onChange={(e) => {
              setSortOrder(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-emerald-500"
          >
            <option value="newest">Mới nhất</option>
            <option value="oldest">Cũ nhất</option>
          </select>
        </div>
      </div>
    </>
  );
}

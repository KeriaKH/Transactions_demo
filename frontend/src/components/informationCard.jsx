import { formatCurrency } from "../utils/formatters";
export default function InformationCard({ bankInfo, account, isAuthenticated, onLogout }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-600 to-cyan-600 p-6 text-white shadow-xl">
      <div className="flex items-center justify-between gap-3">
        <p className="text-md uppercase tracking-wider text-emerald-100">
          Thông tin tài khoản
        </p>

        {isAuthenticated ? (
          <button
            type="button"
            onClick={onLogout}
            className="rounded-lg border border-white/50 bg-white/10 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-white/20"
          >
            Đăng xuất
          </button>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-4">
        {bankInfo?.logo ? (
          <img
            src={bankInfo.logo}
            alt={bankInfo?.name || "Bank logo"}
            className="h-14 w-14 rounded-xl bg-white/90 p-2 object-contain"
          />
        ) : (
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white/20 text-sm font-bold">
            BANK
          </div>
        )}

        <div>
          <h1 className="text-2xl font-bold leading-tight">
            {bankInfo?.name || "Chưa có thông tin ngân hàng"}
          </h1>
          <p className="text-sm text-emerald-50">
            {bankInfo?.type || "-"} • {bankInfo?.code || "-"}
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-white/15 p-3 backdrop-blur-sm">
          <p className="text-xs uppercase text-emerald-100">Số tài khoản</p>
          <p className="mt-1 text-sm font-semibold text-white break-all">
            {account?.accountNumber || "-"}
          </p>
        </div>
        <div className="rounded-xl bg-white/15 p-3 backdrop-blur-sm">
          <p className="text-xs uppercase text-emerald-100">Số dư</p>
          <p className="mt-1 text-sm font-semibold text-white">
            {formatCurrency(account?.balance)}
          </p>
        </div>
        <div className="rounded-xl bg-white/15 p-3 backdrop-blur-sm">
          <p className="text-xs uppercase text-emerald-100">Tên tài khoản</p>
          <p className="mt-1 text-sm font-semibold text-white">
            {account?.accountName || "-"}
          </p>
        </div>
      </div>
    </div>
  );
}

import { useCallback, useState } from "react";
import { requestTransactions } from "../services/cassoApi";

const getToday = () => new Date().toISOString().slice(0, 10);
const get3MonthsAgo = () => {
  const d = new Date();
  d.setMonth(d.getMonth() - 3);
  return d.toISOString().slice(0, 10);
};

const getDataContainer = (payload) =>
  payload?.transactions || payload?.data || payload || {};

const getTransactionList = (container) => {
  if (Array.isArray(container)) return container;
  if (Array.isArray(container?.records)) return container.records;
  if (Array.isArray(container?.transactions)) return container.transactions;
  return [];
};

export default function useTransactions({ setErrorMessage, setNeedsAuth }) {
  const [account, setAccount] = useState(null);
  const [bankInfo, setBankInfo] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [transactionType, setTransactionType] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [fromDate, setFromDate] = useState(get3MonthsAgo());
  const [toDate, setToDate] = useState(getToday());
  const [isLoading, setIsLoading] = useState(false);

  const fetchTransactions = useCallback(
    async ({ fromDateValue, toDateValue } = {}) => {
      try {
        setIsLoading(true);
        const { ok, status, data } = await requestTransactions({
          fromDate: fromDateValue || get3MonthsAgo(),
          toDate: toDateValue || getToday(),
        });

        if (ok) {
          const container = getDataContainer(data);
          setAccount(container?.accounts?.[0] || null);
          setBankInfo(container?.fiService || null);
          setTransactions(getTransactionList(container));
          setCurrentPage(1);
          setErrorMessage("");
          setNeedsAuth(false);
          return true;
        }

        if (status === 401 || data?.requiresReauth) {
          setTransactions([]);
          setAccount(null);
          setBankInfo(null);
          setErrorMessage("Phiên đăng nhập đã hết hạn vui lòng đăng nhập lại.");
          setNeedsAuth(true);
          return false;
        }

        setErrorMessage(data?.message || "Không lấy được dữ liệu giao dịch.");
        return false;
      } catch {
        setErrorMessage("Lỗi kết nối đến backend khi lấy dữ liệu giao dịch.");
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [setErrorMessage, setNeedsAuth],
  );

  const handleFilterSubmit = async (e) => {
    e.preventDefault();
    if (new Date(fromDate) > new Date(toDate)) {
      setErrorMessage("Ngày bắt đầu phải nhỏ hơn hoặc bằng ngày kết thúc.");
      return;
    }
    await fetchTransactions({
      fromDateValue: fromDate,
      toDateValue: toDate,
    });
  };

  const resetTransactionsState = useCallback(() => {
    setAccount(null);
    setBankInfo(null);
    setTransactions([]);
    setCurrentPage(1);
  }, []);

  const PAGE_SIZE = 10;
  const filteredTransactions = transactions.filter((tx) => {
    const amount = Number(tx?.amount || 0);
    if (transactionType === "income") {
      return amount > 0;
    }
    if (transactionType === "expense") {
      return amount < 0;
    }
    return true;
  });

  const sortedTransactions = [...filteredTransactions].sort((a, b) => {
    const timeA = new Date(
      a.transactionDateTime || a.transactionDate || 0,
    ).getTime();
    const timeB = new Date(
      b.transactionDateTime || b.transactionDate || 0,
    ).getTime();
    return sortOrder === "newest" ? timeB - timeA : timeA - timeB;
  });

  const totalPages = Math.max(
    1,
    Math.ceil(sortedTransactions.length / PAGE_SIZE),
  );

  const paginatedTransactions = sortedTransactions.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  return {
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
    filteredTransactionsCount: filteredTransactions.length,
    paginatedTransactions,
    fetchTransactions,
    handleFilterSubmit,
    resetTransactionsState,
    setSortOrder,
    setTransactionType,
    setCurrentPage,
    setFromDate,
    setToDate,
  };
}

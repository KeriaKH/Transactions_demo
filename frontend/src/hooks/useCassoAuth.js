import { useCallback, useEffect, useRef, useState } from "react";
import {
  requestExchangeToken,
  requestGrantToken,
  requestLogout,
  requestSession,
} from "../services/cassoApi";

export default function useCassoAuth({ fetchTransactions, resetTransactionsState, setErrorMessage, setNeedsAuth }) {
  const grantFlowBaseUrl =
    "https://dev.link.bankhub.dev?grantToken=&redirectUri=http%3A%2F%2Flocalhost%3A5173";

  const [publicToken, setPublicToken] = useState("");
  const [isGrantLoading, setIsGrantLoading] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const hasBootstrappedRef = useRef(false);

  const ensureSession = useCallback(async () => {
    const { ok, data } = await requestSession();
    if (!ok) {
      throw new Error(data?.message || "Cannot prepare session");
    }
  }, []);

  const getGrantToken = useCallback(
    async ({ silent = false } = {}) => {
      try {
        setIsGrantLoading(true);
        if (!silent) {
          setErrorMessage("");
        }

        const { ok, data: gettokenData } = await requestGrantToken();

        if (!ok) {
          if (!silent) {
            setErrorMessage(
              gettokenData?.message || "Khong lay duoc grant token.",
            );
          }
          return;
        }

        const tokenValue =
          gettokenData?.grantToken?.grantToken ||
          gettokenData?.grantToken?.token ||
          gettokenData?.grantToken ||
          "";

        if (!tokenValue || typeof tokenValue !== "string") {
          if (!silent) {
            setErrorMessage("API grant-token khong tra ve token hop le.");
          }
          return;
        }

        const redirectUrl = new URL(grantFlowBaseUrl);
        redirectUrl.searchParams.set("grantToken", tokenValue);
        redirectUrl.searchParams.delete("iframe");

        window.location.assign(redirectUrl.toString());
      } catch {
        if (!silent) {
          setErrorMessage("Loi ket noi backend khi lay grant token.");
        }
      } finally {
        setIsGrantLoading(false);
      }
    },
    [ grantFlowBaseUrl, setErrorMessage],
  );

  const logout = useCallback(async () => {
    try {
      await requestLogout();
    } catch {
      // Best-effort logout on backend; client cleanup still proceeds.
    }

    setPublicToken("");
    setNeedsAuth(true);
    setErrorMessage("Phiên đăng nhập đã kết thúc. Vui lòng đăng nhập lại.");
    resetTransactionsState();
  }, [resetTransactionsState, setErrorMessage, setNeedsAuth]);

  useEffect(() => {
    if (hasBootstrappedRef.current) {
      return;
    }
    hasBootstrappedRef.current = true;

    const bootstrap = async () => {
      setIsCheckingSession(true);

      const params = new URLSearchParams(window.location.search);
      const returnedPublicToken = params.get("publicToken");

      if (returnedPublicToken) {
        setPublicToken(returnedPublicToken);
        window.history.replaceState({}, "", window.location.pathname);
      }

      await ensureSession();

      if (!returnedPublicToken) {
        await fetchTransactions();
      }

      setIsCheckingSession(false);
    };

    bootstrap().catch(() => {
      setNeedsAuth(true);
      setErrorMessage("Không thể khởi tạo phiên làm việc. Vui lòng thử lại.");
      setIsCheckingSession(false);
    });
  }, [ensureSession, fetchTransactions, setErrorMessage, setNeedsAuth]);

  useEffect(() => {
    const exchangePublicToken = async () => {
      try {
        const { ok } = await requestExchangeToken(publicToken);

        if (!ok) {
          setNeedsAuth(true);
          setErrorMessage("Xác thực thất bại. Vui lòng nhấn nút để thử lại.");
          return;
        }

        await fetchTransactions();
      } catch {
        setNeedsAuth(true);
        setErrorMessage("Không thể xác thực lúc này. Vui lòng nhấn nút để thử lại.");
      }
    };

    if (publicToken) {
      exchangePublicToken();
    }
  }, [fetchTransactions, publicToken, setErrorMessage, setNeedsAuth]);

  return {
    isGrantLoading,
    isCheckingSession,
    getGrantToken,
    logout,
  };
}

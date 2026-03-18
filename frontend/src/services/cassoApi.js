export const requestSession = async () => {
  const response = await fetch("/api/casso/session", {
    method: "POST",
    credentials: "include",
  });

  const data = await response.json();
  return {
    ok: response.ok,
    status: response.status,
    data,
  };
};

export const requestGrantToken = async () => {
  const response = await fetch("/api/casso/grant-token", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
  });

  const data = await response.json();
  return {
    ok: response.ok,
    status: response.status,
    data,
  };
};

export const requestTransactions = async ({ fromDate, toDate }) => {
  const query = new URLSearchParams({
    fromDate,
    toDate,
  });

  const response = await fetch(`/api/casso?${query.toString()}`, {
    method: "GET",
    credentials: "include",
  });

  const data = await response.json();
  return {
    ok: response.ok,
    status: response.status,
    data,
  };
};

export const requestExchangeToken = async (publicToken) => {
  const response = await fetch("/api/casso/exchange-token", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ publicToken }),
    credentials: "include",
  });

  const data = await response.json();
  return {
    ok: response.ok,
    status: response.status,
    data,
  };
};

export const requestLogout = async () => {
  const response = await fetch("/api/casso/logout", {
    method: "POST",
    credentials: "include",
  });

  const data = await response.json();
  return {
    ok: response.ok,
    status: response.status,
    data,
  };
};

import { getDb } from "../config/mongo.js";
import { randomUUID } from "crypto";

const SESSION_COOKIE_NAME = "cassoSessionId";
const SESSION_MAX_AGE_MS = Number(
  process.env.SESSION_MAX_AGE_MS || 8 * 60 * 60 * 1000,
);

const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: SESSION_MAX_AGE_MS,
  path: "/",
};

const resolveSessionId = (req) =>
  req.cookies?.[SESSION_COOKIE_NAME] ||
  req.headers["x-session-id"] ||
  req.query.sessionId ||
  req.body?.sessionId;

const getActiveAccessToken = async (sessionId) => {
  const db = getDb();
  const tokenCollection = db.collection("access_tokens");

  const tokenRecord = await tokenCollection.findOne(
    {
      provider: "bankhub",
      sessionId,
      revokedAt: null,
    },
    {
      sort: { createdAt: -1 },
    },
  );

  if (!tokenRecord) {
    return { token: null, state: "missing" };
  }

  if (!tokenRecord.accessToken) {
    return { token: null, state: "invalid" };
  }

  return { token: tokenRecord.accessToken, state: "active" };
};

const removeBankhubAccessToken = async (accessToken) => {
  const response = await fetch(`https://sandbox.bankhub.dev/grant/remove`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-client-id": process.env.CLIENT_ID,
      "x-secret-key": process.env.SECRET_KEY,
      Authorization: accessToken,
    },
    body: JSON.stringify({}),
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }
  console.log(data);
  return {
    ok: response.ok,
    status: response.status,
    data,
  };
};

export const createSession = async (_req, res) => {
  const existingSessionId = resolveSessionId(_req);
  const sessionId = existingSessionId || randomUUID();

  res.cookie(SESSION_COOKIE_NAME, sessionId, SESSION_COOKIE_OPTIONS);

  return res.json({
    ok: true,
    message: "Session ready",
  });
};

export const getTransactions = async (_req, res) => {
  const sessionId = resolveSessionId(_req);

  if (!sessionId) {
    return res.status(400).json({
      ok: false,
      message: "Missing sessionId",
      requiresReauth: true,
    });
  }

  const queryParams = new URLSearchParams({
    fromDate: _req.query.fromDate || "2025-03-16",
    toDate: _req.query.toDate || "2026-03-16",
  });

  try {
    const { token, state } = await getActiveAccessToken(sessionId);
    if (!token) {
      const message =
        state === "missing"
          ? "No active access token for this session. Please authenticate."
          : "Invalid access token for this session. Please authenticate.";

      return res.status(401).json({
        ok: false,
        message,
        requiresReauth: true,
        tokenState: state,
      });
    }

    const response = await fetch(
      `https://sandbox.bankhub.dev/transactions?${queryParams.toString()}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "x-client-id": process.env.CLIENT_ID,
          "x-secret-key": process.env.SECRET_KEY,
          Authorization: token,
        },
      },
    );
    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        ok: false,
        message: "BankHub API error",
        error: data,
      });
    }

    return res.json({
      ok: true,
      message: "Transactions fetched successfully",
      transactions: data,
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: "Error connecting to BankHub API",
      error: error.message || "unknown error",
    });
  }
};

export const createGrantToken = async (_req, res) => {
  try {
    const response = await fetch(`https://sandbox.bankhub.dev/grant/token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-client-id": process.env.CLIENT_ID,
        "x-secret-key": process.env.SECRET_KEY,
      },
      body: JSON.stringify({
        country: "vn",
        redirectUri: "http://localhost:5173",
        scopes: "transaction",
        language: "vi",
      }),
    });
    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        ok: false,
        message: "BankHub API error",
        error: data,
      });
    }

    return res.json({
      ok: true,
      message: "Grant token fetched successfully",
      grantToken: data,
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: "Error connecting to BankHub API",
      error: error.message || "unknown error",
    });
  }
};

export const getAccessToken = async (_req, res) => {
  const publicToken = _req.body?.publicToken;
  const sessionId = resolveSessionId(_req);

  if (!publicToken) {
    return res.status(400).json({
      ok: false,
      message: "Missing publicToken in request body",
    });
  }

  if (!sessionId) {
    return res.status(400).json({
      ok: false,
      message: "Missing sessionId",
      requiresReauth: true,
    });
  }

  try {
    const response = await fetch(`https://sandbox.bankhub.dev/grant/exchange`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-client-id": process.env.CLIENT_ID,
        "x-secret-key": process.env.SECRET_KEY,
      },
      body: JSON.stringify({
        publicToken,
      }),
    });
    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        ok: false,
        message: "BankHub API error",
        error: data,
      });
    }

    const db = getDb();
    const tokenCollection = db.collection("access_tokens");

    await tokenCollection.updateMany(
      {
        provider: "bankhub",
        sessionId,
        revokedAt: null,
      },
      {
        $set: {
          revokedAt: new Date(),
          revokeReason: "replaced",
        },
      },
    );

    const insertResult = await tokenCollection.insertOne({
      provider: "bankhub",
      sessionId,
      accessToken: data?.accessToken || data?.token || null,
      raw: data,
      createdAt: new Date(),
      revokedAt: null,
      revokeReason: null,
    });

    return res.json({
      ok: true,
      message: "Access token fetched successfully",
      accessToken: data,
      tokenRecordId: insertResult.insertedId,
      sessionId,
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: "Error connecting to BankHub API",
      error: error.message || "unknown error",
    });
  }
};

export const RemoveAccessToken = async (_req, res) => {
  const accessToken =
    _req.accessToken || _req.body?.accessToken || _req.headers.authorization;

  if (!accessToken) {
    return res.status(400).json({
      ok: false,
      message: "Missing accessToken",
    });
  }

  try {
    const removeResult = await removeBankhubAccessToken(accessToken);

    if (!removeResult.ok) {
      return res.status(removeResult.status).json({
        ok: false,
        message: "Failed to remove access token",
        responseData: removeResult.data,
      });
    }

    return res.json({
      ok: true,
      message: "Access token removed successfully",
      responseData: removeResult.data,
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: "Error connecting to BankHub API",
      error: error.message || "unknown error",
    });
  }
};

export const logoutSession = async (_req, res) => {
  const sessionId = resolveSessionId(_req);

  if (!sessionId) {
    return res.status(400).json({
      ok: false,
      message: "Missing sessionId",
    });
  }

  try {
    const { token } = await getActiveAccessToken(sessionId);
    const db = getDb();
    const tokenCollection = db.collection("access_tokens");

    if (token) {
      const removeResult = await removeBankhubAccessToken(token);

      if (!removeResult.ok) {
        res.clearCookie(SESSION_COOKIE_NAME, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
        });

        return res.status(removeResult.status).json({
          ok: false,
          message: "Failed to remove access token on logout",
          error: removeResult.data,
        });
      }
    }

    const deleteResult = await tokenCollection.deleteMany({
      provider: "bankhub",
      sessionId,
    });

    res.clearCookie(SESSION_COOKIE_NAME, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return res.json({
      ok: true,
      message: "Logged out successfully",
      deletedCount: deleteResult.deletedCount,
      removedFromBankHub: Boolean(token),
    });
  } catch (error) {
    res.clearCookie(SESSION_COOKIE_NAME, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return res.status(500).json({
      ok: false,
      message: "Error while logging out",
      error: error.message || "unknown error",
    });
  }
};

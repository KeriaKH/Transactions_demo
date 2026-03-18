import { MongoClient } from "mongodb";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || "transactions_demo";

let client;
let db;

export const connectMongo = async () => {
  if (db) {
    return db;
  }

  client = new MongoClient(MONGODB_URI);
  await client.connect();
  db = client.db(MONGODB_DB_NAME);

  await db.collection("access_tokens").createIndex({ createdAt: -1 });
  await db.collection("access_tokens").createIndex({ provider: 1, sessionId: 1, revokedAt: 1, createdAt: -1 });

  console.log(`MongoDB connected: ${MONGODB_DB_NAME}`);
  return db;
};

export const getDb = () => {
  if (!db) {
    throw new Error("MongoDB is not initialized");
  }
  return db;
};

export const closeMongo = async () => {
  if (client) {
    await client.close();
    client = undefined;
    db = undefined;
  }
};

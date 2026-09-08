import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./schemas/index";
import * as relations from "./relations";
import { config } from "dotenv";
import "../lib/processGuard";

config({ path: ".env" });

const connectionString = process.env.DATABASE_URL || process.env.DATABASE_STRING;

if (!connectionString) {
  throw new Error("La variable de entorno de la base de datos no está definida.");
}

const poolKey = "__lasDeliciasDbPool";
const g = globalThis as unknown as Record<string, unknown>;

if (!g[poolKey]) {
  const pool = mysql.createPool({
    uri: connectionString,
    connectionLimit: 10,
    maxIdle: 2,
    idleTimeout: 60000,
    waitForConnections: true,
    queueLimit: 100,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
  });

  (pool as unknown as import("node:events").EventEmitter).on("error", (err) => {
    console.error("[db] Pool error:", err?.message ?? err);
  });

  g[poolKey] = pool;
}

const pool = g[poolKey] as mysql.Pool;

export const db = drizzle(pool, {
  schema: {
    ...schema,
    ...relations,
  },
  mode: "planetscale",
});

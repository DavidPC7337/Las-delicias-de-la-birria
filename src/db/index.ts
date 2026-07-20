import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schemas/index";
import * as relations from "./relations";
import { config } from "dotenv";

config({ path: ".env" });

const connectionString = process.env.DATABASE_URL || process.env.DATABASE_STRING;

if (!connectionString) {
  throw new Error("La variable de entorno de la base de datos no está definida.");
}

const client = neon(connectionString);

export const db = drizzle(client, {
  schema: {
    ...schema,
    ...relations,
  },
});
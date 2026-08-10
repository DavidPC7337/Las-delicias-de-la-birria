export const prerender = false;
import type { APIRoute } from "astro";
import { db } from "../../db";
import { sql } from "drizzle-orm";

export const GET: APIRoute = async () => {
  try {
    await db.execute(sql`SELECT 1`);
    return new Response("ok", { status: 200 });
  } catch (err) {
    console.error("[health] DB check failed:", err);
    return new Response("db-error", { status: 500 });
  }
};

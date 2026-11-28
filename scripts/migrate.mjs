import { readFile } from "node:fs/promises";
import { Client } from "pg";

const connectionString = process.env.DATABASE_URL_UNPOOLED;
if (!connectionString) throw new Error("DATABASE_URL_UNPOOLED is missing from .env");

const client = new Client({ connectionString });
try {
  await client.connect();
  const sql = await readFile(new URL("../db/migrations/001_favorites.sql", import.meta.url), "utf8");
  await client.query(sql);
  console.log("Applied 001_favorites.sql");
} finally {
  await client.end();
}

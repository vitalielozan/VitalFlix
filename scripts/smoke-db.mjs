import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { Client } from "pg";

const client = new Client({ connectionString: process.env.DATABASE_URL });
const userId = `smoke_${randomUUID()}`;
const movie = { id: 999999, title: "Neon smoke test" };

try {
  await client.connect();
  await client.query(
    "INSERT INTO favorites (user_id, movie_id, movie_data) VALUES ($1, $2, $3::jsonb)",
    [userId, movie.id, JSON.stringify(movie)],
  );
  const { rows } = await client.query(
    "SELECT movie_data FROM favorites WHERE user_id = $1 AND movie_id = $2",
    [userId, movie.id],
  );
  assert.deepEqual(rows[0]?.movie_data, movie);
  console.log("Postgres favorites insert/read: OK");
} finally {
  try {
    const { rowCount } = await client.query("DELETE FROM favorites WHERE user_id = $1", [userId]);
    if (rowCount) console.log("Postgres smoke row cleanup: OK");
  } finally {
    await client.end();
  }
}

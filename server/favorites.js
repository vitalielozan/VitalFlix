import { attachDatabasePool } from "@neon/functions";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { Pool } from "pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
attachDatabasePool(pool);

const encodedHost = process.env.CLERK_PUBLISHABLE_KEY?.replace(/^pk_(test|live)_/, "");
if (!encodedHost) throw new Error("CLERK_PUBLISHABLE_KEY is required");
const clerkHost = Buffer.from(encodedHost, "base64").toString("utf8").replace(/\$$/, "");
if (!/^[a-z0-9.-]+$/i.test(clerkHost)) throw new Error("Invalid Clerk publishable key");
const issuer = `https://${clerkHost}`;
const jwks = createRemoteJWKSet(new URL(`${issuer}/.well-known/jwks.json`));

const allowedOrigins = new Set([
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  ...(process.env.APP_ORIGINS || "").split(",").map((origin) => origin.trim()).filter(Boolean),
]);

function respond(body, status = 200, origin) {
  const headers = { "Content-Type": "application/json", Vary: "Origin" };
  if (origin && allowedOrigins.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Headers"] = "Authorization, Content-Type";
    headers["Access-Control-Allow-Methods"] = "GET, POST, DELETE, OPTIONS";
  }
  return new Response(JSON.stringify(body), { status, headers });
}

export default {
  async fetch(request) {
    const origin = request.headers.get("Origin");
    if (origin && !allowedOrigins.has(origin)) return respond({ error: "Origin not allowed" }, 403);
    if (request.method === "OPTIONS") {
      const headers = {
        "Access-Control-Allow-Origin": origin || "",
        "Access-Control-Allow-Headers": "Authorization, Content-Type",
        "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
        Vary: "Origin",
      };
      return new Response(null, { status: 204, headers });
    }

    const token = request.headers.get("Authorization")?.match(/^Bearer (.+)$/i)?.[1];
    if (!token) return respond({ error: "Authentication required" }, 401, origin);

    let userId;
    try {
      const { payload } = await jwtVerify(token, jwks, { issuer, algorithms: ["RS256"] });
      if (!payload.sub || (payload.azp && !allowedOrigins.has(payload.azp))) {
        return respond({ error: "Invalid session" }, 401, origin);
      }
      userId = payload.sub;
    } catch {
      return respond({ error: "Invalid session" }, 401, origin);
    }

    try {
      const url = new URL(request.url);
      if (url.pathname !== "/favorites") return respond({ error: "Not found" }, 404, origin);

      if (request.method === "GET") {
        const { rows } = await pool.query(
          "SELECT movie_id, movie_data FROM favorites WHERE user_id = $1 ORDER BY created_at DESC",
          [userId],
        );
        return respond(rows, 200, origin);
      }

      if (request.method === "POST") {
        const body = await request.json();
        const movie = body?.movie_data;
        if (!Number.isSafeInteger(movie?.id) || movie.id <= 0 || movie.id !== body?.movie_id) {
          return respond({ error: "Valid movie_id and movie_data are required" }, 400, origin);
        }
        const { rows } = await pool.query(
          `INSERT INTO favorites (user_id, movie_id, movie_data)
           VALUES ($1, $2, $3::jsonb)
           ON CONFLICT (user_id, movie_id) DO UPDATE SET movie_data = EXCLUDED.movie_data
           RETURNING movie_id, movie_data`,
          [userId, movie.id, JSON.stringify(movie)],
        );
        return respond(rows[0], 200, origin);
      }

      if (request.method === "DELETE") {
        const movieId = Number(url.searchParams.get("movie_id"));
        if (!Number.isSafeInteger(movieId) || movieId <= 0) {
          return respond({ error: "Valid movie_id is required" }, 400, origin);
        }
        const { rowCount } = await pool.query(
          "DELETE FROM favorites WHERE user_id = $1 AND movie_id = $2",
          [userId, movieId],
        );
        return respond({ deleted: rowCount > 0 }, 200, origin);
      }

      return respond({ error: "Method not allowed" }, 405, origin);
    } catch (error) {
      console.error("Favorites API error", error);
      return respond({ error: "Server error" }, 500, origin);
    }
  },
};

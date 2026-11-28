# VitalFlix

VitalFlix is a Vite/React movie app. It reads movie data from TMDb, uses Clerk for sign-in, and stores each signed-in user's favorites in Neon Postgres through a Neon Function. The browser never receives a Postgres connection string.

## Local setup

1. Run `npm ci`.
2. Add `VITE_API_KEY` (TMDb) and `VITE_CLERK_PUBLISHABLE_KEY` (Clerk) to the gitignored `.env` file.
3. Sign in with `neon login` and link this checkout to the intended Neon project and branch if `.neon` is absent.
4. Run `neon deploy --env .env`. This deploys the `favorites` function from `neon.ts` and pulls `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, and branch variables into `.env`.
5. Set `VITE_FAVORITES_API_URL` in `.env` to the `favorites` Function URL printed by deploy, without a trailing path.
6. Run `npm run db:migrate` to create the `favorites` table, then `npm run dev` to start the app.

For a frontend hosted outside local development, set `APP_ORIGINS` in `.env` to its exact origin (or comma-separated origins), then redeploy with `neon deploy --env .env`. Local origins `http://localhost:5173` and `http://127.0.0.1:5173` are allowed by default. `APP_ORIGINS` and the Clerk publishable key are supplied to the Function at deploy time. Never prefix Postgres URLs with `VITE_` or commit `.env`.

## Verification

- `npm run lint` checks source files with ESLint.
- `npm run build` creates the production bundle in `dist/`.
- `npm run db:smoke` inserts, reads, and removes a temporary favorite in Neon Postgres.
- `npm run preview` serves the built frontend locally.

For a full browser check, sign in with Clerk, add a movie to favorites, refresh the page to confirm it persisted, then remove it. The Function derives the user ID from the verified Clerk token; the client does not submit a trusted user ID.

The SQL schema is in `db/migrations/001_favorites.sql`; the Function is in `server/favorites.js`. The existing `VITE_NEON_API_URL` variable, if present in an older `.env`, is not used by the favorites integration.

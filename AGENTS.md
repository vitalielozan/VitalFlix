# Repository Guidelines

## Project Structure & Module Organization

VitalFlix is a Vite/React movie app. `src/main.jsx` sets up Clerk, routing, and context. Put routes in `src/routes/`, pages in `src/pages/`, shared UI in `src/components/`, and layout in `src/layout/`. Browser requests live in `src/services/api.js`; the favorites API lives in `server/favorites.js`, its schema in `db/migrations/`, and Neon config in `neon.ts`. Global styles live in `src/index.css`, and static assets in `public/`.

## Build, Test, and Development Commands

- `npm ci`: install dependencies from `package-lock.json`.
- `npm run dev`: start the Vite development server.
- `npm run lint`: check JavaScript and JSX with ESLint.
- `npm run build`: create the production bundle in `dist/`.
- `npm run db:migrate`: apply the favorites schema to Neon Postgres.
- `npm run db:smoke`: insert, read, and clean up a temporary database row.
- `npm run preview`: serve that bundle locally for a final check.

There is currently no `npm test` script or automated test framework. Run lint, build, and the database smoke test before submitting changes, then manually check affected routes and interactions in the browser.

## Coding Style & Naming Conventions

Use JavaScript ES modules and JSX with two-space indentation. Follow nearby code for quotes and semicolons; use Prettier (`npx prettier --write <file>`) before committing. The configured Prettier plugin sorts Tailwind CSS classes. ESLint checks recommended JavaScript, React Hooks, and React Refresh rules. Name React components and page files in PascalCase (`MovieCard.jsx`), hooks with a `use` prefix (`useFetchMovie.js`), and ordinary modules in camelCase (`toast.js`). Keep Tailwind and DaisyUI styling consistent with existing components.

## Testing Guidelines

No test framework or coverage target is configured yet. If adding tests, place them beside the code they cover using `*.test.jsx` or `*.test.js`, and add a documented test script. For UI changes, check search, movie details, sign-in, and favorites as relevant; favorites require a signed-in user and the deployed Function.

## Commit & Pull Request Guidelines

Recent commits use short, informal summaries such as `changed server url`; no formal convention is established. Write concise, specific imperative subjects. PRs should explain the change, list verification commands and manual checks, link related issues, and include screenshots for UI changes.

## Configuration & Security

Local configuration uses `VITE_CLERK_PUBLISHABLE_KEY`, `VITE_API_KEY`, and `VITE_FAVORITES_API_URL`. Neon pulls `DATABASE_URL` and `DATABASE_URL_UNPOOLED` into `.env`; keep that file out of Git. Every `VITE_` value is included in client-side code, so never use one for a private server secret.

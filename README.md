Mereb CSV Aggregator (Firebase functions, Typescript, Nodejs, Nextjs and Shadcn)


Project Structure
- `functions/` — Firebase Cloud Functions backend
- `web/` — Next.js frontend (App Router)
- `samples/sample_sales.csv` — example CSV to test uploads

Prerequisites
- Node.js 18+
- Firebase CLI: `npm i -g firebase-tools && firebase login`
- Java JDK (for emulators). Recommended: JDK 21+

- Install dependencies:
  - `cd functions && corepack enable && corepack prepare && pnpm i`
  - `cd web && corepack enable && corepack prepare && pnpm `

Run Locally
- Start emulators (Functions, Firestore, Storage):
  - `cd functions && pnpm run serve`
  - Functions runs at: `http://localhost:5001/gbi-journal/us-central1/upload`
- Configure frontend URL:
  - Set `NEXT_PUBLIC_FUNCTIONS_UPLOAD_URL=http://localhost:5001/gbi-journal/us-central1/upload`
- Start frontend:
  - `cd web && pnpm run dev`
  - Open `http://localhost:3000`


What It Does
- Backend receives CSV, streams and aggregates “Number of Sales” per “Department Name”, writes result CSV to Firebase Storage, and returns a downloadable link.

Notes
- The Storage emulator returns token-based download links; deployed projects use signed URLs where available.
- CSV parsing is simple (no quoted fields). Swap for a robust parser for production needs.

Scripts
- Backend: `functions/`
  - `pnpm run build` — compile TypeScript
  - `pnpm run serve` — build + start emulators
  - `pnpm test` — run unit tests (aggregator)
- Frontend: `web/`
  - `pnpm run dev` — Next.js dev server
  - `pnpm run build` — production build

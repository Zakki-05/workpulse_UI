# WorkPulse UI (`workpulse_UI`)

Frontend web application for **WorkPulse** — a multi-tenant Employee Time Tracking & Workforce Management SaaS platform.

## Tech Stack

- **Core**: React 19, TypeScript, Vite 7
- **Styling & UI**: Tailwind CSS v4, Lucide React, Framer Motion
- **State & Data Fetching**: TanStack Query, Zustand, Axios
- **Forms & Validation**: React Hook Form, Zod
- **Visualization**: Recharts

## Project Structure (`src/`)

- `app/` — Application shell & routing
- `components/` — Reusable UI primitives (`ui/`), layout shells (`layout/`), and shared widgets (`shared/`)
- `features/` — Domain feature modules (`auth`, `dashboard`, `attendance`, `time-tracking`, `timesheets`, `employees`, `departments`, `shifts`, `leaves`, `reports`, `notifications`, `settings`)
- `hooks/`, `lib/`, `services/`, `stores/`, `types/`, `utils/`

## Local Setup

```bash
npm install
npm run dev
```

The Vite dev server runs at `http://localhost:5173` and proxies `/api` and `/ws` requests to `http://localhost:8000`.

## Scripts

```bash
npm run typecheck   # TypeScript type checking
npm run build       # Production build
npm run test        # Vitest unit tests
```

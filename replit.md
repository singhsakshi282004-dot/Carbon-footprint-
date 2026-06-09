# CarbonTrace

A personal carbon footprint tracker that helps individuals log, understand, and reduce their environmental impact through simple activity logging, data-driven insights, and personalized reduction tips.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/carbon-tracker run dev` — run the frontend (port 18754)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string (auto-provisioned)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS, shadcn/ui, Recharts, Framer Motion, Wouter
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth)
- `lib/db/src/schema/activities.ts` — activities table schema
- `lib/db/src/schema/tips.ts` — tips table schema
- `artifacts/api-server/src/routes/activities.ts` — activities, summary, weekly stats, categories routes
- `artifacts/api-server/src/routes/tips.ts` — tips route
- `artifacts/carbon-tracker/src/` — React frontend

## Architecture decisions

- Contract-first: OpenAPI spec gates codegen which gates the frontend — spec is the single source of truth
- Drizzle `date` columns return strings from the DB; Orval/Zod may coerce `format: date` to Date, so always `String(parsed.data.date)` when inserting
- Tips are seeded in the DB (not hardcoded) so they can be filtered by category via query params
- Weekly stats use 7 individual per-day queries for clarity; could be batched with a range query + groupBy if performance matters at scale
- Trend comparison: current 7 days vs previous 7 days; ±5% threshold before labeling as improving/worsening

## Product

- Dashboard: total footprint, this month/week, trend indicator, weekly area chart, category pie chart, recent activity list
- Log Activity: form to log transport, food, energy, shopping, or other activities with CO₂ value, date, and optional notes
- Activities: full list with delete and (future) edit capabilities
- Tips: 13 personalized reduction tips filterable by category, with estimated monthly CO₂ savings
- About: explanation of carbon footprint scoring methodology

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After modifying `lib/db/src/schema/`, run `pnpm run typecheck:libs` before typechecking artifacts — stale lib declarations cause false TS2305 errors
- `pnpm --filter @workspace/db run push` must be run after schema changes to apply to the DB
- After each OpenAPI spec change, run codegen before using the updated types
- Drizzle `numeric` columns always return strings from the DB — parse with `parseFloat()` before returning in API responses

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details

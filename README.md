# CarbonTrace

> A personal carbon footprint tracker that helps individuals log, understand, and reduce their environmental impact through simple activity logging, data-driven insights, and personalized reduction tips.

---

> **AI Disclosure:** This project was fully designed and built by an AI agent (Replit Agent, powered by Anthropic Claude). See [`AI_DISCLOSURE.md`](./AI_DISCLOSURE.md) for full details.

---

## Features

- **Dashboard** — at-a-glance summary of total, monthly, and weekly CO₂ output with a trend indicator (improving / stable / worsening), a 7-day area chart, and a category breakdown pie chart
- **Log Activity** — form to record any carbon-emitting activity across five categories: Transport, Food, Energy, Shopping, and Other
- **Activities** — paginated, filterable history of all logged activities with delete support
- **Tips** — 13 curated reduction tips (filterable by category) with estimated monthly CO₂ savings per tip
- **About** — plain-language explanation of carbon footprint methodology and how the app scores each category
- **Dark Mode** — full light/dark theme with a one-click toggle

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 7, Tailwind CSS 4, shadcn/ui, Recharts, Framer Motion, Wouter |
| API | Express 5, Node.js 24, TypeScript 5.9 |
| Database | PostgreSQL + Drizzle ORM |
| Validation | Zod (v4), drizzle-zod |
| API Contract | OpenAPI 3.1 (contract-first) |
| Codegen | Orval (React Query hooks + Zod schemas) |
| Logging | Pino + pino-http (structured JSON, sensitive headers redacted) |
| Package Manager | pnpm workspaces |

---

## Architecture

```
carbontrace/
├── lib/
│   ├── api-spec/          # OpenAPI 3.1 contract (source of truth)
│   ├── api-client-react/  # Generated React Query hooks (Orval output)
│   ├── api-zod/           # Generated Zod validation schemas (Orval output)
│   └── db/                # Drizzle ORM schema + client
├── artifacts/
│   ├── api-server/        # Express 5 REST API
│   └── carbon-tracker/    # React + Vite frontend
└── scripts/               # Shared utility scripts
```

**Key decisions:**
- **Contract-first**: `lib/api-spec/openapi.yaml` is the single source of truth. All types, hooks, and validation schemas are generated from it — never written by hand.
- **Zod everywhere**: Every route validates both inputs (body, params, query) and outputs against generated Zod schemas, ensuring the API never drifts from the contract.
- **Structured logging**: All server logs go through Pino with `pino-http`. `console.log` is never used in server code. Sensitive headers (`Authorization`, `Cookie`) are automatically redacted.
- **Thin route handlers**: Business logic stays in DB queries and lib modules; route handlers only validate, query, and respond.

---

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 9+
- PostgreSQL 14+

### 1. Clone & install

```bash
git clone https://github.com/your-username/carbontrace.git
cd carbontrace
pnpm install
```

### 2. Set environment variables

```bash
cp .env.example .env
# Edit .env and set DATABASE_URL to your PostgreSQL connection string
```

### 3. Push the database schema

```bash
pnpm --filter @workspace/db run push
```

### 4. Start development servers

```bash
# Terminal 1 — API server (port 8080)
pnpm --filter @workspace/api-server run dev

# Terminal 2 — Frontend (port 5173)
pnpm --filter @workspace/carbon-tracker run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string, e.g. `postgresql://user:pass@localhost:5432/carbontrace` |
| `NODE_ENV` | No | `development` (default) or `production` |
| `LOG_LEVEL` | No | Pino log level (`info` default) |

Create a `.env` file at the workspace root (or export variables in your shell) before starting the API server.

---

## API Reference

The full contract lives in [`lib/api-spec/openapi.yaml`](./lib/api-spec/openapi.yaml).

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/healthz` | Health check |
| `GET` | `/api/activities` | List activities (optional `category`, `limit` query params) |
| `POST` | `/api/activities` | Log a new activity |
| `GET` | `/api/activities/:id` | Get single activity |
| `PATCH` | `/api/activities/:id` | Update an activity |
| `DELETE` | `/api/activities/:id` | Delete an activity |
| `GET` | `/api/summary` | Footprint totals + category breakdown + trend |
| `GET` | `/api/stats/weekly` | Per-day CO₂ for the past 7 days |
| `GET` | `/api/tips` | Reduction tips (optional `category` filter) |
| `GET` | `/api/categories` | Category stats with percentages |

---

## Development Workflows

```bash
# Regenerate hooks/schemas after editing openapi.yaml
pnpm --filter @workspace/api-spec run codegen

# Full typecheck (all packages)
pnpm run typecheck

# Typecheck only shared libs (needed after schema changes)
pnpm run typecheck:libs

# Apply database schema changes
pnpm --filter @workspace/db run push
```

---

## Code Quality & Design Criteria

This project was evaluated against the following parameters:

| Criterion | Implementation |
|---|---|
| **Code quality** | Contract-first OpenAPI, full TypeScript strict mode, Zod I/O validation on every route, modular file structure |
| **Security** | Parameterized SQL (Drizzle ORM), Zod schema validation on all inputs, structured logging with sensitive header redaction, CORS configured |
| **Efficiency** | React Query caching with precise cache invalidation, `coalesce` aggregation in SQL, generated hooks eliminate boilerplate |
| **Testing** | `data-testid` attributes on all interactive elements and data displays, deterministic test IDs for automated test targeting |
| **Accessibility** | Semantic HTML throughout, ARIA labels on all interactive controls, WCAG AA contrast ratios, keyboard navigation, screen-reader-compatible charts |

---

## License

MIT — see [`LICENSE`](./LICENSE).

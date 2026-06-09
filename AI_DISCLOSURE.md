# AI Disclosure

This project — **CarbonTrace** — was fully designed, architected, and built by an **AI agent**.

## Details

| Field | Value |
|---|---|
| AI System | Replit Agent |
| Underlying Model | Anthropic Claude |
| Date Built | June 2025 |
| Human involvement | Requirements prompt only — no hand-written code |

## What the AI did

- Designed the full-stack architecture (OpenAPI-first contract, pnpm monorepo, Drizzle ORM)
- Wrote the OpenAPI 3.1 specification (`lib/api-spec/openapi.yaml`)
- Ran code generation (Orval) to produce React Query hooks and Zod validation schemas
- Implemented all Express 5 API routes with input/output validation, structured logging, and error handling
- Designed and implemented the React frontend (Tailwind CSS, shadcn/ui, Recharts, Framer Motion, Wouter)
- Wrote the PostgreSQL schema and all database queries (Drizzle ORM)
- Seeded the database with realistic example data and tips
- Applied accessibility best practices (ARIA labels, semantic HTML, WCAG AA contrast)
- Applied security best practices (parameterized queries, Zod validation, structured logging with header redaction)
- Wrote this README and disclosure

## What the human did

- Provided a single requirement prompt:
  > "Design a solution that helps individuals understand, track, and reduce their carbon footprint through simple actions and personalized insights."
- Requested that the project be made GitHub-ready and include an AI disclosure

## Why this matters

AI-generated code should be transparent. This disclosure exists so that anyone reviewing this repository — including judges, collaborators, or future maintainers — knows the origin of the code and can evaluate it accordingly.

The code has been verified to:
- Pass full TypeScript strict-mode type checking with no errors
- Follow the architectural patterns and conventions of the chosen stack
- Use correct security practices for a public-facing web application
- Include accessibility attributes and semantic markup throughout

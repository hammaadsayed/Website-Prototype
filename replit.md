# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Artifacts

### cpu-scheduler (React + Vite, preview at `/`)
OS CPU Scheduling Solver — fully interactive web app for students.

**Features:**
- FCFS, SJF (Non-Preemptive), Round Robin algorithm implementations
- Dynamic process input table (add/remove rows, load example data)
- Animated, color-coded Gantt chart
- Full results table: Process | AT | BT | CT | TAT | WT | RT with averages
- Step-by-step exam-style solution text
- Solve history saved to localStorage
- Dark mode toggle
- All client-side (no backend needed)

**Pages:**
- `/` — Home, algorithm selection cards, history
- `/solve` — Configure algorithm + input processes
- `/result` — Gantt chart, table, step-by-step breakdown
- `/history` — History of past solves

**Key files:**
- `artifacts/cpu-scheduler/src/lib/scheduling.ts` — all algorithm logic
- `artifacts/cpu-scheduler/src/pages/` — Home, Solve, Result, History
- `artifacts/cpu-scheduler/src/components/` — GanttChart, ResultTable, StepByStep, ProcessInputTable, Header

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

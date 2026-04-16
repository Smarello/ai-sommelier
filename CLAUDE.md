# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Stack

Next.js 14 App Router · TypeScript strict · Tailwind CSS · Playwright (E2E) · OpenRouter API (vision + reasoning)

## Environment setup

Copy `.env.local.example` → `.env.local` and populate:

```
OPENROUTER_API_KEY=     # from https://openrouter.ai/keys
OPENROUTER_BASE_URL=    # default: https://openrouter.ai/api/v1
OPENROUTER_MODEL=       # default: google/gemini-flash-1.5
```

## Commands

```bash
npm run dev       # dev server on :3000
npm run build     # production build
npm run lint      # ESLint (next/core-web-vitals)
npx playwright test  # E2E — requires dev server running on :3000
```

## TypeScript

Strict mode with `noUncheckedIndexedAccess: true`. Use `@/*` alias for root imports (e.g., `@/components/...`).

## Language

UI text, comments, and user-facing strings: **Italian**. Code identifiers (functions, variables, types, components): **English**.

## Styling

Custom colors (`#13060F`, `#EDE0C4`, `#C49843`, `#7A1E3F`) are applied via inline `style` objects — do not convert them to Tailwind utilities. Tailwind is used for layout, spacing, and generic utilities.

## Spec-driven workflow

This repo follows the AIRchetipo framework. Backlog lives in `docs/BACKLOG.md`; individual story plans in `docs/planning/`. Skills (`/airchetipo-*`) drive the plan → implement cycle. When working on a user story, load its plan from `docs/planning/` first.

## File upload constraints

Images: JPEG, PNG, WebP only · max 10 MB.

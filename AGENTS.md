# AGENTS.md — blog_site_2026

## ⚠️ Pre-coding requirement

**Before writing or modifying any code, you MUST read `@CODE_STANDARDS.md` in the repository root.** This file contains absolute prohibitions and style rules that prevent repeated AI mistakes. Failure to consult it will result on-guideline code (invalid styling, wrong import paths, missing guards, etc.).

## Quick commands

| Action | Command |
|---|---|
| Install deps (both pkgs) | `npm install` (root) or separately `cd backend && npm install` and `cd frontend && npm install` |
| Run backend | `npm run start:dev` (port 3000, loads `.env`) |
| Run frontend | `npm run dev` (vite, dev server) |
| Backend test | `npm run test` (vitest, root) |
| Frontend test | `npm run test` from frontend dir (if configured) |
| Lint (both) | `npm run lint` (oxlint, root) — runs on both `backend/src/` and `frontend/` |
| Type check | `npx tsc -b` in each package dir |

## Framework quirks

- **ESM only**: `package.json` has `"type": "module"`. All relative imports end in `.js` (e.g. `import X from './x.js'`). `__dirname` does **not** exist — use `import.meta.dirname` instead.
- **Backend**: NestJS 12 + TypeORM. Observe MCP tracing is configured via `OBSERVE_APP_KEY` / `OBSERVE_APP_SECRET` in `.env`. Run `npx @nestjs/observe link` to write them.
- **Testing**: Vitest (not Jest). Tests use `vi.fn()` for mocks, not `jest.fn()`. Globals are enabled via `vitest.config.ts`. Include `**/*.spec.ts` in test discovery.
- **Frontend**: React 19 + Vite + MUI v9 + Tiptap. RichTextEditor uses `@tiptap/react` + `@tiptap/starter-kit`. axios calls hit `http://localhost:3000/articles`. MUI `sx` prop is used extensively for styling.
- **Frontend test**: `npm run test:watch` or `npx vitest` from frontend dir.

## Package boundaries

- `backend/` — NestJS API server. Entry: `src/main.ts`. API at `/articles` (CRUD). Config via `.env` (DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_DATABASE, DB_TYPE).
- `frontend/` — React SPA. Entry: `src/main.tsx`. Pages: `HomePage.tsx`, `CreateArticle.tsx`. Communicates with backend via axios.

## Common gotchas

- **`.env` loading**: Backend uses `dotenv.config()` in `src/library/env.ts`. Variables are read with `process.env[KEY]`. Frontend `.env` files are not auto-loaded by Vite unless named `*.env.*`.
- **RichTextEditor content**: Tiptap's default empty content is `'<p></p>'`. Check `!content || content === "<p></p>"` before submitting (see `CreateArticle.tsx:39`).
- **Test isolation**: Vitest runs without file parallelism in debug mode (`vitest --inspect-brk --no-file-parallelism`). Unit tests compile Nest testing modules; e2e tests use a separate config.
- **Nest CLI vs node**: Use `npm run start:dev` / `npm run start` not `node dist/main` in development. `start:prod` runs `node dist/main`.
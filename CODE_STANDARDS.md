# Coding Standards & Absolute Prohibitions
# blog_site_2026 — prevents AI repeated mistakes

## Styling — MUI v9 only, NO Tailwind

- **USE**: `@mui/material` components + `sx` prop for layout/styling (established pattern throughout `frontend/src/`)
- **PROHIBIT**: Hand-writing standalone `.css` files or `.css` imports. All visual styling goes through MUI `sx` prop or Material components.
- **PROHIBIT**: Installing Tailwind CSS or any CSS-in-JS library other than @emotion/react (already a dependency). The frontend already has `@emotion/react` and `@emotion/styled` — use those via MUI, not standalone.
- **Example**: `CreateArticle.tsx:66-84` shows `sx={{ ... }}` pattern — follow this for all Box/Paper/Container styling.

## Import paths — ESM `.js` suffixes, no `__dirname`

- **USE**: All relative imports end in `.js` (e.g. `import X from './x.js'`). This is enforced by `"type": "module"` in both `backend/package.json` and `frontend/package.json`.
- **PROHIBIT**: Using `__dirname` — it does not exist in ESM. Use `import.meta.dirname` instead if you need path resolution.
- **Example**: `app.module.ts:6` imports `./app.service.js`, `app.controller.ts:2` imports `./app.service.js`.

## RichTextEditor — Tiptap empty-content guard

- **PROHIBIT**: Submitting article content without checking for Tiptap's default empty state. Tiptap renders `'<p></p>'` by default.
- **REQUIRED**: Before posting, verify `!content || content === "<p></p>"` (see `CreateArticle.tsx:39`).
- **Example guard** (already in code):
```typescript
if (!content || content === "<p></p>") {
  setError("請輸入文章內容");
  return;
}
```

## `.env` loading — backend only, frontend separate

- **USE**: `dotenv.config()` in `backend/src/library/env.ts`. Read variables with `process.env[KEY]`.
- **PROHIBIT**: Assuming frontend `.env` files are auto-loaded by Vite. They are **not** — Vite only loads `*.env.*` patterns. If frontend needs env vars, they must be explicitly processed.
- **Backend config** (from `env.ts`):
```
DB_TYPE, DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_DATABASE
```

## NestJS vs CLI — always use npm scripts

- **USE**: `npm run start:dev` / `npm run start` for development. `start:prod` runs `node dist/main`.
- **PROHIBIT**: Running `node dist/main` directly in development, or `node src/main.ts`. The Nest CLI manages the instrument/Observe setup.
- **Example**: `main.ts:9` — `app.listen(process.env.PORT ?? 3000)` is only called via `npm run start:dev`.

## Testing — Vitest, not Jest

- **USE**: Vitest with `globals: true` and `include: ['**/*.spec.ts']` (from `vitest.config.ts`).
- **PROHIBIT**: Using `jest.fn()` for mocks. Use `vi.fn()` instead — Vitest globals are pre-configured.
- **Example**: `app.controller.spec.ts:1` — imports from `@nestjs/testing`, uses `Test.createTestingModule`.

## Lint — oxlint type-aware on both packages

- **USE**: `npm run lint` (oxlint) runs on both `backend/src/` and `frontend/`.
- **Backend**: `oxlint --type-aware src/ test/` (from `package.json` scripts).
- **Frontend**: `oxlint` (from `package.json` scripts). Oxconfig in `.oxlintrc.json` has `react`, `typescript`, `oxc` plugins.
- **PROHIBIT**: Ignoring type-aware lint on backend. The `oxlint --type-aware` flag runs type checking during lint.

## npm package installations — consent required

- **PROHIBIT**: Installing new npm packages without explicit approval. Each new dependency:
  1. Must not conflict with existing stack (MUI v9, NestJS 12, TypeORM, Tiptap)
  2. Must be approved before running `npm install <pkg>`
  3. Must be added to the appropriate `package.json` dependencies/devDependencies
- **Rationale**: This repo has a tight, verified stack. Random additions break the ESM/Nest/Vite configuration.

## Import ordering — consistent within each package

- **Backend (NestJS)**: `nestjs` imports first, then `@nestjs/x`, then `typeorm`, then local modules, then `dotenv`, then `rxjs`, then own modules.
- **Frontend (React)**: `react` imports first, then `@mui/*`, then `@tiptap/*`, then `axios`, then local components.
- **PROHIBIT**: Random import ordering. Keep it consistent with the existing patterns in each package.

## TypeScript strictness

- **USE**: `"type": "module"` in both packages. Backend uses `satisfy: true` in TypeORM; frontend has `tsconfig.json` with standard settings.
- **PROHIBIT**: Declaring `any` type freely. The backend oxlint config has `typescript/no-explicit-any: "off"` but prefer typing explicitly. Frontend has `react/rules-of-hooks: "error"`.
- **Example**: In backend service, types are explicit (e.g., `CreateArticleDto`, `UpdateArticleDto`, `Article` entity).

## Git commits — descriptive, atomic

- **USE**: One logical change per commit. Messages should describe what, not how (e.g., "add: ArticlesService — create method with TypeORM" not "fix stuff").
- **PROHIBIT**: Commit messages like "fixed thing" or "wip" without description. Squash messy WIP commits before pushing.
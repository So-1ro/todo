# Repository Guidelines

## Project Structure & Module Organization
The Vite workspace lives at the repository root. React + TypeScript source lives in `src/`, with the application shell in `src/App.tsx` and the entry point in `src/main.tsx`. Feature code is grouped under `src/features/`; the task manager ships from `src/features/tasks/components/TasksPage.tsx`, pulling state from `hooks/useTasksStore.ts` and persistence helpers in `storage.ts` / `utils.ts`. UI elements stay under `components/`, while derived helpers (priority calc, filters) live in `utils.ts`. Styling uses global tokens in `src/index.css` and component-specific rules in `src/App.css`. Static assets belong in `src/assets/` or `public/`. Keep new feature areas isolated as `src/features/<domain>/` with colocated `components/`, `hooks/`, and supporting modules.

## Build, Test, and Development Commands
- `npm run dev` starts the Vite dev server with hot module reload at `http://localhost:5173`.
- `npm run lint` runs type-aware ESLint (see `eslint.config.js`) across the workspace.
- `npm run typecheck` uses the stricter `tsconfig.app.json` project to surface TS errors without emitting files.
- `npm run build` performs a project-wide TypeScript build (`tsc -b`) and generates an optimized production bundle.
- `npm run preview` serves the latest build output for manual smoke testing.

## Coding Style & Naming Conventions
Use TypeScript throughout and favor React function components. Indent with two spaces, keep imports sorted by module path, and lean on ESLint autofix before committing. Modules should import through the `@` alias (e.g. `import { TasksPage } from '@/features/tasks/components/TasksPage'`). Components and hooks use `PascalCase` / `useCamelCase`; non-exported helpers can stay `camelCase`. CSS lives alongside the feature (global tokens in `index.css`, layout rules in `App.css`) and should stick to the existing neutral palette, rounded corners, and low-contrast dividers. Avoid AI-generated art per UI policy.

## Testing Guidelines
Automated tests are not yet wired up; plan on introducing Vitest + React Testing Library with files named `*.test.tsx` colocated with the code under test. Until then, cover new behavior with targeted manual checks in the dev server and ensure lint + typecheck remain green. When tests are added, aim for feature-level coverage (tasks CRUD, storage sync, offline fallbacks) and include fixture-driven data to mirror the `todo.tasks:v1` contract.

## Commit & Pull Request Guidelines
Initialize Git before collaborating. Use concise, present-tense summaries like `feat: add task filtering scaffold` or `chore: tighten eslint config`, and group related changes into a single commit. Pull requests should link the relevant requirement draft item, describe user-facing changes, note any architectural decisions, and attach screenshots or screen recordings for UI updates. Confirm that `npm run lint`, `npm run typecheck`, and `npm run build` succeed before requesting review.

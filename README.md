# Beta TODO — MVP Scaffold

Offline-first personal task manager targeting the requirements draft (v1.0 · 2025-10-30).

## Tech Stack
- React 19 + TypeScript + Vite 7
- System font stack and neutral palette aligned with Apple HIG guidance
- Type-aware ESLint (`typescript-eslint` strict profile) and `@` path alias (`src/*`)

## Getting Started
```bash
npm install
npm run dev        # Start Vite dev server
npm run lint       # ESLint with type-aware rules
npm run typecheck  # TypeScript project check
npm run build      # Production build
```

## Project Structure
- `src/App.tsx` — Application shell wired to the placeholder task board
- `src/features/tasks/` — Tasks feature boundary (currently a build checklist)
- `src/index.css` / `src/App.css` — Global theming and minimal UI primitives
- `eslint.config.js` — Strict lint rules referencing `tsconfig` for type safety
- `vite.config.ts` — Vite setup with React plugin and `@` alias

## Next Implementation Steps
- Implement the LocalStorage-backed repository (`todo.tasks:v1`)
- Model task entities with importance + longevity scoring
- Build task CRUD UI, sorting, filtering, search, and tag chips
- Add multi-select actions, JSON import/export, and keyboard shortcuts
- Extend accessibility (ARIA, focus), offline messaging, and testing

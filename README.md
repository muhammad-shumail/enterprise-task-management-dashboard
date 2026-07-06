# TaskFlow — Task Management Dashboard

A small, production-structured task management dashboard built to demonstrate clean frontend
engineering practices alongside a real automated testing setup — mock authentication, a
dashboard, and full task CRUD with search, dark mode, and a responsive layout.

The project is intentionally scoped to be explainable in a 5–10 minute walkthrough while still
reflecting decisions you'd expect in a production codebase: typed contexts instead of prop
drilling, a protected-route middleware, a Page Object Model test suite, and a CI pipeline that
gates on lint, types, build, and E2E tests.

## Features

- **Mock login** — client-side auth guarded by Next.js middleware (no backend required)
- **Dashboard** — task counts by status, an overdue count, and recent activity
- **Task list** — create, edit, and delete tasks through modal forms
- **Search & filter** — search by title/description, filter by status
- **Responsive layout** — collapsible sidebar / mobile navigation drawer
- **Dark mode** — persisted preference with no flash-of-incorrect-theme on load

## Tech Stack

| Concern        | Choice                               |
| -------------- | ------------------------------------ |
| Framework      | Next.js 15 (App Router)              |
| UI             | React 19, TypeScript, Tailwind CSS 4 |
| Linting/format | ESLint (flat config) + Prettier      |
| E2E testing    | Playwright (Page Object Model)       |
| CI/CD          | GitHub Actions                       |

## Architecture

There is no backend — this is a frontend demo, so "persistence" is intentionally simple and
transparent rather than hidden behind an API:

- **Auth** is mocked: `AuthContext` validates against a fixed demo credential pair and, on
  success, writes the user to `localStorage` **and** sets a plain (non-httpOnly) cookie. The
  cookie exists so `src/middleware.ts` can protect `/dashboard` and `/tasks` on the server —
  visiting either route without a session redirects to `/login`, and visiting `/login` while
  authenticated redirects to `/dashboard`. This mirrors how real auth-gated routing works without
  standing up an auth backend.
- **Tasks** live in `TaskContext`, seeded from `src/lib/mock-data.ts` on first load and persisted
  to `localStorage` on every change. All CRUD operations, search, and filtering are plain
  client-side state — there's nothing to mock out in tests, which keeps the E2E suite fast and
  deterministic.
- **Theme** is a third context (`ThemeContext`) that toggles a `dark` class on `<html>`, backed by
  Tailwind's `@custom-variant dark`. An inline script in `app/layout.tsx` applies the persisted
  theme before hydration to avoid a flash of the wrong theme.
- **Routing** uses an App Router route group — `src/app/(app)/` — so `/dashboard` and `/tasks`
  share the `AppShell` (sidebar + header) layout, while `/login` renders standalone.

State management deliberately stays at "React context + hooks" rather than pulling in a store
library — the amount of shared state (auth, tasks, theme) doesn't justify the extra dependency for
a project this size.

## Folder Structure

```
.
├── .github/workflows/ci.yml     # CI pipeline (lint, build, E2E, report upload)
├── e2e/                         # Playwright test suite
│   ├── fixtures/
│   │   ├── base.ts              # Custom test fixtures (POM instances + authenticatedPage)
│   │   └── test-data.ts         # Credentials & test data helpers
│   ├── pages/                   # Page Object Models
│   │   ├── AppShellPage.ts      # Shared nav/theme/logout locators (base class)
│   │   ├── LoginPage.ts
│   │   ├── DashboardPage.ts
│   │   ├── TasksPage.ts
│   │   └── components/
│   │       ├── TaskFormModal.ts # Create/edit task modal
│   │       └── ConfirmDialog.ts # Delete confirmation dialog
│   └── tests/                   # One spec file per feature
├── src/
│   ├── app/
│   │   ├── (app)/                 # Authenticated route group (shared AppShell layout)
│   │   │   ├── layout.tsx
│   │   │   ├── dashboard/page.tsx
│   │   │   └── tasks/page.tsx
│   │   ├── login/page.tsx
│   │   ├── layout.tsx              # Root layout, providers, theme init script
│   │   └── page.tsx                # "/" — redirects based on session cookie
│   ├── components/
│   │   ├── auth/                  # LoginForm
│   │   ├── dashboard/              # StatCard
│   │   ├── layout/                 # AppShell, Header, Sidebar, ThemeToggle
│   │   ├── tasks/                  # TaskForm, TaskList, TaskModal, badges, search
│   │   └── ui/                     # Generic building blocks (Button, Field, Modal, ...)
│   ├── context/                    # AuthContext, TaskContext, ThemeContext, Providers
│   ├── lib/                        # types, constants, mock data, validation, storage helpers
│   └── middleware.ts                # Route protection
├── playwright.config.ts
├── eslint.config.mjs
└── .prettierrc.json
```

## Running Locally

Requires Node.js 20+ (developed against Node 22).

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` — you'll be redirected to `/login`. Sign in with the demo
credentials shown on the login screen (also autofillable via the "Autofill" link):

```
Email:    demo@taskflow.dev
Password: Demo1234
```

Other useful scripts:

```bash
npm run build          # production build
npm run start          # serve the production build
npm run lint           # ESLint
npm run lint:fix       # ESLint with --fix
npm run format         # Prettier --write
npm run format:check   # Prettier --check (used in CI)
npm run typecheck      # tsc --noEmit
```

## Running Playwright

Browsers are installed once via:

```bash
npx playwright install --with-deps chromium
```

Then run the suite:

```bash
npm run test:e2e            # headless run, HTML report generated on completion
npm run test:e2e:ui         # Playwright's UI mode (interactive, time-travel debugging)
npm run test:e2e:headed     # headed browser run
npm run test:e2e:report     # open the last HTML report
```

Playwright's `webServer` option builds and serves the app automatically (`next build && next
start`), so you don't need a dev server running first — it also means tests run against
production-optimized output rather than `next dev`, avoiding Fast-Refresh-related flakiness.

### What's covered

| Spec                      | Covers                                                         |
| ------------------------- | -------------------------------------------------------------- |
| `login.spec.ts`           | Valid/invalid credentials, protected-route redirects, autofill |
| `dashboard.spec.ts`       | Stat counts, recent activity, dark mode persistence, nav       |
| `create-task.spec.ts`     | Creating tasks, cancel, close-via-icon                         |
| `edit-task.spec.ts`       | Editing, form pre-fill, cancel discards changes                |
| `delete-task.spec.ts`     | Delete with confirm, cancel keeps the task                     |
| `search.spec.ts`          | Search by title/description, empty state, status filter combo  |
| `form-validation.spec.ts` | Login & task form required-field / format validation           |
| `mobile.spec.ts`          | Mobile viewport login, drawer nav, layout, task creation       |

### Test design notes

- **Page Object Model** — every page/dialog is a class (`e2e/pages/`) exposing locators and
  intent-revealing methods (`login()`, `deleteTask()`), so specs read like user stories rather
  than raw Playwright calls.
- **Fixtures over duplication** — `e2e/fixtures/base.ts` extends Playwright's `test` with
  ready-made POM instances and an `authenticatedPage` fixture, so specs that need a logged-in
  session just declare it as a dependency instead of repeating the login flow.
- **Isolation** — each test gets a fresh browser context (Playwright's default), so `localStorage`
  and cookies never leak between tests; the seeded mock tasks are identical at the start of every
  test.
- **Screenshots on failure** — `screenshot: 'only-on-failure'` in `playwright.config.ts`.
- **Trace Viewer** — `trace: 'on-first-retry'` captures a full trace (DOM snapshots, network,
  console) whenever a test is retried, viewable with `npx playwright show-trace <trace.zip>`.
- **HTML report** — generated on every run at `playwright-report/index.html`
  (`npm run test:e2e:report` to open it).
- **Mobile project** — `mobile.spec.ts` runs only under a dedicated `mobile-chrome` project
  emulating a Pixel 7 viewport; other specs run under `chromium` (desktop).

## CI/CD Pipeline

`.github/workflows/ci.yml` runs on every push and pull request to `main`:

1. **Install** dependencies with `npm ci`
2. **Lint** with ESLint
3. **Format check** with Prettier
4. **Type check** with `tsc --noEmit`
5. **Build** the app (`next build`)
6. **Install Playwright browsers** (Chromium only, with OS deps)
7. **Run the Playwright suite** against the production build
8. **Upload the HTML report** as a build artifact (always, pass or fail)
9. **Upload traces/screenshots** as a build artifact (failure only)

Artifacts are retained for 14 days and downloadable from the workflow run summary — open
`playwright-report/index.html` locally to browse results, or load a `.zip` trace with
`npx playwright show-trace`.

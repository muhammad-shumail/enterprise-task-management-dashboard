# TaskFlow — Task Management Dashboard

A small, production-structured task management dashboard built to demonstrate clean frontend
engineering practices alongside an enterprise-grade automated testing setup — mock authentication,
a dashboard, and full task CRUD with search, dark mode, and a responsive layout, backed by a
Playwright suite covering functional flows, accessibility, visual regression, styling, keyboard
navigation, network resilience, and cross-browser/cross-device execution.

The project is intentionally scoped to be explainable in a short walkthrough while still reflecting
decisions you'd expect in a production codebase: typed contexts instead of prop drilling, a
protected-route middleware hardened against real session-handling edge cases, a Page Object Model
test suite, and a CI pipeline that gates on lint, types, build, and E2E tests across five
browser/device configurations.

## Features

- **Mock login** — client-side auth guarded by Next.js middleware (no backend required)
- **Dashboard** — task counts by status, an overdue count, and recent activity
- **Task list** — create, edit, and delete tasks through modal forms
- **Search & filter** — search by title/description, filter by status
- **Responsive layout** — collapsible sidebar / mobile navigation drawer
- **Dark mode** — persisted preference with no flash-of-incorrect-theme on load
- **Accessible by default** — WCAG 2 AA-checked pages, a focus-trapping modal, and full keyboard
  operability
- **Hardened session handling** — tampered-cookie rejection, bfcache-safe logout, and a route-level
  error boundary

## Tech Stack

| Concern        | Choice                                  |
| -------------- | --------------------------------------- |
| Framework      | Next.js 15 (App Router)                 |
| UI             | React 19, TypeScript, Tailwind CSS 4    |
| Linting/format | ESLint (flat config) + Prettier         |
| E2E testing    | Playwright (Page Object Model)          |
| Accessibility  | `@axe-core/playwright`                  |
| CI/CD          | GitHub Actions (build-once, matrix E2E) |

## Architecture

There is no backend — this is a frontend demo, so "persistence" is intentionally simple and
transparent rather than hidden behind an API:

- **Auth** is mocked: `AuthContext` validates against a fixed demo credential pair and, on
  success, writes the user to `localStorage` **and** sets a plain (non-httpOnly) cookie. The
  cookie exists so `src/middleware.ts` can protect `/dashboard` and `/tasks` on the server —
  visiting either route without a session redirects to `/login`, and visiting `/login` while
  authenticated redirects to `/dashboard`. Middleware checks the cookie's _value_ (not just its
  presence) against the known demo identity, so a tampered or garbage cookie is rejected the same
  way a missing one is.
- **Logout** does a full `window.location.replace("/login")` rather than a client-side route
  change, and protected routes are served with `Cache-Control: no-store`. Both exist for the same
  reason: the browser's back-forward cache (bfcache) can restore a fully-rendered, already
  logged-in page on back/forward navigation without a network request ever reaching middleware —
  neither a client-side router redirect nor clearing the cookie alone prevents that.
- **Tasks** live in `TaskContext`, seeded from `src/lib/mock-data.ts` on first load and persisted
  to `localStorage` on every change. All CRUD operations, search, and filtering are plain
  client-side state — there's nothing to mock out in most tests, which keeps the E2E suite fast and
  deterministic.
- **Theme** is a third context (`ThemeContext`) that toggles a `dark` class on `<html>`, backed by
  Tailwind's `@custom-variant dark`. An inline script in `app/layout.tsx` applies the persisted
  theme before hydration to avoid a flash of the wrong theme.
- **Routing** uses an App Router route group — `src/app/(app)/` — so `/dashboard` and `/tasks`
  share the `AppShell` (sidebar + header) layout and a shared `error.tsx` boundary, while `/login`
  renders standalone.

State management deliberately stays at "React context + hooks" rather than pulling in a store
library — the amount of shared state (auth, tasks, theme) doesn't justify the extra dependency for
a project this size.

## Testing Strategy

This project has no unit test layer by design: components are thin and declarative, and almost all
meaningful behavior (auth gating, persistence, form validation, responsive layout) only manifests
through the browser. A Playwright E2E suite is the primary safety net, organized so the fast,
broad checks run first and the slow, narrow checks run last.

### Test pyramid

```
                     ▲
                    ╱ ╲        Cross-browser × cross-device
                   ╱   ╲       (chromium, firefox, webkit ×
                  ╱     ╲       desktop, Pixel 7, iPhone 14)
                 ╱───────╲
                ╱         ╲    Visual regression (screenshots)
               ╱           ╲   Accessibility (axe-core, WCAG 2 AA)
              ╱             ╲  UI styling (computed CSS values)
             ╱───────────────╲ Keyboard navigation & focus management
            ╱                 ╲
           ╱                   ╲   Core functional E2E
          ╱                     ╲  (login, CRUD, search, validation,
         ╱                       ╲  routing, storage, network, errors)
        ╱─────────────────────────╲
       ╱                           ╲  HTTP-level API checks
      ╱_____________________________╲ (APIRequestContext, no browser)
```

- **Base — API-level checks** (`api.spec.ts`): plain HTTP assertions against middleware redirects
  and status codes via `APIRequestContext`. No browser, milliseconds per test.
- **Core — functional E2E** (`login`, `create/edit/delete-task`, `search`, `form-validation`,
  `route-protection`, `storage`, `network-mocking`, `error-handling`): the bulk of the suite,
  covering user-facing flows against a real browser.
- **Specialized layer** — dimensions that cut across every page rather than one flow at a time:
  `accessibility.spec.ts` (axe-core WCAG scans, ARIA, focus management), `ui-styling.spec.ts`
  (computed CSS assertions), `keyboard-navigation.spec.ts` (tab order, activation, focus
  indicators), `responsive.spec.ts` (a viewport matrix from phones to 1080p desktops).
- **Top — visual regression + cross-browser/device execution**: the slowest, narrowest layer.
  Screenshot diffing (`visual-regression.spec.ts`) and running the functional/specialized layers
  across 5 browser/device projects multiply the cost of everything below, so they're kept
  intentionally small in scope (visual regression is chromium-only; see below).

## Folder Structure

```
.
├── .github/workflows/ci.yml     # CI pipeline: quality job + 5-way E2E matrix
├── e2e/                          # Playwright test suite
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
│   ├── utils/                   # Cross-cutting test helpers (not page-specific)
│   │   ├── a11y.ts              # axe-core scan wrapper
│   │   ├── style.ts             # getComputedStyle reader
│   │   └── storage.ts           # localStorage read/write/remove helpers
│   └── tests/                   # One spec file per concern (see table below)
├── src/
│   ├── app/
│   │   ├── (app)/                 # Authenticated route group (shared AppShell layout)
│   │   │   ├── layout.tsx
│   │   │   ├── error.tsx          # Route-level error boundary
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
│   └── middleware.ts                # Route protection (session + bfcache headers)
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

Install all three browser engines once:

```bash
npx playwright install --with-deps
```

Then run the suite:

```bash
npm run test:e2e                              # every project, headless
npm run test:e2e:ui                           # Playwright's UI mode (interactive, time-travel)
npm run test:e2e:headed                       # headed browser run
npm run test:e2e:report                       # open the last HTML report

npx playwright test --project=chromium        # a single browser/device project
npx playwright test --project=firefox
npx playwright test --project=webkit
npx playwright test --project=mobile-chrome   # Pixel 7 emulation
npx playwright test --project=mobile-safari   # iPhone 14 emulation

npx playwright test --update-snapshots        # regenerate visual regression baselines
npx playwright show-trace <path-to-trace.zip> # inspect a captured trace
```

Playwright's `webServer` option builds and serves the app automatically (`next build && next
start`), so you don't need a dev server running first — it also means tests run against
production-optimized output rather than `next dev`, avoiding Fast-Refresh-related flakiness.

### What's covered

| Spec                          | Covers                                                           |
| ----------------------------- | ---------------------------------------------------------------- |
| `api.spec.ts`                 | HTTP-level redirect/status checks via `APIRequestContext`        |
| `login.spec.ts`               | Valid/invalid credentials, protected-route redirects, autofill   |
| `dashboard.spec.ts`           | Stat counts, recent activity, dark mode persistence, nav         |
| `create-task.spec.ts`         | Creating tasks, cancel, close-via-icon                           |
| `edit-task.spec.ts`           | Editing, form pre-fill, cancel discards changes                  |
| `delete-task.spec.ts`         | Delete with confirm, cancel keeps the task                       |
| `search.spec.ts`              | Search by title/description, empty state, status filter combo    |
| `form-validation.spec.ts`     | Login & task form required-field / format validation             |
| `route-protection.spec.ts`    | Expired/tampered sessions, direct cookie injection, back-button  |
| `storage.spec.ts`             | Task/theme/session persistence, logout cleanup                   |
| `network-mocking.spec.ts`     | Offline, slow, 404/500, retry, empty responses (`route.*`)       |
| `error-handling.spec.ts`      | Empty list, corrupted data, loading state, uncaught render error |
| `accessibility.spec.ts`       | axe-core WCAG scans, ARIA roles, focus management                |
| `ui-styling.spec.ts`          | Computed font/color/spacing/radius values, disabled states       |
| `keyboard-navigation.spec.ts` | Tab/Shift+Tab order, Enter/Escape activation, focus indicators   |
| `responsive.spec.ts`          | Desktop/laptop/tablet/iPhone/Android/landscape viewport matrix   |
| `visual-regression.spec.ts`   | Full-page, component, theme, and viewport screenshot diffing     |
| `mobile.spec.ts`              | Mobile viewport login, drawer nav, layout, task creation         |

### Visual regression

`visual-regression.spec.ts` uses Playwright's built-in `toHaveScreenshot()` — no extra library.
A few deliberate choices:

- **Chromium only.** It runs exclusively under the `chromium` project (see `playwright.config.ts`);
  `firefox` and `webkit` skip it. Diffing screenshots across three rendering engines mostly buys
  font-rendering noise, not real coverage — pinning to one engine is standard practice.
- **Frozen clock.** Seeded tasks render relative due-dates ("Due Jan 15, 2026"), which would drift
  with the calendar and produce false-positive diffs on every future run. Each test calls
  `page.clock.setFixedTime(...)` before navigating so the rendered dates (and therefore every
  screenshot) are fully deterministic. `setFixedTime` fakes only `Date`/`Date.now` — unlike
  `clock.install` + `pauseAt`, it leaves real timers running, which matters here because the mock
  login has a `setTimeout`-based delay that needs to actually fire.
- **"Component" screenshots** are locator-scoped screenshots (`toHaveScreenshot()` on a specific
  element within a real page) rather than a separate Playwright Component Testing harness — the
  latter needs its own bundler config and test runner, which would be a bigger architecture change
  than this adds value for here.
- **Baselines are committed** under `e2e/tests/visual-regression.spec.ts-snapshots/`. They were
  generated on Linux, matching CI's `ubuntu-latest` runner and Playwright's bundled browser
  builds, so they hold there directly. If you need to intentionally update them after a UI change,
  run `npx playwright test visual-regression --update-snapshots` and commit the new PNGs.

### Accessibility testing

`accessibility.spec.ts` wraps `@axe-core/playwright`'s `AxeBuilder` in `e2e/utils/a11y.ts`,
scoped to WCAG 2.0/2.1 A & AA rules, and scans:

- `/login`, `/dashboard`, `/tasks`
- The open create/edit task modal and delete-confirmation dialog (scanned via axe's `include`
  option so the modal is checked in isolation from the page behind it)

Building this surfaced one real issue, which was fixed rather than worked around: the task list's
due-date text (`text-slate-400` on white) had a 2.63:1 contrast ratio against the required 4.5:1,
fixed by swapping to `text-slate-500`/`dark:text-slate-400`.

Focus management is asserted separately: opening a modal moves focus inside it, closing one
restores focus to whatever triggered it, and Tab is trapped within an open modal instead of
escaping to the page behind it. None of this existed before writing these tests — `Modal.tsx`
gained a small (~30-line), self-contained focus trap specifically so there was real behavior to
verify instead of documented gaps.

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
- **No backend, no fake one either.** `network-mocking.spec.ts` and `api.spec.ts` are honest about
  this being a client-only app: instead of inventing a mock API purely to have something to mock,
  they target the network traffic that genuinely exists (Next's own navigation/document requests)
  to demonstrate `route.fulfill()`, `route.abort()`, `route.continue()`, and `APIRequestContext`.
- **Real bugs, not test-shaped workarounds.** Several failures found while building this suite
  were fixed in the app rather than accommodated in the test: the contrast issue above, a
  same-substring glob (`**/tasks**` also matches `.../tasks/page-<hash>.js`, inflating a request
  counter in a retry test), and a bfcache back-button vulnerability after logout (see
  Architecture). Where a failure turned out to be a legitimate cross-engine reporting difference
  instead (e.g. Firefox represents "fully rounded" corners as a different float than Chromium),
  the assertion was made engine-agnostic rather than pinned to one browser's output.

## Cross-Browser & Cross-Device Execution

`playwright.config.ts` defines five projects:

| Project         | Engine   | Emulates         | Runs                                                           |
| --------------- | -------- | ---------------- | -------------------------------------------------------------- |
| `chromium`      | Chromium | Desktop          | Everything except `mobile.spec.ts`                             |
| `firefox`       | Firefox  | Desktop          | Everything except `mobile.spec.ts`, `visual-regression`, `api` |
| `webkit`        | WebKit   | Desktop (Safari) | Everything except `mobile.spec.ts`, `visual-regression`, `api` |
| `mobile-chrome` | Chromium | Pixel 7          | `mobile.spec.ts` only                                          |
| `mobile-safari` | WebKit   | iPhone 14        | `mobile.spec.ts` only                                          |

`visual-regression.spec.ts` and `api.spec.ts` are chromium-only for the reasons explained above.
Everything else runs on all three desktop engines, plus two real mobile-emulation profiles
covering both a Chromium- and a WebKit-based mobile browser.

> **Note on this environment:** WebKit could not be verified locally in the sandbox this project
> was built in (missing system libraries, no root access to install them) — `webkit` and
> `mobile-safari` are configured identically to the other projects and are expected to pass, but
> were only exercised in CI, where `playwright install --with-deps` has the permissions to install
> WebKit's OS dependencies.

## CI/CD Pipeline

`.github/workflows/ci.yml` runs on every push and pull request to `main` as two jobs:

**`quality`** (runs once):

1. Install dependencies (`npm ci`, cached)
2. Lint (ESLint), format check (Prettier), type check (`tsc --noEmit`)
3. Build the app (`next build`)
4. Upload `.next/` as a build artifact

**`e2e`** (`strategy.matrix` over `chromium` / `firefox` / `webkit` / `mobile-chrome` /
`mobile-safari`, `fail-fast: false` so one browser's failure doesn't hide the others' results):

1. Download the `.next/` build artifact from `quality` — the app is **not** rebuilt per browser
2. Restore Playwright's browser binaries from cache (keyed on `package-lock.json`'s hash) and
   install any that are missing, with OS dependencies
3. Run that matrix cell's Playwright project against the production build
4. Upload that project's HTML report (always) and traces/screenshots (failure only) as
   separately-named artifacts (`playwright-report-<project>`, `playwright-test-results-<project>`)

Artifacts are retained for 14 days and downloadable from the workflow run summary — open
`playwright-report/index.html` locally to browse results, or load a `.zip` trace with
`npx playwright show-trace`.

## Playwright Reports

The HTML report groups results by spec file and tags each test with the project (browser) it ran
under — this is the actual report from a full local run (207/207 passing across `chromium` and
`firefox`; `webkit`/`mobile-safari` run in CI, see the note above):

![Playwright HTML report summary — 207 passed, 0 failed](docs/screenshots/playwright-report-summary.png)

Each spec file is collapsible, with per-project timing for every test:

![Playwright HTML report — api.spec.ts and create-task.spec.ts expanded](docs/screenshots/playwright-report-expanded.png)

Failed runs additionally attach a screenshot, video, and trace per test — open a trace with
`npx playwright show-trace` for a full timeline of DOM snapshots, network requests, and console
output at the point of failure.

### The app itself

A few of the actual committed visual-regression baselines (`e2e/tests/visual-regression.spec.ts-snapshots/`),
shown here as a preview of the UI rather than just described:

<table>
<tr>
<td><img src="docs/screenshots/app-dashboard-light.png" alt="Dashboard, light mode" width="380" /></td>
<td><img src="docs/screenshots/app-dashboard-dark.png" alt="Dashboard, dark mode" width="380" /></td>
</tr>
<tr>
<td align="center"><sub>Dashboard — light mode</sub></td>
<td align="center"><sub>Dashboard — dark mode</sub></td>
</tr>
</table>

<img src="docs/screenshots/app-tasks-mobile.png" alt="Tasks page on a mobile viewport" width="300" />

<sub>Tasks page at a 390×844 mobile viewport — mobile nav collapses to a hamburger menu, task
cards stack vertically.</sub>

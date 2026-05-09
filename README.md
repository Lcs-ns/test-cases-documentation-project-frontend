# Luscent · Test Cases — Frontend

Modern, dark-themed frontend for the Test Cases Management API.

Built to mirror the visual language of `test-cases.html` (Sora + JetBrains Mono, cyan accent on deep navy, mono kickers, rounded cards, monospace badges) across a complete CRUD app for QA workflows.

## Stack

- **Vite + React 18 + TypeScript** — fast dev, tree-shaken builds
- **Tailwind CSS** with a custom token system (mapped to the HTML reference colors)
- **React Router v6** for routing
- **TanStack Query v5** for server state
- **React Hook Form + Zod** for forms
- **Axios** with interceptors and silent refresh-token rotation
- **Lucide** icons, **Sonner** toasts, **date-fns** for dates

## Quick start

```bash
cp .env.example .env       # edit if your API runs elsewhere
npm install
npm run dev                # http://localhost:3001
```

Make sure the backend (`test-cases-documentation-project/`) is running on `http://localhost:3000` with seeded data.

Demo accounts (from the backend seed):

| Role   | Email                | Password   |
|--------|----------------------|------------|
| Admin  | admin@testcases.dev  | Admin@123  |
| QA     | qa@testcases.dev     | Qa@123456  |
| Viewer | viewer@testcases.dev | Viewer@123 |

The login screen has one-click buttons that prefill these.

## Scripts

```bash
npm run dev        # vite dev server on :3001
npm run build      # tsc + vite build
npm run preview    # preview the prod build
npm run lint       # tsc --noEmit
```

## Project structure

```
src/
├── api/                    # axios + typed endpoint modules
│   ├── client.ts           # base axios, token storage, refresh interceptor
│   ├── auth.ts             # login / register / refresh / me
│   ├── workspaces.ts       # ...one module per resource
│   └── ...
├── components/
│   ├── ui/                 # design primitives (Button, Card, Badge, Dialog, Table, …)
│   ├── layout/             # AppShell, Sidebar, Topbar, WorkspaceSwitcher
│   └── common/             # cross-page widgets (Comments, Attachments, AutomationMappings, TagChip, ProtectedRoute…)
├── contexts/               # AuthContext, WorkspaceContext (active ws/project)
├── hooks/                  # useDebounce, useAuth, useWorkspaceCtx
├── lib/                    # utils (cn, date helpers, formatBytes, pct…)
├── pages/                  # one folder per route group
├── types/                  # ApiEnvelope, Paginated, domain models
├── App.tsx                 # routing
└── main.tsx                # providers (Query, Router, Auth, Workspace) + Toaster
```

## Screens

- **Auth** — login, register, protected routes, persisted session.
- **App shell** — fixed sidebar, topbar with workspace/project breadcrumb, responsive (drawer on mobile), workspace + project switcher.
- **Dashboard** — metric cards (total cases, active, automation %, targets), recent runs, status mix bars, "needs attention" list (active high-priority without automation).
- **Workspaces** — list, detail with member management (add/role/remove), settings, projects-in-workspace.
- **Projects** — list with workspace filter, detail with counts and settings.
- **Test suites** — recursive tree with sub-suites, inline create/edit/delete.
- **Test cases**
  - Search + filters (status, priority, suite, tag) wired to URL.
  - Tabular list with status, priority, tags, owner, automation badge, comment/attachment counts.
  - Form with steps editor (drag-up reorder, add/remove), tag selector, suite + owner picker.
  - Detail with steps, preconditions, acceptance, automation mappings, comments, attachments.
- **Test runs** — list with filters, create dialog (multi-select cases), detail with start/complete/abort, per-case results, pass-rate summary, error/stack-trace display, record-result dialog.
- **Automation** — targets CRUD; mapping is performed inline from test case detail.
- **Tags** — global tags CRUD with preset color picker and live preview.
- **Settings** — profile + password change.

## Design system

The look is driven by the original HTML reference (`test-cases.html`):

- **Colors** — `--bg #0c111d` deep navy with a soft radial glow, `--surface #101828`, `--accent #00d9d9` cyan, semantic status hues.
- **Typography** — Sora for UI text, JetBrains Mono for kickers, codes, IDs, labels.
- **Components** — rounded cards (12–14px), subtle borders (`rgba(255,255,255,0.08)`), monospace pill badges, numbered step blocks, accent left-border for active nav.

All tokens live in `tailwind.config.js` and `src/index.css`. New components should compose Tailwind classes from those tokens (no inline hex).

## API integration

- Base URL is read from `VITE_API_URL` (`.env` / `.env.local`).
- Every list response is unwrapped from `{ success, data, message }` and paginated responses keep the original `{ data, meta }` shape.
- The axios client refreshes the access token transparently on 401 and re-runs the request once before redirecting to `/login`.
- All endpoint shapes are typed (`src/types/models.ts`) — match the backend Prisma schema.

## Known limits / future work

- File upload UI assumes the backend returns a public `url` for the attachment.
- The `/users` endpoint is admin-only; viewer/QA accounts will see "—" in owner pickers (intentional). No graceful "fetch by id" fallback yet.
- No drag-and-drop reorder for steps yet — uses an arrow control.
- Single workspace member add at a time.
- No pagination on suite tree (assumes ≤ 100 suites; raise the `limit` if needed).

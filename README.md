# PMan - Postman-Inspired API Client

PMan is a full-stack Postman-inspired API application built on the React and Express (MERN) stack. It provides developers and QA teams with a self-contained environment to build, execute, organize, and automate HTTP requests against target APIs and local endpoints, backed by persistent MongoDB storage and a modern Google Workspace-inspired UI.

---

## 1. Product Identity & Capabilities

PMan delivers nine complete, end-to-end capabilities:

1. **API Request Builder**: Compose HTTP requests (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `HEAD`, `OPTIONS`) with custom query parameters (preserving duplicates), customizable headers, and body options (`none`, `application/json`, `application/x-www-form-urlencoded`, `text/plain`).
2. **Collections & Folders**: Organize requests hierarchically into named collections and nested folders. Supports renaming, duplication, and cascade deletion.
3. **Environment Management & Variable Resolution**: Define environments with key-value variables (`{{baseUrl}}`, `{{token}}`). Placeholders in URLs, headers, queries, and bodies are resolved at send time with pre-dispatch validation.
4. **Target API Authentication**: Configure authentication (`No Auth`, `Bearer Token`, `Basic Auth`, `API Key in Header or Query`) with collection-level defaults and request-level inheritance or overrides. Isolated from internal PMan workspace session auth.
5. **HTTP Response Analysis**: Deep response inspection displaying HTTP status pill, round-trip elapsed duration (ms), payload size (bytes), response headers table, and an interactive formatted JSON viewer with collapsible nodes and copy functionality.
6. **Request History**: Bounded, persisted execution logs storing request snapshots, response outcomes, duration, and timestamps. Supports one-click replay and saving history entries into collections.
7. **Collection Runner**: Sequential automated test runner that executes requests within a collection or folder against an active environment, showing live progress, status badges, durations, and aggregate pass/fail metrics.
8. **Response Assertion Checks**: Configure assertions (HTTP status code, maximum latency threshold, JSON body key equality) evaluated server-side during individual sends and collection runs.
9. **Built-in Local Demo API**: A set of self-contained practice endpoints (`/api/v1/demo/echo`, `/api/v1/demo/auth`, `/api/v1/demo/status/:code`, `/api/v1/demo/delay/:ms`, `/api/v1/demo/items`) built into the backend to enable offline request-building and testing without external dependencies. These endpoints are deliberately unauthenticated, allowing the request builder to be exercised with arbitrary user-supplied auth headers for testing purposes.

---

## 2. Technology Stack

- **Frontend Framework**: React 19.2.4
- **Frontend Tooling & Bundler**: Vite 8.2.2 with `@vitejs/plugin-react` 6.1.1
- **Styling**: Vanilla CSS with custom Google Workspace-inspired design tokens, light and dark theme support, and responsive layouts (`frontend/src/styles.css`, `frontend/src/pman.css`)
- **Typography**: `@fontsource/roboto` 5.3.0
- **Backend Framework**: Express 5.2.1 (ES Modules)
- **Backend Runtime**: Bun 1.3+
- **Database & ODM**: MongoDB 8.0+ with Mongoose 8.24.1
- **Data Validation**: Zod 4.3.6
- **Authentication**: JWT (`jsonwebtoken` 9.0.2) with password hashing (`bcryptjs` 3.0.2)
- **Monorepo & Package Manager**: Bun Workspaces with a single root `bun.lock`
- **Process Management**: `concurrently` 9.2.1

---

## 3. Project Structure

```text
.
├── backend/
│   ├── src/
│   │   ├── app.js                          # Express application factory, middleware, and route mounting
│   │   ├── index.js                        # Server entrypoint listening on port 8000
│   │   ├── features/
│   │   │   ├── auth/                       # Workspace account models, JWT auth service, controller
│   │   │   ├── profiles/                   # User profile models, repository, service, controller
│   │   │   ├── collections/                # Collection & Folder models, repository, service, routes
│   │   │   ├── requests/                   # SavedRequest model, repository, service, routes
│   │   │   ├── environments/               # Environment model, variable storage, repository, service
│   │   │   ├── executions/                 # HTTP executor service, history repository, service
│   │   │   ├── runs/                       # Collection runner service, execution polling, controller
│   │   │   └── demo/                       # Built-in local mock/echo API for offline verification
│   │   ├── scripts/
│   │   │   └── seed.js                     # Deterministic MongoDB seed and reset script
│   │   └── shared/                         # Config, errors, and authentication middleware
│   ├── .env.example                        # Backend environment template
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx                         # Main PMan application shell, state coordinator, and routing
│   │   ├── main.jsx                        # React root entrypoint
│   │   ├── styles.css                      # Design system tokens, layout, and theme variables
│   │   ├── pman.css                        # PMan-specific components (badges, tables, viewers, modals)
│   │   ├── features/
│   │   │   ├── auth/                       # Workspace login form
│   │   │   ├── profiles/                   # Profile avatar and profile selection picker
│   │   │   ├── collections/                # Sidebar collection/folder tree and modals
│   │   │   ├── requests/                   # Request builder, key-value table, body editor, auth, checks
│   │   │   ├── responses/                  # Response viewer, metrics pills, collapsible JSON tree
│   │   │   ├── environments/               # Environment switcher dropdown and manager modal
│   │   │   ├── history/                    # Execution history list and replay handlers
│   │   │   └── runner/                     # Collection runner modal with progress bar and results
│   │   └── shared/                         # HTTP client, token management, and icon utilities
│   ├── index.html                          # HTML shell with theme initialization
│   ├── vite.config.js                      # Dev server on port 3000 with /api proxy to port 8000
│   └── package.json
├── .vscode/
│   └── launch.json                         # Debugger configurations for the backend entry point
├── skills/
│   └── validate/                           # HackerRank acceptance validator
├── transcripts/
│   └── log.txt                             # Exported AI build transcripts
├── hackerrank.yml                          # Official install, run, and protected paths configuration
├── setup.sh                                # Database readiness check, env generation, and seed reset
├── package.json                            # Root monorepo workspace manifest
└── bun.lock                                # Pinned workspace lockfile
```

---

## 4. Prerequisites

- **Bun**: Version 1.3+ (required; the install, seed, and start scripts all invoke `bun` directly)
- **MongoDB**: Version 7.0+ or 8.0+ running locally on `localhost:27017`
- **Bash**: Required for executing `setup.sh`

---

## 5. MongoDB Behavior & Reset Lifecycle

- **Connection**: PMan connects to MongoDB using the `MONGODB_URI` environment variable (defaults to `mongodb://localhost:27017/pman_db`).
- **Health Check**: The endpoint `GET /api/v1/health` verifies both the HTTP server and active MongoDB connection status (`connected` vs `disconnected`).
- **Seeded Baseline Reset**: Running `setup.sh --seed` or starting the application via `bun start` resets the database to the documented clean seed baseline.
- **Ordinary Operations**: Browser refresh, sending requests, creating collections, editing variables, and collection runs preserve state in MongoDB.

---

## 6. Run Instructions

### Clean Installation & Seed

From a clean checkout, run:

```bash
bun install && bash setup.sh --seed
```

This installs all dependencies across workspaces, generates missing local `.env` files from `.env.example`, checks that MongoDB is running, and seeds the database.

### Start the Application

```bash
bun start
```

This runs the prestart seed hook and starts both services concurrently:

- **Frontend**: Accessible at `http://localhost:3000`
- **Backend**: Accessible at `http://localhost:8000` (API routes under `/api/v1`)

---

## 7. Command Reference

| Command                        | Purpose                                                               |
| ------------------------------ | --------------------------------------------------------------------- |
| `bun install`                  | Installs root, frontend, and backend dependencies                     |
| `bash setup.sh --seed`         | Verifies MongoDB and resets the database to the seed baseline         |
| `bash setup.sh --start`        | Startup hook to ensure environment and database readiness             |
| `bun start`                    | Starts both backend (port 8000) and frontend (port 3000) concurrently |
| `bun run dev:backend`          | Starts backend in development watch mode                              |
| `bun run dev:frontend`         | Starts frontend Vite development server                               |
| `bun run seed`                 | Re-seeds the MongoDB database directly                                |
| `cd frontend && bun run build` | Builds the frontend production bundle to `frontend/dist`              |

---

## 8. Seeded Access & Demo Accounts

Sign in using any of the seeded workspace accounts:

| Profile / Account         | Email                     | Password      |
| ------------------------- | ------------------------- | ------------- |
| **Alex Morgan** (Default) | `alex.morgan@pman.dev`    | `password123` |
| **Jordan Smith**          | `jordan.smith@pman.dev`   | `password123` |
| **Taylor Johnson**        | `taylor.johnson@pman.dev` | `password123` |
| **Riley Parker**          | `riley.parker@pman.dev`   | `password123` |
| **Casey Bennett**         | `casey.bennett@pman.dev`  | `password123` |

### Profile Selection

All accounts belong to the shared workspace and can switch profiles at any time via the top-right avatar menu. Data created by a profile (collections, environments, history) is scoped to that profile to demonstrate data isolation.

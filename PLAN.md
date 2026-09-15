# PMan implementation and submission plan

Status: planning only. No application implementation, dependency installation, or runtime verification has started.
Prepared: September 15, 2026.

## 1. Objective and current authorization

Build a polished Postman-inspired API client that satisfies the HackerRank contract and is suitable for a debugging assessment. Acceptance and payment remain the organizer's decision.

The user authorized only this plan and an AGENTS.md update, then requested a stop. This document describes future work; it does not authorize implementation. Resume only when the user requests it.

## 2. Verified sources and baseline

- Assignment repository: https://github.com/ProblemSetters/postman-guidelines (cloned into this workspace).
- Contract: AGENTS.md, REQUIREMENTS.md, INSTRUCTIONS.md, and GUIDELINES.md.
- Required verifier: skills/validate/SKILL.md; run after implementation, not against this planning-only state.
- Calendar reference: https://github.com/ProblemSetters/coderepo-react-node-calendar.
- Inspected reference commit: a671eef03644abe74e3ccb7d02c163b00d3241b5.
- Reference was cloned to a temporary directory for source inspection. It is not part of the deliverable and has not been installed or run.
- Inspected manifests, file layout, API client, theme utility, representative controller/service, setup script, formatting configuration, README, and HackerRank configuration.

### Exact declared dependency baseline

| Area | Approved baseline |
| --- | --- |
| Language | JavaScript ES modules and React JSX; no TypeScript migration |
| Frontend | react 19.2.4, react-dom 19.2.4, @fontsource/roboto 5.3.0 |
| Frontend tooling | vite 8.2.2, @vitejs/plugin-react 6.1.1 |
| Backend | express 5.2.1, mongoose 8.24.1, zod 4.3.6 |
| Authentication/configuration | bcryptjs 3.0.2, jsonwebtoken 9.0.2, dotenv 17.3.1, cors 2.8.6 |
| Root tooling | concurrently 9.2.1 |
| Runtime and infrastructure | Bun 1.3+ and MongoDB 8.0+, per reference README |
| State and HTTP | React hooks and native fetch; preserve the shared API-client pattern |
| Packaging | Root Bun workspace, frontend/backend manifests, one root bun.lock |

Keep the pinned baseline and lockfile. GUIDELINES.md explicitly freezes dependencies: do not add Tailwind, Axios, Redux, editor packages, component libraries, test packages, or other dependencies by default. Any unavoidable addition requires explicit approval before manifest or lockfile changes.

### Runtime contract

- Install: `bun install && bash setup.sh --seed`.
- Full start: `bun start`, including the prestart setup/seed hook.
- Frontend: port 3000. Backend: port 8000. API prefix: `/api/v1`.
- Health must report the MongoDB connection, not just a running HTTP server.
- Generate missing local environment files from committed examples without manual edits.
- Full startup resets the application database to its documented seed baseline. Browser refresh and ordinary API operations preserve data; full restart intentionally resets it.
- Preserve Vite reload and `bun --watch`; preserve debugger and protected configuration paths.

## 3. Build-versus-reuse decision

Use the official calendar reference for the scaffold, setup flow, authentication patterns, shared UI controls, theme, and API conventions. Replace calendar domains with API-client domains inside this assignment repository.

Do not import Courier, Bruno, Runo, Hoppscotch, or Firecamp as the application foundation. Their structure, dependencies, framework choices, or desktop transport would require substantial adaptation. Earlier research remains a source of interaction ideas only. Any later code reuse must have a clear source, applicable license notices, and a demonstrated benefit without violating the dependency contract. Use original PMan identity and local assets.

## 4. Proposed scope: eight complete capabilities

These are proposed product choices for the user to review before implementation. Seeded sign-in/profile selection is supporting infrastructure, not a way to inflate the feature count.

| Capability | User flow and acceptance evidence |
| --- | --- |
| 1. Request builder | Edit method, URL, enabled query/header rows, and JSON/raw/form-urlencoded body; validate; send through the backend; save and reopen the definition from MongoDB. Preserve repeated query keys. |
| 2. Collections and folders | Create, rename, reorder, duplicate, move, and delete collections/folders/requests. Confirm destructive actions, reject folder cycles, preserve order after refresh, and define cascade deletion. |
| 3. Environments | Create and edit environments; select an active environment persisted for the profile; resolve `{{variable}}` in URL, headers, body, and target authentication. Missing variables produce actionable errors before sending. |
| 4. Target API authentication | No auth, Bearer, Basic, and API key in header/query; save configuration with a request or collection. Requests can inherit collection auth, override it, or explicitly disable it. Keep this separate from PMan login. |
| 5. Response analysis | Status, duration, received-body byte count, headers, pretty/raw body, search, and collapsible JSON. Handle XML, HTML, plain text, empty responses, and unsupported/binary content honestly. Never execute returned HTML. |
| 6. History | Persist bounded execution snapshots including response or failure; paginate; reopen, rerun, save into a collection, and delete entries. History is independent of later saved-request edits. |
| 7. Collection runner | Run saved requests sequentially using a selected environment; show progress, cancel, and view persisted per-request outcomes plus summary. Use HTTP polling, not WebSockets. |
| 8. Response checks | Configure expected status, maximum duration, and simple JSON-path equality checks on saved requests. Evaluate on the server for sends/runs and persist pass/fail outcomes. No user-supplied JavaScript execution. |

Scope exclusions: OAuth flows, arbitrary scripts, team sharing, cloud sync, scheduling, file uploads, WebSockets, full Postman/OpenAPI compatibility, and AI features. Do not expose unfinished controls for excluded features.

## 5. Architecture and data

### Repository shape

```text
frontend/src/
  features/{auth,profiles,requests,collections,environments,history,runs}/
  shared/{api,components,utils}/
  App.jsx, main.jsx, styles.css
backend/src/
  features/{auth,profiles,collections,requests,environments,executions,runs,demo}/
  shared/{config,middleware,errors,utils}/
  scripts/seed.js
  app.js, index.js
skills/validate/
transcripts/                      # Submission-time log export
.vscode/launch.json
package.json, bun.lock, setup.sh, hackerrank.yml
```

Retain the sample's feature-oriented naming and route -> controller -> service -> repository -> MongoDB separation. Final file names follow the reference conventions. Keep transient editor state in React; application records belong in MongoDB.

### Main records

- Preserve the sample's workspace-account/profile authentication pattern and enforce ownership throughout.
- Collection: owner/profile, name, description, ordering, default target-auth configuration.
- Folder: collection, parent folder, name, ordering; prevent cycles and cross-owner moves.
- Saved request: collection/folder, name, ordering, method, URL, ordered enabled rows, body mode/content, auth override, checks.
- Environment: owner/profile, name, variables; active selection belongs to profile preferences.
- Execution: owner/profile, source request ID if available, immutable redacted request snapshot, bounded response, duration, byte count, error/check outcomes, timestamps.
- Run: owner/profile, request/environment snapshot, status, ordered execution references, progress and summary.
- Demo records: seeded resources for the in-product local API and repeatable demonstrations.

Add indexes for ownership filters, collection ordering, and recent history. Cap bodies and paginate history to keep MongoDB documents and UI rendering bounded. Deleting a saved request must not erase its historical snapshots.

### Request lifecycle

1. Authenticate the PMan user and resolve the profile/ownership scope.
2. Validate inputs using existing Zod; load owned request, environment, and collection settings.
3. Resolve variables once; reject missing values; apply explicit target-auth precedence and URL encoding.
4. Validate the outbound destination; execute HTTP(S) with native APIs, timeout, redirect handling, and response limits.
5. Measure elapsed time and received-body bytes; preserve HTTP error responses as responses, distinct from connection failures.
6. Evaluate bounded response checks; persist a redacted execution; return through the shared API envelope.
7. UI displays the result only for the matching execution, preventing stale results from replacing newer ones.

For cancellation, use an owned execution identifier and backend abort controller; cancellation must reach the outbound request, not merely hide the UI spinner. Runs persist status and use a single-process worker plus polling. Interrupted runs are reconciled to a terminal state; no background service dependency is required.

### Secret and network rules

- PMan session tokens must never be forwarded automatically to target APIs.
- Real target credentials come from server environment bindings; persist references rather than secret values. Seed examples use clearly fake credentials. Sensitive one-off values stay transient and are redacted from history and logs; reopening a redacted execution requires re-entry or rebinding.
- Only HTTP(S); block metadata/internal destinations by default, with a narrowly defined exception for the built-in local demo API. Validate redirects and resolved addresses, not just the initial URL string. Confirm runtime support before choosing DNS-pinning mechanics.
- Bound redirects, body sizes, timeout, and concurrent executions. Never disable TLS verification as a default.
- Provide local HTTP demo routes for echo, JSON/text responses, target auth, controlled errors/delay, and seeded resource CRUD. Expose them through seeded collections so every product route has a reachable consumer.
- Public URLs are optional user targets; acceptance demonstrations must work without external hosted services.

## 6. Interface plan

- Reuse the reference theme, local Roboto font, shared dialogs/selects, and native CSS approach.
- Sidebar: searchable collection/folder tree and history navigation.
- Main editor: request identity, save state, method/URL, Send/Cancel; tabs for parameters, headers, body, auth, and checks.
- Response panel: status/time/size, body/headers, and check results.
- Environment selector and editor remain accessible without leaving the request workflow.
- Runner screen shows request order, active item, outcome counts, and drill-down results.
- Use clear empty/loading/validation/error/success states, accessible labels, focus restoration, keyboard operation, and unsaved-change handling.
- On narrow screens, collapse navigation and stack editor/response panels; avoid horizontal page overflow.

## 7. Implementation milestones (future work)

### M0 - Prove the baseline

- [ ] Discover compatible Bun, Bash, and MongoDB runtimes; do not install software during planning.
- [ ] Run and inspect the reference before adapting it, as INSTRUCTIONS.md requires.
- [ ] Verify availability of the exact pinned dependencies. Report an unavailable version rather than silently downgrading.
- [ ] Bring scaffold/configuration into this repository while preserving assignment documents and verifier.
- [ ] Record reference commit and baseline dependency graph; retain one root lockfile.

Exit: exact setup/start commands work and reference structure is understood. This milestone is not yet verified.

### M1 - Complete the first vertical flow

- [ ] Preserve seeded login/profile and authorization boundaries.
- [ ] Implement collection/request persistence, local demo API, executor, and basic response panel.
- [ ] Demonstrate create -> send -> inspect -> save -> refresh -> reopen.

Exit: actual UI/API/MongoDB evidence for a saved request and its execution.

### M2 - Complete organization and configuration

- [ ] Folder operations, ordering, duplication, and deletion semantics.
- [ ] Environment CRUD, active selection, variable resolution, target-auth inheritance.
- [ ] Consistent body serialization, repeated query parameters, and validation.

Exit: switch environments and rerun an authenticated saved request; verify ownership and persistence.

### M3 - Complete analysis and repeatable runs

- [ ] Rich response viewing, bounded history, replay/save-from-history.
- [ ] Persisted checks, sequential runner, progress polling, cancellation, and interruption handling.

Exit: run a seeded collection with successful responses, an HTTP failure, a failed check, and a controlled timeout.

### M4 - Polish and harden

- [ ] Responsive/keyboard/theme checks and complete UI states.
- [ ] Focused tests with Bun's existing/native tooling; no new test packages by default.
- [ ] Verify input errors, missing resources, profile isolation, cancellation, redirection rules, and stale-response handling.
- [ ] Remove calendar-specific dead code and unsupported feature claims; preserve required scaffold behavior.

### M5 - Verify and prepare submission

- [ ] Finish README: actual product/stack/tree/prerequisites, MongoDB/reset behavior, commands, and seeded access.
- [ ] Validate exact install/start plus frontend build from a fresh checkout.
- [ ] Verify live database health, feature CRUD, and complete-start seed reset.
- [ ] Run skills/validate/SKILL.md with reports outside the repository; fix and rerun applicable failures.
- [ ] Require PASS/N/A for applicable checks; MANUAL is not fully verified.
- [ ] Export the append-only transcript log without rewriting it; include genuine native exports if available.
- [ ] Configure archive exclusions for GUIDELINES.md and skills; keep the exported archive below 5 MB, retain README, and verify debugger/default-open/readonly paths.
- [ ] Create the private submission repository using proposed name `coderepo-react-node-pman`; never publish this assignment or push to the organizer's starter remote.
- [ ] Add the required collaborator, submit through the instructed platform, and post on Discord when the user authorizes those external actions.
- [ ] Transfer repository ownership only after acceptance and the user's handoff instruction.

## 8. Evidence and test scenarios

Keep a feature matrix with UI surface, frontend API method, backend route/controller, service, repository/model, live result, and status. Inspect both directions so unused APIs and disconnected controls are caught.

Minimum scenarios:

1. Seeded sign-in/profile selection; another profile cannot read or mutate owned data.
2. Save a request with duplicate query keys, disabled rows, and a JSON body; verify the local echo response.
3. Move and duplicate requests, reorder folders, and verify the result after refresh.
4. Switch environments; unresolved variables fail before HTTP dispatch.
5. Inherited auth, overridden auth, and no-auth behavior produce expected local demo responses.
6. Inspect JSON, plain text, empty response, HTTP 401/500, network failure, timeout, and oversized response behavior.
7. Replay history after editing/deleting its original saved request; redacted credentials are handled explicitly.
8. Run a collection, inspect stored checks, cancel midway, and verify terminal execution/run states.
9. Create temporary records, restart through `bun start`, and observe the documented seeded counts/content restored.
10. Inspect keyboard access and common desktop/mobile widths; no blank failures or horizontal page overflow.

## 9. Risks, budget, and stopping rule

- This stricter baseline supersedes earlier ideas about Tailwind/TypeScript, alternative databases, or importing another entire client.
- Eight capabilities are the target; quality takes priority. If effort expands, discuss dropping response checks and/or the runner before implementation of those features, leaving six complete core capabilities.
- Initial 12-20 hour estimate is provisional; re-estimate after M0. Do not promise an eight-hour completion or guaranteed payment.
- Main uncertainties: runtime availability, pinned dependency installation, platform outbound networking, secure native execution/cancellation mechanics, and final UI effort.
- Planning inspection does not prove install/build/start or production readiness.
- Current stopping rule: deliver PLAN.md and the AGENTS.md addendum, record the required transcript entry, and stop. Do not scaffold, install, run, commit, push, or submit the app in this turn.

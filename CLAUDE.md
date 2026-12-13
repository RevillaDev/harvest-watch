# CLAUDE.md — Harvest Watch

Rules for any AI agent (and human) working in this repository. They are mandatory.
When a rule here conflicts with a habit or a generic best practice, this file wins.

## 1. Project at a glance

- **Product**: Harvest Watch — monitors El Niño in Peru and how weather, emergencies and
  disasters in each region (department, province, district) affect crop production and food prices.
- **Users**: people in Peru. **UI copy is Spanish (es-PE)**. Code, identifiers, tests, commits and
  docs are **English**.
- **Data reliability is a product requirement.** Every figure shown must trace to a source, carry its
  date and say what kind of data it is (`official`, `model`, `calculated`). Never hard-code, invent or
  "fill in" data. See `docs/project/data-sources.md`.

## 2. Tech stack (installed)

| Concern         | Choice                                                                                                            | Notes                                                                                                                                                             |
| --------------- | ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework       | **React Router v8 — Framework Mode** (`@react-router/dev`, `app/routes.ts`, SSR on)                               | The installed major is **8.5.x**, not 7. Read `node_modules/react-router/docs/` before using any router API. The skill in `.agents/skills/react-router/` applies. |
| UI library      | React 19                                                                                                          |                                                                                                                                                                   |
| Bundler         | Vite 8                                                                                                            |                                                                                                                                                                   |
| Language        | TypeScript (strict)                                                                                               | `.ts` / `.tsx` only. **No `.js` / `.jsx` source files.**                                                                                                          |
| Styling         | Tailwind CSS v4 (`@tailwindcss/vite`) + **shadcn/ui** (style `base-nova`, Base UI primitives, `cn`, lucide icons) | See §7 and ADR 0003.                                                                                                                                              |
| Validation      | Zod                                                                                                               | Every external payload (ADR 0004).                                                                                                                                |
| Animation       | Motion (`motion/react`)                                                                                           | Only for enter/exit of unmounting content (ADR 0006).                                                                                                             |
| Client state    | Zustand                                                                                                           | Only after URL state and local state are not enough (ADR 0009).                                                                                                   |
| Testing         | Vitest + jsdom + Testing Library + MSW                                                                            | `vitest.config.ts`, `vitest.setup.ts` (ADR 0005).                                                                                                                 |
| Lint / format   | ESLint (typescript-eslint, react-hooks, boundaries + TypeScript import resolver) + Prettier (Tailwind plugin)     | `eslint.config.ts`, `prettier.config.ts` (ADRs 0008, 0012).                                                                                                       |
| Git hooks       | lefthook + commitlint                                                                                             | `lefthook.yml`, `commitlint.config.ts` (ADR 0011).                                                                                                                |
| Package manager | **pnpm**                                                                                                          | Never use npm or yarn to install; never commit a different lockfile.                                                                                              |

React Compiler packages are installed but **not enabled** until the spike in ADR 0007 passes.

Proposed additions (not installed until the developer approves them) are tracked as ADRs with
status `Proposed` in `docs/adr/`. **Do not use a proposed library in code until its ADR is `Accepted`
and the developer has installed it.**

## 3. Golden rules for the agent

1. **Create branches and commit by the rules; never push, merge, rebase, amend or open PRs.** The
   agent creates the branch the task needs (§12) and commits each finished step with a
   Conventional Commits message (§12.3). The developer reviews the branch, pushes it and opens the
   pull request on the remote. Commit messages carry only header, optional body and the footers of
   §12.3: **no `Co-Authored-By` or any other trailer or signature.** Never skip Git hooks.
2. **Never install, add or upgrade a dependency on your own.** Suggest it (see §10) and wait.
3. **TDD always** (see §9): red first and commit it, then green and commit it.
4. **Document every change** in `docs/` in the same change (see §11).
5. **No comments in code** unless the logic is genuinely complex (an algorithm, a non-obvious
   business rule, a workaround with a link to its reason). Names must make comments unnecessary.
6. **Ask before changing architecture, folder conventions or this file.**
7. Keep changes small and scoped to the request. No drive-by refactors.

## 4. Architecture: Hexagonal + Clean Architecture + Atomic Design, by feature

Full explanation: `docs/architecture/overview.md`. Decision: `docs/adr/0002-hexagonal-clean-atomic-architecture.md`.

### 4.1 Folder layout

```
app/
├── root.tsx                      # document shell, global providers, root ErrorBoundary
├── routes.ts                     # route config only
├── routes/                       # THIN route modules (meta, loader/action, render a feature page)
│   └── prices.tsx
├── features/                     # one folder per feature / screen
│   └── <feature-name>/           # kebab-case: national-dashboard, el-nino, emergencies, prices, region-profile
│       ├── domain/               # pure TypeScript: no React, no fetch, no framework imports
│       │   ├── entities/
│       │   ├── value-objects/
│       │   ├── services/         # pure domain logic (e.g. price-risk calculation)
│       │   └── ports/            # interfaces the domain/application needs (repositories, gateways)
│       ├── application/
│       │   └── use-cases/        # one use case per file: orchestrates ports, returns domain data / DTOs
│       ├── infrastructure/
│       │   ├── adapters/         # implement ports: HTTP clients for SISAP, Open-Meteo, INDECI, …
│       │   ├── mappers/          # raw API payload ⇄ domain
│       │   └── schemas/          # runtime validation of external payloads
│       ├── presentation/
│       │   ├── components/
│       │   │   ├── atoms/        # feature-specific atoms (rare; prefer shared/ui)
│       │   │   ├── molecules/
│       │   │   └── organisms/
│       │   ├── templates/        # page layouts without data
│       │   ├── pages/            # template + data; what a route renders
│       │   └── hooks/            # UI-only hooks for this feature
│       ├── composition.server.ts # wires adapters into use cases (dependency injection root of the feature)
│       └── index.ts              # the feature's PUBLIC API — the only file other modules may import
└── shared/
    ├── domain/                   # cross-feature value objects: Ubigeo, Money, DateRange, DataProvenance…
    ├── application/
    ├── infrastructure/           # http client, env config, cache
    ├── ui/                       # design system (Atomic Design)
    │   ├── atoms/                # Button, Badge, Input… (shadcn/ui generated components live here)
    │   ├── molecules/
    │   ├── organisms/
    │   └── templates/
    └── lib/                      # tiny framework-agnostic helpers (e.g. class-name merger)
```

### 4.2 Dependency rule (non-negotiable)

```
presentation ─┐
              ├──► application ──► domain
infrastructure┘
```

- `domain` imports **nothing** outside `domain` (and `shared/domain`). No React, no React Router,
  no HTTP, no `Date.now()` / randomness without an injected port.
- `application` imports only `domain`. It depends on **ports (interfaces)**, never on adapters.
- `infrastructure` implements ports. It may import `domain` and `application`. It never imports `presentation`.
- `presentation` imports `application` types and `shared/ui`. It never calls `fetch` or an adapter directly.
- Route modules in `app/routes/` only: read params, call the feature's use case through
  `composition.server.ts` inside `loader` / `action`, and render the feature's page. No business logic.
- `app/root.tsx` follows the same rule (ADR 0017): its `loader` may call a feature's use case through
  `composition.server.ts`, and it may render components from a feature's `index.ts` (e.g. in the
  `AppShell` notice slot). What it calls runs on every navigation and must never throw.
- **Features never import another feature's internals.** Only `features/<other>/index.ts`.
  If two features need the same thing, move it to `shared/`.
- Server-only code (adapters with secrets, external API calls) lives in `*.server.ts` files or
  `.server/` folders so it never ships to the browser.

### 4.3 Atomic Design

- **atoms**: smallest UI pieces, no domain knowledge (Button, Badge, Icon, Label).
- **molecules**: small groups of atoms with one purpose (StatusChip, PriceChange, SourceTag).
- **organisms**: sections with meaning (PriceTable, RegionTileMap, ForecastStrip).
- **templates**: layout of a page with slots, no data fetching.
- **pages**: template + data from the route's loader.
- Generic pieces go to `shared/ui`; pieces that know a feature's domain go to that feature's `presentation/components`.

## 5. Adding a new feature or screen

1. Write/extend the ADR or feature doc first if it changes architecture (`docs/features/<feature>.md`).
2. Create `app/features/<feature-name>/` with the layers above (only the folders you need).
3. TDD from the inside out: domain → application (with fake ports) → infrastructure (with mocked HTTP) → presentation.
4. Expose only what other modules need through `index.ts`.
5. Add the thin route module in `app/routes/` and register it in `app/routes.ts`.
6. Update `docs/` (feature doc + changelog).

## 6. Rendering performance: only what changed re-renders

Goal: when one piece of state changes, only the part of the DOM that shows it re-renders.

- **Colocate state** in the smallest component that needs it. Never lift state higher than necessary.
- **Push state down, lift content up**: wrap stateful parts in their own component and pass static
  parts as `children` so they are not re-rendered.
- Split components so that a frequently changing value (hover, input text, selected tile) lives in a
  leaf component, not in the page.
- **Do not put fast-changing values in React Context.** Split contexts by concern; keep provider
  `value`s stable. For shared client state that changes often, use a store with selectors
  (proposed: ADR 0009) so subscribers re-render only for the slice they read.
- Prefer **URL state** (search params) for filters and selections that should survive reloads;
  read them with granular hooks in the component that needs them.
- Server data comes from route `loader`s; do not copy loader data into `useState`.
- Derive values during render instead of storing derived state; never sync state with `useEffect`.
- Stable keys in lists (domain ids, never array indexes).
- `memo` / `useMemo` / `useCallback` only where a measured re-render problem exists, or where the
  React Compiler (if accepted, see ADR 0007) is not active.
- Verify with React DevTools Profiler ("Highlight updates") when adding interactive UI; mention the
  result in the PR/hand-off notes.

## 7. Styling and design system

- **Tailwind CSS v4** utilities are the only styling mechanism.
- **No new `.css` files.** The single exception is `app/app.css`, the Tailwind entry point, which
  holds only `@import "tailwindcss"`, theme tokens (`@theme`) and base layer rules. No component styles there.
- No inline `style={{…}}` except for truly dynamic values that cannot be expressed as a class
  (e.g. a computed width percentage of a bar).
- Use design tokens (colors, spacing, radius, fonts) defined in `@theme`; no raw hex values in components.
- Component library: **shadcn/ui** (ADR 0003). Add components with `pnpm dlx shadcn@latest add <name>`;
  `components.json` sends them to `app/shared/ui/atoms`. Compose them into molecules/organisms in
  `shared/ui` or the feature; never edit generated components ad hoc inside features.
  Merge class names with `cn` (from the `cn` package, re-exported by `~/shared/lib/utils`).
- Accessibility is part of "done": semantic HTML, labels for inputs, `aria-*` where needed,
  visible focus, 4.5:1 text contrast, status never conveyed by color alone (icon + text).
- Charts follow `docs/design-system/data-visualization.md`.

## 8. Code style and naming

- Names explain intent when read aloud: `calculatePriceVariationPercentage`, `fetchRegionalWholesalePrices`,
  `isRegionUnderRainfallAlert`, `RegionTileMap`, `MAX_FORECAST_DAYS`. No abbreviations (`prc`, `tmp`,
  `data2`), no generic names (`data`, `info`, `item`, `handleClick`) unless the scope is a few lines.
- Booleans start with `is` / `has` / `should` / `can`. Event handlers: `handle<Event>` inside the
  component, `on<Event>` for props.
- Files: components `PascalCase.tsx`; everything else `kebab-case.ts`; tests next to the file as
  `*.test.ts(x)`. Exception: files generated by the shadcn CLI in `app/shared/ui` keep the lowercase
  names the CLI gives them (`button.tsx`) so `shadcn add` / `apply` can update them (ADR 0013).
- Constants `UPPER_SNAKE_CASE`; types and interfaces `PascalCase`; no `I` prefix on interfaces.
  Ports are named by role: `RegionalPriceRepository`, `WeatherForecastGateway`.
- Small functions, one responsibility. Early returns over nested conditionals.
- `strict` TypeScript. No `any`; use `unknown` and validate. No non-null assertions (`!`) without a reason.
- Every external payload is validated at the infrastructure boundary before it becomes a domain object.
- Prefer named exports. Default exports only where React Router requires them (route modules).
- Import through the `~/` alias (maps to `app/`).

## 9. TDD workflow (red → green → refactor)

Every behavior change follows this cycle. The agent commits each step and goes on to the next one.

1. **Red**: write the smallest failing test that describes the behavior. Run it and check it fails for
   the expected reason. Commit: `test(<scope>): red - <behavior>`.
2. **Green**: write the minimum code to pass. Run the full test suite, the type check, lint and
   format check, then **verify the result with real data** (§9.1). Commit:
   `feat(<scope>): green - <behavior>` (or `fix(...)`).
3. **Refactor** (optional): improve names/structure with tests green. Commit:
   `refactor(<scope>): <what>`.

The agent stops and asks only when a decision is the developer's (product, data source, architecture,
dependency), when a check fails and the fix is not clear, or when the branch is ready for a pull
request.

Rules:

- Test behavior, not implementation details. Query the DOM by role/label/text, not by class names.
- Domain and application code: unit tests with fake ports (in-memory implementations), no mocks of internals.
- Infrastructure: tests with mocked HTTP responses based on **real recorded payloads** from the
  sources (stored under `__fixtures__/`).
- Presentation: component tests; components that need router context use `createRoutesStub`.
  Route-level behavior is covered by E2E tests, not unit tests (React Router testing guide).
- Test stack: ADR 0005. Import test APIs explicitly (`import { describe, it, expect } from "vitest"`);
  jest-dom matchers and DOM cleanup are loaded by `vitest.setup.ts`.

### 9.1 Verification with real data (after every green step)

Automated tests use fakes and recorded payloads; they do not prove the built piece works against the
real world. After every green step, run what was built for real and compare with what is expected:

- **Infrastructure adapters**: call the real source once (a throw-away script outside the repo,
  never committed; respect polite use of the source) and check that the mapped result matches the
  source: latest value, its date, row count, provenance.
- **Application / use cases**: once real adapters exist, run the use case with them and check the
  returned figures against the source.
- **Presentation**: open the screen in the browser (dev server), in light and dark mode and at phone
  width; check that every figure shows its source, date and data kind and matches the source.
- **Domain**: pure logic has nothing external to call; check it with the real values it will receive
  (e.g. the latest real data) when they are at hand.

Report in the hand-off note what was run, the values observed and whether they match the expected
result. If something could not be verified (source down, no real adapter yet), say so explicitly.
A mismatch is never patched silently: it becomes a new red test.

## 10. Dependencies

The agent **suggests**, the developer **decides and installs**. A suggestion must include:

- package name and current version (check the registry, do not guess),
- what complexity it removes and the alternative without it,
- **`dependencies` vs `devDependencies`** with the reason:
  - `dependencies`: needed at runtime in the browser or the SSR server (UI libs, validation, animation).
  - `devDependencies`: only for building, typing, testing or linting (Vitest, Testing Library, types, ESLint, CLIs).
- bundle/maintenance considerations (size, last release, licence),
- the exact `pnpm add` / `pnpm add -D` command.

Record every suggestion as an ADR with status `Proposed`; the developer changes it to `Accepted` or
`Rejected`. Never edit `package.json` dependencies or the lockfile yourself.

## 11. Documentation (`docs/`)

Every change updates `docs/` in the same change:

- `docs/CHANGELOG.md` — one entry per change (date, type, summary, files/areas).
- `docs/adr/` — Architecture Decision Records (`NNNN-kebab-title.md`, template in `0000-template.md`).
  New decision → new ADR. Decisions are never edited after acceptance; supersede them with a new ADR.
- `docs/architecture/` — architecture overview and diagrams.
- `docs/design-system/` — tokens, components, data visualization rules.
- `docs/features/` — one file per feature: purpose, data sources, use cases, screens.
- `docs/project/` — product overview and data sources (with reliability level).
- `docs/research/` — background research and source-validation scripts.

## 12. Git workflow

Decision: `docs/adr/0010-git-branching-strategy.md`. Details: `docs/project/git-workflow.md`.

### 12.1 Branches

| Branch                                         | Created from  | Purpose                                                                       | Merges into                                        |
| ---------------------------------------------- | ------------- | ----------------------------------------------------------------------------- | -------------------------------------------------- |
| `main`                                         | —             | **The only long-lived branch.** Integration branch for all finished features. | —                                                  |
| `feature/<short-description>`                  | `main`        | New features, screens, docs and refactors                                     | `main`                                             |
| `release/<major>.<minor>` (e.g. `release/1.0`) | `main`        | Prepare and publish a finished version                                        | Tagged `v<major>.<minor>.<patch>`                  |
| `bugfix/<short-description>`                   | `release/x.y` | Fix a bug found while validating a release, before it is published            | `release/x.y`, then back to `main`                 |
| `hotfix/<short-description>`                   | `release/x.y` | Urgent fix of a published version                                             | `release/x.y` (new patch tag), then back to `main` |

- **There is no `develop` branch.** Never create one.
- Branch names are lowercase kebab-case after the prefix: `feature/regional-price-table`,
  `bugfix/sisap-empty-month`, `hotfix/open-meteo-timeout`. Release branches use only the version: `release/1.0`.
- `main` and `release/*` receive changes only through a reviewed merge (pull request), never by direct commits.
- Every `bugfix/*` and `hotfix/*` merged into a release must also reach `main` (merge or cherry-pick),
  so the fix is not lost in the next release.
- Versions follow Semantic Versioning. A `release/x.y` branch publishes `vx.y.0`; each hotfix or
  bugfix merged into it after publication publishes the next patch (`vx.y.1`, `vx.y.2`, …).

### 12.2 Rules for the agent

- Before the first file edit of a task, check the current branch. If it is `main` or a `release/*`
  branch, create and switch to the correct branch from the table above (features from `main`;
  bugfix/hotfix from the affected `release/x.y`) and tell the developer its name.
- The agent commits on that branch (see §3 and §12.3). It never deletes, renames, merges, rebases,
  pushes or tags branches, never amends, and never opens pull requests: the developer pushes and
  opens them on the remote.
- One commit per finished step, with only the files of that step. Each commit must pass the Git
  hooks; if a hook fails, fix the cause and make a new commit attempt (never `--no-verify`).

### 12.3 Commit messages: Conventional Commits 1.0.0

```
<type>(<scope>)!: <description>

[optional body: what and why, wrapped at 72 characters]

[optional footer(s): BREAKING CHANGE: <explanation> | Refs: #<issue>]
```

- **type** (required): `feat` (new behavior) · `fix` (bug fix) · `docs` · `style` (formatting only) ·
  `refactor` (no behavior change) · `perf` · `test` · `build` (build system, dependencies) · `ci` ·
  `chore` (maintenance) · `revert`.
- **scope** (recommended): the feature folder or area — `prices`, `el-nino`, `emergencies`,
  `region-profile`, `national-dashboard`, `shared-ui`, `shared-domain`, `shared-infrastructure`,
  `docs`, `adr`, `deps`, `config`.
- **description**: imperative mood, lowercase, no final period, at most 72 characters for the whole header.
- **Breaking change**: `!` after the scope **and** a `BREAKING CHANGE:` footer.
- Messages are in English.
- Examples:
  - `test(prices): red - calculate variation against october average`
  - `feat(prices): green - calculate variation against october average`
  - `fix(emergencies): parse indeci csv with latin-1 encoding`
  - `build(deps): add zod for external payload validation`
  - `docs(adr): accept 0005 testing stack`
- Every hand-off note from the agent lists the commits it made (hash and header).
- No `Co-Authored-By`, `Signed-off-by` or any other trailer, signature or tool attribution.
- Messages and branch names are validated by Git hooks (`lefthook.yml`, ADR 0011): `commit-msg`
  runs commitlint, `pre-push` checks the branch name. New scopes are added to `commitlint.config.ts`.

## 13. Commands

```powershell
pnpm install
pnpm dev          # dev server with HMR
pnpm typecheck    # react-router typegen + tsc
pnpm build
pnpm test         # vitest in watch mode
pnpm test:run     # vitest once (CI)
pnpm coverage     # vitest with v8 coverage
pnpm lint         # eslint, including architecture boundaries
pnpm format       # prettier --write
pnpm format:check # prettier --check
```

`pnpm install` runs `prepare`, which installs the lefthook Git hooks.

## 14. Definition of done

- [ ] Tests written first (red), now green; full suite passes.
- [ ] Result verified with real data (§9.1) and reported in the hand-off note.
- [ ] `pnpm typecheck` and `pnpm lint` pass.
- [ ] Dependency rule respected; feature exposes only its `index.ts`.
- [ ] No new `.css`/`.js` files; Tailwind tokens only.
- [ ] Only the component that owns changed state re-renders (checked in the Profiler for interactive UI).
- [ ] Every displayed figure has source, date and data kind.
- [ ] `docs/` updated (changelog + ADR/feature doc if relevant).
- [ ] Work is on the right branch type (`feature/*` from `main`; `bugfix/*` or `hotfix/*` from `release/x.y`).
- [ ] Each step committed by the agent with a Conventional Commits message and no trailers;
      nothing pushed; hand-off note lists the commits.

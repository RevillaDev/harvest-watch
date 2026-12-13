# 0005. Testing stack for TDD

- **Status**: Accepted
- **Date**: 2026-12-13
- **Deciders**: Developer

> Installed 2026-12-13, all in `devDependencies`, plus `@testing-library/dom` 10.4.2 (required peer of
> `@testing-library/react`). Configuration: `vitest.config.ts` (separate from `vite.config.ts`, so the
> React Router plugin is not loaded in tests; `~/` alias via `resolve.tsconfigPaths`; jsdom;
> `passWithNoTests` until the first test exists) and `vitest.setup.ts` (jest-dom matchers + cleanup).
> Scripts: `test`, `test:run`, `coverage`.

## Context

The project follows TDD with a red commit and a green commit per behavior. Tests must cover pure
domain logic, use cases with fake ports, adapters with mocked HTTP, and React components that may
need router context (`createRoutesStub`, per the React Router v8 testing guide).

## Decision (proposed)

| Layer                             | Tool                                                                                         |
| --------------------------------- | -------------------------------------------------------------------------------------------- |
| Test runner (all layers)          | **Vitest** — native to Vite, same config and aliases                                         |
| DOM environment                   | **jsdom**                                                                                    |
| Components                        | **@testing-library/react** + **@testing-library/user-event** + **@testing-library/jest-dom** |
| Router context                    | `createRoutesStub` from `react-router` (already installed)                                   |
| HTTP in adapter tests             | **MSW** with recorded real payloads in `__fixtures__/`                                       |
| Coverage                          | **@vitest/coverage-v8**                                                                      |
| E2E for route-level flows (later) | **Playwright** — separate ADR when the first screen exists                                   |

Vitest must not load the React Router Vite plugin during tests: use a dedicated `vitest.config.ts`
(or guard the plugin with `process.env.VITEST`). Configuration is part of the first red commit after approval.

## Dependencies

All are **`devDependencies`**: they run only during development and CI, never in the browser or the SSR server.

| Package                       | Version (2026-12-13) | Where             |
| ----------------------------- | -------------------- | ----------------- |
| `vitest`                      | 5.1.2                | `devDependencies` |
| `@vitest/coverage-v8`         | 5.1.2                | `devDependencies` |
| `jsdom`                       | 31.3.0               | `devDependencies` |
| `@testing-library/react`      | 16.3.3               | `devDependencies` |
| `@testing-library/user-event` | 14.6.15              | `devDependencies` |
| `@testing-library/jest-dom`   | 8.0.0                | `devDependencies` |
| `msw`                         | 3.0.10               | `devDependencies` |

```powershell
pnpm add -D vitest @vitest/coverage-v8 jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom msw
```

Scripts to add after installation: `"test": "vitest"`, `"test:run": "vitest run"`, `"coverage": "vitest run --coverage"`.

## Consequences

- One runner for every layer, fast feedback in watch mode.
- Route components are tested end-to-end, not with stubs (types do not align with `Route.*`).

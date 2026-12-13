# Git workflow

Decision: [ADR 0010](../adr/0010-git-branching-strategy.md). Rules for agents: `CLAUDE.md` §12.

## Branch model

```
main ──●────────●─────────────●──────────────●──────────►
        \      ↑ \           ↑ \             ↑
         \     │  \          │  \            │ (back-merge of fixes)
  feature/a ●──┘   \         │   \           │
                    \        │    \          │
             release/1.0 ●───●─────●────●────┘
                         │   ↑    v1.0.0    ↑  v1.0.1
                         │   │              │
             bugfix/x ●──┘   │   hotfix/y ●─┘
               (before publishing) (after publishing)
```

| Step                          | Command (developer)                                                                                             |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Start a feature               | `git switch main` → `git pull` → `git switch -c feature/<short-description>`                                    |
| Finish a feature              | Pull request `feature/*` → `main`, review, merge                                                                |
| Prepare a release             | `git switch -c release/1.0 main`                                                                                |
| Fix during release validation | `git switch -c bugfix/<short-description> release/1.0` → PR into `release/1.0` → bring to `main`                |
| Publish                       | Tag on `release/1.0`: `git tag -a v1.0.0 -m "release: v1.0.0"`                                                  |
| Urgent fix after publishing   | `git switch -c hotfix/<short-description> release/1.0` → PR into `release/1.0` → tag `v1.0.1` → bring to `main` |

## Git hooks

Installed by `pnpm install` (`prepare` → `lefthook install`), configured in `lefthook.yml`:

- `commit-msg`: commitlint rejects messages that are not Conventional Commits, headers over 72
  characters and scopes not listed in `commitlint.config.ts`.
- `pre-push`: rejects branch names outside `main`, `feature/*`, `release/x.y`, `bugfix/*`, `hotfix/*`.

## Line endings

`.gitattributes` fixes LF line endings for all text files (`* text=auto eol=lf`), the same as
Prettier's default. Without it, Windows clones with `core.autocrlf=true` get CRLF files and
`pnpm format:check` fails on every file.

## Checklist for bugfix/hotfix pull requests

- [ ] Branch created from the affected `release/x.y`.
- [ ] Test reproducing the bug committed first (red), then the fix (green).
- [ ] Merged into `release/x.y` and the patch tag created (hotfix, or bugfix after publication).
- [ ] The same fix merged or cherry-picked into `main`.
- [ ] `docs/CHANGELOG.md` updated.

## Commit messages

Conventional Commits 1.0.0, in English:

```
<type>(<scope>)!: <description>
```

| Type       | When                                           |
| ---------- | ---------------------------------------------- |
| `feat`     | New behavior visible to users or other modules |
| `fix`      | Bug fix                                        |
| `docs`     | Documentation only                             |
| `style`    | Formatting, no code meaning change             |
| `refactor` | Code change without behavior change            |
| `perf`     | Performance improvement                        |
| `test`     | Adding or fixing tests (TDD red commits)       |
| `build`    | Build system or dependencies                   |
| `ci`       | Continuous integration                         |
| `chore`    | Maintenance that fits nothing else             |
| `revert`   | Reverts a previous commit                      |

Scopes: `prices`, `el-nino`, `emergencies`, `region-profile`, `national-dashboard`, `shared-ui`,
`shared-domain`, `shared-infrastructure`, `docs`, `adr`, `deps`, `config`.

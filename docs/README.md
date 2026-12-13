# Harvest Watch — Documentation

| Folder                             | Contents                                                                  |
| ---------------------------------- | ------------------------------------------------------------------------- |
| [`project/`](project/)             | Product overview, data sources with their reliability level, Git workflow |
| [`architecture/`](architecture/)   | Hexagonal + Clean Architecture + Atomic Design, by feature                |
| [`design-system/`](design-system/) | Tokens, components, accessibility, data visualization rules               |
| [`features/`](features/)           | One document per feature / screen                                         |
| [`adr/`](adr/)                     | Architecture Decision Records                                             |
| [`research/`](research/)           | Background research (Spanish) and the data-source validation script       |
| [`CHANGELOG.md`](CHANGELOG.md)     | Every change, newest first                                                |

Working rules for contributors and AI agents: [`../CLAUDE.md`](../CLAUDE.md).

## ADR index

| #    | Title                                                                                                         | Status                              |
| ---- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| 0001 | [Record architecture decisions](adr/0001-record-architecture-decisions.md)                                    | Accepted                            |
| 0002 | [Hexagonal + Clean Architecture + Atomic Design, by feature](adr/0002-hexagonal-clean-atomic-architecture.md) | Accepted                            |
| 0003 | [Styling: Tailwind CSS v4 + shadcn/ui](adr/0003-styling-tailwind-and-shadcn.md)                               | Accepted                            |
| 0004 | [Data access: route loaders, native fetch and Zod validation](adr/0004-data-access-and-validation.md)         | Accepted                            |
| 0005 | [Testing stack for TDD](adr/0005-testing-stack.md)                                                            | Accepted                            |
| 0006 | [Enter/exit animations with Motion](adr/0006-animations-with-motion.md)                                       | Accepted                            |
| 0007 | [React Compiler for automatic memoization](adr/0007-react-compiler.md)                                        | Proposed (installed, spike pending) |
| 0008 | [Linting, formatting and architecture boundaries](adr/0008-linting-formatting-boundaries.md)                  | Accepted                            |
| 0009 | [Client state: URL first, store with selectors when needed](adr/0009-client-state.md)                         | Accepted                            |
| 0010 | [Git branching strategy and Conventional Commits](adr/0010-git-branching-strategy.md)                         | Accepted                            |
| 0011 | [Validate commit messages and branch names automatically](adr/0011-commit-message-validation.md)              | Accepted                            |
| 0012 | [TypeScript import resolver for architecture lint rules](adr/0012-typescript-import-resolver.md)              | Accepted                            |
| 0013 | [Geist font and shadcn file names](adr/0013-geist-font-and-shadcn-file-names.md)                              | Accepted                            |
| 0014 | [Light and dark theme tokens](adr/0014-light-and-dark-theme-tokens.md)                                        | Accepted                            |

# Apptit engineering governance

## Project context

Apptit is a multi-tenant FoodTech SaaS platform for institutional catering. Its product scope includes authentication and authorization, tenant management, product management, inventory, procurement, menus and recipes, production planning, HACCP and traceability, food waste management, AI forecasting, and reporting.

This checkout provides a synthetic development environment in an Nx/npm TypeScript workspace. It includes a Next.js web app, a NestJS/Apollo GraphQL gateway, NestJS Identity and Kitchen services, shared contracts and runtime packages, isolated PostgreSQL databases with Prisma, Docker Compose, and GitHub Actions. Use the [local development guide](docs/development/local-development.md) and delivery evidence to establish implemented behavior. Business workflows in the [product specification](plans/APPTIT_SPEC_v0.80_EN.md) remain planned until verified in the implementation.

## Engineering principles

- Design for maintainability, flexibility, testability, and operational safety. Apply domain-driven design, hexagonal architecture, and SOLID principles.
- Work contracts-first across explicit dependency boundaries. Treat tenant and site isolation as a system invariant.
- Deliver the approved MVP with enough design and testing to protect essential behavior. Introduce abstractions only for a demonstrated need.

## Architecture constraints

- Follow the accepted decisions in the [architecture index](docs/architecture/README.md). Keep domain logic independent of transport, persistence, and provider SDKs. Keep business logic and data ownership in the owning service. The GraphQL gateway composes public responses, and interservice calls use authenticated, versioned HTTP/JSON contracts.
- Respect Nx project dependencies and package exports. Each service owns its data, migrations, and persistence adapters. Shared packages expose typed contracts and reusable primitives. Access another service's data through its approved interface.
- Enforce server-side authorization and tenant/site scope for protected operations, storage, and evidence. Use synthetic data for local verification. Preserve actual measurements, evidence, and attribution in HACCP work and apply validated site procedures.

## Source of truth

| Source | Authority |
| --- | --- |
| [Product specifications and delivery plans](plans/) | Required business behavior, approved scope, and acceptance criteria |
| [Approved ADRs](docs/architecture/adr/) | Architectural decisions and constraints |
| [Shared contracts](docs/architecture/contracts/first-slice.md) | Producer and consumer interfaces, semantics, and compatibility requirements |
| Existing implementation and automated tests | Evidence of current behavior and regressions |
| This file and applicable nested AGENTS.md files | Repository and directory-level engineering instructions |
| Specialized agent instructions and skills | Role responsibilities and reusable procedures, respectively |

Follow the applicable Codex instruction hierarchy and read nested guidance for the files in scope. Report discrepancies between the implementation, tests, contracts, specifications, or approved ADRs. Resolve material gaps with the user before the affected work proceeds. Preserve the approved meaning of requirements and decisions while discrepancies are open.

## Multi-agent orchestration

The main Codex session is the root coordinator. Execute simple work directly. For substantial work, use the [orchestrate skill](.agents/skills/orchestrate/SKILL.md) to confirm scope and specifications, plan dependencies, select agents, assign ownership, coordinate implementation, integrate results, and verify the combined work.

Respect the [runtime limit](.codex/config.toml) of four concurrent spawned agent threads. Delegate only to direct children of the coordinator. Leaf agents must never delegate. When spawned, the [custom orchestrator](.codex/agents/orchestrator.toml) is limited to read-only planning and reporting.

## Agent responsibilities

- **Coordinator** owns the plan, delegation, integration, final verification, and communication with the user.
- **Explorer** performs read-only repository discovery and gathers evidence.
- **Implementation agents** implement bounded changes within their assigned files and directories.
- **Review agents** independently assess correctness, maintainability, regressions, and architecture alignment.
- **Quality agents** run authorized checks and report actual verification results.

Discover roles exposed by the current Codex runtime. Use available built-in agents when a planned custom specialist is absent.

## Skill discovery

Identify and read applicable repository-scoped skills under [`.agents/skills/`](.agents/skills/) before specialized work. Use skills for procedures, agent definitions for responsibilities, specifications for expected behavior, and ADRs for approved architectural decisions.

## Development workflow

Discover → validate specifications → plan → validate architecture and contracts → implement → test → review → integrate → document → request approval when required. Scale the workflow to the task. Resolve essential requirements before implementation and settle affected shared contracts before dependent work starts.

- Start feature work from up-to-date `dev` on `feature/<package>-<topic>`. Use `fix/`, `chore/`, `docs/`, or `deps/` for the corresponding bounded changes. Keep development and commits off `main` and `dev`.
- Open implementation PRs into `dev`. Run applicable checks and integration smoke tests. Require passing CI, including `foundation` and `branch-policy` where configured, an up-to-date branch, and resolved review conversations before merging.
- Promote only this repository's `dev` into `main`, after push CI passes on the exact `dev` head and the promotion PR checks pass. Use a merge commit to preserve ancestry. Keep branch protections and required checks in force. Do not force-push, delete `main` or `dev`, or bypass hooks, checks, or rulesets.
- Use `npm run git:setup` to install the local direct-push guard. The active GitHub rulesets for `main` and `dev` require PRs, GitHub Actions `branch-policy` and `foundation` checks, an up-to-date base, and resolved conversations. They block deletion and force pushes and have no bypass actors. See the [branch workflow](docs/development/branch-workflow.md) for merge methods and the [ruleset documentation](docs/development/github-rulesets.md) for protection details.

## File ownership

Assign each file or shared contract one writer at a time. Coordinate changes to shared contracts with affected producers and consumers. Respect Nx boundaries, preserve pre-existing user changes, and keep edits within scope. Report unexpected repository changes to the coordinator and pause conflicting work. The coordinator owns integration and conflict resolution.

## Quality requirements

Review the integrated diff and verify applicable correctness, type safety, domain invariants, architecture boundaries, tenant isolation, error handling, structured logging, and documentation consistency. Run the relevant unit and integration tests, contract checks, builds, and lint targets.

Discover commands and project names from [the package manifest](package.json), [Nx configuration](nx.json), affected project definitions, and the [local development guide](docs/development/local-development.md). Report exact commands and actual results, including failures and blocked or skipped checks. Required verification must pass before a task is complete.

## Human approval

Obtain explicit user approval before changing approved architecture or specifications, expanding scope, performing destructive operations, committing or pushing, merging branches, publishing releases, or deploying to production. Preserve the current sandbox and approval policies. Pause the affected action while approval is pending.

## Definition of Done

A completed engineering task has defined acceptance criteria, a result aligned with the approved specification, verified architecture and ownership boundaries, relevant automated test evidence, successful applicable checks, and updated documentation where needed. Report remaining limitations and confirm that all changes were authorized.

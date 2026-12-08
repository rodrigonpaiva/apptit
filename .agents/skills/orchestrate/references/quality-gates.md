# Engineering quality gates

Use these gates to decide whether an Apptit change can proceed and whether its integrated result is ready. This is a coordination procedure. Codex, Nx, and CI enforce their own configured controls. Record gate decisions and evidence in the [verification report](verification-report.md) and use the [handoff protocol](handoff.md) for delegated evidence.

## Determine applicability

Before delegating implementation, the coordinator selects the applicable gates, identifies who supplies the evidence, and maps required checks to the acceptance criteria. For a simple task, do this before making changes and gather only the evidence needed for its scope. Use the matrix as a starting point. For work spanning multiple rows, apply required gates from each relevant row and evaluate the conditional triggers. Reassess applicability when the affected paths, interfaces, data, risk, or requested action changes.

| Change type | QG-01 | QG-02 | QG-03 | QG-04 | QG-05 | QG-06 | QG-07 | QG-08 | QG-09 | QG-10 | QG-11 | QG-12 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Documentation | R | C | C | N | C | N | C | C | C | R | R | C |
| Small bug fix | R | C | C | R | C | R | R | C | C | C | R | C |
| Backend feature | R | R | C | R | C | R | R | C | C | C | R | C |
| Frontend feature | R | C | C | R | C | R | R | C | C | C | R | C |
| Cross-service feature | R | R | R | R | R | R | R | R | R | C | R | C |
| Shared contract change | R | R | R | R | C | R | R | C | R | R | R | C |
| Data model change | R | R | C | R | R | R | R | R | R | C | R | C |
| Infrastructure change | R | R | C | R | R | R | R | R | C | C | R | C |
| AI feature | R | R | C | R | R | R | R | R | R | C | R | C |
| HACCP business feature | R | R | C | R | R | R | R | R | R | C | R | C |

- **R — REQUIRED.** Obtain the gate's required evidence. Record any skipped required check and its reason. The gate stays open if evidence is missing.
- **C — CONDITIONAL.** Record the trigger. Resolve the gate to REQUIRED when the trigger applies or to NOT_APPLICABLE with a reason when it does not. Keep assessment pending while the trigger is being evaluated. Mark it blocked when a dependency or decision prevents that assessment.
- **N — NOT_APPLICABLE.** Record a task-specific justification. For example, a prose-only correction does not require application tests. A documentation change that affects checked contracts or executable examples uses the gates relevant to those artifacts.

Role names below describe responsibilities. The coordinator retains acceptance, may gather evidence directly for simple work, and uses an available independent reviewer when required.

## QG-01 — Requirements

- **Purpose and applicability.** Establish the authorized outcome for every task before implementation.
- **Validate and record.** Confirm a clear objective, explicit scope and exclusions, product or delivery references, observable acceptance criteria, unambiguous requirements, and MVP fit. Record the approved brief with requirement and acceptance criterion IDs. Explain when no product requirement applies.
- **Responsible and blocking.** The coordinator validates. Missing or conflicting essential requirements block the affected work. Escalate unresolved product or scope decisions.

## QG-02 — Architecture

- **Purpose and applicability.** Protect accepted design decisions when work affects service or domain responsibilities, infrastructure, project dependencies, or architecture guidance.
- **Validate and record.** Compare the affected design and diff with the [approved ADRs](../../../../docs/architecture/adr/) and relevant Nx project definitions. Check domain boundaries, hexagonal ports and adapters, dependency direction, service and data ownership, separation of business logic from infrastructure, and whether abstractions have a demonstrated need. Record ADR references and evidence from affected modules, imports, or the project graph as applicable.
- **Responsible and blocking.** The coordinator validates with architecture or review support. A boundary violation or unapproved pattern blocks the affected implementation or acceptance. Obtain the user's approval for a design decision that changes approved architecture.

## QG-03 — Contracts

- **Purpose and applicability.** Preserve producer and consumer compatibility when public or internal interfaces, shared types, events, or documented interfaces are affected.
- **Validate and record.** Check GraphQL schema and query consistency, typed internal RPC or HTTP contracts, DTO and event compatibility, request and response validation, stable error semantics, and required backward compatibility. Check the interfaces present in the affected code. The first-slice ADR selects authenticated HTTP/JSON for internal calls. Record the coordinated contract owner, schema or contract diff, affected producers and consumers, relevant check results, and any approved compatibility plan.
- **Responsible and blocking.** The contract owner supplies evidence and the coordinator verifies consumer impact. An unsettled contract blocks dependent implementation. Incompatible, unapproved breaking, or unverified required behavior blocks acceptance.

## QG-04 — Implementation

- **Purpose and applicability.** Verify that implementation changes deliver the intended behavior within scope.
- **Validate and record.** Trace acceptance criteria to code and evidence. Check business behavior, type safety, error paths, readable and maintainable code, justified dependency changes, repository conventions, and absence of unrelated refactoring. Prefer the simplest design that meets the criteria. Record relevant files and symbols, the reviewed diff, and evidence for each affected criterion.
- **Responsible and blocking.** The implementation owner supplies evidence and the coordinator verifies the result. Unmet criteria, defects, unauthorized changes, or unaddressed convention violations block acceptance.

## QG-05 — Data Protection

- **Purpose and applicability.** Defensively verify affected authentication, authorization, tenant or site data, private evidence, inputs, and configuration.
- **Validate and record.** Check server-side authentication where required, role and capability checks, tenant and site ownership, scoped data access, input validation, sensitive data handling, safe configuration, credential exposure, and appropriate audit records. Use authorized local checks and automated regressions with synthetic data. Look for expected access and denial in relevant role, tenant, and site cases. Record sanitized code references and actual positive and negative check results. Exclude offensive workflows and exploit demonstrations.
- **Responsible and blocking.** Quality or review agents gather defensive evidence and the coordinator verifies scope and outcomes. A protection defect or missing required protection evidence blocks acceptance.

## QG-06 — Testing

- **Purpose and applicability.** Demonstrate changed behavior and catch regressions when code, configuration behavior, or testable artifacts change.
- **Validate and record.** Select applicable unit, integration, contract, end-to-end, regression, and domain invariant checks. Map positive and negative business scenarios, error paths, and boundary cases to acceptance criteria. Require deterministic behavior and meaningful assertions using existing repository test frameworks. Record case IDs or paths, exact commands, outcomes, and gaps. Use repository-approved coverage requirements where they exist and avoid arbitrary thresholds. Preserve test assertions, test execution, and required production behavior during fixes.
- **Responsible and blocking.** The implementation or quality agent runs assigned checks. The coordinator verifies required coverage and results. A failed, blocked, or omitted mandatory check prevents completion until evidence is available and passing.

## QG-07 — Build and Static Analysis

- **Purpose and applicability.** Verify affected buildable projects, static rules, and tooling when the change may affect them.
- **Validate and record.** Discover available build, lint, type-checking, unit-test, and dependency-boundary checks from the current revision. Use the existing Nx wrapper and relevant package scripts. Record the selected projects and targets, exact commands, sanitized output or its location, and exit status. Reuse the same result for QG-06 where it is sufficient. Follow [command selection](#command-selection) for affected runs.
- **Responsible and blocking.** The quality agent or coordinator runs the selected commands. Failed required checks, unsupported selections, or missing required results block acceptance until corrected or verified with a supported equivalent.

## QG-08 — Operational Readiness

- **Purpose and applicability.** Verify safe operation when a change affects runtime behavior, dependencies, configuration, data, or approved safety workflows.
- **Validate and record.** Check structured logging, observable errors, health and readiness, configuration validation, appropriate timeouts, bounded retries, idempotency, resource cleanup, and graceful failure where relevant. For data model changes, record migration order, compatibility with existing data and running versions, data preservation, and recovery evidence. For AI features, verify the approved data handling and fallback behavior. For HACCP, verify traceability, attribution, and business validation against approved specifications and applicable validated procedures. Automated test evidence establishes tested behavior. Any regulatory compliance claim requires separate evidence and authority.
- **Responsible and blocking.** The implementation or quality owner supplies operational results. The coordinator verifies them. Unsafe failure behavior, unproven required migration safety, unresolved HACCP requirements, or missing mandatory operational evidence blocks acceptance.

## QG-09 — Independent Review

- **Purpose and applicability.** Obtain independent, read-only review for substantial implementations and for explicitly required reviews.
- **Validate and record.** Have a reviewer who did not implement the change inspect the candidate diff, requirements, boundaries, and check evidence. Record the reviewer and reviewed revision or diff. Each finding includes severity, affected file and symbol, observed issue, supporting evidence, expected impact, and recommended correction. Apply the severity definitions below.
- **Responsible and blocking.** The independent reviewer reports findings without modifying implementation files. The coordinator assigns authorized corrections to the appropriate owner and obtains re-review of material fixes. An unavailable required review, unresolved CRITICAL or HIGH finding, functional defect, or failed mandatory check blocks completion. Functional defects and failed mandatory checks block at any severity.

| Severity | Meaning |
| --- | --- |
| CRITICAL | Severe safety, isolation, destructive data, or service integrity impact. |
| HIGH | Material impact on a core workflow, required architecture boundary, or compatibility. |
| MEDIUM | Meaningful localized impact or regression risk. |
| LOW | Limited impact or a maintainability issue with a bounded consequence. |
| INFORMATIONAL | An observation with no corrective action required for acceptance. |

## QG-10 — Documentation

- **Purpose and applicability.** Keep instructions and documented behavior accurate when affected material exists or users and operators need updated guidance.
- **Validate and record.** Check applicable specifications, ADRs, API and GraphQL or RPC references, configuration guidance, operating guides, and onboarding. Record the affected documents and diff or an evidence-backed determination that the existing documents remain accurate. Limit edits to scope and route proposed changes to approved specifications or ADRs through the existing approval process.
- **Responsible and blocking.** The documentation or implementation owner supplies evidence and the coordinator verifies. Material inaccuracies, missing required guidance, or unapproved changes to governing documents block acceptance.

## QG-11 — Integration

- **Purpose and applicability.** Verify the combined result for every task. For a localized change, a final diff and its applicable checks can provide sufficient evidence.
- **Validate and record.** Check the combined diff, accepted handoffs, ownership, cross-component compatibility, shared contracts, integrated behavior, applicable check results, and absence of unauthorized changes. Record the checked revision or combined worktree, integrated acceptance evidence, exact commands and results, and outstanding blockers. Agent-level completion supplies evidence for the coordinator's integrated decision.
- **Responsible and blocking.** The coordinator integrates in dependency order and independently verifies the result. Integration defects, incomplete required handoffs, unauthorized changes, or missing mandatory evidence block feature completion.

## QG-12 — Human Approval

- **Purpose and applicability.** Protect user authority whenever a requested action is gated by [repository governance](../../../../AGENTS.md).
- **Validate and record.** Identify the exact operation, scope, and applicable approval, including approved architecture or specification changes, scope expansion, destructive operations, commits, pushes, merges, releases, and production deployments. Record the decision and its source for each gated action. Successful verification establishes readiness. Explicit user approval authorizes the gated action.
- **Responsible and blocking.** The coordinator owns the gate and the user grants approval. Missing or denied approval blocks the affected operation. Continue eligible work within the existing authorization. Preserve sandbox, approval, and branch controls.

## Command selection

Use the current [package manifest](../../../../package.json), [Nx configuration](../../../../nx.json), affected project definitions, and [local development guide](../../../../docs/development/local-development.md). This checkout provides these verification entry points.

| Entry point | Evidence and prerequisites |
| --- | --- |
| `npm run check` | Runs schema validation, lint, type checking, the design-contract check, Node tests, and builds. Follow local setup for generated synthetic configuration. |
| `npm run lint`, `npm run typecheck`, `npm run build` | Use the [Nx wrapper](../../../../scripts/nx.mjs) and declared targets. ESLint applies the [Nx dependency-boundary rules](../../../../eslint.config.mjs) to the applicable sources. |
| `npm run db:validate`, `npm run contracts:check`, `npm test` | Validate Prisma schemas, type-check the design contracts, and run the existing `node:test` suite, respectively. Test coverage in this checkout includes [configuration tests](../../../../tests/config.test.mjs). |
| `npm run smoke` | Exercises the local synthetic foundation with built apps and running, migrated, seeded PostgreSQL. Follow the [CI workflow](../../../../.github/workflows/ci.yml) and local guide for preparation. The smoke covers synthetic behavior and readiness. Verify any newly affected business flow with evidence specific to that flow. |

For a targeted run, confirm the relevant project names and targets in the checked-out project definitions. Use Nx affected selection when the installed CLI supports it and the resulting range represents the changes under review. Determine base and head from the task or PR context and verify both revisions before using affected. Record the resolved revisions and account for worktree changes outside an explicit revision range. If the range is unavailable or incomplete, use supported explicit targets or the repository-wide checks. Command availability alone does not establish a successful run.

## Recover a gate

Identify the failed criterion, capture the evidence, and assign a bounded correction to the appropriate owner under the [delegation protocol](delegation.md). Rerun the affected checks, re-evaluate dependent gates, and update the [verification report](verification-report.md) with both the original and new evidence. Retry only when a specific correction can address the failure. Escalate unresolved blockers and preserve the applicable requirements.

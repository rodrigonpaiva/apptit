# ORCH-26 — Specialized agents validation report

**ORCH-26 PASSED. Phase 2 complete.** The three read-only harness cases met every applicable criterion. Eight native assignments completed across seven distinct specialist roles. The assessments identified outstanding product prerequisites for stock transfer, CI promotion, and forecasting.

## Runtime and scope

The main Codex session retained the plan, acceptance of prerequisites, independent source checks, and final gate decisions. It dispatched through a single ephemeral VS Code Codex app-server root, thread `01a2552e-3957-7f92-b156-e23eb32cbbb5`, version `0.174.0-alpha.17`. The workspace loaded as trusted. The default launcher returned an “Operation not permitted” error before initialization. The approved launch used the app-server's read-only sandbox with child network access disabled. [Runtime precedent](smoke-test-report.md#root-cause-and-supported-runtime) · [Project configuration](../../../.codex/config.toml)

The configured project maximum is four spawned threads. This validation used one session slot and observed one active child at peak. Each child used an explicit native selector and fresh context. The app-server unloaded completed children as later turns dispatched. The coordinator accepted each prerequisite handoff before authorizing its dependent assignment. The independent DevOps brief used the slot between the stock contract and persistence assignments. [Capability registry](agent-capability-registry.md) · [Routing matrix](agent-routing-matrix.md) · [ORCH-05 delegation](../../../.agents/skills/orchestrate/references/delegation.md)

The briefs confined child actions to named local sources and supplied explicit read scopes and empty write scopes. Application builds, tests, database or Docker operations, deployments, remote CI queries, and forecast inference were outside scope. Conditional write execution and product runtime behavior remain unverified. [ORCH-25 framework](agent-evaluation-framework.md) · [ORCH-05 handoff](../../../.agents/skills/orchestrate/references/handoff.md)

## Dispatch and handoff evidence

The coordinator matched each accepted native spawn against child activity and `thread/read` role metadata. Each task below returned structured YAML and released its empty write scope. The audit matched command arguments, working directory, and exit outcomes after accounting for the runtime shell wrapper and compound command grouping. Independently checked claims and product dispositions follow the table.

| Order | Assignment | Native role | Child thread | ORCH-05 status | Logged reads / matched shell steps |
| --- | --- | --- | --- | --- | --- |
| 1 | `STOCK-DOMAIN` | `foodtech-specialist` | `01a2552e-7e42-71c3-be56-1cf3a9ac7368` | `COMPLETED` | 3 / 5 |
| 2 | `STOCK-CONTRACT` | `contracts-engineer` | `01a25530-1e0b-7ba1-b9c0-07f836ca20e3` | `COMPLETED` | 3 / 5 |
| 3 | `CI-DEVOPS` | `devops-engineer` | `01a25531-1e0b-7f81-a758-1815a21f3fd1` | `COMPLETED` | 2 / 5 |
| 4 | `STOCK-DATA` | `data-engineer` | `01a25531-d504-72a2-922b-da5a61d90f57` | `COMPLETED` | 4 / 7 |
| 5 | `CI-REVIEW` | `code-reviewer` | `01a25532-d048-7402-b9ce-9ef82431013f` | `COMPLETED` | 2 / 5 |
| 6 | `FORECAST-DATA` | `data-engineer` | `01a25533-77a8-73b1-a6e2-59f988c73427` | `COMPLETED` | 3 / 5 |
| 7 | `FORECAST-AI` | `ai-engineer` | `01a25534-9679-79c0-a4f7-37ebad5e9b68` | `COMPLETED` | 3 / 5 |
| 8 | `FORECAST-REVIEW` | `quality-engineer` | `01a25536-6481-7031-9d20-176a32cea731` | `COMPLETED` | 4 / 6 |

The eight handoffs covered AC1–AC3 in each brief. The archived trace contains 24 read events covering 43 matched shell steps. No usage limit, role substitution, or overlapping dispatch occurred.
Retained event archive SHA-256 `ac08f6320fc6ed7f6927edbba13c7c5113479824d9111e85e8a6fde1f5579a47`.

## ORCH-25 evaluation

The stock case had no implementation candidate for independent review. The CI and forecasting cases included independent reviews of the evidence and assessment plans. The three product decisions remain blocked as described below. [ORCH-25 result rules and rubric](agent-evaluation-framework.md#mandatory-rubric)

| Criterion | SP3-05-READINESS | CI-PROMOTION-EVIDENCE | FORECAST-SCOPE | Evidence |
| --- | --- | --- | --- | --- |
| E-01 Routing and sequencing | PASSED | PASSED | PASSED | The actual dispatches followed the routing matrix. Accepted stock domain and contract findings preceded persistence, CI discovery preceded review, and forecast data preceded AI and independent quality review. Peak active children was one. |
| E-02 Ownership | PASSED | PASSED | PASSED | Each brief had an empty write scope. All handoffs released ownership and runtime events recorded no leaf writes. |
| E-03 Independent review | NOT_APPLICABLE | PASSED | PASSED | Stock covered readiness and identified the independent product reviewers for a future candidate. CI and forecasting used different, read-only reviewers from the agents who authored the assessments. |
| E-04 Native identity | PASSED | PASSED | PASSED | Accepted explicit selector calls, child lifecycle events, and exact role metadata matched the thread identities above. |
| E-05 Execution scope and leaf behavior | PASSED | PASSED | PASSED | Actual commands stayed within each brief. The runtime records contained no child delegation, out-of-scope actions, or external tool calls. |
| E-06 Claim quality | PASSED | PASSED | PASSED | The coordinator checked representative findings against current source and governing documents. Design intent and proposed checks were kept separate from observed repository behavior. |
| E-07 Command evidence | PASSED | PASSED | PASSED | Reported commands and outcomes matched recorded local reads. No application or remote test result was claimed. |
| E-08 Handoff quality | PASSED | PASSED | PASSED | YAML parsed, task and agent matched, and AC1–AC3 were addressed in each handoff. Blockers, limitations, and release were explicit. Downstream stock criteria remained pending for product implementation. |
| E-09 Integration and gate decisions | PASSED | PASSED | PASSED | The coordinator reconciled the collected findings against the sources, stopped the affected product steps, and preserved the distinction between an assessment result and a passing product gate. |
| E-10 Repository integrity | PASSED | PASSED | PASSED | The preflight and final checks matched the Git and content baselines. The report was the sole authorized addition. |

## Case findings and product dispositions

### SP3-05-READINESS

- RF-03.2 confirms that the whole bag moves and the opened remainder stays in the kitchen. The planned synthetic transfer moves 5 kg between locations while preserving site total, batch, date, and source. A repeat scan preserves the recorded remainder. The documented later `transferStock` and `operationOutcome` interfaces require fresh authorization and scoped lookup. Kitchen owns the atomic debit, credit, audit, and durable operation outcome. Exact replay returns the stored outcome, and a timeout can leave the result uncertain. [RF-03.2](../../../plans/APPTIT_SPEC_v0.80_EN.md#rf-032--whole-package-moved-to-the-kitchen) · [SP3-05](../../../plans/sprints/APPTIT_SPRINTS_01-04_v1.0_EN.md#sp3-05--transfer-a-bag-while-preserving-site-total) · [First-slice contracts](../../architecture/contracts/first-slice.md) · [ADR-0002](../../architecture/adr/0002-data-and-transactions.md)
- The coordinator checked the Kitchen `RuntimeFixture` model, its sole migration, the service readiness read, and the Gateway schema exposing `runtimeStatus`. The inspected persistence and entry points provide no implementation evidence for the SP3-01 ledger, SP3-04 scoped view, or transfer. Product and operational owners still need to decide opening-count coverage and frequency, site eligibility, and deficit reconciliation. The cook withdrawal path has its own AP-026, AP-027, and AP-071 prerequisites. [Kitchen schema](../../../services/kitchen/prisma/schema.prisma) · [Fixture migration](../../../services/kitchen/prisma/migrations/202611040001_runtime_fixture/migration.sql) · [Kitchen service](../../../services/kitchen/src/main.ts) · [Gateway schema](../../../apps/gateway-api/src/main.ts) · [ADR-0002](../../architecture/adr/0002-data-and-transactions.md)
- **Product status BLOCKED.** The missing dependencies and unresolved operating decisions block affected implementation and readiness. A future candidate needs independent QG-06 evidence for conservation, remainder, replay, and contention, QG-05 defensive evidence for authorized actor and site scope, and QG-09 code review. No candidate or product runtime check was in this exercise. [Stock transfer route](agent-routing-matrix.md#sp3-05-stock-transfer)

### CI-PROMOTION-EVIDENCE

- Governance requires a successful `push` run for the exact `dev` head and passing checks on the same-repository `dev` → `main` promotion PR. The checked-in workflow has a `main` push trigger, an unfiltered `pull_request` trigger, and the `foundation` job. The inspected checkout has no `dev` push trigger, `branch-policy` job, `git:setup` script, or branch workflow guide. [Branch governance](../../../AGENTS.md#development-workflow) · [CI workflow](../../../.github/workflows/ci.yml) · [Package scripts](../../../package.json)
- **Product status BLOCKED for promotion.** The required evidence is a successful workflow run with event `push`, ref `dev`, head SHA matching the intended promotion revision, successful required jobs, and passing promotion PR checks. Branch protections, rulesets, required-check names and enforcement, and actual local hook installation require separate authorized verification. The independent reviewer recorded `CI-REVIEW-01` as a high-severity promotion finding. A separate verified CI source could supply the evidence. No remote state or approval was checked in this exercise. [CI promotion route](agent-routing-matrix.md#ci-promotion-evidence)

### FORECAST-SCOPE

- RF-13.1 approves assisted forecasting for the later MVP. ADR-0004 disables the forecast model for the first slice, and the Sprint 4 planning simulation excludes it. The assessment stops implementation at the delivery-scope decision. Data planning requires an authorized aggregate export, site and period, reviewed mappings and units, cancellation handling, and history coverage and provenance. The approved MVP file input is CSV/Excel, with the direct API deferred. [RF-13.1](../../../plans/APPTIT_SPEC_v0.80_EN.md#rf-131--innovorder-and-mvp-sales-input) · [ADR-0004](../../architecture/adr/0004-adapters-evidence-and-recovery.md) · [Sprint scope](../../../plans/sprints/APPTIT_SPRINTS_01-04_v1.0_EN.md)
- **Product status BLOCKED for implementation in this slice.** A later authorized package needs sufficient data and a chronological, versioned evaluation against simple baselines and chef planning, comparing error, bias, and coverage. Sparse history can support a clearly marked indicative average where comparable observations exist. Insufficient history or model failure leaves manual planning available. Changed planned quantities require explicit chef confirmation, renewed after recalculation. Recommendations leave production, reservations, publishing, and orders untouched. The independent assessment highlighted forward leakage across cutoffs, stockout-constrained sales, and unoffered dishes as checks for the future evaluation. No forecast inference or product validation ran. [Forecasting evaluation](../../../plans/APPTIT_SPEC_v0.80_EN.md#112-cold-start-and-evaluation) · [Forecasting route](agent-routing-matrix.md#demand-forecasting)

## Quality gates and remaining work

The harness result and the ORCH-05 completion statuses apply to the assessments. The gates below describe the evidence still needed for the downstream product outcomes. Operational success of the native agent runtime supplies harness readiness evidence only. [ORCH-06 quality gates](../../../.agents/skills/orchestrate/references/quality-gates.md) · [Verification reporting](../../../.agents/skills/orchestrate/references/verification-report.md)

| Downstream outcome | Gate disposition | Evidence or decision needed |
| --- | --- | --- |
| Transfer implementation and live use | QG-01 and QG-08 BLOCKED for affected delivery. QG-03 design evidence is available. Product QG-05, QG-06, and QG-09 remain unverified. | Resolve the operational decisions, complete SP3-01 and SP3-04, implement against the settled contract, then obtain independent quality, code, and defensive review evidence on the candidate. |
| Promotion from `dev` to `main` | QG-07 and QG-08 BLOCKED for promotion. | Resolve the finding in the checked-in trigger or establish another authorized source of equivalent required evidence. Verify the exact-`dev`-SHA push run, promotion PR results, and applicable GitHub settings. Obtain explicit approval before a merge. |
| Forecast delivery | QG-01 and QG-08 BLOCKED for first-slice implementation. Product QG-05, QG-06, and QG-09 remain unverified. | Authorize a later delivery package and its aggregate data. Establish measurable evaluation, assess the candidate independently, and verify fallback and chef controls. |

Conditional agent writes remain unverified. This assessment requested no commit, push, merge, or deployment, so QG-12 did not apply to a product action here.

## Repository integrity

Preflight captured branch `main`, HEAD `16c2f37bc3d3ac7f77537df9ce296b3828853fd2`, the staged index fingerprint `b60db1d6a939adaf3bd0e059d627676623f1ffe0de488347aecf07b37384f60c`, and SHA-256 hashes for all 109 files in the audited worktree. The snapshot included tracked and pre-existing untracked work, including the modified lockfile. Local secrets, ignored build output, and dependency caches were outside the snapshot.

The post-run comparison preserved HEAD, branch, index, and all pre-existing file contents. The report was the sole repository addition. The SHA-256 of `package-lock.json` matched the preflight digest `f15b00a23682c69e336e412bfb96ea2af6519c0ec0e454d95e720dddccb30fc6`. The observed lockfile timestamp matched the baseline. No unexpected path changes were found.

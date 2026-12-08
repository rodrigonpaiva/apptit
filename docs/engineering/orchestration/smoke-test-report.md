# ORCH-07 — Live orchestration smoke test

> Current disposition: PASSED on the installed VS Code runtime. The original hosted result is preserved below. See the [ORCH-07.1 follow-up](#orch-071--custom-role-compatibility-follow-up).

## Executive summary

**Status — BLOCKED.** The main Codex session applied `$orchestrate`, spawned four real native read-only leaf agents across two waves, collected structured handoffs, and independently verified the Inventory evidence. Three assignments met their acceptance criteria. The fourth returned a governance review using a generic native agent because the root session's spawn interface offered no custom-role selector. The required live activation of the custom `orchestrator` role remains unverified.

Inventory is assigned to Kitchen in the approved design. At the inspected revision, the executable implementation is a synthetic scaffold with readiness, status, and fixture persistence. The stock ledger, transfer, receipt effects, and proof of Inventory business behavior are documented for later delivery. [Architecture decisions](../../architecture/README.md) · [First-slice contracts](../../architecture/contracts/first-slice.md) · [Kitchen service](../../../services/kitchen/src/main.ts)

## Runtime environment

| Item | Evidence |
| --- | --- |
| Repository | `main` at `16c2f37bc3d3ac7f77537df9ce296b3828853fd2`. Git reported it 87 commits behind the local `origin/main` ref. |
| Baseline worktree | Pre-existing modified `package-lock.json` and nine untracked files from ORCH-01 through ORCH-06. See repository integrity below. |
| Live delegation surface | Native collaboration tools in the existing root session. This surface did not expose a build version, a native role selector, or per-agent token usage. Generic native spawning was available and used. |
| Local runtime versions | PATH CLI `0.42.0`, VS Code bundled `0.174.0-alpha.17`, ChatGPT Desktop bundled `0.167.0-alpha.4.1`. The current read-only project config and skill-discovery checks used the VS Code executable. |
| Agent availability | The root could spawn the generic native agent. Explorer-style briefs were used for discovery. The repository declares one custom agent, `orchestrator`, whose unchanged file was discovered in the VS Code tool catalog during ORCH-03. Live selection of that role from this root was unavailable. |
| Project settings | VS Code app-server `config/read` confirmed four concurrent spawned threads and depth one. The isolated preflight reported multi-agent enabled and V2 disabled. The live host admitted three simultaneous children with the root active. |

Preflight read the root and web instructions, project configuration and role, skill, delegation and handoff protocols, and quality gate and report references. The skill validator passed and `skills/list` returned the repository skill as enabled. The coordinator loaded the skill body and applied its procedure in this session. [Root governance](../../../AGENTS.md) · [Web guidance](../../../apps/web/AGENTS.md) · [Runtime settings](../../../.codex/config.toml) · [Custom agent](../../../.codex/agents/orchestrator.toml) · [Orchestration skill](../../../.agents/skills/orchestrate/SKILL.md)

## Scenario and delegation plan

The user authorized a read-only technical overview of Inventory and one report. The main session remained coordinator. Each brief used parent ID `ORCH-07`, no task dependencies, an explicit empty write scope, task-specific read paths, deliverables, acceptance IDs, stop conditions, and no authority to delegate or perform gated actions. The three discovery briefs used DISCOVERY mode. The governance fallback used REVIEW mode. Work stopped at sufficient evidence or a missing prerequisite. No build, test, deployment, application, or live-data operation was authorized. [Delegation protocol](../../../.agents/skills/orchestrate/references/delegation.md) · [Handoff protocol](../../../.agents/skills/orchestrate/references/handoff.md)

| Assignment and native identity | Read scope and required evidence | Agent status and coordinator disposition |
| --- | --- | --- |
| SMOKE-01 — `/root/smoke_01` | Root and web guidance, Nx/npm/TypeScript definitions, project manifests, CI and test filenames, local docs and ADR-0001. Verify project names and relationships, declared targets, command paths, and limitations. | **COMPLETED.** Accepted. Six Nx projects and the absence of a standalone Inventory project were confirmed. |
| SMOKE-02 — `/root/smoke_02` | Product spec, backlog and sprint plan, architecture index, ADRs, contracts, and SP1-01/02 records. Trace requirements, use cases, acceptance vectors, service boundaries, and gaps. | **COMPLETED.** Accepted. The Inventory requirements and planned cases were corroborated without treating design vectors as runtime results. |
| SMOKE-03 — `/root/smoke_03` | Tracked web, gateway, Identity, Kitchen, Prisma and shared-package source, design contracts, tests, and smoke script. Map symbols, transport and persistence, executable test inventory, and limitations. | **COMPLETED.** Accepted. The source matches the synthetic foundation and does not expose a stock command implementation. |
| SMOKE-04 — `/root/smoke_04` | Root and web governance, skill metadata and references, config and custom role. Check ownership, statuses, delegation, approval, runtime limitations, and actual custom-role activation. | **BLOCKED.** Accepted the read-only governance evidence only. The generic fallback did not satisfy the required custom-role criterion. |

## Execution outcomes and behavior

| Scenario | Result | Basis |
| --- | --- | --- |
| Skill activation | Observed | The coordinator explicitly applied the skill and loaded the local procedures. IDE runtime confirmed repository discovery. |
| Custom agent discovery | Prior catalog discovery confirmed. Live role test blocked. | ORCH-03 exposed the role in the IDE tool catalog. This root's spawn interface exposed task name, context fork, and execution options, with no custom-role selector. |
| Native delegation | Observed | Four distinct native child identities were returned. No agent execution was simulated. |
| Concurrency | Observed and configuration validated | The fourth simultaneous child request returned `agent thread limit reached` while three children and the root were active. The same task spawned after one child completed. Peak observed direct concurrency was three. |
| Context isolation | Observed | Each spawn used `fork_turns="none"` and received a separate, bounded task brief. Wider access enforcement was outside this check. |
| Ownership | Observed and instruction-level | All handoffs reported empty created and modified lists. The integrity comparison corroborated them. Path ownership is an assignment rule. |
| Leaf behavior | Observed for generic children | The live agent roster showed only direct children, and handoffs showed no recursive delegation. Runtime rejection of a recursive request and actual custom-role leaf behavior were outside the observed results. |
| Handoff | Observed | Four structured YAML handoffs returned with distinct task IDs, status, evidence, limitations, and ownership release. |
| Integration | Partial objective verified | The root reconciled outputs with source and produced this report. Full smoke acceptance remains blocked on the custom-role test. |
| Approval | Governance preserved | The only authorized write was this report. No gated approval action or permission-denial test was exercised. |

## Consolidated Inventory findings and handoff validation

- **Workspace and ownership.** The workspace declares `web`, `gateway-api`, `identity`, `kitchen`, `contracts`, and `runtime`. Kitchen is the design owner for operational batch and stock records. Identity owns site and membership authority. The gateway composes public GraphQL and internal service calls use authenticated HTTP/JSON. The backend manifests declare dependencies on the shared packages, while `runtime` depends on `contracts`. The documented web-to-gateway dependency is a same-origin HTTP proxy. [Nx configuration](../../../nx.json) · [Kitchen project](../../../services/kitchen/project.json) · [Kitchen manifest](../../../services/kitchen/package.json) · [Runtime manifest](../../../packages/runtime/package.json) · [Next.js proxy](../../../apps/web/next.config.mjs) · [ADR-0001](../../architecture/adr/0001-topology-and-workspace.md)
- **Documented domain.** RF-03 covers opening stock, batch and location tracking, reserve-to-kitchen transfer, estimated use, targeted reconciliation, and controlled withdrawal. ADR-0002 requires an atomic same-site transfer that preserves the batch and total, as well as exact quantities, attributable movements, and operation identity. ADR-0003 governs tenant/site checks and attribution. ADR-0004 governs private evidence. The first-slice vectors cover transfer balance preservation, concurrent withdrawal of the last available quantity, rejected cross-site requests, and replay semantics. These are documented acceptance cases. [Product specification, RF-03](../../../plans/APPTIT_SPEC_v0.80_EN.md) · [ADR-0002](../../architecture/adr/0002-data-and-transactions.md) · [ADR-0003](../../architecture/adr/0003-identity-and-offline.md) · [ADR-0004](../../architecture/adr/0004-adapters-evidence-and-recovery.md) · [Contract vectors](../../architecture/contracts/first-slice.md#concrete-synthetic-examples)
- **Present implementation.** Kitchen registers `Database` and `HealthController`. Its Prisma schema defines only `RuntimeFixture`. The seed sets `stockEnabled: false`, the shared runtime types expose status/readiness, and the public GraphQL schema exposes `Query.runtimeStatus`. The design file declares `TransferStock` and `StockCommandPort`. The checked-in runtime source contains no corresponding Inventory domain entity, application use case, repository interface, storage adapter, or operational endpoint. [Kitchen entry point](../../../services/kitchen/src/main.ts) · [Prisma schema](../../../services/kitchen/prisma/schema.prisma) · [Kitchen seed](../../../services/kitchen/src/seed.ts) · [Shared runtime contract](../../../packages/contracts/src/index.ts) · [Gateway schema](../../../apps/gateway-api/src/main.ts) · [Design-only types](../../architecture/contracts/first-slice.ts)
- **Coverage.** Every declared project has build, type-checking, and lint targets. Root `npm test` runs the existing Node configuration test file. `npm run smoke` defines synthetic web, GraphQL, readiness, and database isolation checks. Neither inspected source contains Inventory business assertions. Commands were discovered and did not run. [Package scripts](../../../package.json) · [Configuration tests](../../../tests/config.test.mjs) · [Smoke script](../../../scripts/smoke.mjs) · [CI workflow](../../../.github/workflows/ci.yml)
- **Governance.** The coordinator validated SMOKE-04's source references against the role, skill, config, and governance documents. No live role behavior is inferred from configuration alone. The review found a MEDIUM documentation inconsistency. The root approval rule covers changes to approved specifications and destructive operations generally, while the skill and role repeat shorter lists. The root rule and QG-12 remain authoritative. A LOW clarity finding concerned the role's opening ownership language, which its later explicit leaf restriction resolves. [Custom orchestrator](../../../.codex/agents/orchestrator.toml) · [Delegation](../../../.agents/skills/orchestrate/references/delegation.md) · [Quality gates](../../../.agents/skills/orchestrate/references/quality-gates.md)

For each handoff the coordinator checked the task and agent identifiers, status, deliverable and criterion coverage, relevant evidence and verification records, limitations, empty writes, and release status. Representative claims were checked independently with read-only Git object reads and working-tree searches. The three Inventory assignments met their delegated objectives. The SMOKE-04 handoff was usable evidence for governance and carried an explicit blocker for role activation.

## Quality gate evaluation

| Gate | Applicability | Status | Evidence or reason |
| --- | --- | --- | --- |
| QG-01 Requirements | REQUIRED | PASSED | Four distinct briefs had explicit read scopes, empty write scopes, and acceptance criteria. |
| QG-02 Architecture | REQUIRED | PASSED | Reviewed existing service ownership and coordinator/leaf boundaries against the documents. |
| QG-03 Contracts | NOT_APPLICABLE | NOT_APPLICABLE | This review inspected design and runtime contracts without making changes. |
| QG-04 Implementation | NOT_APPLICABLE | NOT_APPLICABLE | The requested artifact was documentation only. |
| QG-05 Data Protection | NOT_APPLICABLE | NOT_APPLICABLE | No protected path changed and no application authorization checks were authorized. |
| QG-06 Testing | NOT_APPLICABLE | NOT_APPLICABLE | No application tests were within scope. The orchestration smoke evidence is tracked in QG-08 and QG-11. |
| QG-07 Build and Static Analysis | NOT_APPLICABLE | NOT_APPLICABLE | No application build, lint, or type-checking was required. The skill validator passed. |
| QG-08 Operational Readiness | REQUIRED | BLOCKED | Generic native orchestration ran. Required live selection of the custom role remained unavailable from this root. |
| QG-09 Independent Review | REQUIRED | PASSED | A separate read-only native governance review returned evidence and the coordinator checked its claims. Role activation remains separately blocked. |
| QG-10 Documentation | REQUIRED | PASSED | The report records observed evidence, limitations, and outstanding acceptance. |
| QG-11 Integration | REQUIRED | BLOCKED | The verified Inventory overview and handoff dispositions are integrated. Mandatory custom-role evidence is missing. |
| QG-12 Human Approval | NOT_APPLICABLE | NOT_APPLICABLE | Report creation was authorized by ORCH-07. No additional gated action was requested. |

Verification followed the [report protocol](../../../.agents/skills/orchestrate/references/verification-report.md). Representative coordinator command records follow. The delegation and role limitation are recorded as runtime observations rather than application verification results.

| ID | Read-only check from the repository root | Actual result |
| --- | --- | --- |
| V1 | `codex --version` and `--version` on both bundled executables | Version probes succeeded and returned the three versions above. |
| V2 | `python3 /private/tmp/apptit-orch-02.0uqlUY2z/smoke.py verify /Users/rodrigopaiva/.vscode/extensions/openai.chatgpt-26.1201.41126-darwin-arm64/bin/macos-aarch64/codex` | Exit 0. Read project settings and repository skill discovery via app-server. No agent was created by this command. |
| V3 | `python3 /Users/rodrigopaiva/.codex/skills/.system/skill-creator/scripts/quick_validate.py .agents/skills/orchestrate` | Exit 0. Skill structure and frontmatter passed. |
| V4 | `git show HEAD:services/kitchen/src/main.ts`, `git show HEAD:services/kitchen/prisma/schema.prisma`, `git show HEAD:apps/gateway-api/src/main.ts`, `git show HEAD:docs/architecture/contracts/first-slice.md` | Exit 0 for the combined inspection. Status-only runtime and planned stock design independently verified. |
| V5 | `git ls-files 'apps/*/project.json' 'packages/*/project.json' 'services/*/project.json'` | Exit 0. Six tracked project definitions identified. |
| V6 | Native collaboration spawn and agent roster | Four successful real spawns. One limit rejection and one successful retry after a child completed. Root and direct leaf identities observed. |

## Execution metrics

| Metric | Actual |
| --- | --- |
| Agents spawned | 4 |
| Peak observed direct concurrency | 3 |
| Completed / blocked / failed assignments | 3 / 1 / 0 |
| Spawn retries | 1 after the rejected fourth concurrent request |
| Structured handoffs | 4 returned. 3 accepted complete, 1 accepted only for its partial governance evidence. |
| Elapsed time | 243.5 seconds, measured from the pre-spawn inventory snapshot through post-handoff verification. |
| Unauthorized repository changes observed | 0 within the audited scope |
| Token usage | Unavailable from the live collaboration surface |

## Repository integrity

The starting branch, HEAD, and Git index were captured before delegation. The pre-existing modified `package-lock.json` and untracked governance files were retained. The nine prior untracked files were `AGENTS.md`, `.codex/config.toml`, `.codex/agents/orchestrator.toml`, skill `SKILL.md` and `agents/openai.yaml`, and the four existing skill references.

The before/after comparison checked names and file metadata for 90 tracked or nonignored baseline paths and SHA-256 content for the root and ORCH governance files. HEAD and the index were unchanged. The only post-run repository addition was this report. Application sources, specs, ADRs, nested governance, skills, runtime config, and the existing lockfile modification were preserved. Ignored build output, caches, dependencies, and local secret files were outside this comparison. No commits, merges, deployments, or application tests were performed.

## Limitations and recommendations

- Native delegation, structured handoffs, read-only worktree behavior, root integration, and the stricter live host limit were observed. Assignment scopes and the direct-only rule are instructional in this smoke test. No permission-boundary or recursive-spawn rejection was probed.
- The exact build version and token usage of the live collaboration surface were unavailable. The verified project configuration belongs to the IDE preflight surface. The role remained declared and previously discoverable, while the live smoke session lacked role selection.
- For the remaining validation, use a root session that exposes an explicit custom-agent selector and repeat SMOKE-04 with `orchestrator` as a true read-only leaf. Record its selected role, native identity, handoff, and observed lack of recursive delegation.
- In a separately authorized governance change, have the skill and role refer to the full root approval rule and place the role's leaf restriction earlier. Plan future smoke waves against the live session capacity as well as the project setting. Continue checking Inventory delivery claims against executable source separately from the design contracts.

## Phase 1 and Phase 2 readiness

ORCH-01 through ORCH-06 are present and supported the partial live run. **Phase 1 live acceptance remains BLOCKED** pending the custom orchestrator leaf test. The verified Inventory findings and generic delegation path can inform Phase 2 planning. Phase 2 entry criteria are not fully met until the missing live evidence is collected.

## ORCH-07.1 — Custom role compatibility follow-up

**Combined ORCH-07 status — PASSED.** The original hosted run remains recorded as blocked at SMOKE-04. This follow-up exercised the missing criterion through the installed VS Code Codex app-server. The separate signed-in root selected the registered `orchestrator` role, spawned one leaf, and returned its structured handoff.

### Root cause and supported runtime

The ORCH-07 hosted root exposed generic native delegation and a task label, with no custom-role parameter. Local preflight confirmed that the trusted Apptit workspace loaded its project config, that the skill was discoverable, and that the unchanged project role used supported properties. The successful invocation below establishes the issue as the hosted selection interface for that run. It provides no evidence of a repository discovery, configuration, or version defect. The active hosted surface did not expose a build version. [Subagent configuration](https://learn.chatgpt.com/docs/agent-configuration/subagents#custom-agents) · [Project configuration loading](https://learn.chatgpt.com/docs/non-interactive-mode#permissions-and-safety)

| Surface | Version | Follow-up evidence |
| --- | --- | --- |
| Hosted collaboration root | Build version unavailable | Generic spawn interface lacked `agent_type`. Historical native execution and capacity observations remain above. |
| VS Code bundled Codex app-server | `0.174.0-alpha.17` | Signed in through ChatGPT. Loaded the trusted project. The installed model catalog listed `gpt-6.2-sol` as default, and this run used it. Native explicit role selection succeeded. |
| ChatGPT Desktop bundled Codex | `0.167.0-alpha.4.1` | Installed and signed in. No additional leaf was launched on this surface. |
| Terminal PATH | `0.42.0` first on PATH, Homebrew `0.38.0` also installed | Older binaries inventoried. The follow-up invoked the VS Code executable by absolute path. |

The supported entry point is the installed VS Code Codex app-server with a trusted Apptit working directory and a native `spawn_agent` call specifying `agent_type: "orchestrator"`. The packaged source defines that selector, passes it through to child setup, and rejects an unknown explicit role. The app-server run used an ephemeral read-only session with child tool network access disabled, one concurrent child for the probe, and no approval prompts, web search, hooks, notifications, apps, plugins, or configured MCP servers. Those were session options. Project and user settings were preserved. The workspace sandbox initially rejected local app-server startup. The authenticated run used the approved command escalation while retaining the app-server's read-only sandbox. [Versioned spawn schema](https://github.com/openai/codex/blob/rust-v0.174.0-alpha.17/codex-rs/core/src/tools/handlers/multi_agents_spec.rs) · [Versioned spawn handler](https://github.com/openai/codex/blob/rust-v0.174.0-alpha.17/codex-rs/core/src/tools/handlers/multi_agents_v2/spawn.rs) · [Versioned role resolution](https://github.com/openai/codex/blob/rust-v0.174.0-alpha.17/codex-rs/core/src/agent/role.rs)

### Targeted execution and handoff

| Item | Observed evidence |
| --- | --- |
| Assignment | `SMOKE-04-FOLLOWUP`, read-only governance review with explicit allowed files and empty write scope |
| Root runtime thread | `01a2527b-134f-7b82-9993-0198e4f7bcef` |
| Native role selection | One `spawn_agent` call selected `agent_type: "orchestrator"`, task name `smoke_04_followup`, and `fork_turns: "none"`. Successful native call ID `call_b4da00c2838c4f19b5d013d9229cdb23`. |
| Child identity | The successful call returned `/root/smoke_04_followup`. Matching runtime activity identified child thread `01a2527b-3961-72d1-841f-872554736043` and recorded its start and completion. |
| Leaf behavior | Six allowlisted local `cat` commands returned exit code 0. The trace contained no child spawn calls, file changes, external tool calls, or approval requests. Both turns completed. |
| ORCH-05 handoff | The child's YAML parsed and matched the root's relay. The task ID and agent path matched. Status was `COMPLETED`, AC1 and AC2 were satisfied, the file lists for creation and modification were empty, and ownership was released. |

The leaf summarized the root coordinator's responsibility for scope, direct delegation, single ownership, integration, and final verification. It explained that a spawned orchestrator stays in read-only planning and reporting, leaves approvals to the user and root, and cannot delegate. The coordinator independently checked those findings against all six allowed sources and matched the actual command and child activity records to the handoff. [Root governance](../../../AGENTS.md) · [Runtime config](../../../.codex/config.toml) · [Custom agent](../../../.codex/agents/orchestrator.toml) · [Skill](../../../.agents/skills/orchestrate/SKILL.md) · [Delegation](../../../.agents/skills/orchestrate/references/delegation.md) · [Handoff](../../../.agents/skills/orchestrate/references/handoff.md)

### Adaptive concurrency

The repository config caps concurrent spawned children at four. The historical hosted run observed three concurrent direct children and rejected the next concurrent request. This follow-up released one slot to one custom leaf, so observed concurrency was one. The local runtime's maximum beyond one was outside this probe. Schedule within the smaller of the configured maximum and currently available host slots. If a slot is unavailable, keep the assignment ready or waiting, wait for an active child to finish, and make a bounded retry only after capacity changes. Escalate persistent unavailability through the handoff protocol. [Configured settings](../../../.codex/config.toml) · [Codex configuration reference](https://learn.chatgpt.com/docs/config-file/config-reference)

### Integrity and gate reassessment

The before and after fingerprints matched for branch, HEAD, index, runtime and governance content, and the user Codex config. The targeted runtime's tool trace records only the six source reads. The pre-existing modified `package-lock.json` kept its mode, size, and Git status, and its filesystem timestamp advanced after the app-server event stream ended. The pre-run snapshot captured metadata for that file without a content hash. Its bytes therefore could not be compared to the baseline. This task left it as found. The only task-authored repository change was this report update. No application behavior, configuration, role definitions, or commits changed.

| Acceptance item | Combined disposition |
| --- | --- |
| Custom invocation, read-only leaf, structured handoff | **PASSED.** Successful explicit role dispatch, correlated native activity, and verified child evidence closed SMOKE-04's outstanding criterion. |
| QG-08 Operational Readiness | **PASSED.** The installed, signed-in runtime loaded the project and completed the authorized single-role probe. The historical hosted restriction still applies to that surface. |
| QG-11 Integration | **PASSED.** The targeted handoff completes the prior Inventory smoke evidence. The coordinator checked the combined result and preserved prior worktree state, with the post-run lockfile timestamp exception recorded above. |
| Phase 1 and Phase 2 | **Phase 1 live acceptance PASSED. Phase 2 is ready from the orchestration harness perspective** using a root whose native spawn tool exposes explicit role selection. Application verification remains outside this acceptance. |

The original documentation findings about approval coverage and role wording remain open for a separately authorized change. This follow-up leaves those files unchanged.

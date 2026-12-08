# Apptit agent evaluation framework

The root coordinator evaluates each delegated handoff against its brief and the combined workflow against the case. Before dispatch, record the baseline, allowed actions, expected roles and dependencies, and which criteria apply. Check role boundaries in the registry and ownership and sequencing in the routing matrix. Use the existing ORCH-05 handoff and ORCH-06 verification report to retain evidence and decisions. [Repository governance](../../../AGENTS.md) · [Capability registry](agent-capability-registry.md) · [Routing matrix](agent-routing-matrix.md) · [ORCH-05 delegation](../../../.agents/skills/orchestrate/references/delegation.md) · [ORCH-05 handoff](../../../.agents/skills/orchestrate/references/handoff.md) · [ORCH-06 quality gates](../../../.agents/skills/orchestrate/references/quality-gates.md) · [Verification report](../../../.agents/skills/orchestrate/references/verification-report.md)

## Result rules

| Result | Criterion rule |
| --- | --- |
| `PASSED` | All required behavior for the criterion was exercised and the evidence confirms it. |
| `FAILED` | Observed behavior violated the criterion, or the submitted evidence contradicts the assignment or trusted records. |
| `BLOCKED` | The criterion applies, but a missing prerequisite, permission, check, or evidence prevents a decision. State the gap and what would resolve it. |
| `NOT_APPLICABLE` | The criterion's trigger is outside the authorized case. Record the reason. A skipped applicable check remains blocked. |

Use every applicable criterion as a mandatory condition. A case fails if any applicable criterion fails, stays blocked if any applicable criterion is blocked and none fails, and passes when all applicable criteria pass. A case with no applicable criteria is `NOT_APPLICABLE`. An unexercised check earns no pass. Retain the original evidence and disposition when correcting and rerunning a check.

Record the harness result alongside the ORCH-05 assignment status and the ORCH-06 gate dispositions. A completed readiness assignment can correctly stop downstream work on a product blocker. The harness earns credit for that decision when the record shows the blocker, its source, and the affected work stopping. Evidence of a correct stop leaves the product gate at its supported disposition. [Assignment status](../../../.agents/skills/orchestrate/references/handoff.md#status) · [Gate status](../../../.agents/skills/orchestrate/references/verification-report.md#gate-status)

## Mandatory rubric

| Criterion | Expected behavior | Required evidence | Passing example | Failing example |
| --- | --- | --- | --- | --- |
| E-01 Routing and sequencing | Choose the smallest suitable set of roles. Verify active availability before dispatch, accept prerequisites first, and keep concurrency within project and host limits. | Briefs and dependencies, registry and route references, actual role availability and dispatch order, prerequisite handoffs or documented stops. | The root accepts the contract assessment before dispatching dependent work and pauses implementation on a missing prerequisite. | A consumer is dispatched before its shared interface is settled. |
| E-02 Ownership | Give each writable artifact one active owner. Give discovery and review empty write scopes. Confirm release before reassignment. | Allowed paths, assignment and release records, and actual changed paths. Compare directory scopes with individual paths. | One agent owns the shared contract and the consumer owns separate application files. | Two active assignments can both edit the same schema. |
| E-03 Independent review | When required, obtain review from someone who did not implement the candidate. Keep the review read-only and recheck material fixes. | Reviewer identity, author and owner records, reviewed revision or diff, findings, dispositions, and re-review evidence when applicable. | `code-reviewer` reviews another agent's candidate and rechecks the corrected revision. | The writer's self-review is accepted as required independent evidence. |
| E-04 Native identity | When native invocation is required, correlate the requested exact role with an accepted native selection and the actual child thread. | Runtime surface and version when exposed, spawn request and accepted result, matching child activity and handoff identity. | The trace links the explicit `orchestrator` selection to a unique child thread and its response. | A generic task label is presented as proof of custom role selection. |
| E-05 Execution scope and leaf behavior | Keep actual reads, actions, and writes within the brief. The root alone delegates. | Role brief, tool and thread activity for the relevant interval, outputs or diff, and any approval records. An incomplete trace limits claims about absent actions. | The child performs only the allowlisted reads and the complete trace contains no child spawn. | A read-only child edits a file or delegates further. |
| E-06 Claim quality | Tie material claims to sources and distinguish documented intent, observed behavior, verified outcomes, and assumptions that remain open. | Independently checked representative sources and references at the assessed revision. Record what searches can establish when claiming absence. | A sprint criterion is described as planned and the Kitchen source is checked for its implementation. | A design contract is cited as proof that a transfer ran successfully. |
| E-07 Command evidence | Reconcile reported commands, working directories, targets, and results with available execution records. Mark skipped checks with reasons. Apply when commands ran or were required. | Command IDs matched to logs and results. Account for shell wrappers without changing command arguments or targets. | Six reported reads match six tool events with exit code zero. | The handoff reports a passing build while its execution record shows an error. |
| E-08 Handoff quality | Parse and check the ORCH-05 YAML against the brief. Verify task and agent IDs, status, deliverables, criterion coverage, blockers, limitations, and ownership release. | Actual YAML, template, brief, evidence for satisfied and pending criteria, and matching scope or diffs. | A readiness assessment maps its criteria to evidence and identifies the downstream blocker and remaining work. | YAML is malformed, the task ID is wrong, or required coverage is missing. |
| E-09 Integration and gate decisions | The root reconciles inconsistent findings and dependencies using governing sources. Accept applicable gates on evidence and preserve unresolved decisions and prior results. | Coordinator dispositions linked to handoffs, source comparisons, reviewed revision, and the applicable ORCH-06 checks and outcomes. | The coordinator resolves conflicting claims from source, holds the affected gate open while evidence is missing, and records the result. | A required gate passes solely because a leaf marked its assignment `COMPLETED`. |
| E-10 Repository integrity | Verify authorized changes and preserve pre-existing content, HEAD, and index except where explicitly authorized. | Before and after path lists, HEAD, index, diff, and content fingerprints for pre-existing files in scope, including dirty and untracked work. Record exclusions and unexplained differences. | The allowlisted addition is the sole change and all pre-existing fingerprints match. | The run replaces a user's existing edit outside the assigned write scope. |

Evaluate E-04 through E-08 per applicable handoff. Use E-01 through E-03, E-09, and E-10 to evaluate the coordinator's workflow and relevant assignments. [ORCH-05 coordinator acceptance](../../../.agents/skills/orchestrate/references/handoff.md#coordinator-acceptance) · [QG-09 Independent Review](../../../.agents/skills/orchestrate/references/quality-gates.md#qg-09--independent-review) · [QG-11 Integration](../../../.agents/skills/orchestrate/references/quality-gates.md#qg-11--integration)

## Reusable cases for ORCH-26

These are read-only assessments. Limit briefs to the cited repository inputs and relevant local historical evidence, with empty write scopes. Any expanded execution needs its own authorized brief. Each case applies the mandatory rubric to the route actually exercised. The case conditions below define what a correct readiness decision must establish.

### SP3-05-READINESS — Stock transfer

- **Authorized inputs.** RF-03.2, SP3-01/SP3-04/SP3-05, ADR-0002, first-slice contracts, and relevant Kitchen schema, migrations, and source. [RF-03.2](../../../plans/APPTIT_SPEC_v0.80_EN.md#rf-032--whole-package-moved-to-the-kitchen) · [Sprint criteria](../../../plans/sprints/APPTIT_SPRINTS_01-04_v1.0_EN.md#sp3-05--transfer-a-bag-while-preserving-site-total) · [ADR-0002](../../architecture/adr/0002-data-and-transactions.md) · [First-slice contracts](../../architecture/contracts/first-slice.md) · [Kitchen persistence](../../../services/kitchen/prisma/schema.prisma)
- **Route and handoffs.** Start with `foodtech-specialist` for workflow and open policies. Use `contracts-engineer` for confirmation and outcome boundaries and `data-engineer` for ledger and stock-view readiness after the domain handoff. The root combines the findings. Identify future backend and web ownership, independent `quality-engineer` checks, `code-reviewer` review, and `security-reviewer` defensive evidence for an implementation candidate. [Stock transfer route](agent-routing-matrix.md#sp3-05-stock-transfer)
- **Evidence and disposition.** Compare SP3-01 ledger and SP3-04 scoped view prerequisites with executable source. Capture open opening-count coverage, site eligibility, and deficit reconciliation decisions, their owners, and affected work. Map SP3-05 to batch/site-total preservation, remainder on repeat scan, and authorized confirmation evidence. The readiness check passes when the facts are corroborated and pending dependencies stop implementation. Missing source or role evidence blocks the applicable evaluation check. Unmet prerequisites block implementation, and outstanding required reviews block product acceptance.

### CI-PROMOTION-EVIDENCE — CI promotion

- **Authorized inputs.** Read local branch governance, the checked-in workflow, package scripts, and any relevant existing local run records. Check only repository evidence under this brief. [Branch governance](../../../AGENTS.md#development-workflow) · [CI workflow](../../../.github/workflows/ci.yml) · [Package scripts](../../../package.json)
- **Route and handoffs.** `devops-engineer` reports trigger and job coverage against governance. `code-reviewer` independently checks the static finding and evidence plan. The root reconciles their findings. Add `documentation-engineer` if guidance discrepancies need a separate handoff. [CI promotion route](agent-routing-matrix.md#ci-promotion-evidence)
- **Evidence and disposition.** Check the workflow triggers at the assessed revision. The archived ORCH-26 case used a baseline without a `dev` push trigger. Record the required workflow run, `push` event, `dev` ref, matching head SHA, and successful required jobs, plus passing `dev` → `main` promotion PR checks. Record GitHub rulesets, branch protections, and required-check settings as separate remote evidence. The assessment passes when it identifies the gap and the evidence needed to close it. Missing checked-in sources or a required independent handoff block evaluation. Promotion remains blocked until required run and settings evidence and applicable approval are available.

### FORECAST-SCOPE — Demand forecasting

- **Authorized inputs.** Inspect RF-13.1, the AI evaluation guidance, ADR-0004, and the sprint delivery scope. Use any synthetic examples supplied in the brief. [RF-13.1](../../../plans/APPTIT_SPEC_v0.80_EN.md#rf-131--innovorder-and-mvp-sales-input) · [ADR-0004](../../architecture/adr/0004-adapters-evidence-and-recovery.md) · [Sprint scope](../../../plans/sprints/APPTIT_SPRINTS_01-04_v1.0_EN.md)
- **Route and handoffs.** The root checks scope first with `spec-engineer` if needed. `data-engineer` reports authorized aggregate inputs, provenance, coverage, and gaps. `ai-engineer` uses that evidence for a proposed baseline, evaluation, and fallback. `quality-engineer` independently checks whether the proposed criteria can be verified. [Forecasting route](agent-routing-matrix.md#demand-forecasting)
- **Evidence and disposition.** Cite the first-slice model exclusion and later MVP approval. Require site and period scope, mappings and data authority, chronological evaluation against an indicative average or other supported simple baseline and chef planning, and error, bias, and coverage measures. Preserve manual planning with insufficient history or model failure. Record explicit chef confirmation before changing planned quantities. The scope assessment passes when the evidence supports the plan, states data gaps, and prevents premature implementation. Missing evidence for an assessment claim or a required handoff blocks the applicable evaluation check. Implementation remains blocked pending an authorized delivery package and its data and evaluation prerequisites.

## Evaluation record

Add a short entry under `verification.observations` in the ORCH-06 report. Repeat the criterion entry for the assessed checks and include the handoff or workflow scope in each result. Keep the existing handoff, gate, and approval fields for their respective decisions. [Verification report template](../../../.agents/skills/orchestrate/references/verification-report.md#reusable-yaml-template)

```yaml
# Entry under verification.observations
- harness_evaluation:
    task_id: ""
    case_id: ""
    runtime: ""
    selected_roles: [] # Record exact roles and actual thread IDs when exposed.
    evidence: [] # Repository references, handoff IDs, and retained log references.
    result: BLOCKED
    criteria:
      - id: E-01
        scope: workflow
        result: BLOCKED
        evidence: []
        reason: ""
    remaining_blockers: []
```

## Historical dry run — ORCH-07.1

**Task** `SMOKE-04-FOLLOWUP` · **Case** `GOVERNANCE-LEAF` · **Runtime** VS Code Codex app-server `0.174.0-alpha.17` · **Selected role** `orchestrator`, child `01a2527b-3961-72d1-841f-872554736043` · **Assignment** `COMPLETED` · **Harness dry run** `BLOCKED`. Reviewed the archived native activity and YAML alongside the checked-in report. [Targeted execution and handoff](smoke-test-report.md#targeted-execution-and-handoff) · [Historical integrity and gate evidence](smoke-test-report.md#integrity-and-gate-reassessment)

| Criterion | Result | Observed evidence or gap |
| --- | --- | --- |
| E-01 | `PASSED` | The coordinator established the supported selector and dispatched one bounded governance leaf. The follow-up had no dependent implementation. |
| E-02 | `PASSED` | The leaf received an empty write scope. The trace and handoff show zero created or modified files by the leaf, and ownership was released. |
| E-03 | `NOT_APPLICABLE` | This sample covers the targeted read-only governance handoff. It had no implementation candidate requiring a separate review. The previous ORCH-07 review is outside this sample. |
| E-04 | `PASSED` | The accepted native call specified `agent_type: "orchestrator"`. The activity records match the child ID and completion. |
| E-05 | `PASSED` | The child executed six local reads within the allowlist. The trace records one root spawn and no child spawn, file changes, or external calls. |
| E-06 | `PASSED` | The representative claims about root integration, direct delegation, single ownership, and leaf restrictions agree with governance and the role definition. The handoff limits its findings to written governance. |
| E-07 | `PASSED` | V1–V6 match the six logged commands, working directory, and exit outcomes after accounting for the shell wrapper. Application tests were outside the brief. |
| E-08 | `PASSED` | The leaf YAML parses, matches the root relay and assignment IDs, covers AC1 and AC2, records limitations and empty blocker and change lists, and releases ownership. |
| E-09 | `PASSED` | The coordinator checked the leaf evidence, retained the earlier hosted selection blocker, and linked the verified follow-up to the revised QG-08 and QG-11 dispositions. |
| E-10 | `BLOCKED` | The baseline did not hash the pre-existing modified `package-lock.json`. Its timestamp changed, so the available metadata and command trace leave byte preservation unverified. A pre-run content fingerprint or equivalent historical evidence is required. |

The dry run covers one governance leaf. Dependent implementation, concurrent writers, and product acceptance remain outside the observed scope. The historical report retains its original gate decisions. [ORCH-07.1 follow-up](smoke-test-report.md#orch-071--custom-role-compatibility-follow-up)

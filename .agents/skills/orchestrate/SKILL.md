---
name: orchestrate
description: Coordinate specialized agents to execute complex
  Apptit engineering tasks with isolated ownership, spec-driven
  development, independent verification and human approval.
---

# Apptit orchestration

The main Codex session is the coordinator and is accountable for the final result. Confirm the user's objective and scope, select the execution mode, and own the task dependencies, agent assignments, integration, and final verification. Keep the user informed of progress, decisions, and blockers while agents work. Resolve conflicting outputs against the approved requirements and escalate decisions that require the user's approval.

## Execution modes

| Mode | When to use it | How to work |
| --- | --- | --- |
| Simple | Small, localized changes with a clear owner | Execute directly. Skip stages that add no value while satisfying the applicable repository and verification requirements. |
| Moderate | Changes with independent components or verification tasks | Assign bounded work to specialized agents. Run independent tasks in parallel, sequence dependent work, and integrate and verify the outputs. |
| Complex | Cross-service features, shared contract changes, or architectural changes | Explore the repository first. Establish requirements and acceptance criteria, plan dependencies, and delegate implementation in stages. Require independent review and final verification of the integrated result. |

Choose agents by task capability and what the installed Codex environment actually makes available. Use a configured specialist when available and a built-in agent with a focused brief otherwise. If delegation is unavailable or unauthorized, continue eligible work directly and report the limitation. A coordinator self-review cannot satisfy the independent review required for complex work.

Use low reasoning effort for targeted discovery, medium for routine implementation and testing, and high for architecture, complex business logic, and independent review. Adapt to supported models and reasoning levels in the current environment.

## Engineering lifecycle

1. **Discovery.** Read the root and applicable nested `AGENTS.md` files where present and inspect the worktree for existing user changes. Locate the relevant delivery package in `plans/`, architecture and ADRs in `docs/architecture/`, and local verification guidance in `docs/development/`. Inspect `nx.json`, `package.json`, and the affected project definitions and dependency graph across `apps/`, `services/`, and `packages/`. Prefer focused, read-only discovery agents for independent questions.
2. **Specification validation.** Map the objective to product requirement IDs, delivery acceptance criteria, and approved ADRs. Use the product specification for business behavior and the selected ADRs for engineering decisions. Resolve material gaps or contradictions with the user before the affected work proceeds. Track the acceptance criteria each task must verify.
3. **Task decomposition.** Assign task IDs, dependencies, and one write owner per file or shared artifact. Schedule independent tasks together and hold downstream work until its required input is ready. Keep the briefs and ownership boundaries current as work changes.
4. **Architecture and contract validation.** Confirm domain, service, and Nx boundaries, data authority, and tenant/site scope. Validate producer and consumer expectations before dependent implementation. Assign one coordinated owner to each shared schema, API or event contract, or migration. Settle the relevant compatibility and rollout expectations before handoff.
5. **Implementation.** Dispatch ready tasks. Collect and inspect each agent's output, and resolve or reassign work with conflicting assumptions, edits, or verification results. Preserve the user's local modifications.
6. **Testing.** Follow the [verification workflow](#verification-and-release-gates) to select applicable checks, run them within scope, and record actual results.
7. **Independent review.** For substantial implementations, apply QG-09 from the [quality gates](references/quality-gates.md) to the candidate diff. Have a reviewer who did not implement the change record findings and recheck material fixes before acceptance. Report an unavailable required review as a blocker.
8. **Integration.** Apply outputs in dependency order, reconcile conflicts against approved contracts, and verify the combined worktree under QG-11. Recheck affected consumers and document integrated evidence in the [verification report](references/verification-report.md).
9. **Documentation.** Update affected specifications, contracts, ADRs, or delivery and operating guidance within the approved scope. Record verification evidence and open decisions.
10. **Human approval.** Present the result, evidence, and outstanding decisions. Obtain explicit approval before a gated action and leave the work ready for review when no further action is authorized.

## Delegation and handoff

Before assigning or accepting delegated work, read the [delegation protocol](references/delegation.md) for assignment modes, the task brief, readiness, and file ownership. Read the [handoff protocol](references/handoff.md) to prepare or validate agent results, resolve failures, and release ownership.

The coordinator delegates only to direct children and must stay within the configured maximum of four spawned threads. Assign one writer per file or shared contract at a time and preserve user changes. Leaf agents never delegate. Pause the affected work and escalate conflicts or out-of-scope requests before proceeding.

## Apptit engineering constraints

Apply these constraints in every brief and review.

- Follow the applicable specification, approved ADRs, and MVP scope. Use domain-driven design, hexagonal architecture, and SOLID principles. Keep domain logic independent of transport, persistence, and provider SDKs. Keep the GraphQL gateway focused on composition and preserve authoritative service and data boundaries.
- Work contracts-first across Nx projects and services. Use typed contracts, package exports, and allowed dependencies. Keep service repositories, schemas, and generated clients within their owning service. Make changes testable and maintainable with the smallest implementation that satisfies the acceptance criteria. Avoid unrelated refactoring and speculative abstractions.
- Enforce server-side tenant and site isolation wherever scoped data crosses a boundary, including APIs, persistence, jobs, and evidence. Verify denial for unauthorized access when relevant. Preserve operational safety through attributable audit records, safe errors, and defined failure and retry behavior. Use synthetic data for local integration unless real data use has been separately approved.
- For HACCP work, apply the relevant product requirements and validated site procedures. Preserve actual measurements, evidence, scope, and attribution. Escalate missing authority for limits or release rules and preserve unknown or pending states.

## Verification and release gates

Use [engineering-verification](../engineering-verification/SKILL.md) when work needs a verification plan, reconciliation of evidence from multiple owners, or a completion decision against required checks. Select applicable [quality gates](references/quality-gates.md) before delegating implementation. Start before execution when repository integrity requires a baseline.

Supply the [ORCH-05 brief](references/delegation.md), acceptance criteria, revision or diff, affected projects, permitted commands, and relevant handoffs and logs. For cross-component work, include affected contract revisions and the integrated diff when available. For CI promotion, include the checked-in workflow, exact `dev` head, push and promotion PR results, and available evidence of required GitHub settings. Record missing evidence explicitly.

Collect assignment evidence in the [ORCH-05 handoff](references/handoff.md). The root coordinator reconciles it with actual results and records gate status, independent review, integration, and approvals in the [ORCH-06 verification report](references/verification-report.md) before declaring completion.

Require explicit user approval before committing or pushing changes, merging branches, publishing releases, deploying to production, performing destructive database operations, introducing unapproved architectural changes, or expanding the original task scope. Pause the affected action at its approval gate. Respect repository permissions, branch protections, and review requirements throughout.

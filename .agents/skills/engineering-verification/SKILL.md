---
name: engineering-verification
description: Verify Apptit engineering work when a task requires selecting checks, validating an agent handoff, reconciling command evidence, or confirming repository integrity.
---

# Engineering verification

Start with the approved brief, acceptance criteria, reviewed revision or diff, and authorized scope. Use [repository governance](../../../AGENTS.md) for boundaries, [ORCH-05](../orchestrate/references/handoff.md) for handoffs, and [ORCH-06](../orchestrate/references/quality-gates.md) for gate applicability. The coordinator accepts the integrated result and makes final gate decisions.

1. **Select evidence for each criterion.** Identify the applicable gates and the smallest set of checks that can establish the expected behavior. Discover commands, actual project targets, and prerequisites from the [package scripts](../../../package.json), [Nx configuration](../../../nx.json), affected project definitions, [CI workflows](../../../.github/workflows/), and [local development guide](../../../docs/development/local-development.md). Follow [ORCH-06 command selection](../orchestrate/references/quality-gates.md#command-selection) for targeted and affected runs. Keep each check within the assignment's permissions and environment.

2. **Capture a baseline when integrity is required.** Before the work being verified, record Git HEAD, the index, and the worktree path and status inventory. Hash the contents of relevant existing files, including pre-existing modified and untracked files within scope. Include the lockfile when its preservation is part of the task. Record the comparison scope and any exclusions.

3. **Record what was checked.** Give each executed command an ID, exact invocation, working directory, target, exit status, and outcome with supporting output or a redacted reference. Map it to the relevant criterion and gate. Record static findings as observations with source paths. Mark proposed, skipped, and blocked checks with their reasons and whether they were required.

4. **Reconcile the handoff.** Check task and agent IDs, criteria coverage, pending work, and ownership release against the brief. Compare reported commands, working directories, exit statuses, and outcomes with runtime logs. Account for shell wrappers and compound commands while preserving arguments, order, and any steps that never ran. Independently check representative claims against repository sources at the assessed revision. Keep the original handoff and log intact. Record each discrepancy and its source, then request corrected evidence or report the gap.

5. **Compare the final state.** Check HEAD, the index, the worktree inventory, and scoped file hashes against the baseline. Matching hashes establish unchanged content for those files when timestamps differ. Record timestamp-only observations separately and report unexpected path, mode, or content differences through [ORCH-05 escalation](../orchestrate/references/handoff.md#failure-and-escalation). Leave a historical byte comparison unverified when its baseline hash is missing.

6. **Return evidence in the existing formats.** Use the [ORCH-05 handoff template and assignment statuses](../orchestrate/references/handoff.md) and the [ORCH-06 verification report and gate statuses](../orchestrate/references/verification-report.md). Preserve failed results and record unresolved required checks with their impact. A completed evidence-gathering assignment can leave a product gate open.

# Handoff protocol

Return one handoff for each [delegated assignment](delegation.md), including blocked and failed attempts. Use the assignment's task ID, assigned agent, and criterion IDs so the coordinator can trace the evidence. Report only relevant information and omit secrets and sensitive data.

## Status

| Status | Meaning |
| --- | --- |
| `COMPLETED` | The assigned deliverables are finished, the agent-level acceptance criteria are met, and required agent-level verification has passed. |
| `BLOCKED` | Continuation requires a missing dependency, requirement, permission, or authorized decision. Record the needed input and its impact. |
| `FAILED` | The attempt could not complete within the authorized scope. Record the failure and any partially completed work. |

These statuses describe the delegated assignment. The coordinator owns the final task state and verifies the integrated feature separately. A reviewer can complete an assignment by delivering evidenced findings even when those findings block feature acceptance.

## Reusable YAML template

Set `status` to one of the values above. Use empty lists for inapplicable categories. Record repository-relative paths for inspected, created, or modified files. For every executed command, record its ID, exact command, and working directory. Link each outcome to that ID with the exit status or observed result and supporting evidence. Record skipped checks with their reasons and whether they were required. Put non-command observations with their evidence under `observations`. Keep outstanding criteria visible under `pending`.

```yaml
task_id: ""
agent: ""
status: null
summary: ""
deliverables: []
changes:
  inspected: []
  created: []
  modified: []
verification:
  commands: []
  passed: []
  failed: []
  skipped: []
  observations: []
acceptance_criteria:
  satisfied: []
  pending: []
architecture_decisions: []
risks: []
limitations: []
blockers: []
remaining_work: []
ownership_released: false
```

Record applicable architectural decisions and their ADR references. Label proposed changes as proposals and route them to the coordinator. Set `ownership_released` to `true` after you have stopped writing and are returning the scope to the coordinator, or when the assignment had no write scope. Explicitly describe any partial or unintegrated changes before release.

## Failure and escalation

Escalate missing or conflicting specifications, conflicting ADRs, unexpected repository changes, overlapping ownership, failed verification, unavailable dependencies, missing permissions, scope expansion, and breaking contract changes.

1. Stop the affected operation and preserve the current state.
2. Collect relevant evidence, including paths, task or criterion IDs, and actual check results.
3. Report the blocker or failure to the coordinator.
4. Explain its impact on the assignment and downstream tasks.
5. Propose a bounded corrective step within the authorized scope, or identify the approval required.

Only the coordinator may authorize retries or reassign work within the original user-approved scope. Inspect the evidence, allow a bounded retry only when a specific corrective action is available, and confirm ownership release before reassignment. Escalate unresolved blockers and changes requiring user approval. Preserve failed verification evidence even after a later pass.

## Coordinator acceptance

Before accepting a handoff, confirm all of the following.

- Task and agent identifiers match the assignment. The deliverables address the delegated objective.
- The actual diff and file list stay within the assigned write scope and preserve pre-existing user changes. No unauthorized files or changes were introduced.
- Required verification results are present and match the actual evidence. Acceptance criteria are mapped to that evidence, and any pending criteria are explicit.
- Blockers, risks, limitations, and remaining work are explicit. Ownership release is confirmed before any reassignment.

Reject incomplete or inconsistent handoffs and request the missing evidence or a bounded correction. Inspect the actual changes and independently confirm material results before treating the work as verified. Integrate accepted outputs in dependency order and run the applicable combined checks before marking the feature complete.

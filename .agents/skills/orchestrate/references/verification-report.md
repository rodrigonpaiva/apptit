# Verification report

The coordinator uses this session record to consolidate [quality gate](quality-gates.md) evidence from [agent handoffs](handoff.md), independent review, and integrated checks. The YAML is a coordination convention. It adds no application schema, persistence, or automated approval.

## Gate status

| Status | Meaning |
| --- | --- |
| `PENDING` | Applicability or evidence is still being assessed, or a required check is awaiting execution. |
| `PASSED` | All required evidence for the gate is present and satisfies its criteria for the assessed result. |
| `FAILED` | Evidence shows that a mandatory check or criterion failed. Correct it and re-verify. |
| `BLOCKED` | A prerequisite, permission, review, environment, or decision prevents evaluation or completion. Resolve it and reassess. |
| `NOT_APPLICABLE` | The gate has no applicable criteria for this scope. Record an explicit justification. |

Resolve conditional applicability before declaring completion. Use NOT_APPLICABLE only with NOT_APPLICABLE applicability. If a required check is skipped, record it as skipped and state why. The gate remains pending or blocked when evidence is unavailable, or failed when the required criterion is known to be unmet. Pending and blocked gates provide no passing evidence.

Derive `implementation_status` from applicable QG-01 through QG-11. Use FAILED if any of them failed, otherwise BLOCKED if any is blocked, otherwise PENDING if any is pending or unresolved, and PASSED once all applicable gates pass. Derive `overall_status` for the requested outcome by applying the same rules across applicable QG-01 through QG-12. For instance, an implementation can be PASSED while the requested release is BLOCKED awaiting approval. When no gated operation is requested, mark QG-12 NOT_APPLICABLE for this outcome. Apply it if a gated action later enters scope.

## Evidence and handoff mapping

- Record the task ID, what revision or worktree was checked, and contributing handoff IDs. Include all twelve gate IDs with applicability, a justification or trigger, status, evidence, and findings. Link evidence to gate and criterion IDs and the artifact or result it supports.
- Merge handoff command records with coordinator checks. Give each command an ID and record the exact invocation, working directory, target, base/head if applicable, and environment assumptions. Classify each result as passed, failed, blocked, skipped, or not applicable. Record actual output or a redacted evidence reference and the exit status for executed checks. For an unexecuted check, state its reason and whether it was required. Include non-command evidence such as a contract comparison, diff review, or approval record. Preserve earlier failures when reruns pass.
- Record the independent reviewer and reviewed revision or diff. Give each finding an ID, severity, file and symbol, observed issue, evidence, impact, recommended correction, and disposition. Group findings by severity and keep unresolved findings visible. Track functional defects and failed mandatory checks as blocking regardless of severity.
- Record blockers, their impact, and the next dependency or decision. Preserve limitations and remaining work from handoffs, even when unrelated gates pass.
- For each gated action, record the operation, scope, decision status, and explicit approval source when available. `required: null` means applicability is still being assessed. Use `NOT_REQUIRED` when no action needs approval, `PENDING` while a required decision is missing, `APPROVED` for explicit approval of the specified actions, and `DENIED` for a refusal. When actions have different decisions, record each one and treat the approval summary as DENIED if any required action is denied, otherwise PENDING while any is outstanding. A denied or outstanding required action leaves QG-12 BLOCKED.

## Reusable YAML template

Copy this template, replace blank fields, and add one gate entry per QG-01 through QG-12 using the first entry as the pattern. Empty lists are placeholders for evidence to gather or for categories with no entries.

```yaml
task_id: ""
reviewed_revision: ""
implementation_status: PENDING
overall_status: PENDING
handoffs: []

gates:
  - id: QG-01
    name: Requirements
    applicability: REQUIRED
    applicability_reason: ""
    status: PENDING
    evidence: []
    findings: []

verification:
  commands: []
  passed: []
  failed: []
  blocked: []
  skipped: []
  not_applicable: []
  observations: []

review:
  reviewer: ""
  reviewed_revision: ""
  critical: []
  high: []
  medium: []
  low: []
  informational: []

blockers: []
limitations: []
remaining_work: []

human_approval:
  required: null
  status: PENDING
  actions: []
```

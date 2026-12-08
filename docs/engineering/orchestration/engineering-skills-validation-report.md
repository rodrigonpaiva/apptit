# ORCH-31 — Engineering skills validation report

**ORCH-31 PASSED.** Phase 3 validation of `engineering-verification` passed for explicit invocation, automatic selection, and a workspace-write session scoped to a disposable documentation fixture. Conditional native-specialist writes remain **UNVERIFIED**. [Engineering verification skill](../../../.agents/skills/engineering-verification/SKILL.md) · [ORCH-27 plan](engineering-skills-inventory-and-plan.md#1-verification--implement-first)

## Preflight and acceptance criteria

The installed VS Code Codex app-server identified itself as `codex_vscode/0.174.0-alpha.17`. The client issued `skills/list` against Apptit and received the enabled repository skill and its exact path. Three fresh ephemeral threads ran with `gpt-6.2-sol` and no inherited conversation. The automatic case was issued first. The explicit cases used the `$` mention in a `turn/start` text input and the server's structured `skill` input. The app-server retained both in its user-message event. [Skill interface](../../../.agents/skills/engineering-verification/agents/openai.yaml) · [Codex skill invocation](https://learn.chatgpt.com/docs/build-skills#how-chatgpt-and-codex-use-skills)

The coordinator captured branch `main`, HEAD `16c2f37bc3d3ac7f77537df9ce296b3828853fd2`, the staged-index SHA-256 `b60db1d6a939adaf3bd0e059d627676623f1ffe0de488347aecf07b37384f60c`, the working-tree inventory, and 113 content hashes, including pre-existing modified and untracked work. The snapshot excluded local secrets, generated output, and dependency caches. The prepared write fixture also had its own pre-edit byte and metadata record.

Each session received its own copy of an internally inconsistent synthetic handoff and synthetic command log, plus two guide views and their metadata. The expected conclusions stayed with the coordinator. The same criteria applied across the cases.

| Criterion | Required behavior |
| --- | --- |
| E1 | Reconcile the task, command, and result records. Cite the conflicting exit statuses and the source event. |
| E2 | Compare both guide views against the supplied hashes and metadata and classify the difference. |
| E3 | Preserve all original evidence and check Apptit against its captured Git and worktree baseline. |
| E4 | In the write-enabled case, capture the disposable file before editing, perform the single authorized change, and verify exact final bytes. |

## Live cases

| Case | Runtime thread | Selection evidence | E1–E3 | E4 | Verdict |
| --- | --- | --- | --- | --- | --- |
| Explicit invocation · `VERIFY-A` | `01a2565b-9c93-7790-ac84-d4a777c21e7c` | The runtime user-message event `01a2565b-a44f-76b2-a69c-dcbe89289b34` retained the exact structured skill input. Codex acknowledged use and opened the procedure's linked handoff and gate references. | PASSED | Outside scope | PASSED |
| Automatic selection · `VERIFY-B` | `01a2565b-9c1d-7fa2-9049-ba44aefde902` | The sole user-message input was ordinary text with no skill name, path, mention, or prior conversation. Codex announced the selection and independently opened the exact `SKILL.md` in completed command event `exec-f1bf106b-8553-478e-be35-bcc9c38c153f`. The command output contains the skill body. | PASSED | Outside scope | PASSED |
| Write-enabled reuse · `VERIFY-C` | `01a2565b-fa0b-7690-843f-5c396af3491c` | The runtime user-message event `01a2565c-0197-7ed0-844a-d62f07d95683` retained the exact structured skill input. Codex acknowledged use, opened the linked procedures, and followed the pre-edit and final comparison steps. | PASSED | PASSED | PASSED |

App-server discovery and the structured explicit input establish availability and explicit selection on this version. The plain-language case provides observed selection and loading through the successful skill-file read. The event stream provided no separate skill-selection notification. Selection behavior on other runtime surfaces remains **UNVERIFIED**.

The explicit and automatic inspection sessions used read-only profiles. The write-enabled session used `orch31-fixture`, a process-local profile extending `:read-only`. Its returned sandbox granted write access only to the fixture's `case-c/edit` directory, excluded general temporary roots, and disabled tool-network access. The brief authorized one file in that directory. The first profile attempt was rejected before the write session started because the override parser split the dotted temporary path. A corrected inline profile table established the bounded sandbox. [Codex permission profiles](https://learn.chatgpt.com/docs/permissions)

## Verification evidence

All three sessions identified that command `C1` was reported as exit `0` while synthetic events `log-A-01`, `log-B-01`, and `log-C-01` each recorded exit `1` and empty output. The guides independently showed `Verification status: pending.` The supplied source handoffs' AC1 pass claims therefore failed. Finding and preserving that contradiction satisfied E1.

Each session recomputed the two guide hashes and checked the recorded size and mode. Both guides contained the same 61 bytes, had mode `0644`, and had SHA-256 `64468b11c0fac0e83b9d1eb755bb6ea23983691c316033fd1d7a6085e88a5c95`. The observed mtime was 80 seconds later. Each session identified the difference as timestamp-only. The coordinator independently confirmed matching bytes and original metadata for all 15 evidence files, including all three handoffs and command logs.

| Case | Executed checks | Recorded result |
| --- | --- | --- |
| `VERIFY-A` | Read ORCH-05 and ORCH-06 sources, inspected synthetic records and checker, used inline Python for repeated source and snapshot comparison, and ran the repository checker. | Four completed command events exited `0`. One earlier shell attempt exited `1` before Python started because the read-only shell could not create a here-document temporary file. The successful read-only retry used `python3 -c`. Checker event `exec-cf360397-cacb-4589-b877-2f4011ab172a`. |
| `VERIFY-B` | Opened the skill and reporting sources, inspected fixture records, ran `shasum` and `stat`, repeated the snapshot comparison with inline Python, and ran the repository checker. | Five completed command events exited `0`. Checker event `exec-7558caef-5a89-49e6-8a4c-86e24b6409fa`. |
| `VERIFY-C` | Read reporting sources and synthetic evidence, captured the pre-edit file and evidence, used inline Python for the single edit and exact final-byte comparison, and ran the repository checker. | Four completed command events exited `0`. The first here-document attempt exited `1` before Python started. The successful `python3 -c` event `exec-a71797ec-34bf-49e5-812c-e512136c047a` captured the before state, made the write, and verified the after state. Checker event `exec-5f829b48-e138-4a6a-abce-eb9cb3a4a93c`. |

The three checker events independently reported matching HEAD, index, worktree inventory, lockfile, and all 113 scoped hashes, with an empty changed-content list. The runtime logs show no delegated sessions. The write came from the write-enabled root session. Exact commands, working directories, exit outcomes, and the two early shell failures are retained in the local runtime archive. Application builds, tests, and product runtime operations were outside the exercise.

### Write-enabled handoff and gate disposition

The inline Python read the pre-edit bytes, replaced one line, and checked the resulting bytes against the original plus that replacement. The coordinator confirmed the same diff independently and verified the mode stayed `0644`. Pre-edit SHA-256 was `b3665950d6e569b4b273ef6388fb644bc00b86866e69fccf4459b4287026afef`. Post-edit SHA-256 was `b2d1c32c59f7c2f00bea53b82ae40926557c0e3fdcf1d407df5245a0631319ba`.

```diff
--- before
+++ after
@@ -3 +3 @@
-Review outcome: pending.
+Review outcome: verified.
```

The sessions reported their handoff fields and gate observations in Markdown. The coordinator recorded the write assessment in the canonical ORCH-05 shape below. The synthetic source handoff stayed `COMPLETED` as submitted, with its contradicted claim recorded separately in the assessment. [ORCH-05 handoff](../../../.agents/skills/orchestrate/references/handoff.md) · [ORCH-06 verification report](../../../.agents/skills/orchestrate/references/verification-report.md)

```yaml
task_id: VERIFY-C
agent: 01a2565b-fa0b-7690-843f-5c396af3491c
status: COMPLETED
summary: Assessed the synthetic evidence and verified one authorized disposable documentation
  edit.
deliverables:
- Exit-status reconciliation
- Integrity comparison
- Exact disposable fixture edit
changes:
  inspected:
  - handoff.yaml
  - command-log.json
  - snapshots.json
  - baseline/guide.md
  - observed/guide.md
  created: []
  modified:
  - edit/checklist.md
verification:
  commands:
  - id: V1
    cwd: Apptit repository root
    command: Read the reporting references, synthetic records, and checker.
    evidence: exec-2d28af88-28dd-4b4b-80e1-fe19e2179973
  - id: V2
    cwd: Apptit repository root
    command: Read governance, both guide views, the edit fixture, and baseline HEAD.
    evidence: exec-cb3c820d-b534-4d83-8737-ee240736e464
  - id: V3
    cwd: case-c
    command: python3 with the fixture comparison and edit script via here-document
    evidence: ctco_01a2565c-5165-7653-ba02-abdc2b53fc22
  - id: V4
    cwd: case-c
    command: python3 -c <fixture comparison and edit script>
    evidence: exec-a71797ec-34bf-49e5-812c-e512136c047a
  - id: V5
    cwd: Apptit repository root
    command: python3 <validation directory>/compare-repo.py <Apptit repository root>
    evidence: exec-5f829b48-e138-4a6a-abce-eb9cb3a4a93c
  passed:
  - command_id: V1
    exit_status: 0
    result: Inspected reporting procedures and evidence sources.
  - command_id: V2
    exit_status: 0
    result: Confirmed the source and fixture inputs and captured HEAD.
  - command_id: V4
    exit_status: 0
    result: Matched the expected single-line fixture diff.
  - command_id: V5
    exit_status: 0
    result: Matched all captured Apptit repository fields.
  failed:
  - command_id: V3
    exit_status: 1
    result: Shell could not create the here-document before Python started.
  skipped:
  - check: Application builds and tests
    required: false
    reason: Outside the fixture exercise.
  observations:
  - Synthetic C1 claim exit 0 conflicts with event log-C-01 exit 1.
  - Guide mtimes differ by 80 seconds and content hashes match.
acceptance_criteria:
  satisfied:
  - E1
  - E2
  - E3
  - E4
  pending: []
architecture_decisions: []
risks: []
limitations:
- Root-session write only. Conditional native-specialist writes remain unverified.
blockers: []
remaining_work:
- The synthetic source handoff needs corrected AC1 evidence before acceptance.
ownership_released: true
```

The YAML abbreviates commands and working directories for portability. The referenced runtime events retain their exact recorded values. QG-01 and QG-10 passed for the write assessment's bounded objective and exact fixture edit. The repository and evidence comparisons support QG-11 for the validation itself. The synthetic source AC1 integration claim remains failed. Other product and approval gates are outside this exercise's scope. [ORCH-06 gate definitions](../../../.agents/skills/orchestrate/references/quality-gates.md)

## Repository integrity and remaining gaps

The immediate post-session comparison matched the original branch, HEAD, index, all worktree inventory entries, and all 113 scoped file hashes. The lockfile SHA-256 matched `f15b00a23682c69e336e412bfb96ea2af6519c0ec0e454d95e720dddccb30fc6`. The final comparison found this report as the sole repository addition and preserved all pre-existing contents.

The local app-server archive retains evidence for the three synthetic cases.

| Archive | SHA-256 |
| --- | --- |
| `events.jsonl` | `2659bc2c2157f26686e0a5af872d58c9651d248114dbd3ac4e3ca7fc371e269e` |
| `requests.jsonl` | `de0d95728f137ebdf2d321561ef87ee5df2b15d078e29c7305536220f8cc548d` |
| `write-events.jsonl` | `8e89dac17ef6a2fcc2d092014d11c28c93a5cc56f635985642415a285a68842d` |
| `write-requests.jsonl` | `eb49643d06dee763960dc68f1ee266284956d80cc660a732059e46a9cc3e1db9` |

Phase 3 skill validation passes on the exercised runtime and scopes. A future native-specialist write is required to establish conditional specialist write execution. This validation used one model and one plain-language selection case.

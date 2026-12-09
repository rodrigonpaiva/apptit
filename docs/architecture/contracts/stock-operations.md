# SP3-01 — Transactional stock foundation

Runtime types: `packages/contracts/src/stock.ts`. Pure parsers and canonical intent: `packages/domain-values/src/stock.ts`. This additive refinement implements the ledger foundation described by SP3-01 AC1–AC3 and ADR-0002. Existing receiving confirmation/draft contracts remain compatible.

## Boundary and authorization

The executable boundary is a Kitchen application port and its Kitchen-owned PostgreSQL adapter. No GraphQL/HTTP stock route, Identity capability grant, receipt confirmation screen, or operational transfer workflow is enabled here. The future authenticated adapter must construct `StockAuthorization` from fresh server-side authority; caller JSON is never an authorization context.

Every command, batch read, replay and outcome lookup checks tenant/site scope and the appropriate capability before returning resource-specific information. Receipt posting requires `receipt.confirm`, transfer requires `inventory.transfer`, and batch/history reads require `inventory.read`. Outcome lookup requires the original action capability and the original actor. Audited recovery by another actor remains future work. These capability names describe the foundation's trust contract; they do not activate grants.

`inventory.receipt.post` identifies a low-level stock instruction. It deliberately differs from `receipt.confirm`: SP3-02 must validate the authoritative receipt version, all line dispositions, observations, evidence and eligibility and compose receipt state changes with the stock effects in one Kitchen transaction. Calling a foundation posting instruction is not proof of receipt confirmation, safety approval or expiry eligibility.

## Commands and immutable history

Both commands carry schema version 1, caller-generated operation ID, explicit scope, expected version and payload. UUIDs normalize to lowercase; decimal quantities reuse the existing exact canonical base-unit primitives and never pass through JavaScript Number.

`PostReceiptStock` creates one batch aggregate at expected version zero. It carries receipt/line identity, original batch code/expiry as `Datum`, canonical product/presentation/version, destination, accepted and quarantined quantities, and reason. At least one credit is positive. Quantities use the same unit and `as_received` basis. Zero allocation is meaningful; rejected and pending quantities create no stock credit. The current bounded contract creates a batch once and prevents reposting the same scoped receipt line through another batch identity. New operation IDs do not authorize duplicate receipt credits.

Accepted credits use bucket `usable`; quarantined credits use `quarantined` and cannot be transferred by this foundation. This distinction records the instruction's explicit disposition and introduces no automatic quarantine release, expiry cutoff or other eligibility rule. Unknown code/expiry stays unknown. Presentation identity, each movement's quantity/resolution, reason and server-derived original actor/time remain attributable.

`TransferStock` requires a positive quantity, distinct source/destination locations and an existing batch version. The transaction verifies scoped active references/locations and compatible batch unit/basis, then debits and credits the same batch's usable bucket together. The batch version increments once and the site total is preserved. Original ledger entries remain immutable. Corrections, production consumption, reservations, additional movement types and physical-use incidents are outside this package.

`StockBatchView` returns the scoped batch, recorded location/bucket balances and committed ledger history. A balance amount is a signed canonical decimal, rather than a nonnegative `Quantity`; `deficit` is its positive absolute negative amount or zero. Readers never clamp a deficit or silently present it as available zero. Normal commands cannot spend insufficient recorded stock or create a negative usable balance. A negative source remains visible and is rejected for normal transfer. Unknown opening inventory and actual physical stock completeness are not inferred from these records.

## Identity, retry and recovery

The durable key is `(tenantId, siteId, actorId, action, operationId)`. SHA-256 fingerprints UTF-8 canonical intent after parsing. Canonical intent includes schema, action, scope, actor, expected version and the complete normalized payload. Object keys sort by code-unit order. The operation ID belongs to the key; actor display name, session secret and transport correlation do not participate in the hash.

| Situation | Required behavior |
| --- | --- |
| Same key and canonical payload | Return the original completed or rejected outcome, before stale-version/resource checks; create no new movement. |
| Same key, changed payload/version | `IDEMPOTENCY_MISMATCH`; preserve the original outcome and stock. |
| Terminal business rejection | Persist `rejected` under the operation key with no stock effects. A corrected command needs a new ID. |
| Syntax or authorization denial | No authoritative stock command is accepted; no private stored result is disclosed. |
| Lost response after commit | Original actor queries the original scoped action/ID to recover `completed` and its original entry IDs, or a durable `rejected` outcome. |
| `not_found` | The transaction may still be in flight, or may have rolled back. This is not proof of failure; retain uncertainty and retry only the original ID and payload. |
| Infrastructure failure or ambiguous commit | Return an uncertain result, never fabricated success or rejection; lookup/retry uses the original identity. |

No `processing` state is emitted: there is no separate durable claim, lease or recovery worker. The atomic transaction publishes only terminal outcomes. Critical deduplication records do not expire while their effects remain replayable.

## Transaction authority and concurrency

PostgreSQL is the sole authority. One Kitchen transaction records the batch version, immutable debit/credit entries, balance changes, original audit attribution and durable terminal outcome. The full operation identity is unique in the database. Per-operation serialization protects simultaneous replay; batch serialization and deterministic balance lock ordering prevent two commands from spending the same availability. Version and sufficiency checks run inside that boundary. Bounded deadlock/serialization retries retain the original command and operation ID.

The immutable operation record retains the full validated intent/hash, outcome and original actor/session/correlation audit attribution. No event leaves this boundary in SP3-01, so no broker or publication worker is introduced. If a later consumer requires an external event, ADR-0002 requires an outbox in this same transaction and a durable consumer inbox before delivery effects. A rollback cannot expose a successful stock effect or completed outcome.

## Compatibility and verification

The stock types and package exports are additive. Existing receiving types/parsers and active producers/consumers retain their behavior. The new port is foundation-only and has no current network consumer. AP-043/AP-017/AP-046/AP-018 remain partially covered; SP3-02 and SP3-05 own the user workflows.

Pure regression coverage is in `tests/stock-contracts.test.mjs` and existing `tests/receiving-contracts.test.mjs`. It verifies canonical identity, scope/key validation, exact quantities, presentation/unknown metadata preservation and invalid input. Database integration must additionally demonstrate attribution, atomic transfer and balance/history agreement, isolated scope, durable replay/rejection/mismatch, response-loss recovery, rollback and contention with independent database connections. Pure parser success does not establish those runtime guarantees.

# Verification record

Date: 8 December 2026.

- 18 deterministic Python contract tests pass (minimal GenVM storage/context shim).
- 6 JavaScript tests pass (input validation, lifecycle stages, failure, timeout, escaping and revision hashes).
- Vite production build passes.
- Live GenLayer `gen_getContractSchemaForCode` accepts the exact contract source and exposes all seven methods.
- Browser QA: desktop page renders; publisher workbench opens, accepts valid URL inputs and prepares the expected ordered registration arguments.

On-chain deployment and state evidence are recorded below once verified. These automated unit tests alone do not establish on-chain behavior or AI accuracy.

Verified live flows:

- Studio built-in account deployed the contract in Normal / Full Consensus mode.
- Registration captured commit-pinned public English and Spanish fixture documents.
- Revision 1 comparison finalized: MATERIAL_DIFFERENCE for the changed registration deadline; all four other categories CONSISTENT.
- Publisher correction saved revision 2 with a changed Spanish source hash while preserving revision 1.
- First revision 2 comparison failed on a fabricated/mismatched quotation (`Quote not in committed paragraph`); no report was stored. This is intentional rejection of unsupported model output, not a successful comparison or an INCONCLUSIVE report.
- Attempting to overwrite revision 1's report failed as intended.
- Browser app reads the deployed announcement and report, renders exact quotation links and successfully tracks a finalized comparison receipt.

- Retry of revision 2 comparison finalized successfully as CONSISTENT in all five categories. The failed quote attempt remains visible in the transaction evidence.
- A second built-in Studio account attempted a revision; execution failed and the original publisher state remained unchanged.
- Browser transaction monitor correctly reports a finalized failed execution rather than presenting it as success.
- Live read-only verification checks deployed source byte hash, evidence hashes, quote grounding, unchanged English / changed Spanish fingerprints, expected outcomes and transaction execution results.

Outcome coverage: MATERIAL_DIFFERENCE and CONSISTENT were exercised with live AI consensus. MISSING_INFORMATION and INCONCLUSIVE have deterministic schema/aggregation unit coverage; live AI classification accuracy for these outcomes has not been established in this release. Mobile viewport emulation was not available in the browser QA interface; responsive layout is implemented but only desktop was visually inspected.

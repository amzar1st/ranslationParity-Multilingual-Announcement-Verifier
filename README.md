# ranslationParity

Multilingual Announcement Verifier — compare English originals with Spanish translations using GenLayer consensus, paragraph quotations and immutable revision history.

## Verified deployment

- Website: https://ranslationparity.wirymink515.chatgpt.site (publication status is recorded in the deployment evidence)
- Network: Studionet, chain ID 61999
- Contract: [`0x85a7c8f3EC6a5B81e865dB85038C4efC6fb9aED1`](https://explorer-studio.genlayer.com/address/0x85a7c8f3EC6a5B81e865dB85038C4efC6fb9aED1)
- [Open deployed contract in Studio](https://studio.genlayer.com/contracts?import-contract=0x85a7c8f3EC6a5B81e865dB85038C4efC6fb9aED1)
- [Machine-readable on-chain evidence](public/deployment.json) and [saved source snapshots / reports](docs/evidence/revisions.json)
- Demo `forum-demo`: revision 1 MATERIAL_DIFFERENCE; corrected revision 2 CONSISTENT.

Run `npm run verify:live` for read-only verification of the deployed source hash, evidence hashes, exact quotation grounding, expected outcomes and finalized transaction execution. This script submits no writes. The transaction manifest includes failed quotation generation, overwrite and unauthorized revision attempts; it does not hide failed test runs.

## What it solves

A registration deadline changed in translation can exclude an entire language community. A missing refund condition can create different expectations. ranslationParity records both source versions and checks five material categories: deadlines, prices, eligibility, refunds and commitments. It ignores stylistic differences and exposes supporting passages rather than offering an unsupported assurance.

## Run locally

Requirements: Node.js 20+ and Python 3.11+.

```sh
npm ci
npm test
npm run build
npm run dev
```

The deterministic tests execute the actual contract with a minimal GenVM shim. They test authorization, revision locks, immutable evidence, source failures, bounds, quotation grounding, checklist completeness, validator disagreement and audit rejection. JavaScript tests cover form validation, safe rendering and transaction lifecycle behavior. They do not simulate real signatures, AI accuracy or network consensus. Live verification is separately recorded when available.

## Use the app

1. Register an ID, title, English public plain-text URL and Spanish public plain-text URL in the publisher workbench.
2. Open the deployed contract in Studio, select `register`, enter the prepared arguments and submit using the built-in Studio account in Normal / Full Consensus mode.
3. Paste the returned transaction hash into the app monitor. Wait for both successful execution and finalization. Refresh the announcement list.
4. Select the saved announcement and choose **Compare this revision**. Submit the prepared `compare` call in Studio and track it to finality.
5. Review category outcomes, exact paragraph quotes, source URLs and fingerprints. Export the JSON evidence if needed.
6. Correct the public translation or use a new immutable document URL. Choose **Save revision**, submit `revise` from the original publisher account, and compare the new snapshot. Earlier revisions stay readable.

Studio's built-in wallet is isolated to Studio's origin. This app intentionally uses Studio as the signing interface; it has no direct wallet connection, private-key import or MetaMask integration. The frontend reads the deployed contract and tracks actual transactions. A one-click frontend signing flow with the Studio account is not supported by the currently inspected Studio interface.

## Contract interface

| Method | Access | Purpose |
|---|---|---|
| `register(id, title, en_url, es_url)` | Anyone | Fetch and save first source snapshot; caller becomes publisher |
| `revise(id, expected_revision, en_url, es_url)` | Publisher | Capture changed sources; rejects stale or unchanged revisions |
| `compare(id, revision)` | Anyone | Produce one consensus report for an existing snapshot |
| `get_info()` | Public view | Version, languages and fixed checklist |
| `list_announcements(offset, limit)` | Public view | Paginated announcement metadata |
| `get_announcement(id)` | Public view | Publisher and revision count |
| `get_revision(id, revision)` | Public view | Evidence, fingerprints and optional finalized report |

| Outcome | Meaning |
|---|---|
| `CONSISTENT` | Equivalent material terms; also applies to categories absent on both sides |
| `MATERIAL_DIFFERENCE` | Both versions address a term but conflict materially |
| `MISSING_INFORMATION` | A substantive term appears on only one side |
| `INCONCLUSIVE` | Ambiguous, unrelated or unsupported-language content prevents a supported comparison |

An inaccessible URL fails snapshot creation; it is not turned into a fabricated comparison. Overall outcome prioritizes material difference, then missing information, then inconclusive. Always inspect each category.

## Evidence and boundaries

Document URLs must serve public UTF-8 plain text. Maximum 16,000 characters / 40 paragraphs per language; blank lines define paragraphs. Prefer commit-pinned URLs. Source-byte SHA-256 and a canonical evidence hash bind reports to the captured text. The supplied demo fixtures are synthetic publisher documents, not real event announcements. No domain-ownership verification is claimed.

See [architecture and threat model](docs/ARCHITECTURE.md), [Project Explorer draft](docs/SUBMISSION.md), and [test and deployment evidence](docs/VERIFICATION.md). Do not claim production readiness or an independent security audit.

## Official references

- [GenLayer Studio](https://docs.genlayer.com/developers/intelligent-contracts/tools/genlayer-studio)
- [Networks](https://docs.genlayer.com/developers/networks)
- [Non-determinism and custom validators](https://docs.genlayer.com/developers/intelligent-contracts/features/non-determinism)
- [Transaction lifecycle](https://docs.genlayer.com/developers/decentralized-applications/writing-data)

The current deployment targets stable Studionet, chain 61999. Source pins the Python runner dependency and JavaScript SDK used in its tested environment. Studio development preview has a different chain and must not be substituted by relabeling this configuration.

## License

MIT. See [LICENSE](LICENSE).

# Architecture and trust model

ranslationParity compares English originals with Spanish translations of announcements. It addresses a concrete trust problem: readers in different language communities can receive conflicting participation terms.

## Two consensus boundaries

1. `register` and publisher-only `revise` validate bounded public HTTPS document URLs, fetch both plain-text documents in a nondeterministic block, and use strict equality over the resulting snapshots. Store raw-byte SHA-256 fingerprints, paragraph arrays, source URLs, and a canonical evidence hash. Non-200, unsupported HTML, malformed UTF-8 and oversized evidence fail without creating a record.
2. `compare` runs a semantic comparison against those committed snapshots. Validators independently produce the five-category decision vector, deterministically check quotation substrings and paragraph indices, and independently audit the proposed findings and reasons. Only an agreed report updates storage. Different prose does not require byte-identical agreement.

The fixed checklist covers deadlines, prices/currencies/fees, eligibility, refunds and commitments. Comparisons run in both directions. Stylistic differences and equivalent date formats are consistent. Changed terms are material; omitted or extra material terms are missing information. Wrong languages or unrelated documents are inconclusive. Overall priority: material difference, missing information, inconclusive, consistent. Inspect category results to see inconclusive categories even when another category establishes a material difference.

## State and authorization

`records[id]` stores title, publisher wallet and current revision number. `revisions[id/number]` stores each immutable evidence snapshot and its write-once report. Anyone can compare a saved revision. Only the registering wallet can revise it, with an expected-revision lock to reject stale updates. No delete, report overwrite, admin bypass, money custody or upgrade function exists. Each deployment allows 500 announcements, 30 revisions each; each document allows 16,000 characters and 40 paragraphs. Queries paginate at up to 50 records. These are MVP resource bounds, not throughput guarantees.

A publisher wallet is a claim, not proof of control of a domain. Registering someone else's public document does not authenticate the publisher. Source correctness, legal validity and enforceability are outside scope. Texts and reports are public; do not submit personal or confidential data. The DNS-only URL restriction rejects obvious private destinations but cannot establish DNS resolution or redirect safety: GenLayer's web-fetch sandbox must enforce network restrictions. No backend proxy fetches arbitrary URLs in this project.

## Frontend and wallet boundary

The frontend uses `genlayer-js` 1.1.8 (the SDK line used by the inspected stable Studio frontend) to read finalized contract state and transaction receipts from Studionet, chain 61999. It prepares typed arguments for Studio's deployed-contract interface. Users sign there with Studio's built-in account; the app never imports, stores or exports private keys and never requires MetaMask. Studio does not expose a cross-origin EIP-1193 wallet connection to this website. Signing is therefore an explicit Studio step, not a one-click transaction from this website. This limitation must be disclosed in submission material.

The transaction monitor validates the hash and polls without submitting writes. It distinguishes pending, accepted, failed, finalized success, unverified execution and timeout. Acceptance is provisional. A timeout or tracking error is not a failed transaction and must not cause blind resubmission. After successful finalization, the app refreshes final contract state. Hashes in sessionStorage are public and can be resumed after reload. A user-supplied hash can belong to another contract; inspect its receipt and expected state before treating it as proof of the prepared action.

## Security controls and limitations

All document text and model output is untrusted data. Prompts explicitly ignore embedded instructions; deterministic quotation validation prevents fabricated passages, while validator audits check semantic relevance. This reduces but does not eliminate prompt injection or model errors. Exact source consensus may fail on changing URLs; prefer immutable commit-pinned raw files. Models may disagree; no consensus must never be represented as an INCONCLUSIVE report automatically. Unavailable source fetching fails a transaction; INCONCLUSIVE is reserved for semantic uncertainty in a valid saved snapshot.

UI output escapes text before rendering, exports JSON as a download, and never treats evidence as HTML. Testnet availability, shared RPC rate limits, model provider latency, source access and network resets remain external dependencies. The demonstration documents are synthetic fixtures, not an authoritative real event. Submitted publisher URLs are retrieved live by validators; the app does not assert real-world facts beyond the compared texts.

## Continued development

Add authenticated domain registration (DNS or well-known proofs), additional language pairs with per-pair evaluation sets, bounded document extraction, reviewer challenges and moderation of public listings. A wallet standard supported by Studio could remove the signing handoff; do not bypass origin isolation by exporting Studio keys.

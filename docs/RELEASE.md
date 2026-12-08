# Verified release — 8 December 2026

Website: https://ranslationparity.wirymink515.chatgpt.site/

Public publication succeeded. Native deployment ID: `appgdep_6b181023b88c8191917632e13baf3c46`, website version 1.

## Exact source boundary

- GitHub application release: https://github.com/amzar1st/ranslationParity-Multilingual-Announcement-Verifier/commit/7363e6b286537878aecadd3d8f5876914c903759
- Hosted source commit: `dfccefc7c595adc4b93511fe98ea423726e1514f`
- Hosted archive SHA-256: `b28fa90c18690d73bf8163b1f5836958f73e444dfcaacda452efd7c0fc69a9d8`
- Exact deployed Intelligent Contract source SHA-256: `c08043c49b4d2d7f03063ade8b0a86398b1dbca783b29fe4eed9bcce405bf831`
- Immutable demonstration source documents: GitHub commit `9137ffd005b6fdf48ea59d81ebe5fe73226999a4`.

GitHub and hosting commits have different Git identities/history but contain the same application source at publication. This release-note-only follow-up does not change the deployed application or contract and does not require redeployment.

## Verification

- GitHub CI: https://github.com/amzar1st/ranslationParity-Multilingual-Announcement-Verifier/actions/runs/48078553921 — completed successfully for release commit `7363e6b286537878aecadd3d8f5876914c903759`.
- Automated checks: 24 tests pass; production build passes.
- Live read-only checks: source byte hash, evidence fingerprints, quotation grounding, expected original/corrected outcomes and eight finalized transaction execution results pass. See `public/deployment.json`.
- Public browser QA: site loads without a sign-in wall; reads the real deployed announcement; revision 2 displays CONSISTENT; switching to revision 1 displays MATERIAL_DIFFERENCE; a quotation link expands saved source paragraphs and navigates to the correct Spanish paragraph.
- Local browser QA: valid registration arguments prepared; successful and failed transaction receipts displayed distinctly.

## Submission boundary

The application and evidence are available for review. A Project Explorer application has not been submitted. Use `docs/SUBMISSION.md` for draft fields and disclose the Studio signing step. Studio's wallet is not exposed as an in-site cross-origin wallet connection. English–Spanish plain text is the MVP scope. Only CONSISTENT and MATERIAL_DIFFERENCE have live AI outcome coverage in this release; other outcomes have deterministic contract coverage. No independent audit or production reliability claim is made.

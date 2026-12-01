# Vandal

Attack scenarios for AI agents that move money.

We are building a way to generate fraud scenarios for finance agents: sequences where every
step looks valid and the money still ends up in the wrong account. Each scenario is checked
against a ledger, so the outcome is a fact in the records and no model has to judge it.

## Status

This repository is a clean slate. The new engine has not been started, and nothing is for
sale yet.

- `frontend/` is the one-page site at https://usevandal.vercel.app.

## The earlier product

Until December 2026 this repository held Vandal Guard and Vandal Strike: a control layer for
AI accounts-payable agents, with a simulated company, a bounded attack search, control
synthesis and verification. All of it is preserved at the tag `pre-strip-2026-12-01`.

```bash
git checkout pre-strip-2026-12-01
```

## Rules for the rebuild

- The core makes no model calls. A model may be a target under test, never a dependency of
  the search or the verification.
- Every scenario is graded by the state of the records.
- Nothing ships as a claim until a run in this repository produces it.

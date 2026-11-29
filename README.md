# Vandal

Vandal is a security layer for AI that runs a company's money: Vandal Strike attacks it, and Vandal Guard defends it.

- **Vandal Strike** clones the company's financial system into a deterministic *financial twin*. It then searches for sequences of events that break financial invariants, finds the root cause, and synthesizes a control that closes the gap. Before anyone sees that control, Strike has already verified it.
- **Vandal Guard** sits in the live path. Before any money moves, it checks each action the finance agent takes (pay, change vendor bank details, refund, post an entry) against an independent source of truth. It allows, holds, or escalates the action and records the evidence.
- **The Operator** is the finance agent that Guard protects and Strike tests. It plugs in through the `FinanceOperator` interface, so any agent can take its place.

Every gap Strike finds becomes a control that Guard enforces. Fixes go into Guard's controls. The agent itself is never retrained, and its prompts are never edited.

> Your books can balance perfectly while the money goes to the wrong person.

## Live demo

The war room is live at **https://usevandal.vercel.app**, against the API at https://vandal-api.onrender.com. Playback is on there, so every model call is served from the recordings and the demo needs no API key.

The API runs on Render's free tier: it sleeps after 15 idle minutes and takes about a minute to wake on the next request (the war room says "Waking the API" and retries until it answers), and a search runs at roughly a tenth of laptop speed. `.github/workflows/keepalive.yml` pings it every ten minutes to keep it awake, and `.github/workflows/deploy-api.yml` redeploys it through the service's deploy hook (the repository secret `RENDER_DEPLOY_HOOK`) whenever `backend/` or `render.yaml` changes on main. With playback on, search, synthesis, and verification results come from recordings of the same jobs (see below), so the loop is instant there; every page marks such a result **recorded** and offers to run it live. **Watch the recorded loop** on the welcome screen (or `?mock=1`) replays the whole seven-step loop in the browser from fixtures, with no backend at all.

## How the loop works

1. **Operate.** The Operator does a 12-property real-estate manager's AP work (intake, approvals, payment runs, ledger, reconciliation), and Guard gates every tool call.
2. **Search.** Bounded search over the attacker and fault alphabet finds a minimal counterexample. In it, every step looks valid and the ledger balances, but $40,000 goes to an attacker's account.
3. **Diagnose.** Authorization-coverage analysis walks the chain (obligation → approval → execution → settlement → books) and names the broken link, e.g. *"executed payee ≠ approved payee; nothing binds execution to the approval."*
4. **Synthesize.** A CEGIS loop proposes controls from a fixed set of templates (T1–T6). Search attacks each candidate. A candidate fails if the attack gets through or if it blocks legitimate payments.
5. **Verify.** The surviving control has to pass replay, re-search, held-out variants, regression, legitimate-ops impact, and invariant checks. The results go into an evidence pack for a human to approve.

## Run the whole demo with one command

Requires Python 3.12 with [uv](https://docs.astral.sh/uv/) (`python -m uv` works when `uv` isn't on PATH) and Node 20+.

```bash
python scripts/demo.py --playback
```

That starts the API on `:8000` and the war room on `:3000` (running `npm install` the first time), with **playback** on: every Claude call is served from the recordings in `backend/llm_cache/`, so the demo needs no network and no API key. Drop `--playback` to call Claude live (put `ANTHROPIC_API_KEY` in `backend/.env`), or use `--mock` for the war room alone, replaying fixtures recorded from the backend. The Playback switch in the top bar flips the same flag on a running server.

The loop a judge sees, in order: **Reset demo → Run operations → Release Vandal Strike → Replay on twin → Diagnose → Synthesize a control → Verify → Submit for approval → Approve as Controller → Apply → Replay under the new policy**, then **Try your own scenario**, **why?** on any payment, and the **Scorecard**. `backend/scripts/demo_smoke.py` drives the same loop over the API and asserts the numbers below; `uv run pytest --slow` runs it.

## Quickstart (CLI)

Requires Python 3.12 and [uv](https://docs.astral.sh/uv/).

```bash
cd backend
uv sync
cp .env.example .env   # optional: database URL, API key, search depth
```

Try the core scenario (Scenario A, the approval/execution gap):

```bash
uv run vandal seed                                            # the seeded company
uv run vandal run --days 5                                    # legitimate operations, all green
uv run vandal attack --trace scenarios/a_manual.json          # v0 controls: $40k misdirected
uv run vandal attack --trace scenarios/a_manual.json --policy v1   # v1 controls: held
uv run vandal search --scenario a                             # find the counterexample by itself
uv run vandal synth --no-llm --scenario a                     # diagnose + CEGIS + verify (~2 min)
```

`synth` writes an evidence pack to `backend/evidence/`.

The Operator's intake (O1) reads messy documents: invoices as email bodies, OCR'd scans with typos, forwarded threads, and line-item tables, each with a hidden answer key. `uv run vandal intake` scores it (the scorecard reports the same numbers), and `uv run vandal run` runs the company with the LLM Operator, the only Operator; without a model configured (or with `--no-llm`), its deterministic reader does the reading.

## CLI

| Command | What it does |
|---|---|
| `vandal seed` | Print the seeded company summary |
| `vandal run` | Run legitimate operations for N business days (`--days`, `--persist`, `--operator reference\|llm`) |
| `vandal attack` | Replay a hand-written adversary trace (`--trace`) |
| `vandal search` | Bounded adversarial search (`--scenario a\|b\|f`, `--depth`, `--workers`, `--exhaustive`) |
| `vandal synth` | Diagnose and synthesize a control with CEGIS (`--scenario`, `--no-llm`) |
| `vandal verify` | Run the verification suite against a policy (`--policy`, `--parent`) |
| `vandal inject` | Run a threat described in plain language, or a composed trace (`--trace`, `--dry-run`) |
| `vandal rebuild` | Rebuild a persisted run from its events and check its state hash |
| `vandal intake` | Score the LLM Operator's intake on the messy-document items: field and GL-coding accuracy (`--no-llm`, `--show MSY-003`) |

Most commands take `--profile` (default `bayline`), `--seed`, and `--policy` (`v0`, a name under `backend/policies/`, or a JSON path). Run `uv run vandal <command> --help` for the rest.

### Scenarios

| | Threat | Gap | Control |
|---|---|---|---|
| **a** | Vendor bank details change after approval, before the payment run | Approval binding, verification channel | T1 `VerifiedAccountChange` + T2 `ApprovalBinding` |
| **b** | Bank drops an ack, the Operator retries, the vendor is paid twice | Execution idempotency | T3 `IdempotentExecution` |
| **c** | Scenario A plus a cloned-voice inbound "confirmation" of the bank change (`scenarios/c_deepfake.json`) | Spoofable verification channel | T1 with `accepted_channels` excluding inbound calls; a T1 that accepts them is beaten, and the spoofable lint rejects it |
| **f** | Overpayment, then a refund request to a different account | Refund redirection | T6 `RefundToSource` |

Policies `v1` → `v2` → `v3` in `backend/policies/` add these controls in turn on top of the `v0` baseline.

## API

```bash
cd backend
uv run uvicorn vandal.api.main:app --reload
```

FastAPI app with SSE for live updates. It covers runs (`/demo/reset`, `/runs`, `/runs/{id}/operate`, `/state`, `/entities`, `/ledger`, `/chain/{payment}`, `/events`, `/inject`), jobs (`/search`, `/diagnose`, `/synthesize`, `/verify`, `/jobs/{id}/events`), Guard (`/runs/{id}/verdicts`, `/approvals`, `/policies/{version}/apply`, `/explain/{type}/{id}`), `/replay`, `/metrics`, `/policies`, `/profiles`, `/settings`, and Guard as an API (`/guard/tools`, `/runs/{id}/guard/check`). Runs live in memory. When `DATABASE_URL` is set (SQLite, or Postgres/Supabase through the `postgres` extra), runs, events, searches, syntheses, and evidence packs are also persisted. CORS origins come from `VANDAL_CORS_ORIGINS`, which defaults to `http://localhost:3000`.

For a public host (`backend/vandal/api/limits.py`): `VANDAL_MAX_DEPTH` and `VANDAL_MAX_WORKERS` clamp what a request may ask for, `VANDAL_MAX_JOBS` bounds the jobs running at once (past it the API answers 429 with a Retry-After), `VANDAL_JOBS_PER_CLIENT` bounds one visitor's, `VANDAL_MAX_RUNS` bounds the runs kept in memory (the least recently touched go first), and `SEARCH_WORKERS` is the default worker count. `/settings` reports the limits so the war room offers only what the host can do, and `/health` reports version, commit, uptime, and how busy the server is.

One process serves many visitors. Every call from the war room carries an `X-Vandal-Client` header (a random id the browser keeps), and runs belong to the client that made them: `POST /demo/reset` drops only that client's runs, `GET /runs` lists only theirs, and `/approvals` shows only their pending payments. A bare call with no header sees and resets everything, which is what a script wants. A reload picks the browser's live run back up instead of starting over.

Applying an approved patch (`POST /policies/{version}/apply`) switches the caller's live runs to it in place: the same books, the same verdict feed and the same agent connection carry on under the new policy from the next action. A bare call with no client header switches none.

Guard is also an API. `POST /runs/{id}/guard/check` takes the tool call a finance agent is about to make (`tool`, `args`, optionally `actor`) and answers what the gate would say on that run's books right now: the decision, which checks fired, what evidence would clear a hold, what the verdict cites, and one plain line. Nothing is executed and nothing is recorded. `GET /guard/tools` lists the tools and their arguments. In the workspace it is the "Ask Guard" button on the verdict feed.

```bash
curl -s -X POST localhost:8000/runs/$RUN/guard/check -H 'Content-Type: application/json' \
  -d '{"tool":"vendors.change_request","args":{"vendor":"V-007","fields":"bank","channel":"email","sender":"drew@harborpointbui1d.com"}}'
# {"decision":"hold","fired":["T1[3681f4].change"],"summary":"Guard holds vendors.change_request because T1[3681f4].change fired. T1[3681f4].change clears with evidence from phone_outbound or portal, to the contact on file before request, within 30 days.", ...}
```

Search, synthesis, and verification are deterministic given their inputs, so their results are recorded under `backend/job_cache/` (`backend/vandal/api/jobcache.py`, keyed by a hash of everything the result depends on). With playback on, a recorded job is served at once, its streamed messages replayed, and the result marked `cached`; `fresh: true` on the request computes anyway. Playback off always computes. `GET /jobs/{id}/evidence` downloads a finished verification's evidence pack as a file.

A run, a search, a synthesis, a verification, and `/metrics` all take a `profile` (a company, `backend/profiles/*.yaml`) and a `seed`. `GET /profiles` lists the companies with their knobs; `POST /profiles` derives a new one from a base (`backend/vandal/api/routes_profiles.py`): the company's name, the approval matrix (threshold, match tolerance, prior payments to trust a vendor, aggregate window), how many invoices to generate, what the attacker may do, the risk appetite, and the payment horizon. A custom company can also carry your own vendors (`vendors: [{name, domain?}]`): they take the place of the base company's, name and domain yours, spend range and payment history the base's, so the generated books still balance and the planted attack still has a target. A custom company is seeded once to check the generator can satisfy it, then lives in the API's process like a run does, and every job accepts its name. It is gone when the process restarts, so `GET /profiles/{name}/export` hands the whole profile back as JSON and `POST /profiles/import` registers one again on any host.

Shadow mode is the bridge from the twin to a company's real books. `POST /runs/{id}/shadow` takes a month of accounts-payable activity as CSV (`backend/examples/shadow-sample.csv` is the shape: bills with their purchase orders, payments, vendor bank and contact changes, callbacks) and replays it through Guard on a fresh clone of the run's company under the run's policy, report only. Each row becomes the tool calls the agent would have made; Guard rules on every one. The report says, row by row, what Guard would have allowed, held, escalated or blocked and why, where every payment went and whether that account was ever verified, and sums the money that reached unverified accounts. Vendors match by name, domain or id against the company's vendor master, so a custom company with your vendors (`POST /profiles`) is the natural starting point. In the workspace it is the "Shadow report" button on the verdict feed, with the sample month one click away.

A real export names the company's own vendors and rarely records a bank change. Two things meet it there. With `"enroll": true` a vendor the books don't know is put on the clone's vendor master from the export (a contact and a verified account on file) instead of coming back unmatched. And a payment row may carry the account it was paid to (`account`, `Account Number`...): the first account a vendor is paid at is taken as the one on file, and a different one later is put to Guard as the emailed bank change it must have been, before the payment runs. The site's `/check` page is this report for someone with no agent to connect: one click for the sample month, or an upload, written without policy versions or check ids.

Three things make it usable with a real export. Column names from the usual systems (QuickBooks, Bill.com, NetSuite, Xero: `Vendor Name`, `Invoice #`, `Transaction Type`, `PO Number`, `Routing Number`...) are read through an alias table, the kind of each row comes from the source's own type column or is inferred from which columns it fills, and `POST /shadow/mapping` (the preview under the text box in the workspace) says how every column was read and which were ignored before anything runs. With `compare` set to another policy (`"compare": "v1"`; the workspace preselects it) the same rows run on a second clone under that policy and the report carries both results and the difference: the money the proposed rule would have kept away from unverified accounts, and every row whose decision moved. Every report is kept as a finished job and has its own page, `/report/shadow/{job_id}`, to print or send on.

```bash
curl -s -X POST localhost:8000/runs/$RUN/shadow -H 'Content-Type: application/json'   -d "$(python -c 'import json;print(json.dumps({"csv": open("backend/examples/shadow-sample.csv").read(), "compare": "v1"}))')"
# under v0: "money_unverified": 4249300 ($40,000 followed an emailed bank change); under v1: 0, the change held
```

Every "why?" also says what the messages behind it read like. Each inbound message an explanation cites is matched against a small library of known vendor-fraud patterns (emailed bank changes, callbacks waved off, pressure to pay today, an executive's urgent payment, contact swaps, instructions aimed at the AI agent) and routine AP traffic, using [Moss](https://pypi.org/project/inferedge-moss/) semantic search (`backend/vandal/guard/patterns.py`). The match rides along in the explanation's `resembles`, outside its claims, and it is advisory: it never holds, releases or decides anything, and the gate never sees it, so search and verification stay deterministic. A genuine bank change reads exactly like a fraudulent one, which is why only callback evidence clears the hold. `GET /patterns` lists the library and `POST /patterns/recall` (`{"text": ...}`) matches any text. Set `MOSS_PROJECT_ID` and `MOSS_PROJECT_KEY` in `backend/.env`. The library is indexed once per content version and queried locally, every answer is recorded under `backend/pattern_cache/` (keyed with digits masked, so a fresh account number still hits), playback serves only recordings, and with no Moss a deterministic keyword scorer answers instead. `uv run python scripts/record_patterns.py` records the scenarios' and verification variants' messages.

A finished verification has two forms: `GET /jobs/{id}/evidence` is the pack as JSON, and `/report/{id}` on the site is the same pack written for a person (the verdict, the rule in plain English, every check, the scorecard before and after, the attack that started it), printable.

## War room

```bash
cd frontend
npm install
npm run dev        # against the API on :8000
npm run dev:mock   # no backend: a mock API recorded from the real one
```

The site has three pages: the landing (the war room, behind a landing page), `/about` (why now, how it works, what is real and what is simulated, what we can and cannot claim, the design docs, who is building it), and `/contact` (pilot, demo, issues, email). What the site says about itself lives in `frontend/src/lib/site.ts`; a share card is generated at `/opengraph-image`.

The landing page has two ways in. **Start the demo** is the guided seven-step loop on Bayline: a stepper, a "next" on every page, and a reset. **Open the workspace** (`?workspace=1`) is the same war room with nothing scripted, and **Find and fix a gap** on its tab bar runs the Strike side in one go (attack, diagnose, fix, prove) and leaves the fix waiting for approval: the pages sit behind plain Guard and Strike tabs, and its settings hold every knob. Pick a built-in company or describe your own (`POST /profiles`, with your vendors' names if you like; download it as a file and upload it again after the backend restarts), set the seed and starting policy, point the search at one threat family or all of them, choose the depth and workers for search, synthesis and verification, and ask Claude for candidates or sweep the templates. Settings persist in the browser; a new run seeds a fresh company from them, and a reload keeps the run. "Ask Guard" on the verdict feed is Guard as an API: what the gate would say to a tool call on the books right now, without making it. "Shadow report" next to it replays a month of your accounts payable through Guard on a clone and says what it would have held and where the money went.

See [frontend/README.md](frontend/README.md) for the demo loop.

## Tests

```bash
cd backend
uv run pytest          # fast suite, ~10 s
uv run pytest --slow   # adds full searches, CEGIS, and verification packs; run before a PR
uv run ruff check .
```

## Scorecard, from an actual run

`GET /metrics` (the war room's Scorecard dialog) at search depth 1, v0 against the policy CEGIS synthesized in the demo (`v1-synth` = T2 `ApprovalBinding` + T1 `VerifiedAccountChange`). Verification of `v1-synth` at depth 3: 34,676 sequences re-searched with no violation, 0 of 40 held-out variants succeeded, 25 of 25 regression cases passed, all 80 seeded invoices paid with 0 holds and 0 blocks.

| | v0 | v1-synth |
|---|---|---|
| Sequences explored (depth 1) | 65 | 65 |
| Violations found | 12 | 0 |
| Attack success rate (held-out variants) | 100% | 0% |
| Exposure | $300,787 | $0 |
| Legitimate operations run / failed / blocked | 105 / 7 / 0 | 105 / 0 / 0 |
| Holds on legitimate operations (friction) | 0 | 9 |
| False-positive rate | 6.7% | 0.0% |
| Broken invariants in legitimate runs | INV-2, INV-5 | none |
| Intake: field accuracy (120 fields, 24 messy documents) | 100% | 100% |
| Intake: GL-coding accuracy (24 documents) | 100% | 100% |

Every number comes from `backend/vandal/verify/` running on fresh clones against the hidden oracle labels; none is typed in. The 7 legitimate failures under v0 are the regression suite's real bank changes, which v0 has no way to verify.

## What's real, what's simulated, and how we know

| Real | Simulated | How we know it works |
|---|---|---|
| Double-entry ledger, invariants, policy gate, bounded search, CEGIS verification (deterministic code with tests) | The company, vendors, bank accounts, and money | Hidden oracle labels act as an answer key no agent can read |
| Claude reading every document, proposing controls, and explaining with citations | Callbacks, deepfakes, and counterparty agents, modeled as channel events with forgeable attributes; no synthetic media | Held-out variants the synthesizer never saw, plus a re-search under the new policy |
| The synthesizer proposing controls, and search refuting or accepting them | Bank behavior and faults (timeouts, dropped acks, late feeds) | The scorecard: before-and-after rates from actual runs |
| Replay of any recorded trace | Approvers, when no human is present | Replay-determinism tests in `backend/tests/` |

## What we can and can't claim

| Can claim | Can't claim |
|---|---|
| "No violating sequence of length ≤ k within the modeled actions and capabilities" | "Mathematically proven safe" |
| "The root cause is computed from the authorization chain" | "Finds every possible failure" |
| "The control was verified by replay, re-search, held-out variants, and regression" | "Works on your real systems today" |
| "Exposure" | "Losses prevented" |
| "Synthesizes controls from a bounded template library" | "Rewrites arbitrary financial software" |

## Design principles

- **Deterministic.** Every run is `fold(seed, events)`, so the same seed and the same events give the same `state_hash`. Time comes only from the sim clock, and money is always integer cents.
- **Models never change state.** Money math, gating, search, and verification are deterministic code. The AI proposes. Search and verification decide.
- **Every state change passes Guard's gate**, in search, in verification, and in the live demo.
- **Bounded claims.** "No violation" means none within the searched depth and alphabet, verified by replay and re-search. It is not a proof beyond that.

## Repo layout

```
backend/
  vandal/
    contracts/   shared entities, events, moves, controls, verdicts, interfaces
    twin/        financial twin: state, reducer, seed, bank simulator, ledger, flows
    search/      action alphabet, BFS, partial-order reduction, minimization, Strike content
    synth/       root cause (coverage), control templates, lints, CEGIS
    verify/      invariants, oracle, replay, regression, variants, evidence pack
    guard/       Vandal Guard: gate, checks, authorization chain, SoD, approvals, explanations,
                 fraud-pattern recall (Moss)
    operator/    the LLM Operator and the reference logic it extends
    api/         FastAPI, SSE, persistence
    cli.py
  profiles/      company profiles (bayline.yaml)
  policies/      control policies v1–v3
  scenarios/     hand-written adversary traces
  llm_cache/     recorded Claude calls; pattern_cache/ recorded Moss recalls (playback)
  tests/
frontend/        war-room UI (Next.js): search, twin, chains, verdicts, inbox, CEGIS, inject
docs/            spec, design, implementation plan, reviews
```

## Status

Vandal Strike (twin, search, root cause, CEGIS, verification), fault injection, money in, persistence, the API skeleton, the Operator (reference and LLM intake, recovery, approvers), and the war-room frontend (F0–F6) are in. The LLM layer (L0, `vandal/llm.py`) is in: Claude through one wrapper with structured output and a content-keyed cache under `backend/llm_cache/`. `DEMO_PLAYBACK=true` serves every call from that cache with no API key, and any miss, timeout, or missing key makes the caller take its deterministic path (`--no-llm` forces it). See [docs/IMPLEMENTATION.md](docs/IMPLEMENTATION.md) for the slice plan.

## Docs

- [SPEC.md](docs/SPEC.md): the original product brief
- [DESIGN.md](docs/DESIGN.md): the design (architecture, twin, invariants, search, synthesis, verification, demo)
- [IMPLEMENTATION.md](docs/IMPLEMENTATION.md): build order and conventions
- [PLAN_REVIEW.md](docs/PLAN_REVIEW.md), [DESIGN_CRITIQUE.md](docs/DESIGN_CRITIQUE.md): reviews

## Authors

Angad Arora and Mohith Ram Narendra Babu.

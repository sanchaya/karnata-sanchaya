# Data collection as an engineering practice (plan)

Status: **Phases 1 and 2 built (2026-12-08); the rest planned.** Decisions taken: the repository stays public; merging a pull request accepts collected candidates; the first collectors are `scout-wikidata`, `scout-archive` and `scout-library` (Wikidata, the Internet Archive and the library collections); pull requests are weekly.

**What exists now**
- `.github/workflows/collect.yml`: Mondays 02:00 UTC and by hand. Runs `scripts/agents/collect.mjs`, which runs the three scouts against the public sources only, screens each candidate with the Verifier's rules (duplicate, outside Karnataka, licence gate), writes `data/inbox/<agent>/<date>.json` (and the rejects with reasons), runs `npm run check`, opens one pull request and reports the required `check` status on it (pull requests opened with the workflow token do not start the normal checks).
- `data/inbox/seen.json` remembers everything proposed, so nothing is proposed twice, even after files are pruned.
- `test/inbox.test.js` validates every merged inbox file on every run of `npm test` (schema, https source, no rejected candidate, no duplicates, no pasted source text, at most 500 items).
- After a merge and deploy the server stages the files in the Agents tab as proposed candidates (`importInbox`, once per runner cycle, idempotent). Still needed before anything is public: the usual review in the Agents tab.
- One-time setting: Settings, Actions, General, tick **Allow GitHub Actions to create and approve pull requests**.
- The server's own scouts keep running too. Switch them off once the pull requests are flowing (`AGENTS_AUTORUN=false`, or just ignore the duplicates: the same key is stored once).

## Where we are

- **No AI model is used today.** Every agent in `scripts/agents/` is rules and arithmetic (relevance scores, licence gate, de-duplication, link checks). A model is an optional add-on (`LLM_BASE_URL`), off by default. So the cost problem is not model fees; it is **where the work runs, who can see it, and how it is reviewed**.
- The agents now run **inside the app server** every 15 minutes (`server/agents-autorun.js`). It works and costs nothing extra, but the work shares the web process, leaves no history in git, and is reviewed only in the Agents tab.
- GitHub Actions failed earlier for one reason: the runner called the live app's API and Cloudflare's bot check refused GitHub's servers. That is a design flaw, not a GitHub flaw.

## The idea

**Git is the queue, the ledger and the transport. Actions are stateless workers. A person merges.**

1. A scheduled or manual workflow runs a collector.
2. The collector **never calls the app**. It reads the repository, fetches public sources (Wikidata, Internet Archive, libraries), applies the same rules, and writes plain JSON files under `data/inbox/<agent>/`.
3. The workflow opens **one pull request per agent per run** with the files and a short report (counts, licence decisions, rejects with reasons).
4. CI checks the PR: schema, licence gate, duplicates against the atlas, no Kannada added without a "needs proofreading" flag.
5. **Merging is accepting.** On deploy, accepted inbox files are imported into the database as proposed records, still needing the normal review before anything is public.

Why this is cheaper and better: Actions are free for a public repository on standard runners; the Coolify box does no collection work; every proposal has a diff, an author (the bot), a reviewer and a revert; nothing needs a token to reach the app, so Cloudflare is irrelevant.

## Triggers ("hooks")

| Trigger | Use |
|---|---|
| `schedule` (cron) | Weekly scouts, daily screening. Cron is the floor, not the only door. |
| `workflow_dispatch` | "Run now" by hand from the Actions tab. |
| `issues` labelled `collect:<topic>` | A person asks for a topic ("collect inscriptions of Kadamba Hangal"); the workflow runs the scout for it and comments with the PR. |
| `push` to `data/inbox/**` | Validate, de-duplicate, label the PR `needs-review`. |
| `pull_request` merged | Mark the inbox files accepted; deploy imports them. |
| `repository_dispatch` | Optional: the admin "Run now" button wakes a workflow (needs one narrow token; skip until wanted). |

## Which work goes where

| Work | Home | Why |
|---|---|---|
| Scouts (Wikidata, archive, library), screen-text, deep-read, segments | **Actions** | Network-bound, stateless, no database needed. |
| Link checks (verify), strategist, exam drafts | **Actions** | Need only the repository's data. |
| Guardian full check (tests, new Kannada from git) | **Actions** (already manual) | Needs tests and git history. |
| Live-site check, runner heartbeat, accept/reject screen, public Exam coach | **Server** | Needs the live database or the live site. |
| Builder (edits code) | **Developer machine, PR only** | Never pushes to main. |

## Rules for every workflow

- Deterministic rules first; a model only if a rule cannot do the job, and then behind a variable.
- Idempotent: a stable key per item (as `agent_items.key_hash` today); running twice adds nothing.
- Least privilege: `contents: read` plus `pull-requests: write` only on the collector job; actions pinned by commit SHA; no `pull_request_target`; no secrets for scouts.
- Polite to sources: respect rate limits and robots rules; identify with a generic user agent that carries no personal contact details.
- Licence gate before anything is staged (`LICENSING.md`); the reason is recorded in the PR.
- Small PRs: batch, cap items per run, close superseded PRs.
- Kannada written by a tool stays a draft until a native reader signs off.

## Phases

1. **Pilot (one agent):** move `scout-wikidata` to a weekly workflow that opens an inbox PR. Exit: three weekly PRs merged, zero duplicates, minutes per run under 5.
2. **Validation in CI:** schema + licence + duplicate checks on `data/inbox/**`; import-on-deploy for merged files.
3. **Move the rest of the network-bound agents;** keep the server runner only for what needs the database, and turn off `AGENTS_AUTORUN` for agents that moved.
4. **Issue-driven requests** (`collect:<topic>`), then optionally the admin "Run now" dispatch.
5. **Review dashboard:** the Agents tab lists open inbox PRs and counts, read only, so there is still one place to look.

## Costs and limits to watch

- Actions minutes: free on a public repository; a private repository has a monthly allowance (2,000 minutes on the free plan), so check before any change of visibility.
- Scheduled workflows are paused after 60 days without repository activity; a weekly heartbeat commit or a Guardian check on the server catches this.
- Repository growth: keep inbox JSON small, prune merged files after import, never commit raw page text (facts only, as today).
- GitHub or source sites may rate-limit shared runner IPs; retry with back-off and cap per-run requests.
- Two places to accept (PR merge and the Agents tab) can confuse. Rule: **collected candidates are accepted by merging; quiz drafts and server-only items are accepted in the Agents tab.**

## Measures (review monthly)

Minutes used, PRs opened vs merged, duplicate and licence rejects, time from PR to merge, items imported, items later found wrong.

## Decisions needed before Phase 1

1. Is the repository staying public (keeps Actions free)?
2. Merge to accept, or keep accepting in the Agents tab only? (This plan recommends merge for collected candidates.)
3. Which collector first? (Recommended: `scout-wikidata`, the smallest.)
4. Are weekly PRs acceptable noise, or should they be batched monthly?

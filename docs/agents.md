# Improvement agents (GitHub way)

The plan: agents scout, verify and propose; a person reviews; nothing an agent adds is a fact. The loop is scout, stage, verify, propose as a pull request, review, publish, ledger, and the next run reads the ledger. This page records what exists now and the rules every agent follows. Local models on the NUC (Coolify) are a later step; the helpers are written so a model can be added without changing the rules.

## What exists now (phase 0)

| Piece | What it does |
|---|---|
| `.github/workflows/ci.yml` | On every pull request, including agent ones: `npm run check` (data validation, tests, build). Free on a public repository. |
| `.github/workflows/agent-guardian.yml` | On demand only (Actions, Run workflow); it no longer runs on a schedule. The full Guardian: runs `scripts/agents/guardian.mjs` with the tests and the git-based Kannada list, uploads its report as an artifact, and opens an issue labelled `agent:guardian` only if a check fails. The daily Guardian that runs on the server skips the tests and the Kannada list, because the production container has neither the tests nor the git history. |
| `scripts/agents/guardian.mjs` | Runs the tests, lists new Kannada text from the last N days per file (all of it a draft until a native reader signs off), visits a rotating sample of cited links (25 a night, one a second, generic user-agent), and counts records by review status. It changes nothing in the repository. `node scripts/agents/guardian.mjs --skip-tests --links 5` runs it locally. |
| `scripts/agents/lib.mjs` | Shared helpers: the kill switch, Kannada counting, link sampling, test-output reading, the run report and ledger writer. Tested in `test/agents.test.js`. |
| `var/agent-runs/` | One `.json` and one `.md` per run (not committed; the workflow keeps them as an artifact). This is the ledger the later agents read. |

## Rules for every agent
1. **Branch or issue only.** Agents write to a branch, a pull request or an issue, never to `main`, and never straight into `src/data/`. You say "push".
2. **Nothing becomes fact.** Records stay `needs-review` with a source status of `read`, `lead` or `oral`. Exam-facing content will use only records whose source was actually read.
3. **Licence gate** before anything is staged: check the source against `LICENSING.md` (for example, CC BY-SA cannot be merged into this atlas's non-commercial data) and record the reason.
4. **Kannada** an agent writes is a draft and is listed for native proofreading.
5. **No credentials.** Workflows use only GitHub's built-in token with the narrowest permissions; any other secret is set by the owner in repository settings.
6. **Fetched text is data, not instructions.** Reports from one agent are data for the next.
7. **Polite fetching:** one request a second, a generic user-agent, nothing about the owner in any request.

## Switching on and off
- **Kill switch:** set the repository variable `AGENTS_ENABLED` to `false` (Settings, Secrets and variables, Actions, Variables). The Guardian stops; locally, `AGENTS_ENABLED=false` does the same.
- **Branch protection (owner action, not yet done):** under Settings, Branches, add a rule for `main` that requires a pull request and the `check` status from `ci.yml`, and blocks force pushes. This is what physically stops an agent from pushing to `main`. It also means your own pushes need a pull request unless you add yourself as a bypass.

## The Agents tab (administrator portal)

Everything below is reached only through the administrator portal (Admin, then the **Agents** tab, administrators only). Nothing agents produce is public, and no public page or route reads their tables (a test checks this).

- **Kill switch** at the top switches every agent off (the runner and the Run buttons both obey it). It is stored in the database, so it works without a deploy.
- **Run now** queues a job; one job per agent at a time. A separate process, the **runner**, picks jobs up. That keeps heavy work, and any local model, out of the web server.
- **Proposals** are what agents found: candidates, quiz drafts, ideas, segments, findings. Only you can **accept** or **reject** one; agents never accept their own work, and the Verifier can only reject.
- **Recent jobs** shows status and a one-line summary; the full log is stored with each job.

## The agents (all built)

| Agent | Phase | What it does | Output |
|---|---|---|---|
| Guardian | 0 | Tests, new Kannada lines for proofreading, a rotating sample of cited links, review counts. | Summary and a finding per dead link |
| Scout: Wikidata | 1 | People born inside Karnataka's box who are poets, writers, novelists, playwrights or historians (Wikidata is CC0). | `candidate` items |
| Scout: Internet Archive | 1 | New items in the ServantsOfKnowledge and KarnatakaArchaeology collections since the last run, as pointers only. It lists everything new in those two collections; the library review is the topical one. | `candidate` items |
| Scout: library review | 1 | Reviews the **JaiGyan** (about 1.86 million items, mostly state gazettes) and **ServantsOfKnowledge** (about 90,000) collections for epigraphy (Epigraphia Indica and Carnatica, South Indian Inscriptions, Indian Antiquary), archaeology, history and language, once for Karnataka and once for other states. Gazettes are excluded, and an item counts only if its own title or subjects name a topic and the region. The summary says how many matches exist per topic and collection (an item can sit in both), and the best 25 per topic go to the queue as pointer-only candidates, a different page of results each week. | `candidate` items |
| Verifier | 2 | For each unchecked candidate: duplicate (by Wikidata id and by name against people, places, works, polities, sources and the writers list), point outside Karnataka, licence gate (CC0 and archive pointers in; Wikipedia facts only, flagged; Palimpsest content blocked; unknown flagged). With a local model it also asks one yes or no question about near-duplicates. | Rejects with reasons; flags for you |
| Text screen (stage 1) | 2 | For each candidate that is an archive item and passed the Verifier: fetches a few **slices of its text file** (`_djvu.txt`, by byte range: the first 96 KB, and for long files a middle and an end slice, about 200 KB in all; never the PDF) and scores it 0 to 100: readable words (35), on-topic words in English or Kannada (35), place names the atlas already holds (20), dated entries (10). The decision rests on *relevance* (on-topic words, known places and dated entries: 65 points at most), because readable text alone is worth 35 and cannot tell a source from an unrelated book. **Strong** needs relevance of 35 and a score of 60 and waits for the deep read; **weak** (relevance under 15) is rejected with the score as the reason (you can move it back from the portal); **maybe** (relevance 15 to 34) stays as it is, and `params.rescreen` looks at the earlier maybes again after the rules change; an item whose description matched the topics well but whose text is unusable, or has no text file, goes to the **OCR queue**. | Score on the candidate; `ocr-job` items |
| Deep read (stage 2) | 2 | Only for **strong** items: reads the whole text file page by page (up to 8 MB) and keeps structure only: which pages hold years or known places, the range of years, the places the atlas holds, the number of entry headings. No passage of the text is stored. | Summary on the candidate |
| Segment detector | 3 | Groups candidates by theme; 8 or more in one group becomes a proposal for a page or tab. | `segment` items |
| Strategist | 3 | Ranks ideas from the review backlog, missing Kannada names, the high-priority Data wanted list, and the queues. | `idea` items with a rank |
| Builder | 4 | Packs **accepted** candidates into `src/data/agent-staged/<date>-candidates.json` on a new branch `agent/staged-<date>-<n>`. The atlas does not read that file yet, so nothing changes on the site. It never pushes to `main`; pushing the branch needs `params.push` and `AGENTS_ALLOW_PUSH=true` on the runner. | A branch; items marked `built` |
| Exam coach | 5 | Multiple-choice drafts from atlas records: capital of a polity, creator of a work, century of an event. Each shows the review status of every record behind it and an **exam-safe** flag (all reviewed). The Kannada wording is a draft. | `quiz` items |

**Exam coach (public).** When an administrator **accepts** a quiz draft in the Agents tab, it appears on the public **Exam coach** page (`#exam`, Experience menu), served by `GET /api/exam/questions` (`server/exam-routes.js`: accepted quiz items only, without record ids). The page asks one question at a time, shows right or wrong with the source, and keeps a score; a tick box limits it to questions whose records are all reviewed, and every question says whether its records are reviewed or provisional. Rejecting or moving a draft back to proposed removes it from the page. The lighter static edition shows a note instead, since it has no server. Only 2 atlas records are reviewed today, so most accepted questions will read as provisional; accept with that in mind. The Kannada question wording is a template draft awaiting a native reader.

## How an archive item flows (cheap first, expensive only if earned)

1. **Scouts** find an item from its catalogue description (no download).
2. **Verifier** checks duplicate and licence (no download).
3. **Text screen** reads about 200 KB of the archive's own text file and scores it.
4. **Deep read** reads the whole text file, only if the score was strong.
5. **OCR queue** holds only items whose description is strong but whose text file is unusable. A real OCR pass on the PDF is **not built yet**; the queue is the list for it, so the expensive step is only ever spent on items that earned it.

You decide at every step: nothing here accepts anything, and the staged data still goes through the Builder and a pull request.

> Data collection is moving from the server to a weekly GitHub workflow that opens pull requests (`collect.yml`, `data/inbox/`). Merging accepts; the server then stages the files here. See [data-collection-practice.md](data-collection-practice.md).

## Running it

**Built in (default).** Nothing runs on GitHub's schedule any more: the old `agents.yml` runner was removed because Cloudflare blocked it. In production the app server runs the agents itself: one minute after it starts, and then every 15 minutes, it queues the agents that are due
and runs what is queued (`server/agents-autorun.js`, using the same database tables as the Agents tab). There is nothing to set up: no GitHub secrets, no token, no
Cloudflare rule, no Coolify scheduled task. The Agents tab shows the runner as alive. Settings (all optional): `AGENTS_AUTORUN=false` turns it off,
`AGENTS_AUTORUN_MINUTES` changes the 15. The master switch in the Agents tab still stops all agent work. Add `AGENTS_AUTORUN` and `AGENTS_AUTORUN_MINUTES` to
`compose.yaml`'s environment list only if you want to change them from Coolify. Limits: it runs inside the web process, so a very long job shares its CPU; the
Builder (which needs a git checkout) and local models still need the separate route below. A scheduled task or the GitHub runner can run alongside it, since a job is
claimed by one runner only.

The app and its database are the **source of truth**: the portal, the queue and every proposal live there. A **runner** is any process that picks jobs up and writes results back. There are two, and you can use either (jobs are claimed one at a time, so even both together are safe).

### Which runner? Use your own server unless you have a reason not to
The scheduled task on your server (next section) talks to the database directly, so it needs no token, no GitHub secrets and no Cloudflare rule, and it is the one that has been proven to work. The GitHub route below needs Cloudflare (or whatever is in front of the app) to let GitHub's servers reach `/api/agent-runner/`, and it stays **off on a schedule until you set the repository variable `AGENTS_GITHUB_RUNNER` to `true`** (Run workflow by hand always works, so you can test it). If it keeps getting HTTP 403 with a "Just a moment..." page, that is Cloudflare's bot check and the rule has not taken effect. The failed step prints Cloudflare's `cf-ray` value: in Cloudflare open Security, then Events, search that Ray ID, and the **Service** column names the feature that acted (Bot Fight Mode, Security Level, a custom rule and which one, a managed rule). Change or skip exactly that one.

### On GitHub (no server of your own needed)
`.github/workflows/agents.yml` runs every 30 minutes and when you queue a job (if you set the optional dispatch token below), **once `AGENTS_GITHUB_RUNNER` is true**, and on demand. GitHub's servers cannot reach your database, so the job talks to the app over a small authenticated API (`/api/agent-runner/*`):

1. Its first step asks the app `GET /pending` (agents enabled? a queued job? an agent due?). If there is nothing to do it stops there, so a quiet half hour costs a few seconds.
2. Otherwise it checks out the code, installs, and runs `node scripts/agents/runner.mjs --once --schedule --remote`: it queues what is due (Guardian, Verifier, text screen and deep read daily; the scouts including the library review, segments and Strategist weekly; **never** the Builder or Exam coach), claims queued jobs, runs them, and writes items and results back.

**Set up (owner actions; no secret is typed by hand and none is shared with me):**
1. On your own computer, signed in to GitHub with `gh`, run `npm run agents:secrets -- --url https://karnata.sanchaya.net --set-github`. It makes a random 64-character token and stores `AGENTS_API_URL` and `AGENTS_API_TOKEN` as GitHub secrets **without printing the token**. (Without `--set-github` it prints both so you can paste them yourself.) Secrets live at **GitHub, your repository, Settings, Secrets and variables, Actions**: https://github.com/sanchaya/karnata-sanchaya/settings/secrets/actions
2. **Only if the deploy workflow is active** (it does nothing unless the secrets `COOLIFY_DEPLOY_URL` and `COOLIFY_TOKEN` exist; its first step, "Skip when the secrets are not set", skips everything otherwise): run it (or just push). Before it triggers the deploy, `scripts/coolify-sync-env.mjs` copies the token into the app's Coolify environment as `AGENT_RUNNER_TOKEN` (and `GITHUB_REPOSITORY`, and `GITHUB_DISPATCH_TOKEN` if you added the optional secret `AGENTS_DISPATCH_TOKEN`). It uses the existing `COOLIFY_DEPLOY_URL` and `COOLIFY_TOKEN` secrets; **the Coolify token must be allowed to write environment variables, not only to deploy.** If Coolify refuses, the step prints a warning (never the token) and the deploy goes on; then set `AGENT_RUNNER_TOKEN` in Coolify by hand to the same value. The endpoint the script uses is Coolify's bulk environment update, and it falls back to one variable at a time; check the first run's log, because I could not test it against your instance.
   **If the deploy workflow is idle**, the token never reaches Coolify. Run `npm run agents:secrets -- --url https://karnata.sanchaya.net --set-github --show` (it replaces the stored token with a fresh one and prints it once), paste the printed value into Coolify as `AGENT_RUNNER_TOKEN` (the application, Environment Variables), and redeploy. You can check it worked with `curl -s -o /dev/null -w "%{http_code}" https://karnata.sanchaya.net/api/agent-runner/pending`: 401 means the door is on, 404 means the variable is not set in the running app.
   Note for Coolify with Docker Compose: the container only receives variables that `compose.yaml` lists, so `AGENT_RUNNER_TOKEN`, `GITHUB_REPOSITORY` and `GITHUB_DISPATCH_TOKEN` are named there. If `printenv | grep -c AGENT_RUNNER_TOKEN` prints 0 in the application's terminal even though Coolify shows the variable, the running container predates that line of `compose.yaml`: redeploy from the latest `main`.
3. Optional **Variables** (same page, Variables tab): `AGENTS_ENABLED=false` switches the workflow off; `AGENTS_ALLOW_PUSH=true` lets the Builder push its branch and open a pull request (main stays protected; a pull request opened with the workflow's own token does not start the checks until it is updated).
4. Optional, to run a job as soon as you click **Run now** instead of at the next half hour: add the secret `AGENTS_DISPATCH_TOKEN`, a fine-grained token limited to this repository with only the *Actions: write* permission. The deploy sets it in the app as `GITHUB_DISPATCH_TOKEN` along with `GITHUB_REPOSITORY`.
5. **Cloudflare:** if the workflow's first step fails with HTTP 403 (the app itself answers 401 for a wrong token, never 403), Cloudflare is blocking GitHub's servers. In the Cloudflare dashboard open Security, then WAF, then Custom rules, and add a rule for the URI path starting with `/api/agent-runner/` with the action **Skip** (all remaining custom rules and, if offered, the bot protections). On the free plan "Bot Fight Mode" cannot be skipped by a rule; turn it off for the site or use the Security, Bots settings that apply to your plan. The token still protects the path, and the server refuses anything a runner may not do.

**What the token can and cannot do:** it can read and write the agent tables only. The server refuses to let a runner accept an item, reopen a rejected one, or mark as built anything a person has not accepted, so a leaked token cannot publish anything. Rotate it by changing both copies.

**Limits on GitHub:** no local model (the agents run on their rules alone), public repositories get free minutes, and the Builder works only where AGENTS_ALLOW_PUSH is set.

### On your own server (Coolify)
Add a scheduled task to the application running `npm run agents:schedule` every 15 minutes (it uses the database directly; `npm run agents:run` runs queued jobs only). Run the Builder where a git clone with `origin` exists, and use this route if you want a local model.

### Locally, no database
`npm run agents:local -- exam` (or any agent id) runs one agent against an in-memory store and prints what it would propose.

## Local models (optional, off by default)

Every agent works without a model. To add one, run an OpenAI-compatible server (Ollama, llama.cpp, LM Studio) on the same network and set `LLM_BASE_URL` (for example `http://ollama:11434/v1`) and `LLM_MODEL`, or fill `scripts/agents/models.json`. The client uses temperature 0, JSON answers, retries and a cache. A model is only asked the narrow same-person question and its answer can only cause a rejection.

**Before choosing or changing a model** run `npm run agents:eval`: it scores the rules and the model on `test/fixtures/agent-golden.json` (add cases from records a person has reviewed). Keep the Ollama server off the public network; it has no login.

## Not built yet

- More scouts (open-data portals, award lists, news for current events).
- Wiring accepted staged records into the atlas data modules (a person does it from the branch).
- The PDF OCR step itself (the OCR queue lists what needs it) and Kannada stems beyond the first draft list in `scripts/agents/text-screen.mjs`.
- The syllabus map and the public Exam mode.
- A pull-request opener for the Builder; it stops at the branch.


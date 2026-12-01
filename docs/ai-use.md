# How AI is used here, and the rules against slop

"Slop" is fluent, confident, low-effort material that nobody checked. This project is a research atlas, so the rule is simple: **AI may draft and search; it never decides what is true, and nothing it makes is published without a person.** This page is the policy; the same rules are summarised for readers on the About page.

## What AI does in this project
- Helps write and test the software.
- Drafts notes, summaries and Kannada wording from cited sources.
- Runs the improvement agents (`docs/agents.md`): they scout new sources, check candidates, rank ideas and draft quiz questions.

## What AI does not do
- It does not supply facts. Dates, places, names and coordinates come from cited sources that were actually opened. A record's source status says what was done: `read` (the page or abstract was opened), `lead` (named by a search result or catalogue only) or `oral` (known from practice, no dated source yet).
- It does not approve. Every record starts as `needs-review`. Agents may reject a candidate, but only an administrator can accept one, and a test checks that the agents' routes work that way.
- It does not publish. Agent output lives behind the administrator portal. The Builder only makes a git branch; the repository's `main` branch needs a pull request that passes the `check` status.
- It does not write the last word in Kannada. Kannada drafted by AI is listed by the nightly Guardian for a native reader and stays a draft until one signs it off.
- It does not make pictures of real people, places or objects presented as real. Images come from sources with their licence named.
- It does not copy other projects' text. Where a source is licensed in a way the atlas cannot merge (for example CC BY-SA content into this atlas's non-commercial data), it is linked, not copied (`LICENSING.md` 3.18, and the Verifier's licence gate).

## Guardrails that exist today
| Rule | Where it is enforced |
|---|---|
| Records are `needs-review` until a person reviews them | the data model and `validate:data` |
| Sources carry a status, and "read" means opened | the source-status model, `docs/data-model.md` |
| Agents cannot accept their own work | `server/agents-routes.js` and `test/agents.test.js` |
| Licence gate before anything is staged | `scripts/agents/rules.mjs` (`licenceGate`) and the golden cases in `test/fixtures/agent-golden.json` |
| New Kannada is listed for proofreading every night | the Guardian (`scripts/agents/guardian.mjs`) |
| Quiz drafts say whether the records behind them are reviewed | the Exam coach, "exam-safe" flag |
| `main` cannot be force-pushed or deleted, and pull requests must pass `check` | GitHub branch protection |
| Cited links are sampled for rot | the Guardian |

## For contributors
- Say when AI helped. A suggestion that comes from an AI answer is welcome if you have opened the source it points to and give its page or item; one without a source is not.
- Do not paste AI-written Kannada as final. Mark it as a draft; a native reader will check it.
- Low-effort bulk submissions (many records with no opened source, or invented citations) are rejected, and the submitter's other submissions are looked at again.
- A reviewer who finds an invented source or fact in any AI-assisted record marks it `needs-review` again and notes why.

## Checking an AI-made record yourself
Open the cited source, find the page or item the record names, and confirm the date, place and name. If the source does not say it, the record is wrong or unsupported: reject it.

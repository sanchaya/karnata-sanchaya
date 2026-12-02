# Community user guide

Updated: 2026-10-19

The public atlas is readable without an account. An account is needed only to submit, review or administer research. All edits are saved in MariaDB; the browser is never the research-data source of truth.

## ಖಾತೆ ತೆರೆಯುವುದು / Create an account

1. Open **Contribute / ಕೊಡುಗೆ ನೀಡಿ** (the role guide and point rules are under **How does this work?**), choose **Register**, and provide your name, email and a password, and accept the terms. Add your profession and institution later under **Profile**.
2. Choose a password of at least 12 characters and explicitly accept the community and privacy policies.
3. Sanchaya reviews the request. A pending account may sign in and complete its profile, but cannot submit research until approved.
4. If you forget the password, choose **Forgot password?**. The one-time link expires after the configured interval and invalidates existing sessions when used.

Never send a password or reset link to an administrator. Administrators cannot read passwords.

## Finding the right workspace

- **Dynasty map / ರಾಜವಂಶ ಭೂಪಟ (`#dynasties`)** shows, for a chosen year, the dynasties active then and where the atlas holds evidence for them. Shading is not a border; open rings are places with no record yet, so they are good starting points for a contribution. Use *Maps by era* for snapshots and *Download & share* for the poster.
- **Name and administration / ಹೆಸರು ಮತ್ತು ಆಡಳಿತ (`#karnataka-history`)** shows where the name Karnataka first appears and what scholars think it means, and how the Kannada country was divided and then unified between 1657 and 1997, with the uprisings of 1800 to 1858. It records facts from the Census 2004 Historical Atlas of Karnataka.
- **Who ruled here? / ಇಲ್ಲಿ ಯಾರು ಆಳಿದರು? (`#who-ruled`)** lists the dynasties with records near a place you pick, in time order.
- **Resources / ಆಕರಗಳು (`#research`)** lists the atlas's sources. A one-line summary and a single toolbar (search, type, tier, status and an Itihasa Darshana filter) sit above a paged list of compact rows; the source-tier explanation, the atlas citation and bibliography export, and the acknowledgement policy are folded panels. Use *Show more* to load further sources.
- **Research tasks / ಸಂಶೋಧನಾ ಕಾರ್ಯಗಳು (`#research-tasks`)** is the public task marketplace. Category chips (or the category list on a phone) and the search box narrow the open tasks; each card names its place in words and links to the contribution form with the record selected; *Show more* loads further tasks. Search by subject, district, priority or evidence gap before choosing work.
- **Contribute / ಕೊಡುಗೆ ನೀಡಿ (`#contribute`)** contains only contribution work: a new guided submission, your drafts/submissions and collaboration proposals.
- **My account / ನನ್ನ ಖಾತೆ (`#account`)** is where everyone lands after signing in. It shows what you have contributed (approved, with reviewers, waiting on you), up to four suggested next steps for your role, any reviewer comments asking for changes, and your recent contributions.
- **The workspace bar** appears at the top of every signed-in page (account, contribute, profile, review queue, people, data and site) and lists only what your role allows: everyone sees Home, Contribute and Profile; reviewers also see Review; administrators also see People (account approvals, verification, campaigns) and Data and site (the dataset editor, statistics, agents). Data and site opens inside the normal portal header and menu, like the other tabs, instead of in its own full-screen shell. The project menu has one entry, My account, instead of separate contribute, profile, review and administration links (Contribute stays in the menu only for signed-out visitors). Pages do not repeat the menu's links inside themselves.
- **Profile / ಪ್ರೊಫೈಲ್ (`#profile`)** contains identity, affiliation, verification, notifications, contribution history and certificates.
- **Evidence workflow / ಸಾಕ್ಷ್ಯ ಕಾರ್ಯವಿಧಾನ (`#evidence`)** is divided into Overview, Priorities and Work queue so the whole evidence board is not shown at once. The overview lists the first coin and boundary records with a *Show all* button; the work queue shows only columns that hold tasks as full-width card grids, with empty states collapsed to a small chip.
- **Review queue / ಪರಿಶೀಲನಾ ಸರದಿ (`#reviews`)** appears only for reviewers and administrators.
- **User operations / ಬಳಕೆದಾರ ನಿರ್ವಹಣೆ (`#operations`)** appears only for administrators and contains account approval, identity verification and research-campaign controls.
- **Data administration (`#admin`)** separates Overview, Dataset editor, Translation review and Research discovery into tabs. Use the Dataset editor for records, sources, citations, relationships, imports, validation and MariaDB revisions—not for user approvals.
- **India research (`#india-research`)** is the broad discovery index. Its imported leads are not promoted to the Karnataka atlas until independently verified.

Old `#community` bookmarks continue to open the focused Contribution workspace.

## Guidance by role

### Student or member of the public

- Explore the timeline, district pages and citations before proposing a change.
- Use the contextual **Contribute** action so the stable record ID is carried into the form.
- Explain what should change and cite a durable source with a page, inscription or catalogue locator.

### Teacher, lecturer or faculty member

- Share a URL containing the selected year and map location with a class.
- Ask students to join a scoped research campaign created by an administrator.
- Treat research candidates as questions to verify, not settled claims.

### Researcher or contributor

- Save a draft before submitting it for review.
- Provide the narrowest defensible date, exact or explicitly approximate coordinates, source publication and locator.
- Respond to a request for changes by editing and resubmitting the same contribution; do not create a duplicate.
- Institution-ID verification is optional. Uploaded documents remain private and follow the retention policy.

### Reviewer

- Check the cited edition or authority source independently.
- Verify the claim, place, date, people/dynasty relationships and Kannada/English meaning.
- Approve, request changes or reject with a useful public note. Never approve your own submission.
- A completed review is not automatically a public release; it enters the approved dataset workflow.

### Verification officer

- Review institution verification in the restricted queue.
- Record only the decision and necessary note. Do not copy identity-document details into public fields.
- Follow the document-deletion schedule in the governance policy.

### Administrator

1. Open **User operations / ಬಳಕೆದಾರ ನಿರ್ವಹಣೆ → Account approvals**.
2. Check the applicant's name, profession and affiliation; approve or reject the account.
3. Appoint reviewer or verification-officer roles only after confirming competence and scope. Grant export access sparingly.
4. Manage campaigns from User operations; imported CSV/KML batches and rows remain in the Contribution and Review workspaces and still require review.
5. Use the separate Review queue for moderation and Data administration for canonical records, citations and release readiness. Publish only a validated, approved MariaDB revision.

Suspending an account blocks sign-in without deleting its historical audit record. Re-approving reactivates it.

## Password-recovery operations

Production requires `RESEND_API_KEY`, `MAIL_FROM`, `APP_ORIGIN` and `PASSWORD_RESET_MINUTES`. Reset tokens are random, stored only as SHA-256 hashes, expire, work once and invalidate all active sessions. Local development returns a preview link when mail is not configured; production never exposes it.

## Contacting the atlas team

Open **ಸಂಪರ್ಕಿಸಿ / Contact** (`#contact`) from either the live portal or GitHub Pages. Choose a topic, add a subject and message, and accept the message-storage consent. A name and reply email are optional. A successful submission returns a `KHA-…` reference number; keep it when following up. If the live service is temporarily unavailable, the form keeps the entered text and offers a copy action before retrying.

Administrators review these messages in **Admin → Inbox**. **Admin → Integrations** securely configures optional Telegram and WhatsApp notifications for submissions from both portal editions; GitHub Pages itself never stores provider credentials.

Messages are stored in the live MariaDB inbox even when submitted from GitHub Pages. They are distinct from cited dataset contributions: use **Contribute** when proposing a historical record or correction that should enter scholarly review.

## Troubleshooting

- **Contribution service unavailable:** you are viewing the static GitHub Pages edition or the live API is offline. Continue browsing, then use the live portal to contribute.
- **Account pending:** wait for Sanchaya approval; keep your profile and affiliation accurate.
- **Reset email absent:** check spam, confirm the production mail settings and retry after the rate-limit window. The response never reveals whether an email is registered.
- **Reviewer/admin tab absent:** the approved account has not been appointed to that role. An administrator must assign it.

See [community governance](community-governance.md), [community operations](community-operations.md) and [live deployment](live-deployment.md) for policy and operator procedures.

## Signed-in menu

The bar under your name shows **Contribute** and **Profile** for everyone, **Review** for reviewers, and **Accounts & approvals** plus **Dataset records** (`#admin`) for administrators. Institution verification for a badge is optional and sits in a collapsed section of the Profile page.

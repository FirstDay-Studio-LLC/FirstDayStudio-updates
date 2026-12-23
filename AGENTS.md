# Working on the FirstDay update feed (for AI assistants and people)

`latest.json`, read once a day by FirstDay Display Pro and Display Lite to offer an "Update X.Y.Z" button. Owned by the FirstDay-Studio-LLC GitHub organization (moved from the owner's personal account `goku2k`
in Nov 2026); use `FirstDay-Studio-LLC/<repo>` in links.

## Project plans (read first)
- This repository is part of FirstDay Display Pro and Lite. Their plans: `docs/PROJECT-PLAN.md` in `FirstDay-Studio-LLC/FirstDayDisplayPro` and `FirstDay-Studio-LLC/FirstDayStudioLite`. This repository's own notes: [`docs/PROJECT-PLAN.md`](docs/PROJECT-PLAN.md)

Update the plan in the same pull request as the work. If the plan and this file disagree, this file wins.

## How changes reach `main`
1. Start from the latest `main` (`git fetch`, branch from `origin/main`) and check open pull requests and branches first.
2. Work on a branch named `claude/<topic>`, `chatgpt/<topic>` or `codex/<topic>`.
3. Open a pull request into `main` that says what changed and how it was checked.
4. Agents may merge qualifying pull requests under the standing rule below. Never push to `main`, never force-push it or rewrite its history.
5. No logins, account creation, entering personal data, purchases, destructive actions or contacting anyone on the
   owner's behalf: ask the owner to do those steps (hosting panel, DNS, API keys, email).
6. Never claim something was tested without evidence (command, OS, run link or screenshot, exit code).

## Building, previewing and deploying
- No build step. Check JSON syntax before opening a pull request (for example `python3 -m json.tool latest.json`).
- Churches' copies read `main` directly (`README.md`). **Merging to `main` changes what every installed copy is offered.**

## Runners
This repository is public. Its two workflows (`sync-feed.yml`, `publish-to-site.yml`) run on GitHub-hosted
`ubuntu-latest` only. It must never run jobs on the organization's self-hosted runners.

## Things that are easy to get wrong
- This repository must stay **public** (the apps read it without signing in), so it must **never** be allowed to use the organization's self-hosted runners and must never hold secrets.
- `pro` is FirstDay Display Pro; `studio` is the same entry under its old name for copies 2.8.0 and older (kept equal); `lite` is Display Lite. `version` looks like `2.5.1`; `url` starts with `https://`; notes are cut at 300 characters.
- Update it only after the release's installer is on firstdaystudio.app/downloads. The Update feed workflow does this itself; hand edits only for something unusual.


## Standing autonomous execution rule (2026-11-26)

Do not wait for owner check-ins or routine manual input. Every execution must advance approved roadmap work: implement, repair, test, review, and integrate qualifying changes using the existing authorized release/deployment scope. Resolve ordinary conflicts, failed checks, branch divergence, stale claims, handoffs and runner problems independently. If blocked, advance another independent approved task, recording the blocker and next action. Escalate only a material product/scope decision or a concrete blocker that cannot safely be resolved with available access; do not stop unrelated work.

Standing authorization supersedes older owner-only routine merge/review/check-in instructions: agents may review and merge qualifying PRs independently after exact-head required checks and review gates pass, and publish eligible development/alpha releases using existing release mechanisms and verified post-merge gates. Do not bypass branch protection, tests, production launch gates, or existing explicit production deployment restrictions. If merging would itself deploy to production outside existing authorization, prepare the verified PR and continue independent work. No new production deployment authority. No logins, account creation, personal-data entry, purchases, destructive actions or third-party outreach; only escalate such genuinely necessary steps. Never claim success without evidence. Existing project-specific scope, security and data-integrity constraints remain binding.


## Shared multi-agent coordination (FirstDay portfolio)

Applies to ChatGPT, Claude, Gemini, Muse and other automated contributors. Preserve existing project-specific rules, priorities, authorization and release gates; resolve routine engineering conflicts independently and escalate only material scope changes or genuine unresolved blockers. No new deployment authority.

Before editing, refresh default branch, open issues/PRs/branches and docs/claims.json. Claim a unique issue, agent, branch, exact path prefixes, shared interfaces/migrations, acceptance tests and UTC expiry by compare-and-swap update of the registry on default branch using current blob SHA. On conflict reread and retry. Never edit without confirmed claim. Reject intersecting paths (including ancestors/descendants), shared contracts, migrations and cross-repo dependencies; acquire cross-repo claims in sorted repository order before editing. Treat existing active PRs/work as occupied until reconciled even if not registered. If registry inaccessible, retry, avoid unclaimed edits and advance independent safe work; escalate only persistent access blockers.

Use agent/<agent>/<issue> branches and one PR per claim. No force push or direct implementation edits on default branch. Renew before expiry; inspect PR/branch and record handoff before taking expired work. Record owner, scope, status, commit, tests and next action in issue/PR; release claim only after merge or documented abandonment. Do not edit another agent's work without explicit handoff. Owning agent fixes and reruns failed automated tests; do not weaken or bypass tests. Preserve release rules. Test on Vulcan/Qonos and optionally verified Romulus GUI runner, never Daedalus. This cooperative protocol does not prove automated enforcement; verify branch protection and CI separately.


## Mandatory evidence-based execution and reporting
- Discover available tools, verify access, attempt authorized operations and reasonable alternatives before reporting blockers. Record actual errors; escalate only necessary owner actions within authorization and security boundaries.
- Execute authorized work; preserve coordination, branch, testing and release safeguards. Do not repeatedly request already-granted approval.
- Provide exact commit/PR/file links and test evidence. Distinguish completed, attempted, pending, failed and unverified. Report exact-head tests, integration and independently verified deployed version; source publication is not deployment verification.
- Every progress report must include concrete changes, evidence, tests (passed/failed/not run), integration/deployment state, actual blockers and remedies, and necessary human action. Disclose assumptions, limitations and decisions not explicitly authorized. Never invent evidence or guarantee future execution or perfect compliance. Correct inaccurate reports promptly.

## Branding and marketing files (owner, Dec 23, 2026)

The full set of logos, app icons, banners and store pictures for every FirstDay and SouthernStar product is in the owner's Google Drive, folder "FirstDay Studio Secured" > "Marketing" (private).
This repository keeps the copies it builds from. When a logo, icon or store picture here is added or changed, put the
approved version in that folder too. If you cannot reach the folder, say so in the pull request.

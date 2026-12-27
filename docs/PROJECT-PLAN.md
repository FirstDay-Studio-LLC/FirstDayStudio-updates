# FirstDay update feed — Shared Project Plan

**Status:** Live feed, M0 and M1 complete. `latest.json` offers the newest Display Pro (`pro`, and `studio` for older copies) and Display Lite (`lite`), moved automatically by the Update feed workflow after each release uploads its installers to firstdaystudio.app (2.20.0 on Dec 27, 2026). Since Dec 26 the workflow tries again when the website drops the connection (#19).
**Audience:** Claude, ChatGPT, Codex, human contributors.
**Owner action required:** repository visibility or organization settings. (`SITE_PUBLISH_KEY` was added on 2026-11-30.)
**Code location:** `FirstDay-Studio-LLC/FirstDayStudio-updates`, branch `main` (`latest.json`, `tools/`, `.github/workflows/`). This repository is **public**.
**Last verified:** 2026-12-01 against `main` at `fc45ea1`.

This is part of FirstDay Display Pro and Display Lite. Their full plans are `docs/PROJECT-PLAN.md` in `FirstDay-Studio-LLC/FirstDayDisplayPro` and `FirstDay-Studio-LLC/FirstDayStudioLite`. This short plan covers only the feed and the shared publishing workflow.

## 1. Product objective

Tell churches running Display Pro or Lite that a newer version exists, with a link to the installer, without any sign-in; and publish each release's installer to firstdaystudio.app automatically.

## 2. Current verified baseline

As checked on Dec 1, 2026; the status line above is newer.

- `latest.json`: `pro`, `studio` and `lite` at 2.10.2, all pointing to `https://firstdaystudio.app/#download` (commit `fc45ea1` by github-actions, Update feed run 46566092696, 2026-12-01 03:06 UTC, success).
- Display Pro `main` reads the organization address and the `pro` key, falling back to `studio` (`app/web/announcements.html`, `UPDATE_URL`). Display Lite `main` reads the organization address (`src/announcement-board.html`).
- `publish-to-site.yml` (reusable, `ubuntu-latest`) is called by the release workflows. For Display Pro v2.10.0 (job "site / upload", Nov 26) it printed "SITE_PUBLISH_KEY is not set in this repository, so nothing was sent to the website".
- `sync-feed.yml` runs on a schedule on `ubuntu-latest`; run 46566092696 found the 2.10.2 installers on firstdaystudio.app, checked them and moved the feed ("installers checked on firstdaystudio.app").

## 3. Organization, repositories and runners

- Belongs to the **FirstDay-Studio-LLC** organization. Public, holds no secrets, and **must never run jobs on the organization's self-hosted runners**; all jobs here use GitHub-hosted `ubuntu-latest`.
- Runner names and labels are kept in the private repositories' plans, not here.

## 4. Engineering principles and invariants

1. Stays **public** and holds no secrets.
2. `version` like `2.5.1`; `url` starts with `https://`; notes 300 characters at most.
3. The feed moves only after the installer is on firstdaystudio.app/downloads and its SHA-256 matches; it never moves backwards and never changes `url`.
4. `pro` and `studio` stay equal so copies from before the rename keep getting notices.
5. `publish-to-site.yml@main` is used by every app's release: review changes to it like release code.

## 5. Implementation milestones

### M0 — Point the apps at the organization address
- [x] Display Pro and Display Lite `main` read `FirstDay-Studio-LLC/FirstDayStudio-updates`.
- [x] Feed has a `pro` key; the sync workflow keeps `pro` and `studio` together.

**Exit:** a released version of each app reads the feed from the organization address.

### M1 — Automatic publishing working end to end
- [x] Owner: create the publishing key on the website (Settings > FirstDay Downloads) and add `SITE_PUBLISH_KEY` to FirstDayDisplayPro, FirstDayStudioLite and FirstDaySites.
- [x] Next release (or a re-run of the latest release's "site" job) uploads the installer; `/downloads/manifest.json` exists.
- [x] The Update feed workflow moves `pro`/`studio` and `lite` to that version.

**Exit:** the feed offers the version that is actually downloadable, with no hand edits. Met 2026-12-01: Display Pro and Lite 2.10.2 releases (runs 46559942239 and 46560027003, "site / upload" green) uploaded the installers, and Update feed run 46566092696 moved the feed to 2.10.2 (`fc45ea1`).

### M2 — Training videos publish themselves (issue #11, Dec 5, 2026)
- [x] `publish-to-site.mjs --kind video` and reusable `publish-videos-to-site.yml` (release MP4s → the website's signed `/firstday-videos/v1` routes; skips videos already there, never replaces; ends with the Help page's missing list from `/wp-json/firstday-videos/v1/status`). Tests: `node tools/video-publish.test.mjs`; end to end against a local WordPress with the website repo's `tools/video-tests/attack.mjs`.
- [x] Dec 25, 2026 (issue #16): one video that can't be sent no longer stops the ones after it, and its error is shown (the runner's `bash -e` ended the step first).
- [x] App release workflows record their training videos and call it (Display Pro, Lite, Preach and the Sermon Uploader; list in FirstDaysStudios-HomeSite `docs/PROJECT-PLAN.md`) (owner choice: record on each release, keep an archive copy in Drive > First Day Studios > Training).

## 6. Known gaps and risks

- Older installed copies depend on GitHub's redirect from the old `goku2k` raw address.
- A mistake here reaches every installed copy within a day.

## 7. UX expectations

- Notes are short and plain, for church volunteers (they appear as a tooltip). Follow the wording rules in the Display Pro plan.
- The website's "What's new" text (`shortNotes` in `tools/publish-to-site.mjs`) is never cut in the middle of a sentence when a whole sentence fits in 300 characters; only notes with no sentence end at all are cut at a word with "…" (issue #9, Dec 4, 2026: Display Lite 2.12.0's card had ended "...or the PC is…"). Checked by `node tools/short-notes.test.mjs`.

## 8. Working agreement for Claude, ChatGPT and other agents

Follow `AGENTS.md` (branches, claims registry, standing autonomous execution rule, evidence-based reporting). Update this plan in the same pull request as the work.

## 9. Immediate next PR recommendation

None. The plan's milestones are complete; this repository only needs bug, security and build fixes until the Display Pro or Lite plans add feed work. Check after each Pro/Lite release that the Update feed run moved the feed.

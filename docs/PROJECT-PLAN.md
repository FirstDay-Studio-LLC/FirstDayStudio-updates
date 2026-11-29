# FirstDay update feed — Shared Project Plan

**Status:** Live feed. `latest.json` offers 2.8.0 for Display Pro (`pro`, and `studio` for older copies) and Display Lite (`lite`). Display Pro and Lite 2.9.0 and 2.10.0 are released on GitHub but not yet offered by the feed (see M1).
**Audience:** Claude, ChatGPT, Codex, human contributors.
**Owner action required:** repository visibility or organization settings; creating the website publishing key (`SITE_PUBLISH_KEY`).
**Code location:** `FirstDay-Studio-LLC/FirstDayStudio-updates`, branch `main` (`latest.json`, `tools/`, `.github/workflows/`). This repository is **public**.
**Last verified:** 2026-11-29 against `main` at `0af7a58`.

This is part of FirstDay Display Pro and Display Lite. Their full plans are `docs/PROJECT-PLAN.md` in `FirstDay-Studio-LLC/FirstDayDisplayPro` and `FirstDay-Studio-LLC/FirstDayStudioLite`. This short plan covers only the feed and the shared publishing workflow.

## 1. Product objective

Tell churches running Display Pro or Lite that a newer version exists, with a link to the installer, without any sign-in; and publish each release's installer to firstdaystudio.app automatically.

## 2. Current verified baseline

- `latest.json`: `pro`, `studio` and `lite` at 2.8.0, all pointing to `https://firstdaystudio.app/#download` (PR #5 added `pro`).
- Display Pro `main` reads the organization address and the `pro` key, falling back to `studio` (`app/web/announcements.html`, `UPDATE_URL`). Display Lite `main` reads the organization address (`src/announcement-board.html`).
- `publish-to-site.yml` (reusable, `ubuntu-latest`) is called by the release workflows. For Display Pro v2.10.0 (job "site / upload", Nov 26) it printed "SITE_PUBLISH_KEY is not set in this repository, so nothing was sent to the website".
- `sync-feed.yml` runs every 30 minutes on `ubuntu-latest`; its runs succeed but report "No manifest on the site yet (/downloads/manifest.json: HTTP 404)" (run of Nov 29, 11:49 UTC), so the feed has not moved past 2.8.0.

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
- [ ] Owner: create the publishing key on the website (Settings > FirstDay Downloads) and add `SITE_PUBLISH_KEY` to FirstDayDisplayPro, FirstDayStudioLite and FirstDaySites.
- [ ] Next release (or a re-run of the latest release's "site" job) uploads the installer; `/downloads/manifest.json` exists.
- [ ] The Update feed workflow moves `pro`/`studio` and `lite` to that version.

**Exit:** the feed offers the version that is actually downloadable, with no hand edits.

## 6. Known gaps and risks

- Until M1, churches are offered 2.8.0 although 2.10.0 is released.
- Older installed copies depend on GitHub's redirect from the old `goku2k` raw address.
- A mistake here reaches every installed copy within a day.

## 7. UX expectations

- Notes are short and plain, for church volunteers (they appear as a tooltip). Follow the wording rules in the Display Pro plan.

## 8. Working agreement for Claude, ChatGPT and other agents

Follow `AGENTS.md` (branches, claims registry, standing autonomous execution rule, evidence-based reporting). Update this plan in the same pull request as the work.

## 9. Immediate next PR recommendation

None in this repository until the owner adds `SITE_PUBLISH_KEY` (M1). Then verify the next sync run moves the feed and tick M1.

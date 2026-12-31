# Fork manifest — `MeecM/opencode`

This repository is **MeecM's personal fork** of [`anomalyco/opencode`](https://github.com/anomalyco/opencode)
(branch `dev`). It is not upstream. The product name, package names, app id, and
upstream docs stay untouched on purpose — fork identity lives in this file, the
`AGENTS.md` notices, `FORK(MeecM)` code markers, and the fork workflow.

## Fork-only work

| Area | Where | Notes |
| --- | --- | --- |
| **Open Native** reply-link action | `packages/desktop/features/open-in/`, `packages/desktop/apps/desktop/src/workspace/system/open_in.rs`, `packages/desktop/apps/desktop/src/surfaces/files/reply.rs`, `packages/desktop/crates/opencode-i18n/locales/rune/en.json` | Windows-only third right-click item on in-session file links in assistant replies; opens the file with the OS default app. Handoff: [`docs/fork/open-native.md`](docs/fork/open-native.md). |
| Built-in **Chat** agent (`chat`) | `packages/core/src/plugin/chat.ts`, `packages/core/src/plugin/internal.ts` | Lightweight primary agent for general questions: small prompt, no file/shell/coding tools, only `websearch` + `webfetch` allowed, color `#7cc4ff`. Appears in the desktop Build / Plan agent dropdown with no user config. |
| Purple fork icon + `OpenCode` window title | `packages/desktop/apps/desktop/assets/icon-dev/` | Visual fork marker; the window title stays `OpenCode`. |
| Fork owner in Settings › About | `packages/desktop/features/settings/src/pages/about.rs`, `packages/desktop/crates/opencode-i18n/locales/rune/en.json` (`settings.about.fork`) | Shows "Fork of anomalyco/opencode by MeecM" under the version and licence line; compiled into the shipped binary. |
| Automated fork sync + unsigned Windows build | `.github/workflows/fork-update-windows.yml` | Weekly (Sunday 05:23 UTC) or manual `workflow_dispatch`. |

## Invariants (do not break)

- **Open Native** is offered only when the link resolves to `Link::Inside`, `verified.is_file` is true, and `can_open_native()` is true (Windows + local server). Never open outside-session files, UNC/device paths, directories, web/heading/skill/machine links with the OS default app.
- The feature is tracked by `FEATURE_COMMITS` in `.github/workflows/fork-update-windows.yml`. **If you amend or rebase a fork-only commit, update its SHA there and make sure a branch on `origin` still reaches it** (the workflow fetches each SHA from `origin`).
- The workflow rebuilds `dev` from upstream `dev` + `FEATURE_COMMITS` and force-pushes the fork. Any fork-only file that is not in a `FEATURE_COMMITS` commit and not the workflow file itself is dropped on the next sync.
- Do not rename the product, package names, app id, or upstream docs. Fork identity is additive.

## Code markers

Every fork-only code site carries a `FORK(MeecM)` comment. Find them all with:

```sh
rg 'FORK\(MeecM\)'
```

`packages/desktop/scripts/guardrails/fork-markers.mjs` (registered in `scripts/guardrails/run.mjs`) fails the cheap guardrails if the Open Native symbols or markers disappear, or if any `FEATURE_COMMITS` SHA is no longer reachable from `origin`.

## Syncing upstream

```sh
gh workflow run fork-update-windows.yml --repo MeecM/opencode --ref dev
```

The workflow cherry-picks `FEATURE_COMMITS` onto `anomalyco/opencode@dev`, preserves this workflow file, force-pushes `dev`, builds the unsigned Windows installer (`release-thin`, no PGO), and attaches it to a `fork-YYYY.MM.DD-<run>` GitHub Release.

## Feature commits

See `FEATURE_COMMITS` in `.github/workflows/fork-update-windows.yml` for the authoritative list (hashes change when commits are amended).

## Handoff

- [`docs/fork/open-native.md`](docs/fork/open-native.md) — Open Native feature notes and the fork identity pass log.

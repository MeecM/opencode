# Open Native reply-link menu item

Branch: `link-native-open` (based on `dev` at `1bee8efe16`).

## What changed

Added a third right-click menu item, **Open Native**, to file hyperlinks in assistant
replies. It opens the linked file with the Windows default application for its extension
(no persisted app choice, not OpenCode's side panel).

- `packages/desktop/crates/opencode-i18n/locales/rune/en.json`
  - Added `rune.link.menu.openNative` = `Open Native`.
  - No committed locale table generation is needed; `opencode-i18n/build.rs` regenerates
    its catalog into `OUT_DIR` at compile time.
- `packages/desktop/features/open-in/src/lib.rs`
  - Added `Launcher::open_default(&self, path: &str)` to the existing launcher trait
    (existing `Launcher::open(..., None)` directory/reveal behavior is unchanged).
  - Added `OpenIn::launch_default` using the existing background launch/error-toast
    (`rune.openIn.failed`) machinery, without touching `APPS`, `chosen`, or `STORAGE_KEY`.
  - Added `can_open_default` (Windows + local server) and `open_default_abs`, which
    re-checks `browser_policy::verify_local_path`, refuses UNC/device paths, and requires
    `verified.is_file`; verification failures toast `rune.openIn.failed`.
  - `Fixed` launcher returns `Ok(())` for fixtures.
- `packages/desktop/features/open-in/src/windows.rs`
  - Implemented `Launcher::open_default` using `verify_local_path`, `harness_log`
    recording (`openIn`), headless no-op, and the existing `ShellExecuteExW` helper
    (`lpVerb = "open"`, verified file path, parent working directory) for the OS default
    association.
- `packages/desktop/features/open-in/src/linux.rs` and the non-Windows fallback in
  `features/open-in/src/lib.rs`
  - Return an unsupported error; existing platform file-safety behavior is preserved and
    the menu item is not offered there (`can_open_native` is Windows-only).
- `packages/desktop/apps/desktop/src/workspace/system/open_in.rs`
  - Added `open_native_abs` and `App::can_open_native` adapters (no-op/false on `wasm32`).
- `packages/desktop/apps/desktop/src/surfaces/files/reply.rs`
  - Appends `Open Native` after `Open file` and `Reveal in ...` only when the classified
    link is `Link::Inside`, `verified.is_file` is true, and `app.can_open_native()` is true.
  - Plain directories, outside-session files, web/heading/skill/machine links and missing
    paths keep their existing menus/toasts; outside files are still never opened with the
    default OS app.
  - Menu callback routes `native` to `crate::open_in::open_native_abs`.

## Versions

- `rustc 1.99.1 (58cf8f9c3 2026-10-13)` (pinned by `packages/desktop/rust-toolchain.toml`)
- `cargo 1.99.1 (5f94df478 2026-08-27)`

## Commands run (from `packages/desktop`)

```powershell
cargo build --profile dev-fast -p opencode-desktop --no-default-features --features knobs
```

- Succeeded (finished `dev-fast` in 14m 39s on first build; warnings only, none in the
  changed files).

```powershell
# Bun/Node were not on PATH; used a portable Bun 1.5.0 extracted to the temp directory
# for this command only (not installed system-wide).
$env:Path = 'C:\Users\dev\AppData\Local\Temp\opencode\bun-portable\bun-windows-x64;' + $env:Path
pwsh scripts/guardrails.ps1
```

- Result: `guardrails: ok (14/14 passed in 1.0s)` (arch-check, file-size, folder-shape,
  dialog-size, tables-check, plugin-props, external-open, net-trust, engine-revision,
  office-engine-revision, cursor-allow, text-clip, private-strings, motion-check).

## Verified / not yet verified

- Verified: headless `dev-fast` build succeeds; all 14 cheap guardrails pass.
- Not verified here: interactive right-click rendering and actual OS default-app launch
  (needs the RDP session on the build laptop; no GUI app was left running from SSH, no
  model/LLM calls were made). Exact steps:

1. In the RDP session, open Windows Terminal on the build laptop:
   `cd C:\Users\dev\source\repos\opencode\packages\desktop`
2. Run `pwsh scripts/dev-fast.ps1`
3. Open a live session whose folder contains a file linked in an assistant reply
   (for example `HANDOFF.md` / any `.md`, `.txt`, or `.pdf` inside that session folder).
4. Right-click the blue file link. Confirm the menu shows:
   `Open file`, `Reveal in File Explorer`, `Open Native`.
5. Click `Open Native`. Confirm the file opens in the Windows default associated app
   (Notepad/VS Code/PDF viewer, etc.), not in OpenCode's side panel.
6. Regression checks: right-click a web link (no Open Native), a link to a file outside
   the session folder (Open file + Reveal only, no Open Native), a nonexistent file
   (existing not-found toast), and a `skill://` or `<machine>:<path>` link (existing
   behavior, no Open Native).


---

## Fork identity pass (2026-12-30)

Made the fork obvious to coding agents without renaming the product:

- Added `FORK.md` (fork manifest: upstream, fork-only work, invariants, sync, feature commits).
- Added `FORK NOTICE` headers to root `AGENTS.md` and `packages/desktop/AGENTS.md`.
- Tagged every fork-only code site with `FORK(MeecM)` comments (`features/open-in/src/{lib,windows,linux}.rs`, `apps/desktop/src/workspace/system/open_in.rs`, `apps/desktop/src/surfaces/files/reply.rs`).
- Added `packages/desktop/scripts/guardrails/fork-markers.mjs` (registered in `scripts/guardrails/run.mjs`) so cheap guardrails fail if Open Native symbols, the i18n key, or the markers disappear.
- Added `.github/CODEOWNERS` fork owner entry and `.github/pull_request_template.md` fork notice.
- Moved this handoff from root `HANDOFF-open-native.md` to `docs/fork/open-native.md`.
- Updated `FEATURE_COMMITS` in `.github/workflows/fork-update-windows.yml` to include the README tweak (`67b37b48cb3c4ac0fe99db3f8c7bdd3203c71331`) and the fork identity commits.
- No local build was run on the dev PC (broken build tools). Verification is the GitHub Actions `fork-update-windows` run (guardrails + unsigned Windows build).


## Fork owner in Settings > About (2026-12-30)

Option 2 from the fork-owner discussion: a small fork-only change so the installed app names the owner at runtime.

- `packages/desktop/crates/opencode-i18n/locales/rune/en.json`: added `"settings.about.fork": "Fork of anomalyco/opencode by MeecM"` (embedded in the shipped binary's English catalog).
- `packages/desktop/features/settings/src/pages/about.rs`: added `line("fork", t!("settings.about.fork"), false)` under the version + licence line, tagged `FORK(MeecM)`.
- `packages/desktop/scripts/guardrails/fork-markers.mjs`: fails if `settings.about.fork` / the "by MeecM" text / the about.rs marker vanish.
- `FORK.md`, `README.md`: fork-only work tables list the About line.
- Chosen over editing `--version`: upstream scripts assert the exact `opencode-rune <version> (<channel>)` banner, so the banner is untouched.
- No local build; CI `fork-update-windows` builds `fork.3`; the app auto-updater or manual update installs it.

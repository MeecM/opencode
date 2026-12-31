// Guardrail: this fork's identity and Open Native feature must stay present.
//
// MeecM/opencode is a personal fork of anomalyco/opencode. The weekly
// fork-update-windows workflow rebuilds `dev` from upstream dev + FEATURE_COMMITS,
// so a bad sync can silently drop the fork-only feature. This check fails the
// cheap guardrails when the Open Native symbols, i18n key, FORK(MeecM) markers,
// fork docs, or workflow tracking disappear.
//
// Runs on Bun or Node >= 18. Usage: node scripts/guardrails/fork-markers.mjs
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL("../..", import.meta.url)));
const repo = join(root, "../..");
const read = (rel) => readFileSync(join(root, rel), "utf8");
const readRepo = (rel) => readFileSync(join(repo, rel), "utf8");

const failures = [];
const check = (label, ok) => {
  if (!ok) failures.push(label);
};
const has = (rel, needle, label = rel) => {
  const text = existsSync(join(root, rel)) ? read(rel) : "";
  check(`${label}: missing ${JSON.stringify(needle)}`, text.includes(needle));
};
const hasRepo = (rel, needle, label = rel) => {
  const text = existsSync(join(repo, rel)) ? readRepo(rel) : "";
  check(`${label}: missing ${JSON.stringify(needle)}`, text.includes(needle));
};

// Fork docs and agent notices.
check("FORK.md is missing at the repo root", existsSync(join(repo, "FORK.md")));
hasRepo("FORK.md", "MeecM/opencode");
hasRepo("AGENTS.md", "FORK NOTICE");
hasRepo("AGENTS.md", "MeecM/opencode");
has("AGENTS.md", "FORK NOTICE");
hasRepo(".github/workflows/fork-update-windows.yml", "MeecM/opencode");
hasRepo(".github/workflows/fork-update-windows.yml", "FEATURE_COMMITS");

// Open Native feature symbols.
has("crates/opencode-i18n/locales/rune/en.json", '"rune.link.menu.openNative"');
has("crates/opencode-i18n/locales/rune/en.json", '"settings.about.fork"');
has("crates/opencode-i18n/locales/rune/en.json", "Fork of anomalyco/opencode by MeecM");
has("features/open-in/src/lib.rs", "fn open_default(");
has("features/open-in/src/lib.rs", "pub fn launch_default(");
has("features/open-in/src/lib.rs", "pub fn can_open_default(");
has("features/open-in/src/lib.rs", "pub fn open_default_abs(");
has("features/open-in/src/windows.rs", "fn open_default(");
has("features/open-in/src/linux.rs", "fn open_default(");
has("apps/desktop/src/workspace/system/open_in.rs", "pub(crate) fn open_native_abs(");
has("apps/desktop/src/workspace/system/open_in.rs", "pub fn can_open_native(");
has("apps/desktop/src/surfaces/files/reply.rs", "rune.link.menu.openNative");
has("features/settings/src/pages/about.rs", "settings.about.fork");
has("features/settings/src/pages/about.rs", "FORK(MeecM)", "features/settings/src/pages/about.rs (fork marker)");
has("apps/desktop/src/surfaces/files/reply.rs", "open_native_abs(");

// Fork markers on every fork-only code site.
for (const rel of [
  "features/open-in/src/lib.rs",
  "features/open-in/src/windows.rs",
  "features/open-in/src/linux.rs",
  "apps/desktop/src/workspace/system/open_in.rs",
  "apps/desktop/src/surfaces/files/reply.rs",
]) {
  has(rel, "FORK(MeecM)", `${rel} (fork marker)`);
}

// Built-in Chat agent (fork-only).
hasRepo("packages/core/src/plugin/chat.ts", "FORK(MeecM)", "packages/core/src/plugin/chat.ts (fork marker)");
hasRepo("packages/core/src/plugin/chat.ts", "export * as ChatPlugin from \"./chat.js\"");
hasRepo("packages/core/src/plugin/chat.ts", "id: \"opencode.chat\"");
hasRepo("packages/core/src/plugin/chat.ts", "Agent.ID.make(\"chat\")");
hasRepo("packages/core/src/plugin/chat.ts", "Agent.Name.make(\"Chat\")");
hasRepo("packages/core/src/plugin/chat.ts", "#7cc4ff");
hasRepo("packages/core/src/plugin/chat.ts", "action: \"websearch\"");
hasRepo("packages/core/src/plugin/chat.ts", "action: \"webfetch\"");
hasRepo("packages/core/src/plugin/internal.ts", "FORK(MeecM)", "packages/core/src/plugin/internal.ts (fork marker)");
hasRepo("packages/core/src/plugin/internal.ts", "ChatPlugin");
hasRepo("packages/core/src/plugin/internal.ts", "ChatPlugin.Plugin");
hasRepo("FORK.md", "Built-in **Chat** agent", "FORK.md (Chat agent)");

if (failures.length) {
  console.error(
    "fork-markers: FAIL: this is MeecM/opencode, a personal fork of anomalyco/opencode; fork identity, Open Native, or the Chat agent is missing:",
  );
  for (const failure of failures) console.error(`  - ${failure}`);
  console.error("See FORK.md and docs/fork/open-native.md; restore the fork-only code or update FEATURE_COMMITS.");
  process.exit(1);
}
console.log("fork-markers: ok (MeecM/opencode fork identity, Open Native, and Chat agent present)");

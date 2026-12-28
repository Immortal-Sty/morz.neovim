# AGENTS.md

## Scope

- This file contains the project overview, the repository layout rules, and the central index
  of all repository rule documents with their relationships, reading conditions and
  precedence.
- It does not define plugin implementation, documentation content, development verification
  or debugging procedures, Git workflow, version number syntax or changelog format; those are
  owned by the rule documents listed below.

## Rule documents

All rule documents live only under `docs/rules-for-agent/` or `docs/rules-for-project/`.
Every rule document is listed here with its reading condition and relationship to the others.

### General rules: `docs/rules-for-agent/`

General rules are project-agnostic and reusable unchanged across projects. They apply to
this repository independently of the project rules.

| Rule document | Reading condition | Role |
| --- | --- | --- |
| `docs/rules-for-agent/README.md` | Before adding or editing any rule document under `docs/rules-for-agent/` | Lead document for the general rules directory; owns the writing conventions for that directory only. |
| `docs/rules-for-agent/CHAT-WORKFLOW.md` | In every session and before every operation | Agent-user interaction rules: stating purpose, reporting results, asking for clarification. |
| `docs/rules-for-agent/GIT-WORKFLOW.md` | Before any Git operation or commit | Git branch, merge, release and tag workflow; invocation and parameter rules for the commit script. |
| `docs/rules-for-agent/CHANGELOG-WORKFLOW.md` | Before editing `CHANGELOG.md` or preparing a release | Changelog structure, entries, release cutting and comparison links. |
| `docs/rules-for-agent/VERSION-WORKFLOW.md` | Before changing any version number | Version number syntax and increment rules. |

### Project rules: `docs/rules-for-project/`

Project rules are specific to this repository. They add project facts and implementation
requirements on top of the general rules and never replace them.

| Rule document | Reading condition | Role |
| --- | --- | --- |
| `docs/rules-for-project/README.md` | Before adding or editing any rule document under `docs/rules-for-project/` | Lead document for the project rules directory; owns the writing conventions for that directory only. |
| `docs/rules-for-project/MORZ-PLUGIN-RULES.md` | Before changing `main.js`, `manifest.json` or plugin behavior | Morz plugin implementation and host-contract rules. |
| `docs/rules-for-project/DOCUMENTATION-RULES.md` | Before changing repository documentation or rule document locations | Documentation content, consistency and rule document location rules. |
| `docs/rules-for-project/DEVELOPMENT-RULES.md` | Before verifying, debugging or finishing a change | Verification, local debugging and definition-of-done rules. |

### Relationships and precedence

- General rules apply independently; project rules only add this repository's facts and
  requirements.
- Each directory's `README.md` governs the writing of rule documents in its own directory
  only; it does not govern the other directory.
- Rule documents do not reference each other. Cross-document relationships, reading
  requirements and coordination are stated only in this file.
- When `AGENTS.md` conflicts with a rule document, the rule document takes precedence unless
  `AGENTS.md` or the rule document explicitly states that `AGENTS.md` takes precedence.
- Official Morz documentation wins for API behaviour; repository rule documents win for
  process. Record a conflict instead of silently choosing one.

## Project documentation and official references

- `docs/README.md` — the documentation index for descriptive repository documents.
- `docs/ARCHITECTURE.md` — how this plugin implements the tool runtime.
- [Morz AI quick reference](https://morz.app/docs/llm) — read first; authoritative contract
  for plugin boundaries, `ctx` usage, bilingual output, and the AI/agent workflow.
- [Plugin development](https://morz.app/docs/plugin-development) — official guide.
- [Plugin SDK](https://morz.app/docs/plugin-sdk) — official API reference, including
  `ctx.tools`.
- [Theme development](https://morz.app/docs/theme-development) — theme variables, including
  `--monospace`.
- [FAQ](https://morz.app/docs/faq) — desktop launch flags (`--background`, `--minimized`,
  `--safe-mode`, `-g`).
- [Publishing](https://morz.app/docs/publishing) — market listing and release flow.

## Project description

This repository is a **Morz plugin** project. It integrates a real Neovim through Morz's
external-tool runtime. It is not a Neovim plugin, not an Obsidian plugin, and not a VSCode
extension. The repository is public: everything committed here is readable by users and
contributors.

## Product goal

Build a Morz plugin that integrates a **real Neovim** into Morz's source mode, similar to the
VSCode Neovim extension:

- Neovim key mappings work in source mode.
- Live preview and reading mode are untouched.
- Source-mode body text uses the user's configured **code font** (`--monospace`).
- A Neovim Lua configuration sees `vim.g.morz` (the Morz analogue of `vim.g.vscode`).
- Host-managed tool download/checksum/consent is the only way to obtain Neovim.
- The plugin must not ship a fake Vim engine, a partial Lua interpreter, or a Neovim binary.

## Architecture

```text
Morz host
  └─ ctx.tools.get("neovim")  (system Neovim or host-downloaded, consent-gated)
       └─ tool.spawn(args)     (nvim -N --embed --cmd "let g:morz=1" ...)
            └─ stdio
                 │
Morz plugin (this repository)
  ├─ msgpack-RPC client (encode/decode, frame splitting, pending requests)
  ├─ Neovim session / buffer map / cursor and mode sync
  ├─ capture-phase keydown forwarding
  ├─ source-mode isolation and reading-mode exclusion
  ├─ source-mode code-font CSS
  └─ settings, commands, status bar, diagnostics
```

The host provides only the process and stdio. It does not parse msgpack, sync buffers, or
provide a Neovim adapter. `vim.g.morz` is set by the host baseline `--cmd` before user
`init.lua`; the plugin appends `vim.g.morz_version` (host version),
`vim.g.morz_plugin_name`, and `vim.g.morz_plugin_version`.

## Repository layout (strict)

The layout below is **normative**. `tests/layout.test.js` enforces it and `npm run check`
runs that test, so a violation fails the build.

```text
morz.neovim/
├── .gitignore
├── AGENTS.md                 # project overview, repository layout, rule document index
├── CHANGELOG.md              # released + [Unreleased] changes
├── LICENSE
├── README.md                 # user-facing only
├── README_zh.md              # Chinese copy of README.md (same sections and facts)
├── icon.svg                  # market card icon (128×128, original artwork)
├── main.js                   # the ONLY runtime source file
├── manifest.json
├── package.json
├── docs/
│   ├── README.md             # descriptive documentation index
│   ├── ARCHITECTURE.md       # current implementation
│   ├── rules-for-agent/
│   │   ├── README.md         # general rule document writing specification
│   │   ├── CHAT-WORKFLOW.md
│   │   ├── GIT-WORKFLOW.md
│   │   ├── CHANGELOG-WORKFLOW.md
│   │   ├── VERSION-WORKFLOW.md
│   │   └── scripts/
│   │       └── git-commit.sh
│   └── rules-for-project/
│       ├── README.md         # project rule document writing specification
│       ├── MORZ-PLUGIN-RULES.md
│       ├── DOCUMENTATION-RULES.md
│       └── DEVELOPMENT-RULES.md
└── tests/
    ├── check.js              # structural checks (run first by npm run check)
    └── *.test.js             # node:test suites only
```

`temp/` is a local, git-ignored scratch folder. It is never part of the published tree.

### Layout rules (all mandatory)

1. **Root allowlist.** The repository root contains exactly the files and directories shown
   above. Do not add root files, `src/`, `lib/`, `vendor/`, `docs/` subfolders beyond
   `rules-for-agent/` and `rules-for-project/`, build output, logs, screenshots, or archives.
   Documentation goes in `docs/`, tests in `tests/`, and throwaway tooling in `temp/`. The
   only README pair is `README.md` (English) and `README_zh.md` (Chinese); both are required.
2. **One runtime file.** `main.js` is the entire plugin. Do not split it into modules or add a
   bundler/build step. `manifest.json` and `main.js` are the shipped artifacts; everything
   else is repository-only.
3. **Rule document index.** Every rule document is referenced from the rule document index
   in this file with its relationships and reading conditions.
4. **Naming.** Uppercase `KEBAB-CASE.md` in `docs/`; lowercase `kebab-case.js` in `tests/`.
   Rule scripts are `*.sh` under a rule directory's `scripts/` folder. No dates in file names
   (put the date in the document body), no `HANDOFF-`, `NEW-`, `OLD-`, `TMP-`, `copy`, or
   version suffixes, and no spaces in names.
5. **`tests/` shape.** Only `check.js` plus `*.test.js` files. No fixtures dumps, JSON
   snapshots, or one-off probes; probe data and UI scripts stay in `temp/`.
6. **`temp/` is private.** It is git-ignored, never referenced by tracked files, and may hold
   downloaded tools, third-party sources, and CDP scripts. Nothing in `temp/` may be required
   by `main.js`, tests, or docs.
7. **Public-repo hygiene.** Never commit personal vault paths, absolute local paths,
   credentials, tokens, logs, binaries, or third-party source trees. Tests must not depend on
   a particular user document.
8. **Moves and renames are atomic.** A move or rename must update every reference in the same
   change: `docs/README.md`, `README.md`, `README_zh.md`, this file, tests, and cross-doc
   links. Any structural change (move, rename, or new folder) must also update `CHANGELOG.md`
   in the same commit. Run `npm run check` afterwards.

### Adding things correctly

| You want to add | Put it in | Also do |
| --- | --- | --- |
| User-facing behaviour | `main.js` | Update `README.md` and `README_zh.md`, `docs/ARCHITECTURE.md`, `CHANGELOG.md` |
| Design decision / rejected option | `docs/ARCHITECTURE.md` | Add a `CHANGELOG.md` entry if behaviour changes |
| Unit/contract test | `tests/name.test.js` | No fixture dumps |
| Local UI probe / CDP harness | `temp/` | Never reference it from tracked files |
| Third-party source or binary | `temp/` only | Never commit it |
| Rule document | `docs/rules-for-agent/` or `docs/rules-for-project/` | Reference it from the rule document index in this file |

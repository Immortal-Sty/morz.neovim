# Morz Plugin Rules

## Scope

- This document defines the implementation and host-contract rules specific to the
  `morz-neovim` Morz plugin: `main.js` runtime behavior, `manifest.json`, Morz SDK usage,
  `ctx.tools`, Neovim protocol and editor integration, source-mode isolation, fonts,
  permissions and release metadata.
- It does not define repository layout, documentation rules, development verification or
  debugging procedures, Git workflow, version number syntax or changelog format.

## 1. Plugin boundary

- This repository ships exactly one Morz plugin: `morz-neovim`.
- It drives a **real Neovim** through `ctx.tools`. It must not implement a fake Vim engine or
  a partial Lua interpreter.
- It must not ship a Neovim binary, install script, or Vimscript runtime. The host owns tool
  download, checksum, consent, and process startup.
- Neovim is the only external runtime; all integration logic lives in `main.js`.

## 2. Morz SDK contract

- `main.js` MUST be CommonJS/IIFE and export `{ activate(ctx), deactivate() }`.
- Use only `ctx`. Forbidden: `window.app`, Morz internal instances, private state fields,
  `.view-content` global DOM patches, Node/Electron modules, `child_process`, `Deno.run`,
  `Bun.spawn`, shell strings.
- All user-visible text MUST be bilingual through `ctx.i18n.t(key, { en, zh })`. Manifest
  `nameI18n.zh` and `descriptionI18n.zh` are mandatory.
- `manifest.json` MUST have `"sdk": 1`, a valid single `category`, explicit `permissions`
  including `"tools"`, `tools: ["neovim"]`, and `"icon": "icon.svg"`. The icon stays a
  128×128 SVG at the repository root: repository-relative path, no leading `/`, no `..`.
  It is the artwork the market card shows, so it must be the project's own image.
- All registrations must be disposable through the host or `ctx.onDispose`. No leaked
  listeners, timers, styles, or processes.
- Catch async errors and report them with `ctx.ui.notice(..., { kind: "error" })`.
- Do not perform heavy synchronous work in `activate`; stay under one frame.

## 3. Tool runtime

- `manifest.json` MUST declare `"permissions": ["tools", ...]` and `"tools": ["neovim"]`.
- Feature-detect `ctx.tools`; on Web/Android/old hosts it is `undefined`.
- Do not call `ctx.tools.get()` in `activate`. Call it on first source-mode use or an explicit
  `start` / `reload` command.
- Do not specify an executable path, full environment, or shell string. `tool.spawn(args)` is
  the only process entry point.
- Handle these codes bilingually: `tool_unavailable`, `tool_denied`, `tool_download_failed`,
  `tool_revoked`, `output_limit`, `timeout`.
- Never loop-retry a denied/failed download. Offer an explicit retry command.
- `tool.version` and `tool.source` are read-only and may change. Do not pin a version.
- Keep the Neovim binary out of this repository.

## 4. Neovim protocol

- Implement msgpack-RPC in `main.js`; the host does not parse it:
  - 4-byte big-endian length prefix;
  - request `[0, msgid, method, params]`;
  - response `[1, msgid, error, result]`;
  - notification `[2, method, params]`;
  - Neovim Buffer/Window/Tabpage ext types 0/1/2.
- Buffer incomplete frames across `onData` chunks; reject oversized frames.
- `write()` is serialized by the host; still preserve plugin-side request ordering.
- Always apply timeouts and reject pending requests on process exit.
- `nvim_input` is asynchronous; poll `nvim_get_mode`/cursor after input before assuming a mode
  change.

## 5. Editor takeover

- Capture `keydown` on `view.contentDOM` in the capture phase.
- Consume keys only when: plugin enabled, source mode, reading mode off, active view, not
  composing, and a Neovim session is active.
- Let host shortcuts through: check `event.defaultPrevented`, then ask
  `ctx.ui.matchesShortcut(event)`. Do not hardcode a host shortcut list.
- The `sendToNeovimKeys` and `keepInMorzKeys` settings use Neovim notation with optional
  mode prefixes (`n:`, `i:`, `v:`, `V:`, `s:`, `o:`, `R:`), one key per line.
  Normalize entries to modifier + key descriptors. Immutable defaults are
  whitelist `<C-z>`/`<C-y>` and blacklist `<A-f4>`; conflicts disable the key and report.
- Normal/visual/cmdline keys go to `nvim_input`.
- Insert mode: when `neovimOwnsInsertKeys` is on, forward keys with `nvim_input` and mirror
  buffer events; `Esc`, `Ctrl-[`, `Ctrl-c` go through the leave-insert queue. IME uses a
  provisional range and sends the final text as input. Blacklisted insert keys stay local and
  may fall through to the WebView default; unowned blacklisted non-insert keys are swallowed.
  When `neovimOwnsInsertKeys` is off, CodeMirror handles typing and sends batched changes.
- Synchronize buffer, cursor, selection, and mode both ways. Use origin/suppression flags to
  prevent echo loops.
- Convert Neovim byte columns to UTF-16 CodeMirror offsets and back. Test CJK, emoji,
  combining marks, CRLF.
- Use `ctx.editor.onViewChange(cb)` when available; otherwise `focusin` capture with cleanup.
- Keep per-path buffers in memory; on tab/split switch, set the current Neovim buffer and
  restore cursor.
- Undo strategy must be explicit. When Neovim owns insert keys, Neovim is the undo source and
  the CodeMirror history is a mirror. Do not silently mix two unrelated histories.
- `deactivate` must dispose RPC and kill/end the process.

## 6. Source-mode isolation

- Use `.md-source` (a core class) and `ctx.ui.viewMode().reading`.
- Never consume keys or change fonts in live preview or reading mode.
- The fallback `focusin` listener must be removed in `deactivate` / `onDispose`.
- Do not attach Neovim keys while no session exists.

## 7. Fonts

- Source-mode body text resolves to `var(--monospace)`.
- Scope CSS to `.md-source` and exclude `.morz-neovim-reading` and `.is-readonly`.
- Use `!important` only inside the scoped selector.
- Do not change global HTML font variables.
- `forceCodeFont` disables the CSS without disabling the plugin.

## 8. `vim.g.morz`

- The host baseline runs `nvim -N --embed --cmd "let g:morz=1"` before user `init.lua`.
- The plugin appends `g:morz_plugin` and `g:morz_version` via `spawn` args.
- Do not rely on `nvim_set_var("morz", 1)` after startup; user config may already have run.
- The diagnostics panel reads `nvim_get_var("morz")` for display.

## 9. Permissions

Keep `manifest.json` permissions minimal:

- `tools` — external Neovim runtime.
- `workspace` — active document, status bar.
- `editor:insert` — text replacement.
- `editor:direct` — `EditorView`, key capture, extensions.
- `settings` — plugin settings.
- Add `vault:*` only if the plugin itself reads/writes files.

## 10. Release metadata

- `manifest.json` `version` is authoritative and must match `package.json` `version`.
- `minAppVersion` is provisional until the host announces the `ctx.tools` version. Do not
  publish to the market before then.

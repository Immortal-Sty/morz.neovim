# Development Rules

## Scope

- This document defines how development changes in this project are verified, debugged and
  accepted: required checks, local Morz debugging procedure and definition of done.
- It does not define repository layout or hygiene, documentation content, plugin
  implementation, Git workflow, versioning or changelog format.

## Verification

- `npm test` runs the unit and contract tests.
- `npm run check` runs layout, syntax, documentation and manifest checks followed by the
  tests; it must pass before a change is considered complete.
- `node tests/check.js` runs the structural checks only.
- `node --test tests/protocol.test.js` runs a single test file.
- No runtime dependencies and no build step; Node.js >= 20 is required.
- `tests/nvim-real.test.js` spawns `nvim -N --clean --embed` and skips automatically when
  `nvim` is not on `PATH`. Real-Neovim tests are timing-sensitive, so wait for the target
  event instead of asserting immediately after an adjacent event.

## Local Morz debugging

Start Morz in the background with WebView2 remote debugging enabled:

```powershell
Start-Process -FilePath "$env:LOCALAPPDATA\Morz\morz.exe" `
  -ArgumentList "--background" `
  -Environment @{ WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS = '--remote-debugging-port=9222' }
```

- `--background` is Morz's official silent-start flag: the main window is not shown and
  the app stays in the tray. Without it Morz shows and foregrounds its window.
- `-WindowStyle Hidden` alone does not work; Morz shows its own window regardless.
- `--minimized` starts minimized to the taskbar without stealing focus, when a visible
  taskbar entry is wanted.
- `-g "<workspace>" "<file>:<line>:<col>"` opens a document at a position.
- Do not manually open or foreground the Morz window; drive the running page through CDP.
- Avoid `Page.bringToFront` / focus emulation unless the task specifically needs visual
  inspection. Focusing DOM nodes via `el.focus()` is fine and does not un-hide the window.
- Probe scripts belong in `temp/` and must never be required by `main.js`, tests, or
  documentation.

## Definition of done

- [ ] `manifest.json` and `main.js` load as a native Morz plugin.
- [ ] `ctx.tools` is feature-detected; missing runtime degrades with a bilingual notice.
- [ ] Source mode starts Neovim lazily; live/reading modes consume no keys.
- [ ] Msgpack-RPC handshake, input, buffer, cursor, and mode sync work against a real Neovim.
- [ ] `vim.g.morz` is visible to user `init.lua`; check command returns `1`.
- [ ] CJK/emoji/CRLF round-trip; tabs/splits re-target the editor.
- [ ] Deactivate/quit kills the process and removes listeners/styles.
- [ ] Source mode uses `--monospace`; live/reading are unchanged.
- [ ] README states the supported host version and market status.
- [ ] `README.md` and `README_zh.md` match section-for-section and link to each other.
- [ ] `CHANGELOG.md` has an `[Unreleased]` entry.
- [ ] No vendored upstream docs, private paths, logs, or binaries are committed.
- [ ] `npm run check` passes.

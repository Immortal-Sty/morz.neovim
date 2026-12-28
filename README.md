# Morz Neovim

[English](README.md) | [中文](README_zh.md)

Use a **real Neovim** for source-mode editing in [Morz](https://morz.app/), similar to the
VSCode Neovim extension. Live preview and reading mode are deliberately untouched.

> **Status: `ctx.tools` runtime available in Morz 0.3.16+; listed through the community
> index (topic `morz-plugin`).**
> This plugin is built against Morz's [`ctx.tools`](https://morz.app/docs/plugin-sdk) runtime.
> On a host without it, the plugin shows a bilingual notice and only applies the source-mode
> code-font CSS. The daily community scan picks up each new tag within a day; the official
> featured index is a separate, curated listing. The repository ships a 128×128 `icon.svg`
> referenced by `manifest.json` (`"icon"`), so the market card has its artwork.

## Features

- Real Neovim in source mode through `ctx.tools.get("neovim")` + `tool.spawn`.
- Msgpack-RPC, buffer sync, cursor/selection sync, and key forwarding implemented in the
  plugin.
- `vim.g.morz` set by the host baseline `--cmd` before the user's `init.lua`.
- Source-mode body text uses the configured **code font** (`--monospace`).
- Desktop tool runtime handles system Neovim vs downloaded Neovim, checksum, consent, and
  process cleanup.
- Neovim tools panel: Lua mapping/command generator and quick shortcut list editor.
- Bilingual settings, commands, status bar, and errors.

## Requirements

- Morz desktop with the [`ctx.tools`](https://morz.app/docs/plugin-sdk) runtime
  (Morz 0.3.16+).
- Neovim 0.10+ (system install or host-downloaded).
- No plugin build step and no runtime dependencies.

> **Do not enable Morz's built-in Vim mode while this plugin is active.** Both capture
> source-mode keys and cursor/selection state, so they conflict. Turn it off under
> **Settings → Editor → Advanced → Vim keybindings (source mode only)**, and use either this
> plugin or Morz's Vim mode, not both.

## Install

1. Put `manifest.json` and `main.js` in a folder, for example `morz.neovim/`.
2. In Morz: **Settings → Plugins → Install from local folder** and select the folder.
3. Enable the plugin and leave Morz's built-in Vim mode off.
4. Enter source mode (`Ctrl+/`). On first use, Morz asks for Neovim consent/download.

## Configuration

Example `init.lua`:

```lua
if vim.g.morz then
  vim.g.mapleader = " "

  vim.keymap.set("n", "<leader>w", ":w<CR>", { desc = "Write" })
  vim.keymap.set("n", "<leader>q", ":q<CR>", { desc = "Quit" })
  vim.keymap.set("n", "<leader>f", function()
    vim.cmd("echo 'hello from Morz'")
  end)
else
  -- ordinary Neovim
end
```

`vim.g.morz` is `1` in Morz. `vim.g.morz_version` is the Morz host version (for example
`"0.4.0"`), `vim.g.morz_plugin_name` is `"morz.neovim"`, and `vim.g.morz_plugin_version`
is this plugin's version. The host must set `vim.g.morz` before sourcing the user config.

### Mapping Morz commands in `init.lua`

Only commands from Morz's application command registry (`ctx.commands`) can be mapped. While
the Neovim session is active the plugin exposes `:Morz command [id]` and the Lua helper
`morz_command(id)`:

- `:Morz command <id>` runs that command with `ctx.commands.run(id)`.
- `:Morz command` with no id opens Morz's built-in command search palette.
- The command id is completed by the plugin from the current `ctx.commands` registry.

```lua
if vim.g.morz then
  vim.keymap.set("n", "<leader>p", "<Cmd>Morz command view.splitRight<CR>")
  vim.keymap.set("n", "<leader>k", "<Cmd>Morz command<CR>")
  vim.keymap.set("n", "<leader>r", function()
    morz_command("morz.neovim:reload")
  end)
end
```

Use any Neovim mapping or key sequence; the argument is the command id from
`ctx.commands.list()`. Unknown, hidden, or disabled commands show a notice and do not run.
These entry points never execute Neovim Ex commands or shell commands.

### Neovim configuration for Morz

Morz owns insert-mode completion. Add this block to `init.lua` before loading plugins:

```lua
if vim.g.morz then
  -- Morz uses its own completion. Disable Neovim's insert-mode completion.
  vim.o.completeopt = "noinsert,noselect"
  vim.o.complete = ""
  vim.o.completefunc = ""
  vim.o.omnifunc = ""
  vim.o.tagfunc = ""

  -- <C-x> is the prefix for all insert completion submodes.
  -- These mappings are global on purpose: plugin buffers are created later.
  vim.keymap.set("i", "<C-x>", "<Nop>", { nowait = true })
  vim.keymap.set("i", "<C-n>", "<Nop>", { nowait = true })
  vim.keymap.set("i", "<C-p>", "<Nop>", { nowait = true })

  -- Morz undo/redo shortcuts are consumed by the plugin in source mode.
  -- The plugin also maps them to <Nop> at startup; these lines are optional.
  vim.keymap.set({ "n", "i", "v" }, "<C-z>", "<Nop>", { nowait = true })
  vim.keymap.set({ "n", "i", "v" }, "<C-y>", "<Nop>", { nowait = true })

  -- Skip completion/LSP-completion/snippet plugins in Morz.
  -- If your config is flat, return here; with lazy.nvim use
  -- cond = function() return not vim.g.morz end on those plugins.
  return
end
```

- This block only disables **insert-mode** completion. Command-line completion (`wildmenu`)
  is not changed.
- The `<C-x>` / `<C-n>` / `<C-p>` mappings must not use `{ buffer = true }` in `init.lua`:
  at that point the plugin's scratch buffers do not exist yet, so a buffer-local mapping
  would only affect the initial empty buffer.
- Completion plugins such as nvim-cmp, coc.nvim or blink.cmp are not disabled by the option
  lines alone. Skip loading them under `vim.g.morz` with the `return` above or with
  `cond = function() return not vim.g.morz end`.
- If you cannot skip plugins, add `--clean` to **Extra Neovim arguments**. That starts
  Neovim without user plugins and is the only absolute guarantee.
- The plugin already installs global `<Nop>` mappings for `<C-z>` / `<C-y>` after startup.
  The two lines above are optional and document the same behavior; keep them if you want the
  mappings present before the plugin connects.

## Settings

| Setting | Default | Meaning |
| --- | --- | --- |
| Enable Neovim integration | on | Turn the plugin off without uninstalling |
| Keys sent to Neovim (whitelist) | empty | One Neovim-notation key per line; optional `n:`/`i:`/`v:`/`V:`/`s:`/`o:`/`R:` prefixes. Overrides Morz shortcuts and, in insert mode, is always sent to Neovim |
| Keys kept in Morz (blacklist) | empty | Same format; only shortcuts (Ctrl/Alt/Meta, F1–F24, or Shift+special key) are kept and plain keys such as `x` are ignored. Matching shortcuts are passed through to Morz and never reach Neovim |
| Sync queue timeout (ms) | 10000 | How long a queued Neovim write may block before input pauses and an error is shown. Set `0` to disable the timeout |
| Extra Neovim arguments | empty | Whitespace-split, quotes supported. Add `--clean` to skip `init.lua`/plugins |
| Use code font for source mode | on | Scoped `--monospace` override |
| Follow Neovim `guicursor` | on | Use the shape from `mode_info_set`; per-mode settings are the fallback |
| Relative line numbers | off | Source-mode gutter shows the distance from the cursor line; the cursor line keeps its absolute number |
| Show Neovim messages as notices | off | Forward `msg_show` to Morz notices |
| Show status bar item | on | Mode/status indicator |
| Cursor: normal mode | block | see cursor styles below |
| Cursor: insert mode | bar | see cursor styles below |
| Cursor: visual mode | block | see cursor styles below |
| Cursor: visual-line mode | block | see cursor styles below |
| Cursor: replace mode | underline | see cursor styles below |
| Cursor: command-line mode | bar | see cursor styles below |

Available cursor styles:

- `block` — filled block
- `block-outline` — hollow block
- `bar`, `bar-thin`, `bar-thick` — vertical bar
- `underline`, `underline-thin`, `underline-thick` — underline
- `horizontal`, `horizontal-thin`, `horizontal-thick` — horizontal bar through the cell
- `half-block` — lower half of the cell

Neovim `guicursor` shapes map to these: `block`; `ver25`/`ver50`/`ver80` ->
`bar-thin`/`bar`/`bar-thick`; `hor20`/`hor50`/`hor90` ->
`underline-thin`/`underline`/`underline-thick`, because Neovim draws a horizontal
cursor at the bottom of the cell.

Morz 0.3.15+ renders a CodeMirror caret. In source-mode normal / visual / visual-line /
replace the plugin hides that caret and draws its own overlay at Neovim's cursor offset;
visual selections therefore show a single caret. When a charwise visual selection includes
the line break, the overlay is drawn in the blank cell left of the next line's first
character, so the block never covers that character. Insert mode keeps Morz's caret and uses
CSS `caret-shape`: `block` (outline/half-block render the same), `bar` (all bar widths),
and `underscore` (underlines and horizontal bars). The block style keeps the caret color as
the block fill and repaints the character under it in the editor background color, so the
glyph stays visible. The caret blinks while the selection is empty and the editor has
focus; selected text, or an editor that lost focus, keeps a static caret without blinking.

With **Relative line numbers** on, the source-mode gutter shows the distance from the cursor
line; the cursor line itself keeps its absolute number. Turn the setting off to restore
Morz's absolute gutter.

### Shortcut lists

The whitelist and blacklist use Neovim notation, one key per line:

```text
<C-r>
i:<C-n>
i,v:<A-j>
n:<C-s>
```

- No prefix means all modes.
- Supported prefixes: `n:` normal, `i:` insert, `v:` visual/visual-line/select,
  `V:` visual-line only, `s:` select only, `o:` operator-pending, `R:` replace.
- Combine prefixes with commas, for example `i,v:<C-n>`.
- Only one key combination per line. Multi-key sequences, `<Leader>`, `<Plug>`, `<SID>` and
  `<expr>` are rejected.
- Use `<lt>` for `<`, `<Space>` for space, `<Bar>` for `|`, `<Bslash>` for `\`.
- No built-in whitelist defaults are added. Morz's current undo/redo command shortcuts
  (`edit.undo` / `edit.redo`, read from `ctx.commands.list()` when available, otherwise
  `Mod-z` and `Mod-y`/`Mod-Shift-z`) are consumed in source mode so Morz undo/redo does not
  run. The plugin also maps `<C-z>` and `<C-y>` to `<Nop>` in Neovim (normal, insert,
  visual, command-line) as a safety net so they cannot suspend or scroll.
- Built-in blacklist default, always active and not editable here: `<A-f4>`. Blacklist
  entries must be shortcuts (Ctrl/Alt/Meta, `F1`–`F24`, or Shift plus a special key); plain
  keys such as `x` are ignored.
- If a key appears in both lists for overlapping modes, that key is disabled and a notice is
  shown. The same rule applies when a user entry conflicts with a built-in default.
- Existing JSON lists are read once and rewritten as Neovim notation when settings are loaded.
  An empty JSON list (`[]`) becomes an empty textarea.

Blacklisted shortcuts are passed through to Morz/host handling in every mode and are never
sent to Neovim. Plain typing keys are not shortcuts and are ignored if listed in the
blacklist.

`ctx.ui.matchesShortcut(event)` decides whether a key belongs to Morz. Whitelisted keys are
checked first, so a whitelisted key overrides a Morz shortcut. Deleted Morz shortcuts become
free; rebound defaults stay reserved.

Ordinary insert-mode typing is sent to Neovim with `nvim_input`. IME composition stays
in CodeMirror; after composition ends the
temporary text is removed and the final text is sent to Neovim as input. Neovim is the source
of truth for document text when both sides changed. IME handling is scoped to source mode;
live preview and reading mode keep native composition untouched.

Neovim starts automatically when source mode is activated and stays warm when you leave source
mode. These two behaviors are fixed; they are not configuration items.

Leaving source mode sends `<Esc>` to Neovim so it returns to normal mode. When entering source
mode, the plugin compares the current document with the last synced text: if only Morz changed,
Morz is pushed to Neovim; if Neovim changed, Neovim is pulled into Morz; if both changed,
Neovim wins and a notice is shown. Keys pressed during this sync are queued and sent only after
the text, cursor and scroll position have been synchronized.

Executable path, environment, download source, and checksum are controlled by the host tool
directory. The plugin cannot override them.

## Neovim tools panel

Open **Neovim: tools** from the command palette or pick **Neovim 工具** in the right
sidebar. The panel adapts to narrow and wide pane widths.

- **Mapping generator**:
  - **Key mapping** — enter a Neovim key sequence and choose a Morz command to generate a
    `vim.keymap.set("n", ...)` snippet for `init.lua`.
  - **New command** — enter a new Neovim user command name (the first letter is capitalised
    automatically) and choose a Morz command to generate a
    `vim.api.nvim_create_user_command(...)` snippet.
  - Copy the generated Lua with one click.
- **Shortcut list editor** for the whitelist and blacklist:
  - Click **Record shortcut** and press a key combination; it is converted to Neovim key
    notation and appended to that list.
  - Delete individual entries with `×`.
  - Malformed entries or unsupported shortcuts such as a plain `w` are highlighted in red;
    **Remove invalid** deletes them all in one click.

## Commands

- **Neovim: start** — start and connect Neovim, or attach to an existing session.
  Sets `enabled = true`.
- **Neovim: stop** — disconnect and stop Neovim. Sets `enabled = false`.
- **Neovim: reload** — restart Neovim and connect, or start it if it was not running.
  Sets `enabled = true`.
- **Neovim: tools** — open the Neovim tools panel.

## Source-mode isolation

The plugin uses:

- `view.dom.classList.contains("md-source")` — source mode;
- `ctx.ui.viewMode().reading` — reading mode;
- `ctx.editor.onViewChange(cb)` when available, otherwise `focusin` capture.

Key capture is active only in source mode, never in live preview or reading mode. The code
font CSS is scoped the same way.

## Development

```bash
npm test       # unit/contract tests
npm run check  # layout + syntax + required docs/manifest checks + tests
```

Tests cover msgpack round-trips, RPC framing, UTF-16/byte position conversion, line diffing,
key notation, manifest/permissions, the repository layout, and a fake `ctx.tools` process.

## Documentation

Start at [`docs/README.md`](docs/README.md) — the documentation index.

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — how the plugin uses the tool runtime.
- [Plugin SDK](https://morz.app/docs/plugin-sdk) — official API reference, including
  `ctx.tools`.
- [Plugin development](https://morz.app/docs/plugin-development) — official guide.
- [Publishing](https://morz.app/docs/publishing) — market listing and release flow.

## Limitations

- No fake Vim engine or Lua VM.
- Full `init.lua`, Neovim plugins, LSP, and UI plugins require the real Neovim runtime.
- `:` is **not** intercepted. It enters Neovim's command line normally; the plugin detects
  `cmdline_show` (`firstc === ":"`, empty prompt) and shows the Morz palette. This also
  covers `nnoremap ; :` and other mappings. Neovim's cmdline stays open; the palette's
  debounced `items(query, { rawQuery })` text is flushed with `<C-u>` + raw text. On Enter
  the current raw query is flushed once more and `<CR>` is sent. `:w` / `:wq` / `:x` /
  `:q` first cancel the Neovim cmdline and call Morz's save/close APIs. `:q!` / `:wa` /
  `:e` / `:sp` / `:vsp` / `:!` / `:terminal` are rejected with a notice.
- The palette supports Neovim `getcompletion()` candidates and reopens with their text.
  `quickPick.onKeydown` forwards `Ctrl-W`, `Ctrl-R`, `Ctrl-U`, `Ctrl-A`, `Ctrl-E`, `Tab`,
  history keys and `Ctrl+F` to the Vim cmdline. `items(query, { rawQuery })` and
  `onPick(..., { rawQuery })` keep leading/trailing spaces; `getRawValue()` is used on
  Enter. `q:` / `q/` open Neovim's native command-line window; `Ctrl+F` sends the real
  `<C-f>`. The native cmdwin is mirrored in `ctx.ui.floating` +
  `ctx.editor.create({ mode: "source", onKeydown })`. All keys except Enter go to
  Neovim, so normal / insert / visual editing and operators work; Enter reads the current
  Neovim line and runs host commands through Morz or ordinary commands/search through
  Neovim. Nested `:` / `/` inside the cmdwin are not supported; `Ctrl+C` closes it. IME
  composition inside the cmdwin is not forwarded separately, and `Ctrl+E` / `Ctrl+Y` scroll
  Neovim's virtual viewport only — the Morz viewport follows its own cursor visibility rules.
- Untitled documents are saved with `ctx.active.saveAs()`; `:w <path>` and `:saveas <path>`
  also call `saveAs(path)`, let the host confirm overwrite, and rebind the tab/Neovim
  buffer. Read-only documents are detected with `active.isReadOnly()` and `vault.stat()`
  before saving.
- Neovim messages are shown as short notices. Internal logs (`record()`, `:messages`, stderr,
  rename and save events) go only to the WebView console as `[morz.neovim] …`; there is no
  file log. Writing `*.log` next to `main.js` is not possible.
- Undo is still not one unified history: normal-mode undo is Neovim's, insert typing also has
  a CodeMirror history. Each Insert session is joined into one Neovim undo block.
- `.` uses Neovim's redo buffer, populated by replaying the last insert session in a
  temporary buffer. If your Neovim config remaps `.` it will run that mapping instead;
  flash.nvim's `modes.char.keys = { [";"] = "." }` is a common cause — use
  `{ "f", "F", "t", "T", ";", "," }` to keep `.` for dot repeat.
- Visual selections mirror Neovim for characterwise (`v`) and linewise (`V`); blockwise
  (`Ctrl-V`) is approximated as a linear range.
- Same-path panes share one Neovim buffer and keep independent cursors through
  `visibleViews()`. Morz-internal `:split` windows are not mirrored.
- flash.nvim labels are read from the `flash` namespace extmarks at ~150 ms intervals.
  flash's char mode only shows labels when `jump_labels = true`; search/treesitter modes
  usually do. Virtual text from other namespaces is not rendered yet.
- Disabling the plugin while Neovim is running can keep the plugin row waiting for about a
  second while the host revokes the tool process. The editor itself stays responsive.

## License

MIT. See [`LICENSE`](LICENSE).

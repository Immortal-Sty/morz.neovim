"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const plugin = require(path.join(root, "main.js"));
const { decodeMsgpack, encodeMsgpack } = plugin.__test;

function makeDom() {
  const rootElement = {
    classList: {
      values: new Map(),
      toggle(name, value) {
        this.values.set(name, !!value);
      },
      remove(...names) {
        for (const name of names) this.values.delete(name);
      },
    },
  };
  global.document = {
    documentElement: rootElement,
    head: { append() {} },
    createElement() {
      return {
        id: "",
        dataset: {},
        textContent: "",
        className: "",
        style: {},
        append() {},
        remove() {},
      };
    },
  };
  global.MutationObserver = class {
    observe() {}
    disconnect() {}
  };
  return rootElement;
}

test("ctx.tools bridge starts Neovim, performs handshake, and syncs a buffer", async () => {
  const rootElement = makeDom();
  const calls = [];
  const notices = [];
  const spawnArgs = [];
  let killed = false;
  let getCalls = 0;
  const dataListeners = [];
  const dispatchCalls = [];
  const commands = new Map();
  const ranHostCommands = [];
  const enabledValues = [];
  let viewModeHandler = null;
  let reading = false;
  let registeredExtensions = null;

  const view = {
    state: {
      doc: { toString: () => "hello\n", length: 6 },
      selection: { main: { head: 0 } },
    },
    dom: { classList: { contains: (name) => name === "md-source" } },
    contentDOM: { addEventListener() {}, removeEventListener() {} },
    composing: false,
    focus() {},
    dispatch(spec) {
      dispatchCalls.push(spec);
    },
  };
  let activeView = view;

  const emitNotification = (message) => {
    const frame = encodeMsgpack(message);
    for (const listener of dataListeners) listener(frame);
  };

  const process = {
    write: async (frame) => {
      const decoded = decodeMsgpack(frame);
      assert.ok(decoded, "RPC frame must decode");
      const message = decoded.value;
      if (message[0] !== 0) return;
      const [, id, method, params] = message;
      calls.push({ method, params });
      let result = null;
      if (method === "nvim_get_api_info") {
        result = [1, { version: { major: 0, minor: 10, patch: 4 } }];
      } else if (method === "nvim_create_buf") {
        result = { __nvimType: "Buffer", id: 1 };
      } else if (
        method === "nvim_exec_lua" &&
        String(params?.[0] || "").includes("nvim_create_buf")
      ) {
        result = 1;
      } else if (method === "nvim_get_mode") {
        result = { mode: "n", blocking: false };
      } else if (method === "nvim_win_get_cursor") {
        result = [1, 0];
      }
      queueMicrotask(() => {
        const frame = encodeMsgpack([1, id, null, result]);
        for (const listener of dataListeners) listener(frame);
        if (method === "nvim_buf_attach") {
          queueMicrotask(() =>
            emitNotification([
              2,
              "nvim_buf_lines_event",
              [params[0], 1, 0, -1, ["hello", ""], false],
            ]),
          );
        }
      });
    },
    onData(listener) {
      dataListeners.push(listener);
      return () => {};
    },
    onStderr() {
      return () => {};
    },
    onExit() {
      return () => {};
    },
    end: async () => {},
    kill: async () => {
      killed = true;
    },
  };

  const tool = {
    version: "0.10.4",
    source: "system",
    spawn(args) {
      spawnArgs.push(args);
      return process;
    },
  };

  const ctx = {
    i18n: { t: (_key, values) => values.en },
    manifest: { version: "0.1.0" },
    tools: {
      list: () => [],
      get: async (id) => {
        assert.equal(id, "neovim");
        getCalls++;
        return tool;
      },
    },
    active: {
      path: () => "notes/a.md",
      text: () => "hello\n",
      setText() {},
      cursor: () => ({ line: 0, ch: 0, pos: 0 }),
      selection: () => ({ from: 0, to: 0, text: "", empty: true }),
      replaceRange() {},
      onPathChange: () => () => {},
    },
    editor: {
      view: () => activeView,
      mode: () => (activeView.dom?.classList?.contains("md-live") ? "live" : "source"),
      cm: {
        ViewPlugin: { fromClass: (cls) => ({ cls }) },
        EditorView: { updateListener: { of: (fn) => ({ fn }) } },
      },
      registerExtension: (ext) => {
        registeredExtensions = ext;
        return () => {};
      },
    },
    ui: {
      command: (command) => {
        commands.set(command.id, command);
        return () => {};
      },
      panel: () => () => {},
      statusBar: () => ({ refresh() {} }),
      notice: (message, options) => notices.push({ message, options }),
      openPanel() {},
      viewMode: () => ({ reading, focus: false }),
      onViewModeChange: (handler) => {
        viewModeHandler = handler;
        return () => {};
      },
    },
    settings: {
      get: async () => ({}),
      set: async (patch) => {
        if ("enabled" in patch) enabledValues.push(patch.enabled);
      },
      defineSchema() {},
      onChange: () => () => {},
    },
    commands: {
      list: () => [{ id: "view.splitRight" }, { id: "view.commandPalette" }],
      run: async (id) => {
        ranHostCommands.push(id);
        return id !== "unavailable.command";
      },
      onChange: () => () => {},
    },
    timers: {
      setTimeout: (fn, ms) => setTimeout(fn, ms),
      clear: (id) => clearTimeout(id),
      debounce: (fn) => fn,
    },
    onDispose() {},
  };

  const originalBuild = globalThis.__BUILD__;
  globalThis.__BUILD__ = "0.4.0 @ 2026-12-27T09:07:35.688Z";
  await plugin.activate(ctx);
  await new Promise((resolve) => setTimeout(resolve, 40));

  assert.equal(getCalls, 1);
  assert.equal(spawnArgs.length, 1);
  assert.ok(spawnArgs[0].includes("let g:morz_plugin_name='morz.neovim'"));
  assert.ok(spawnArgs[0].includes("let g:morz_plugin_version='0.1.0'"));
  assert.ok(spawnArgs[0].includes("let g:morz_version='0.4.0'"));
  assert.equal(spawnArgs[0].some((arg) => arg.includes("g:morz_plugin'")), false);
  const methods = calls.map((call) => call.method);
  for (const method of [
    "nvim_get_api_info",
    "nvim_set_client_info",
    "nvim_buf_attach",
    "nvim_set_current_buf",
    "nvim_win_set_cursor",
    "nvim_get_mode",
  ]) {
    assert.ok(methods.includes(method), `expected ${method} RPC`);
  }
  assert.ok(
    calls.some(
      (call) =>
        call.method === "nvim_exec_lua" &&
        String(call.params?.[0] || "").includes("nvim_create_buf"),
    ),
    "buffer creation should be combined into one Lua call",
  );
  const syncedCommands = calls.find(
    (call) =>
      call.method === "nvim_exec_lua" &&
      String(call.params?.[0] || "").includes("_G.morz_command_ids = ids"),
  );
  assert.ok(syncedCommands, "command ids should be synced for completion");
  assert.deepEqual(syncedCommands.params?.[1]?.[0], ["view.splitRight", "view.commandPalette"]);
  assert.equal(rootElement.classList.values.get("morz-neovim-force-code-font"), true);
  assert.equal(rootElement.classList.values.get("morz-neovim-cursor-block"), true);
  assert.equal(rootElement.classList.values.get("morz-neovim-reading"), false);
  assert.equal(notices.some((entry) => entry.options?.kind === "error"), false);

  emitNotification([2, "morz_command", ["view.splitRight"]]);
  await new Promise((resolve) => setTimeout(resolve, 10));
  assert.deepEqual(ranHostCommands, ["view.splitRight"]);
  assert.equal(notices.some((entry) => entry.options?.kind === "error"), false);
  emitNotification([2, "morz_command_palette", []]);
  await new Promise((resolve) => setTimeout(resolve, 10));
  assert.equal(ranHostCommands.at(-1), "view.commandPalette");
  emitNotification([2, "morz_command", [" unavailable.command "]]);
  await new Promise((resolve) => setTimeout(resolve, 10));
  assert.equal(ranHostCommands.at(-1), "unavailable.command");
  assert.ok(
    notices.some(
      (entry) =>
        entry.options?.kind === "error" && entry.message.includes("unavailable.command"),
    ),
  );

  emitNotification([
    2,
    "nvim_buf_lines_event",
    [{ __nvimType: "Buffer", id: 1 }, 2, 0, 1, ["hello world"], false],
  ]);
  await new Promise((resolve) => setTimeout(resolve, 10));
  assert.ok(
    dispatchCalls.some((spec) => spec.changes?.insert === "hello world\n"),
    "Neovim line events should update the editor",
  );

  // Live preview composition must not be treated as source-mode IME input:
  // the source IME path deletes the composed text and forwards it to Neovim.
  const liveListeners = new Map();
  const liveContent = {
    addEventListener(type, fn) {
      if (!liveListeners.has(type)) liveListeners.set(type, new Set());
      liveListeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      liveListeners.get(type)?.delete(fn);
    },
    emit(type) {
      for (const fn of [...(liveListeners.get(type) ?? [])]) fn();
    },
  };
  let liveText = "";
  const liveDispatches = [];
  const liveView = {
    get state() {
      return {
        doc: {
          length: liveText.length,
          sliceString: (from, to) => liveText.slice(from, to),
          toString: () => liveText,
        },
        selection: { main: { from: 0, to: 0, head: liveText.length, empty: true } },
      };
    },
    dom: { classList: { contains: (name) => name === "md-live" } },
    contentDOM: liveContent,
    scrollDOM: { addEventListener() {}, removeEventListener() {} },
    composing: false,
    focus() {},
    dispatch(spec) {
      liveDispatches.push(spec);
    },
  };
  const PluginClass = registeredExtensions[0].cls;
  const livePlugin = new PluginClass(liveView);
  activeView = liveView;
  const beforeImeCalls = calls.length;
  liveContent.emit("compositionstart");
  liveText = "中文";
  liveContent.emit("compositionend");
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.deepEqual(liveDispatches, [], "live preview IME text must stay in the document");
  assert.equal(
    calls
      .slice(beforeImeCalls)
      .filter((call) => call.method === "nvim_input")
      .some((call) => String(call.params?.[0] ?? "").includes("中文")),
    false,
    "live preview IME text must not be forwarded to Neovim",
  );
  livePlugin.destroy();
  activeView = view;

  reading = true;
  viewModeHandler?.();
  assert.equal(rootElement.classList.values.get("morz-neovim-reading"), true);

  await commands.get("start").run();
  assert.equal(spawnArgs.length, 1, "start must not spawn when already connected");
  assert.equal(enabledValues.at(-1), true);

  await commands.get("stop").run();
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.equal(killed, true);
  assert.equal(enabledValues.at(-1), false);

  killed = false;
  reading = false;
  await commands.get("reload").run();
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.equal(spawnArgs.length, 2, "reload must spawn a new Neovim process");
  assert.equal(enabledValues.at(-1), true);

  plugin.deactivate();
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.equal(killed, true);
  if (originalBuild === undefined) delete globalThis.__BUILD__;
  else globalThis.__BUILD__ = originalBuild;
});


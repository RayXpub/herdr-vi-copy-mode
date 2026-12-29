import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { move } from "./mods/vi-copy-mode/motions.js";

const rows = ["  foo-bar baz", "x", "ab界cd", "", "last"].map(line => ({
  cells: Array.from(line, text => ({ text, wide: text === "界" }))
}));
const read = row => ({ total: rows.length, rows: [rows[row]] });
const go = (row, col, key, count = 1) => move(read, { row, col }, key, count, 4).pos;

test("vi words, punctuation, counts and blank rows", () => {
  assert.equal(go(0, 2, "w").col, 5);
  assert.equal(go(0, 2, "W").col, 10);
  assert.equal(go(0, 2, "w", 2).col, 6);
  assert.equal(go(0, 2, "e").col, 4);
  assert.equal(go(0, 2, "E").col, 8);
  assert.equal(go(0, 13, "b").col, 10);
  assert.equal(go(0, 10, "B").col, 2);
  assert.deepEqual(go(4, 0, "b"), { row: 2, col: 0 });
  assert.deepEqual(go(2, 0, "w"), { row: 4, col: 0 });
});

test("wide cells, line boundaries and shell cursor", () => {
  assert.equal(go(2, 2, "l").col, 4);
  assert.equal(go(2, 4, "h").col, 2);
  assert.equal(go(2, 0, "$").col, 5);
  assert.equal(go(0, 9, "^").col, 2);
  assert.equal(go(0, 13, "h").col, 12);
});

test("vertical goal, history bounds, counted jumps and paging", () => {
  const short = move(read, { row: 0, col: 4 }, "j", 1, 4);
  assert.equal(short.pos.col, 0);
  assert.equal(move(read, short.pos, "j", 1, 4, short.goal).pos.col, 4);
  assert.equal(go(0, 3, "ctrl-d").row, 2);
  assert.equal(go(2, 0, "ctrl-b").row, 0);
  assert.equal(go(0, 3, "G", 0).row, 4);
  assert.equal(go(4, 0, "gg", 2).row, 1);
  assert.equal(go(0, 0, "k").row, 0);
});

test("keyboard selection and native copy command order", async () => {
  const stubs = {
    "gpui-kit": "export class View {} export const div = null;",
    "gpui-base": "export const h_flex = null;",
    herdr: `
      export const calls = [], checking = () => false, props = () => ({overlay: "vi"}),
        focused = () => ({terminal:"t1"}), panes = () => [], theme = () => ({}),
        run = (...args) => calls.push(args), closeOverlay = id => calls.push(["close", id]);
      export let terminalRows;
      export function setReader(fn) { terminalRows = fn; }`
  };
  const hooks = registerHooks({
    resolve(id, context, next) {
      if (!Object.hasOwn(stubs, id)) return next(id, context);
      return { shortCircuit: true, url: "data:text/javascript," + encodeURIComponent(stubs[id]) };
    }
  });
  const { default: CopyMode } = await import("./mods/vi-copy-mode/main.js");
  const { calls, setReader } = await import("herdr");
  hooks.deregister();
  setReader((_, row) => read(row));
  const cx = { focus_handle: () => ({ focus() {} }), notify() {}, stop_propagation() {} };
  const view = new CopyMode();
  const press = keystroke => view.key({ keystroke, key: keystroke.split("-").at(-1) }, cx);
  view.init(null, cx);
  assert.equal(calls[0][1].at, "cursor");
  view.pos = { row: 2, col: 2 };
  ["v", "2", "k", "o", "shift-v", "y"].forEach(press);
  assert.deepEqual(calls.at(-3), ["terminal.select", {
    terminal: "t1", at: { row: 0, col: 2 }, to: { row: 2, col: 2 }, mode: "line"
  }]);
  assert.deepEqual(calls.slice(-2), [["terminal.copy"], ["close", "vi"]]);
  view.close();
  assert.equal(calls.at(-1)[0], "terminal.clear_selection");
});

// Generated from src/main.ts by npm run build. Edit the TypeScript source.
import { View, div } from "gpui-kit";
import type { AsyncContext, Context, FocusHandle, KeyEvent } from "gpui-kit";
import type { TerminalCell } from "herdr";
import { h_flex } from "gpui-base";
import { checking, closeOverlay, focused, panes, props, run, terminalRows, theme } from "herdr";
import { move } from "./motions.js";

const aliases: Record<string, string> = {
  left: "h", down: "j", up: "k", right: "l", home: "0", end: "$",
  pageup: "ctrl-b", pagedown: "ctrl-f", space: "v", " ": "v", "shift-4": "$", "shift-6": "^"
};

export default class CopyMode extends View {
  declare handle: FocusHandle;
  declare overlay: string;
  declare terminal?: string | null;
  declare prefix: string;
  declare mode: "normal" | "visual" | "line";
  declare anchor?: TerminalCell | null;
  declare pos?: TerminalCell;
  declare goal?: number;

  init(_: unknown, cx: AsyncContext) {
    this.handle = cx.focus_handle();
    this.overlay = props()?.overlay;
    this.prefix = "";
    this.mode = "normal";
    if (checking()) return;
    this.handle.focus();
    const focus = focused();
    this.terminal = focus?.shown || focus?.terminal;
    if (!this.terminal) return;
    if (focus?.selection) {
      this.mode = "visual";
      this.anchor = focus.selection.start;
      this.pos = focus.selection.end;
    } else run("terminal.select", { terminal: this.terminal, at: "cursor" });
  }

  close() {
    if (this.terminal) run("terminal.clear_selection", { terminal: this.terminal });
  }

  select() {
    run("terminal.select", {
      terminal: this.terminal, at: this.anchor || this.pos, to: this.pos,
      mode: this.mode === "line" ? "line" : "cell"
    });
  }

  key(event: KeyEvent, cx: Context) {
    cx.stop_propagation();
    const chord = event.keystroke;
    const shifted = /^shift-[a-z]$/.test(chord);
    const k = aliases[chord] || (shifted ? event.key.toUpperCase() : chord);
    if (["q", "escape", "ctrl-c"].includes(k)) return closeOverlay(this.overlay);
    if (!this.pos) return;
    const focus = focused();
    const terminal = this.terminal;
    if (!focus || !terminal || (focus.shown || focus.terminal) !== terminal) return closeOverlay(this.overlay);
    cx.notify();
    if (this.prefix.endsWith("g") && k !== "g") this.prefix = "";
    if (/^[1-9]$/.test(k) || (k === "0" && /^\d+$/.test(this.prefix))) {
      this.prefix = (this.prefix + k).slice(0, 4);
      return;
    }
    if (k === "g" && !this.prefix.endsWith("g")) {
      this.prefix += "g";
      return;
    }
    const count = parseInt(this.prefix, 10) || 0;
    this.prefix = "";
    if (k === "y" || k === "enter") {
      if (!this.anchor) this.mode = "line";
      this.select();
      run("terminal.copy");
      return closeOverlay(this.overlay);
    }
    if (k === "v" || k === "V") {
      const mode = k === "v" ? "visual" : "line";
      this.mode = this.mode === mode ? "normal" : mode;
      this.anchor = this.mode === "normal" ? null : this.anchor || this.pos;
    } else if (k === "o" && this.anchor) {
      [this.anchor, this.pos] = [this.pos, this.anchor];
      this.goal = this.pos.col;
    } else if (/^[hjklwbeWBEgG0$^]$|^ctrl-[udbf]$/.test(k)) {
      const page = panes().find(p => p.pane === focus.pane)?.scroll?.len || 24;
      const result = move((from, n) => terminalRows(terminal, from, n),
        this.pos, k === "g" ? "gg" : k, count || (/[gG]/.test(k) ? 0 : 1), page, this.goal);
      this.pos = result.pos;
      this.goal = result.goal;
    } else return;
    this.select();
  }

  render() {
    // Herdr exposes theme colors as strings; GPUI expects hex literals.
    const t = theme() as Record<"surface" | "accent" | "foreground" | "muted", `#${string}`>;
    const focus = focused();
    if (!this.pos && this.terminal) this.pos = focus?.selection?.end;
    const label = this.pos ? `${this.pos.row + 1}:${this.pos.col + 1}` : "Focus a terminal";
    return h_flex().size_full().items_center().px(10).gap(10).bg(t.surface).text_size(12)
      .track_focus(this.handle).on_key_down((e, cx) => this.key(e, cx))
      .child(div().text_color(t.accent).child(this.mode.toUpperCase()))
      .child(div().flex_1().text_color(t.foreground).child(`${label}  ${this.prefix}`))
      .child(div().text_color(t.muted).child("v/V select   y copy   q quit"));
  }
}

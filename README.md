# Vi Copy Mode for Herdr Desktop

Press **Cmd+Shift+Y** in a terminal or choose **Vi Copy Mode** in the command palette.
The status bar shows the mode and the one-based row and column. The highlighted
cell starts at the terminal cursor. An existing selection opens in visual mode.

Try `k` to move up, `0` to reach the start of the row, `v` to select,
`e` to reach the end of the word, then `y` to copy and exit.

| Keys                                | Action                                                                |
| ----------------------------------- | --------------------------------------------------------------------- |
| `h j k l` or arrows                 | Move left, down, up, right                                            |
| `w b e` / `W B E`                   | Next start, previous start, end; uppercase uses whitespace boundaries |
| `0 ^ $`                             | First cell, first nonblank, last text cell                            |
| `gg` / `G`                          | First / last screen row including scrollback; `42G` jumps to row 42   |
| `Ctrl+u` / `Ctrl+d`                 | Half page up / down                                                   |
| `Ctrl+b` / `Ctrl+f`, Page Up / Down | Full page up / down                                                   |
| `v` or Space / `V`                  | Toggle character / whole-row selection                                |
| `o`                                 | Swap ends of the selection                                            |
| `y` or Enter                        | Copy selection or current row using Herdr's clipboard and exit        |
| `q`, Escape, `Ctrl+c`               | Exit and clear selection                                              |

Counts work with movement, e.g. `5k` or `3w`. Soft-wrapped rows are separate
for word movement and line selection. Pages default to 24 rows if Herdr
doesn't report the viewport height. Terminal output continues during copy mode;
resizing or history pruning can shift selected text.

## Install or update

Built against Herdr Desktop 0.1.21. Copy `mods/vi-copy-mode` into
`~/.config/herdr-app/mods/`. Merge the `terminal` binding from `keys.json`
into `~/.config/herdr-app/keys.json`, preserving other shortcuts.
Herdr reloads changes automatically. To uninstall, remove the binding and
the installed mod directory.

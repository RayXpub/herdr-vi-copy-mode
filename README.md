# Vi Copy Mode for Herdr Desktop

Press **Cmd+Shift+Y** in a terminal or choose **Vi Copy Mode** in the command palette.
The status bar shows the mode and the one-based row and column. The highlighted
cell starts at the terminal cursor. An existing selection opens in visual mode.

Try `k` to move up, `0` to reach the start of the row, `v` to select,
`e` to reach the end of the word, then `y` to copy and exit.

| Keys | Action |
| --- | --- |
| `h j k l` or arrows | Move left, down, up, right |
| `w b e` / `W B E` | Next start, previous start, end; uppercase uses whitespace boundaries |
| `0 ^ $` | First cell, first nonblank, last text cell |
| `gg` / `G` | First / last screen row including scrollback; `42G` jumps to row 42 |
| `Ctrl+u` / `Ctrl+d` | Half page up / down |
| `Ctrl+b` / `Ctrl+f`, Page Up / Down | Full page up / down |
| `v` or Space / `V` | Toggle character / whole-row selection |
| `o` | Swap ends of the selection |
| `y` or Enter | Copy selection or current row using Herdr's clipboard and exit |
| `q`, Escape, `Ctrl+c` | Exit and clear selection |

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

## Develop with TypeScript

Edit `src/main.ts` and `src/motions.ts`. Herdr loads the compiled JavaScript
in `mods/vi-copy-mode/`. Keep those files with the source so users can install
the mod without Node.

With Node 24 and Herdr Desktop installed, run `npm ci` once, then:

- `npm run build` type-checks and compiles the mod.
- `npm run watch` rebuilds when you save a TypeScript file.
- `npm test` builds and runs the tests against the compiled mod.
- `herdr-app check mods/vi-copy-mode` validates the build in Herdr.

The build reads API declarations from `~/.config/herdr-app` or `HERDR_APP_HOME`.
To update an existing installation after building, copy both generated `.js`
files into the installed `vi-copy-mode` folder.

## Releases

The package name is `@rayxpub/herdr-vi-copy-mode`. The Herdr mod ID is `vi-copy-mode`.

Run `npm run changeset` and commit the generated `.changeset/*.md` file
with each user-facing change. Choose patch for fixes, minor for features,
or major for breaking changes.

On pushes to `main`, GitHub Actions opens or updates a release PR on
`changeset-release/main`. It consumes pending changesets, bumps the package
and lockfile versions, and updates `CHANGELOG.md`. Merge that PR to tag the
merged commit as `v<version>`. Closing without merging creates no tag.
The mod remains private to npm; the workflow only creates Git tags.

Enable **Settings → Actions → General → Workflow permissions → Allow GitHub
Actions to create and approve pull requests** in the GitHub repository.

// Convert graphemes to terminal columns. Herdr omits the second cell of wide glyphs.
function columns(row) {
    let col = 0;
    const cells = row.cells.map(({ text, wide }) => {
        const cell = { col, text: text || " " };
        col += wide ? 2 : 1;
        return cell;
    });
    while (cells.length > 1 && !row.wrapped && cells.at(-1)?.text === " ")
        cells.pop();
    return cells.length ? cells : [{ col: 0, text: " " }];
}
function kind(text, big) {
    if (/^\s+$/.test(text))
        return 0;
    return big || /^[\p{L}\p{N}_]/u.test(text) ? 1 : 2;
}
export function move(read, pos, key, count, page, goal = pos.col) {
    const total = read(pos.row, 1)?.total;
    if (!total)
        return { pos, goal };
    const clamp = (row) => Math.max(0, Math.min(total - 1, row));
    const delta = { j: 1, k: -1, "ctrl-u": -Math.floor(page / 2),
        "ctrl-d": Math.floor(page / 2), "ctrl-b": -page, "ctrl-f": page }[key];
    let row = clamp(pos.row);
    if (delta)
        row = clamp(row + delta * count);
    if (key === "gg" || key === "G")
        row = count ? clamp(count - 1) : key === "G" ? total - 1 : 0;
    const first = read(row, 1)?.rows[0];
    if (!first)
        return { pos, goal };
    let cells = columns(first);
    let i = cells.findLastIndex(c => c.col <= (delta ? goal : pos.col));
    if (key === "h")
        i = Math.max(0, i - count + (pos.col > cells[i].col ? 1 : 0));
    if (key === "l")
        i = Math.min(cells.length - 1, i + count);
    if (key === "0")
        i = 0;
    if (key === "$")
        i = cells.length - 1;
    if (["^", "gg", "G"].includes(key))
        i = Math.max(0, cells.findIndex(c => /\S/.test(c.text)));
    if (/^[wbeWBE]$/.test(key)) {
        const big = key === key.toUpperCase();
        const motion = key.toLowerCase();
        const dir = motion === "b" ? -1 : 1;
        const type = (index) => kind(cells[index].text, big);
        // A screen-row boundary separates words, including on soft wraps.
        function step() {
            if (cells[i + dir])
                i += dir;
            else {
                if (clamp(row + dir) === row)
                    return false;
                const next = read(row + dir, 1)?.rows[0];
                if (!next)
                    return false;
                row += dir;
                cells = columns(next);
                i = dir > 0 ? 0 : cells.length - 1;
            }
            return true;
        }
        // Include the empty cell immediately after a shell prompt when moving back.
        if (motion === "b" && pos.col > cells[i].col)
            i++;
        for (let n = 0; n < count; n++) {
            if (motion === "w") {
                while (cells[i + 1] && type(i) === type(i + 1))
                    i++;
            }
            if (!step())
                break;
            while (!type(i) && step()) { }
            if (motion !== "w") {
                while (cells[i + dir] && type(i) === type(i + dir))
                    i += dir;
            }
        }
    }
    const col = cells[i].col;
    return { pos: { row, col }, goal: delta ? goal : col };
}

// Arc tiles: a still picture. No data, no taps, nothing counted.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const GROUND = "#121214", C = { o: "#F2692E", p: "#FEC394", c: "#F7EFE4", b: "#5B7CFA" };   // orange, peach, cream, blue
const GAP = 5;

// Shapes in a 0...1 square. The turn of a shape is a whole number of quarter turns.
const SHAPES = {
  quarter: [["M", 0, 0], ["L", 1, 0], ["A", 0, 0, 1, 0, 90], ["Z"]],
  half: [["M", 0, 0.5], ["A", 0.5, 0.5, 0.5, 180, 360], ["Z"]],
  halves: [["M", 0, 0.5], ["A", 0.5, 0.5, 0.5, 180, 360], ["Z"], ["M", 0, 1], ["A", 0.5, 1, 0.5, 180, 360], ["Z"]],
  leaf: [["M", 0, 0], ["L", 0.5, 0], ["A", 0.5, 0.5, 0.5, 270, 360], ["L", 1, 1], ["L", 0.5, 1], ["A", 0.5, 0.5, 0.5, 90, 180], ["Z"]],
  arch: [["M", 0, 1], ["L", 0, 0.5], ["A", 0.5, 0.5, 0.5, 180, 360], ["L", 1, 1], ["Z"]],
};
const tile = ([kind, turn, color], s) => {
  const fill = C[color], size = { width: s, height: s };
  if (kind === "dot") return Circle({ fill, width: s * 0.5, height: s * 0.5, offset: { x: s * 0.25, y: s * 0.25 } });
  if (kind === "disc") return Circle({ fill, ...size });
  if (kind === "ring") return Circle({ stroke: fill, lineWidth: s * 0.22, width: s * 0.78, height: s * 0.78, offset: { x: s * 0.11, y: s * 0.11 } });
  if (kind === "rainbow") { const arc = r => [["M", r, 0], ["A", 0, 0, r, 0, 90]], other = { o: "p", p: "o", c: "b", b: "c" }[color];   // three bands around one corner
    return ZStack({ ...size, rotation: turn * 90 }, [[0.9, color], [0.56, other], [0.22, color]].map(([r, k]) => Path({ d: arc(r), stroke: C[k], lineWidth: s * 0.2, lineCap: "butt", ...size }))); }
  return Path({ d: SHAPES[kind], fill, ...size, rotation: turn * 90 });
};

const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const KINDS = ["quarter", "half", "leaf", "dot", "halves", "ring", "quarter", "arch", "disc", "leaf"], COLORS = ["o", "p", "c", "o", "p", "b", "c"];
// Each size is its own wall: a few large pieces [col, row, cells, kind, turn, color], then small ones around them.
const WALLS = {
  small: { cols: 3, rows: 3, seed: 11, big: [[0, 0, 2, "rainbow", 0, "o"], [2, 1, 1, "leaf", 1, "b"]] },
  medium: { cols: 7, rows: 3, seed: 23, big: [[0, 0, 3, "rainbow", 3, "o"], [5, 1, 2, "quarter", 2, "p"]] },
  large: { cols: 6, rows: 6, seed: 37, big: [[0, 0, 3, "rainbow", 0, "o"], [4, 1, 2, "disc", 0, "c"], [3, 4, 2, "arch", 0, "p"], [0, 4, 2, "leaf", 0, "b"]] },
  extraLarge: { cols: 6, rows: 10, seed: 51, big: [[0, 0, 4, "rainbow", 1, "o"], [4, 3, 2, "disc", 0, "c"], [0, 5, 2, "leaf", 1, "b"], [3, 6, 3, "rainbow", 2, "p"], [0, 8, 2, "quarter", 3, "o"]] },
  extraWide: { cols: 13, rows: 6, seed: 73, big: [[0, 0, 4, "rainbow", 0, "o"], [5, 1, 2, "disc", 0, "c"], [9, 0, 2, "leaf", 0, "b"], [7, 3, 3, "rainbow", 3, "p"], [11, 4, 2, "quarter", 2, "o"], [2, 4, 2, "arch", 0, "p"]] },
};
const wall = ({ cols, rows, seed, big }) => {
  const roll = dice(seed), taken = {}, out = [...big], pick = (list, ...not) => { const left = list.filter(x => !not.includes(x)); return left[Math.floor(roll() * left.length)]; };
  for (const [c, r, n, kind, , color] of big) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) taken[(c + i) + "," + (r + j)] = [kind, color];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const key = c + "," + r; if (taken[key]) continue;
    const near = [taken[(c - 1) + "," + r], taken[c + "," + (r - 1)], taken[(c + 1) + "," + r]].filter(Boolean);   // no neighbor of the same kind or color
    const kind = pick(KINDS, ...near.map(n => n[0])), color = pick(COLORS, ...near.map(n => n[1])) || "p";
    taken[key] = [kind, color]; out.push([c, r, 1, kind, Math.floor(roll() * 4), color]); }
  return out;
};

widget = {
  layout: 2,
  initialState: {},
  render(ctx) {
    const W = ctx.width, H = ctx.height, w = WALLS[ctx.family] || WALLS.small, cell = Math.min((W - 32 + GAP) / w.cols, (H - 32 + GAP) / w.rows);
    const left = (W - w.cols * cell + GAP) / 2, top = (H - w.rows * cell + GAP) / 2;
    return ZStack({ align: "topLeading", ...FULL, frameAlign: "topLeading", fullBleed: true, padding: 0, containerBackground: { linear: [GROUND, GROUND] }, tint: C.p, color: "#FFFFFF", label: "A wall of round and arched color tiles" },
      wall(w).map(([c, r, n, ...piece]) => ZStack({ align: "topLeading", width: n * cell - GAP, height: n * cell - GAP, frameAlign: "topLeading", offset: { x: left + c * cell, y: top + r * cell }, accentable: n > 1 }, tile(piece, n * cell - GAP))));
  },
  extraWide: ctx => widget.render(ctx),
};

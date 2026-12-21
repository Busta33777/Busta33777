// Arc tiles, in glass: a still picture. No data, no taps, nothing counted. Every color is a light and dark pair, so iOS swaps them with the device.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const P = (light, dark) => ({ light, dark });
// The colors come from the wallpaper: storm navy, flame blue, cyan, lightning gold, ember orange.
// The ground is the container background: on a Clear Home Screen iOS takes it away and puts its own Liquid Glass there.
const GROUND = { mesh: [P("#D6E7FB", "#020915"), P("#E9F1FB", "#071127"), P("#C9E0FB", "#0A1D45"), P("#EEF2F8", "#040B1A"), P("#FFE6C4", "#3A1D1A"), P("#C4E4F8", "#0F3170")] };
const C = { o: P("#EE6428", "#FF7A3A"), p: P("#F7B62E", "#FFD964"), c: P("#102D62", "#8FE0FA"), b: P("#2A74E0", "#3B8DFF") };   // ember, gold, navy that turns to cyan in the dark, flame blue
const GAP = 5;

// Shapes in a 0...1 square, in cubic curves. K makes a quarter circle.
const K = 0.5523, h = 0.5, j = h * K;
const halfDisc = y => [["M", 0, y], ["C", 0, y - j, h - j, y - h, h, y - h], ["C", h + j, y - h, 1, y - j, 1, y], ["Z"]];
const band = (r, s) => [["M", r, 0], ["C", r, r * K, r * K, r, 0, r], ["L", 0, s], ["C", s * K, s, s, s * K, s, 0], ["Z"]];
const SHAPES = {
  quarter: [["M", 0, 0], ["L", 1, 0], ["C", 1, K, K, 1, 0, 1], ["Z"]],
  half: halfDisc(h),
  halves: [...halfDisc(h), ...halfDisc(1)],
  leaf: [["M", 0, 0], ["L", h, 0], ["C", h + j, 0, 1, h - j, 1, h], ["L", 1, 1], ["L", h, 1], ["C", h - j, 1, 0, h + j, 0, h], ["Z"]],
  arch: [["M", 0, 1], ["L", 0, h], ["C", 0, h - j, h - j, 0, h, 0], ["C", h + j, 0, 1, h - j, 1, h], ["L", 1, 1], ["Z"]],
};
// The path turns, not the node, so the light comes from the top left on each tile.
const turned = (d, turn) => (turn ? turned(d.map(([c, ...v]) => [c, ...v.map((_, i) => (i % 2 ? v[i - 1] : 1 - v[i + 1]))]), turn - 1) : d);
const EDGE = { linear: ["#FFFFFFF2", "#FFFFFF33", "#FFFFFFA6"], from: "topLeading", to: "bottomTrailing" };
const body = color => ({ linear: [{ color: C[color], opacity: 0.74 }, { color: C[color], opacity: 0.92 }], from: "topLeading", to: "bottomTrailing" });
const SHEEN = { linear: ["#FFFFFF59", "#FFFFFF00", "#FFFFFF00"], from: "top", to: "bottom" };
const glass = (make, color, line) => [make({ fill: body(color) }), make({ fill: SHEEN }), make({ stroke: EDGE, lineWidth: line })];
const tile = ([kind, turn, color], s) => {
  const size = { width: s, height: s }, line = s > 80 ? 1.5 : 1;
  const round = (d, o) => Circle({ width: d, height: d, offset: { x: (s - d) / 2, y: (s - d) / 2 }, ...o });
  if (kind === "dot") return glass(o => round(s * 0.5, o), color, line);
  if (kind === "disc") return glass(o => round(s, o), color, line);
  if (kind === "ring") return [round(s * 0.78, { stroke: body(color), lineWidth: s * 0.22 }), round(s - 1, { stroke: EDGE, lineWidth: line }), round(s * 0.56, { stroke: EDGE, lineWidth: line })];
  if (kind === "rainbow") { const other = { o: "p", p: "o", c: "b", b: "c" }[color];   // three bands around one corner
    return [[1, 0.8, color], [0.66, 0.46, other], [0.32, 0.12, color]].map(([r, q, k]) => glass(o => Path({ d: turned(band(r, q), turn), ...o, ...size }), k, line)); }
  return glass(o => Path({ d: turned(SHAPES[kind], turn), ...o, ...size }), color, line);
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
    return ZStack({ align: "topLeading", ...FULL, frameAlign: "topLeading", fullBleed: true, padding: 0, containerBackground: GROUND, tint: C.p, color: P("#1D2233", "#FFFFFF"), label: "A wall of round and arched glass tiles" },
      wall(w).map(([c, r, n, ...piece]) => ZStack({ align: "topLeading", width: n * cell - GAP, height: n * cell - GAP, frameAlign: "topLeading", offset: { x: left + c * cell, y: top + r * cell }, accentable: n > 1 }, tile(piece, n * cell - GAP))));
  },
  extraWide: ctx => widget.render(ctx),
};

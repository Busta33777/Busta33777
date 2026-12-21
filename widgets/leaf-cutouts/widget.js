// Pressed stems, under glass: a still picture. No data, no taps, nothing counted. Every color is a light and dark pair, so iOS swaps them with the device.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const P = (light, dark) => ({ light, dark });
// The colors come from the wallpaper: storm navy, flame blue, cyan, lightning gold, ember orange.
// The soft colors are the container background: on a Clear Home Screen iOS takes them away and puts its own Liquid Glass there.
const CARD = { mesh: [P("#BFDDFA", "#020915"), P("#DCEBFB", "#07142E"), P("#A9D3F9", "#0B2250"), P("#E8EEF6", "#050D1F"), P("#FFD9A0", "#5A2A1C"), P("#A5DDF6", "#123A80")] };
const INK = P("#A8660A", "#FFC84A");
const EDGE = { linear: ["#FFFFFFF2", "#FFFFFF40", "#FFFFFFB3"], from: "topLeading", to: "bottomTrailing" };
const LEAF = P("#1F68D2", "#4FB4FF");
const DEEP = { linear: [{ color: LEAF, opacity: 0.95 }, { color: LEAF, opacity: 0.72 }], from: "top", to: "bottom" }, PALE = { linear: [{ color: LEAF, opacity: 0.55 }, { color: LEAF, opacity: 0.3 }], from: "top", to: "bottom" };   // the two halves of a leaf
// The slab of glass that the stems lie in: a clear body, light from above, a bright edge.
const slab = (W, H, m = 10) => { const size = { width: W - 2 * m, height: H - 2 * m, offset: { x: m, y: m } };
  return [RoundedRectangle({ radius: 22, fill: { linear: [P("#FFFFFFB3", "#8CC8FF33"), P("#FFFFFF59", "#8CC8FF0F"), P("#FFFFFF80", "#FFC98A24")], from: "topLeading", to: "bottomTrailing" }, ...size }), RoundedRectangle({ radius: 22, stroke: EDGE, lineWidth: 1.5, ...size })]; };

// A stem runs from (x0, y0) to (x1, y1), in points, and bends sideways by `bend`.
const at = (s, t) => { const dx = s.x1 - s.x0, dy = s.y1 - s.y0, k = 4 * t * (1 - t) * s.bend, n = Math.hypot(dx, dy);
  return { x: s.x0 + dx * t - dy / n * k, y: s.y0 + dy * t + dx / n * k }; };
const heading = (s, t) => { const a = at(s, Math.max(0, t - 0.01)), b = at(s, Math.min(1, t + 0.01)); return Math.atan2(b.y - a.y, b.x - a.x); };
// Half a leaf from p: length n, belly w, in the direction a. side: 1 or -1.
const half = (p, a, n, w, side, from = 0.16, to2 = 0.75) => { const c = Math.cos(a), s = Math.sin(a), to = (u, v) => [p.x + u * c - v * s, p.y + u * s + v * c];
  return [["M", p.x, p.y], ["C", ...to(n * from, w * side), ...to(n * to2, w * side), ...to(n, 0)], ["Z"]]; };

// The kinds of stem. Each gives its leaves as [place on the stem, angle to it, length, belly].
const KINDS = {
  olive: (n, L) => [...Array.from({ length: n }, (_, i) => { const t = 0.2 + 0.72 * i / (n - 1), k = 1 - 0.4 * i / (n - 1); return [[t, 0.85, L * k, L * 0.24 * k], [t, -0.85, L * k, L * 0.24 * k]]; }).flat(), [1, 0, L * 0.62, L * 0.15]],
  round: (n, L) => [...Array.from({ length: n }, (_, i) => { const t = 0.2 + 0.74 * i / (n - 1), k = 1 - 0.5 * i / (n - 1); return [[t, i % 2 ? 0.95 : -0.95, L * k, L * 0.6 * k, 0, 1]]; }).flat(), [1, 0, L * 0.5, L * 0.3, 0, 1]],
  fern: (n, L) => [...Array.from({ length: n }, (_, i) => { const u = i / (n - 1), t = 0.14 + 0.82 * u, k = Math.sin(Math.PI * (0.22 + 0.7 * u)); return [[t, 1.15, L * k, L * 0.15 * k], [t, -1.15, L * k, L * 0.15 * k]]; }).flat(), [1, 0, L * 0.3, L * 0.06]],
};
const stem = (s, W, H) => { const N = d => d.map(([c, ...v]) => [c, ...v.map((n, i) => n / (i % 2 ? H : W))]), leaves = KINDS[s.kind](s.n, s.leaf);
  const halves = side => N(leaves.flatMap(([t, a, n, w, ...curve]) => half(at(s, t), heading(s, t) + a, n, w, side * (a < 0 ? -1 : 1), ...curve)));
  const run = Array.from({ length: 21 }, (_, i) => { const p = at(s, i / 20); return [i ? "L" : "M", p.x, p.y]; }), size = { width: W, height: H };
  return [Path({ d: halves(1), fill: DEEP, accentable: true, ...size }), Path({ d: halves(-1), fill: PALE, accentable: true, ...size }), Path({ d: [...halves(1), ...halves(-1)], stroke: EDGE, lineWidth: 0.75, ...size }), Path({ d: N(run), stroke: INK, lineWidth: s.line || 2, lineCap: "round", ...size })]; };

// Each size is its own sheet, like the pages of an herbarium.
const SHEETS = {
  small: () => [{ kind: "olive", x0: 38, y0: 142, x1: 112, y1: 44, bend: -10, n: 4, leaf: 46 }],
  medium: W => [{ kind: "olive", x0: 28, y0: 100, x1: W - 58, y1: 60, bend: 14, n: 8, leaf: 46 }],
  large: (W, H) => [{ kind: "round", x0: W * 0.2, y0: H - 22, x1: W * 0.2, y1: 78, bend: 8, n: 7, leaf: 50 }, { kind: "olive", x0: W * 0.51, y0: H - 22, x1: W * 0.5, y1: 58, bend: -8, n: 6, leaf: 54 }, { kind: "fern", x0: W * 0.81, y0: H - 22, x1: W * 0.81, y1: 42, bend: 8, n: 13, leaf: 46 }],
  extraLarge: (W, H) => [{ kind: "fern", x0: W * 0.5, y0: H - 24, x1: W * 0.5, y1: 52, bend: 14, n: 16, leaf: 78, line: 2.5 }, { kind: "olive", x0: W * 0.17, y0: H - 24, x1: W * 0.17, y1: H * 0.5, bend: 6, n: 5, leaf: 42 }, { kind: "round", x0: W * 0.83, y0: H - 24, x1: W * 0.84, y1: H * 0.56, bend: -6, n: 6, leaf: 42 }],
  extraWide: (W, H) => ["olive", "round", "fern", "olive", "fern", "round", "olive"].map((kind, i) => ({ kind, x0: W * (0.09 + 0.1367 * i), y0: H - 22, x1: W * (0.09 + 0.1367 * i), y1: [96, 60, 44, 58, 44, 74, 104][i], bend: i % 2 ? 8 : -8, n: { olive: 6, round: 7, fern: 13 }[kind], leaf: { olive: 50, round: 46, fern: 44 }[kind] })),
};

widget = {
  layout: 2,
  initialState: {},
  render(ctx) {
    const W = ctx.width, H = ctx.height, sheet = (SHEETS[ctx.family] || SHEETS.small)(W, H);
    return ZStack({ align: "topLeading", ...FULL, frameAlign: "topLeading", fullBleed: true, padding: 0, containerBackground: CARD, tint: LEAF, color: INK, label: "Blue leaves on gold stems, pressed in glass" },
      slab(W, H), sheet.map(s => stem(s, W, H)));
  },
  extraWide: ctx => widget.render(ctx),
};

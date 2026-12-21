// Dune sun: a still picture. No data, no taps, nothing counted.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const P = (light, dark) => ({ light, dark });
const SKY = P("#F3D350", "#17163A"), SUN = P("#D9402B", "#F6E3B4");
// See-through sand: each dune lies over the last one and deepens it, so the depth also holds on a tinted Home Screen.
const SAND = [P("#E8842E80", "#7F6CC980"), P("#D2512C99", "#54459BA6"), P("#A5302EA6", "#3B2F7AB3"), P("#6B1D2E99", "#261D57B3"), P("#3A1022A6", "#130E33BF")];
const SHADE = P("#5A142A3D", "#0A082659");

// A dune: a crest at x, y, a long back to the left (l), a short fall to the right (r), and a ridge that winds down to b.
const back = d => [["M", 0, d.l], ["C", d.x * 0.45, d.l, d.x * 0.72, d.y + 0.035, d.x, d.y]];
const fall = d => ["C", d.x + (1 - d.x) * 0.22, d.y + (d.r - d.y) * 0.72, d.x + (1 - d.x) * 0.55, d.r, 1, d.r];
const dune = (d, i, W, H) => {   // each in a frame of its own, from the crest down to the lower edge
  const fit = path => path.map(([c, ...v]) => [c, ...v.map((n, k) => (k % 2 ? (n - d.y) / (1 - d.y) : n))]), size = { width: W, height: (1 - d.y) * H, offset: { x: 0, y: d.y * H } };
  return [
    Path({ d: fit([...back(d), fall(d), ["L", 1, 1], ["L", 0, 1], ["Z"]]), fill: SAND[i], ...size }),
    Path({ d: fit([["M", d.x, d.y], fall(d), ["L", 1, 1], ["L", d.b, 1], ["C", d.b + 0.16, d.y + (1 - d.y) * 0.62, d.x - 0.14, d.y + (1 - d.y) * 0.42, d.x, d.y], ["Z"]]), fill: SHADE, ...size }),
  ];
};

// Each size is its own view. sun: center x, y as shares, and its width in points.
const VIEWS = {
  small: { sun: [0.68, 0.27, 56], dunes: [{ x: 0.3, y: 0.48, l: 0.6, r: 0.6, b: 0.42 }, { x: 0.74, y: 0.66, l: 0.8, r: 0.76, b: 0.6 }, { x: 0.22, y: 0.82, l: 0.89, r: 0.95, b: 0.36 }] },
  medium: { sun: [0.76, 0.3, 64], dunes: [{ x: 0.32, y: 0.32, l: 0.58, r: 0.6, b: 0.38 }, { x: 0.7, y: 0.62, l: 0.78, r: 0.76, b: 0.58 }, { x: 0.22, y: 0.78, l: 0.87, r: 0.95, b: 0.34 }] },
  large: { sun: [0.66, 0.24, 124], dunes: [{ x: 0.28, y: 0.4, l: 0.51, r: 0.52, b: 0.4 }, { x: 0.76, y: 0.56, l: 0.67, r: 0.64, b: 0.58 }, { x: 0.3, y: 0.7, l: 0.78, r: 0.82, b: 0.44 }, { x: 0.78, y: 0.86, l: 0.95, r: 0.92, b: 0.62 }] },
  extraLarge: { sun: [0.62, 0.21, 176], dunes: [{ x: 0.26, y: 0.38, l: 0.46, r: 0.47, b: 0.4 }, { x: 0.78, y: 0.51, l: 0.59, r: 0.57, b: 0.56 }, { x: 0.3, y: 0.62, l: 0.69, r: 0.71, b: 0.46 }, { x: 0.74, y: 0.76, l: 0.83, r: 0.81, b: 0.54 }, { x: 0.26, y: 0.88, l: 0.93, r: 0.96, b: 0.4 }] },
  extraWide: { sun: [0.74, 0.27, 136], dunes: [{ x: 0.34, y: 0.3, l: 0.54, r: 0.56, b: 0.4 }, { x: 0.7, y: 0.57, l: 0.72, r: 0.69, b: 0.58 }, { x: 0.2, y: 0.68, l: 0.77, r: 0.86, b: 0.32 }, { x: 0.8, y: 0.83, l: 0.96, r: 0.91, b: 0.68 }] },
};

widget = {
  layout: 2,
  initialState: {},
  render(ctx) {
    const W = ctx.width, H = ctx.height, v = VIEWS[ctx.family] || VIEWS.small, [x, y, size] = v.sun;
    return ZStack({ align: "topLeading", ...FULL, frameAlign: "topLeading", fullBleed: true, padding: 0, containerBackground: { linear: [SKY, SKY] }, tint: SUN, label: "Sand dunes under a low sun" },
      Circle({ fill: SUN, width: size, height: size, offset: { x: x * W - size / 2, y: y * H - size / 2 }, accentable: true }),
      v.dunes.map((d, i) => dune(d, i, W, H)));
  },
  extraWide: ctx => widget.render(ctx),
};

// Dune sun, in glass: a still picture. No data, no taps, nothing counted. Every color is a light and dark pair, so iOS swaps them with the device.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const P = (light, dark) => ({ light, dark });
// The sky is the container background: on a Clear Home Screen iOS takes it away and puts its own Liquid Glass there.
const SKY = { mesh: [P("#FFE7A3", "#0B1030"), P("#FFD978", "#141A4A"), P("#FFC27A", "#1B2A6B"), P("#FFD9A8", "#10163F"), P("#FFB58A", "#23307A"), P("#FF9F86", "#1A2360")] };
const SUN = P("#F0472E", "#F8E9C2"), SUN_LOW = P("#FF9A3D", "#B9C6FF");
const SAND = [P("#F07A1C", "#7F8CFF"), P("#DE4420", "#5A63E6"), P("#B0222E", "#4344C4"), P("#7A1238", "#2E2D9C"), P("#430A30", "#1B1A6B")];
const SHADE = { linear: [P("#5A142A52", "#05082E73"), P("#5A142A0A", "#05082E1A")], from: "top", to: "bottom" };
const RIM = { linear: ["#FFFFFF33", "#FFFFFFF2", "#FFFFFF4D"], from: "leading", to: "trailing" };
const EDGE = { linear: ["#FFFFFFF2", "#FFFFFF33", "#FFFFFFA6"], from: "topLeading", to: "bottomTrailing" };

// A dune: a crest at x, y, a long back to the left (l), a short fall to the right (r), and a ridge that winds down to b.
const back = d => [["M", 0, d.l], ["C", d.x * 0.45, d.l, d.x * 0.72, d.y + 0.035, d.x, d.y]];
const fall = d => ["C", d.x + (1 - d.x) * 0.22, d.y + (d.r - d.y) * 0.72, d.x + (1 - d.x) * 0.55, d.r, 1, d.r];
const dune = (d, i, W, H) => {   // a sheet of tinted glass: the body, the shaded side, and light along the crest
  const fit = path => path.map(([c, ...v]) => [c, ...v.map((n, k) => (k % 2 ? (n - d.y) / (1 - d.y) : n))]), size = { width: W, height: (1 - d.y) * H, offset: { x: 0, y: d.y * H } };
  return [
    Path({ d: fit([...back(d), fall(d), ["L", 1, 1], ["L", 0, 1], ["Z"]]), fill: { linear: [{ color: SAND[i], opacity: 0.66 }, { color: SAND[i], opacity: 0.2 }], from: "top", to: "bottom" }, ...size }),
    Path({ d: fit([["M", d.x, d.y], fall(d), ["L", 1, 1], ["L", d.b, 1], ["C", d.b + 0.16, d.y + (1 - d.y) * 0.62, d.x - 0.14, d.y + (1 - d.y) * 0.42, d.x, d.y], ["Z"]]), fill: SHADE, ...size }),
    Path({ d: fit([...back(d), fall(d)]), stroke: RIM, lineWidth: 1.5, lineCap: "round", ...size }),
  ];
};
// The sun is a glass ball. Its lower part shows through the first dune.
const ball = (x, y, size) => ZStack({ width: size, height: size, offset: { x: x - size / 2, y: y - size / 2 }, accentable: true },
  Circle({ fill: { linear: [SUN, { color: SUN_LOW, opacity: 0.7 }], from: "top", to: "bottom" }, width: size, height: size }),
  Circle({ fill: { linear: ["#FFFFFF80", "#FFFFFF14", "#FFFFFF00", "#FFFFFF2E"], from: "topLeading", to: "bottomTrailing" }, width: size, height: size }),
  Circle({ stroke: EDGE, lineWidth: 1.5, width: size - 1.5, height: size - 1.5 }));

// Each size is its own view. sun: center x, y as shares, and its width in points.
const VIEWS = {
  small: { sun: [0.66, 0.41, 72], dunes: [{ x: 0.3, y: 0.48, l: 0.6, r: 0.6, b: 0.42 }, { x: 0.74, y: 0.66, l: 0.8, r: 0.76, b: 0.6 }, { x: 0.22, y: 0.82, l: 0.89, r: 0.95, b: 0.36 }] },
  medium: { sun: [0.74, 0.4, 88], dunes: [{ x: 0.32, y: 0.32, l: 0.58, r: 0.6, b: 0.38 }, { x: 0.7, y: 0.62, l: 0.78, r: 0.76, b: 0.58 }, { x: 0.22, y: 0.78, l: 0.87, r: 0.95, b: 0.34 }] },
  large: { sun: [0.64, 0.36, 156], dunes: [{ x: 0.28, y: 0.4, l: 0.51, r: 0.52, b: 0.4 }, { x: 0.76, y: 0.56, l: 0.67, r: 0.64, b: 0.58 }, { x: 0.3, y: 0.7, l: 0.78, r: 0.82, b: 0.44 }, { x: 0.78, y: 0.86, l: 0.95, r: 0.92, b: 0.62 }] },
  extraLarge: { sun: [0.6, 0.33, 212], dunes: [{ x: 0.26, y: 0.38, l: 0.46, r: 0.47, b: 0.4 }, { x: 0.78, y: 0.51, l: 0.59, r: 0.57, b: 0.56 }, { x: 0.3, y: 0.62, l: 0.69, r: 0.71, b: 0.46 }, { x: 0.74, y: 0.76, l: 0.83, r: 0.81, b: 0.54 }, { x: 0.26, y: 0.88, l: 0.93, r: 0.96, b: 0.4 }] },
  extraWide: { sun: [0.72, 0.37, 188], dunes: [{ x: 0.34, y: 0.3, l: 0.54, r: 0.56, b: 0.4 }, { x: 0.7, y: 0.57, l: 0.72, r: 0.69, b: 0.58 }, { x: 0.2, y: 0.68, l: 0.77, r: 0.86, b: 0.32 }, { x: 0.8, y: 0.83, l: 0.96, r: 0.91, b: 0.68 }] },
};

widget = {
  layout: 2,
  initialState: {},
  render(ctx) {
    const W = ctx.width, H = ctx.height, v = VIEWS[ctx.family] || VIEWS.small, [x, y, size] = v.sun;
    return ZStack({ align: "topLeading", ...FULL, frameAlign: "topLeading", fullBleed: true, padding: 0, containerBackground: SKY, tint: SUN, label: "Glass sand dunes under a low sun" },
      ball(x * W, y * H, size),
      v.dunes.map((d, i) => dune(d, i, W, H)));
  },
  extraWide: ctx => widget.render(ctx),
};

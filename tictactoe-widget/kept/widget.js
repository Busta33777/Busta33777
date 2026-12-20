// Tic-tac-toe on glass: you are X, the computer is O. Tap a tile to play; the computer answers at once.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const INK = P("#141B3D", "#F1F3FF");
const { t, second, main, quiet, root: base } = system({ ground: P("#14204A", "#F1F3FF"), ink: INK, gray: P("#141B3DB3", "#F1F3FFB3"), accent: P("#1F3FB8", "#8FB2FF") });
const SKY = { linear: [P("#C4D3F7", "#141A38"), P("#DCCBF3", "#2A1B48")], from: "topLeading", to: "bottomTrailing" };   // the glass sits on a soft blue-violet light
const OPEN = P("#FFFFFFB8", "#FFFFFF33"), TAKEN = P("#FFFFFF59", "#FFFFFF14"), RIM = P("#FFFFFFE6", "#FFFFFF4D");
const PANEL = P("#E8EDFB", "#1D2146");
const XC = P("#1F3FB8", "#8FB2FF"), OC = P("#B23A0E", "#FF9E7A");
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const winOf = b => { for (const l of LINES) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]]) return { who: b[l[0]], line: l }; return b.every(Boolean) ? { who: "D", line: [] } : null; };
const NAMES = ["top left", "top middle", "top right", "middle left", "center", "middle right", "bottom left", "bottom middle", "bottom right"];

// The computer: win, else block, else center, else a corner, else any. Now and then it plays loose, so you can win.
const brain = b => {
  const free = b.map((v, i) => (v ? -1 : i)).filter(i => i >= 0), pick = a => a[Math.floor(Math.random() * a.length)];
  const finish = p => free.find(i => { const c = b.slice(); c[i] = p; return winOf(c)?.who === p; });
  const win = finish("O"); if (win !== undefined) return win;
  const block = finish("X"); if (block !== undefined && Math.random() > 0.12) return block;
  if (Math.random() < 0.25) return pick(free);
  if (!b[4]) return 4;
  const corners = [0, 2, 6, 8].filter(i => !b[i]);
  return corners.length ? pick(corners) : pick(free);
};
const settle = s => { const w = winOf(s.board); if (!w) return false; s.over = w.who; s.line = w.line; s.score[w.who === "X" ? "w" : w.who === "O" ? "l" : "d"]++; return true; };

const glass = (size, r, open, kids, o = {}) => ZStack({ width: size, height: size, ...o }, RoundedRectangle({ radius: r, fill: open ? OPEN : TAKEN, width: size, height: size }), RoundedRectangle({ radius: r, stroke: RIM, lineWidth: 1, width: size - 1, height: size - 1 }), kids);
const mark = (v, size, faded) => v ? Icon(v === "X" ? "x" : "circle", { font: Math.round(size * 0.52), weight: "bold", color: v === "X" ? XC : OC, opacity: faded ? 0.35 : 1 }) : null;

const board = (ctx, size) => {
  const s = ctx.state, gap = size >= 180 ? 8 : 4, c = (size - gap * 2) / 3, r = Math.min(10, c * 0.28);
  const cell = i => { const v = s.board[i], won = s.line.includes(i), live = !v && !s.over;
    const tile = glass(c, r, (!v && !s.over) || won, [mark(v, c, s.over && s.over !== "D" && !won)],
      { label: NAMES[i] + ", " + (v === "X" ? "your X" : v === "O" ? "computer's O" : "empty") });
    return live ? Button({ action: "play", args: { i }, style: "plain" }, tile) : tile; };
  return VStack({ spacing: gap, width: size, height: size }, [0, 1, 2].map(row => HStack({ spacing: gap }, [0, 1, 2].map(col => cell(row * 3 + col)))));
};
const say = s => s.over === "X" ? "You won" : s.over === "O" ? "Computer won" : s.over === "D" ? "It's a draw" : "Your turn";
const scoreTile = (label, n, w, h, color, font = 20) => font === 15 ? VStack({ align: "leading", spacing: 2, width: w, frameAlign: "leading" }, second(label, 15), t(String(n), 20, "bold", { color, contentTransition: "numericText", monospacedDigit: true }))
  : glass(0, 14, false, VStack({ align: "leading", spacing: 2, padding: { horizontal: 12 }, ...LEFT }, second(label, 15), t(String(n), font, "bold", { color, contentTransition: "numericText", monospacedDigit: true })), { width: w, height: h });
const tiles = (s, w, h, dir) => { const n = dir === "row" ? 15 : 20, list = [scoreTile("You", s.score.w, w, h, XC, n), scoreTile("Draws", s.score.d, w, h, INK, n), scoreTile("Computer", s.score.l, w, h, OC, n)];
  return dir === "row" ? HStack({ spacing: 8 }, list) : VStack({ spacing: 8 }, list); };
const again = (s, wide) => (s.over ? main : quiet)("New game", "newGame", undefined, { icon: "arrow-counter-clockwise", height: wide ? 40 : 36, ...(wide ? { maxWidth: "infinity" } : { width: 142 }) });
const head = s => VStack({ align: "leading", spacing: 2, ...LEFT }, second("Tic-tac-toe", 15), t(say(s), 28, "bold", { accentable: true, contentTransition: "interpolate" }));

widget = {
  layout: 2,
  initialState: { board: ["", "", "", "", "", "", "", "", ""], over: "", line: [], first: "X", score: { w: 0, d: 0, l: 0 } },
  actions: {
    play(ctx, args) { const s = ctx.state, i = args?.i; if (s.over || s.board[i] || i === undefined) return; s.board[i] = "X"; if (settle(s)) return; s.board[brain(s.board)] = "O"; settle(s); },
    newGame(ctx) { const s = ctx.state; s.board = s.board.map(() => ""); s.over = ""; s.line = []; s.first = s.first === "X" ? "O" : "X"; if (s.first === "O") s.board[brain(s.board)] = "O"; },
  },
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const s = ctx.state, f = ctx.family, root = { ...base, containerBackground: SKY, design: "rounded" };
    if (f === "small") {
      const B = 116;
      return ZStack({ ...root }, !s.over ? board(ctx, B) : null,
        s.over ? ZStack({ width: B, height: B }, RoundedRectangle({ radius: 10, fill: PANEL, width: B, height: B }), RoundedRectangle({ radius: 10, stroke: RIM, lineWidth: 1, width: B - 1, height: B - 1 }),
          VStack({ spacing: 10 }, t(s.over === "O" ? "Computer won" : say(s), 15, "bold", { lineLimit: 2, textAlign: "center" }), main("New game", "newGame", undefined, { height: 36, padding: { horizontal: 12 } }))) : null);
    }
    if (f === "medium") {
      const B = 122;
      return HStack({ ...root, spacing: 16 }, board(ctx, B),
        VStack({ align: "leading", spacing: 0, ...FULL, frameAlign: "leading" },
          second("Tic-tac-toe", 15), t(say(s), 20, "bold", { accentable: true, padding: { top: 2 } }),
          second("You " + s.score.w + " · CPU " + s.score.l, 15, { padding: { top: 8 } }),
          Spacer({ minLength: 8 }), HStack({ margin: { bottom: -4 } }, again(s, false))));
    }
    if (f === "extraWide") {
      const B = 310, w = ctx.width - 40 - B - 32;
      return HStack({ ...root, spacing: 32 }, board(ctx, B),
        VStack({ align: "leading", spacing: 16, width: w, maxHeight: "infinity" }, head(s), tiles(s, w, 52, "column"), Spacer({ minLength: 0 }), HStack({ margin: { bottom: -4 }, maxWidth: "infinity" }, again(s, true))));
    }
    if (f === "large") {
      const B = 192, w = ctx.width - 40 - B - 16;
      return VStack({ ...root, spacing: 16 }, head(s),
        HStack({ spacing: 16, align: "top" }, board(ctx, B), tiles(s, w, (B - 16) / 3, "column")),
        HStack({ margin: { horizontal: -4, bottom: -4 } }, again(s, true)));
    }
    const B = Math.min(ctx.width - 40, ctx.height - 40 - 54 - 64 - 40 - 48);
    return VStack({ ...root, spacing: 16 }, head(s), board(ctx, B), tiles(s, (ctx.width - 40 - 16) / 3, 64, "row"),
      HStack({ margin: { horizontal: -4, bottom: -4 } }, again(s, true)));
  },
};

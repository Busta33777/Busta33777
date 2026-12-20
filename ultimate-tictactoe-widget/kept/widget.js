// Ultimate tic-tac-toe on glass: 9 small boards make 1 big board. Your move's cell sends the computer to that board, and back.
// Win a small board to claim its square; 3 claimed squares in a row win the game. You are X, the computer is O.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const INK = P("#10262E", "#EEF6FF");
const { t, second, main, quiet, root: base } = system({ ground: P("#0F2F3A", "#EEF6FF"), ink: INK, gray: P("#10262EB3", "#EEF6FFB3"), accent: P("#1F3FB8", "#8FB2FF") });
const SKY = { linear: [P("#BCE1E9", "#0C1D29"), P("#D3CBF4", "#251B46")], from: "topLeading", to: "bottomTrailing" };   // teal to violet light behind the glass
const OPEN = P("#FFFFFFB8", "#FFFFFF33"), TAKEN = P("#FFFFFF59", "#FFFFFF14"), RIM = P("#FFFFFFE6", "#FFFFFF4D"), PANEL = P("#E4EEF6", "#1B2443");
const XC = P("#1F3FB8", "#8FB2FF"), OC = P("#B23A0E", "#FF9E7A"), FAINT = P("#10262E26", "#EEF6FF2E");
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const NAMES = ["Top left", "Top", "Top right", "Left", "Center", "Right", "Bottom left", "Bottom", "Bottom right"];
const lineOf = a => { for (const l of LINES) if ((a[l[0]] === "X" || a[l[0]] === "O") && a[l[0]] === a[l[1]] && a[l[0]] === a[l[2]]) return a[l[0]]; return ""; };
const sub = (s, b) => s.cells.slice(b * 9, b * 9 + 9);
const open = (s, b) => !s.big[b] && sub(s, b).some(v => !v);
const boardsNow = s => s.over ? [] : s.next >= 0 && open(s, s.next) ? [s.next] : [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(b => open(s, b));
const focusOf = s => { const now = boardsNow(s); return now.length === 1 ? now[0] : now.includes(s.pick) ? s.pick : -1; };

const place = (s, b, c, p) => {
  s.cells[b * 9 + c] = p; const cs = sub(s, b), w = lineOf(cs);
  if (w) s.big[b] = w; else if (cs.every(Boolean)) s.big[b] = "D";
  s.next = open(s, c) ? c : -1; s.pick = -1; s.last = b * 9 + c;
  const g = lineOf(s.big);
  if (g || !boardsNow(s).length) { const n = p => s.big.filter(v => v === p).length; s.over = g || (n("X") > n("O") ? "X" : n("O") > n("X") ? "O" : "D"); s.score[s.over === "X" ? "w" : s.over === "O" ? "l" : "d"]++; }
};
const wins = (a, i, p) => { const c = a.slice(); c[i] = p; return lineOf(c) === p; };
// The computer weighs each move: take the game, take a board, block a board, and do not send you to a board you can take.
const brain = s => {
  let best = [], top = -1e9;
  for (const b of boardsNow(s)) { const cs = sub(s, b);
    for (let c = 0; c < 9; c++) { if (cs[c]) continue; let v = Math.random() * 6;
      if (wins(cs, c, "O")) { v += 60; const big = s.big.slice(); big[b] = "O"; if (lineOf(big) === "O") v += 500; if (s.big.some((x, k) => k !== b && !x && wins(big, k, "X"))) v -= 5; }
      if (wins(cs, c, "X")) v += 40;
      v += c === 4 ? 4 : c % 2 === 0 ? 2 : 0;
      const to = b === c && (wins(cs, c, "O") || cs.filter(x => !x).length === 1) ? -1 : open(s, c) ? c : -1;
      if (to < 0) v -= 25; else if (sub(s, to).some((x, k) => !x && wins(sub(s, to), k, "X"))) v -= s.big[to] ? 0 : 30;
      if (v > top) { top = v; best = [b, c]; } } }
  return best;
};

const glass = (size, r, lit, kids, o = {}) => ZStack({ width: size, height: size, ...o }, RoundedRectangle({ radius: r, fill: lit ? OPEN : TAKEN, width: o.width ?? size, height: o.height ?? size }), RoundedRectangle({ radius: r, stroke: RIM, lineWidth: 1, width: (o.width ?? size) - 1, height: (o.height ?? size) - 1 }), kids);
const mark = (v, size, faded) => v === "X" || v === "O" ? Icon(v === "X" ? "x" : "circle", { font: Math.round(size), weight: "bold", color: v === "X" ? XC : OC, opacity: faded ? 0.4 : 1 }) : null;
const grid3 = (gap, cell) => VStack({ spacing: gap }, [0, 1, 2].map(r => HStack({ spacing: gap }, [0, 1, 2].map(c => cell(r * 3 + c)))));
const sayBig = v => v === "X" ? "won by you" : v === "O" ? "won by the computer" : v === "D" ? "tied" : "open";
// A small board as a picture: its 9 marks as dots, or its winner's mark.
// X are squares and O are rounds, so they differ by shape on a tinted Home Screen too. bare: icons only (small has no room for dots).
const mini = (s, b, size, bare) => { if (s.big[b] && s.big[b] !== "D") return mark(s.big[b], size * 0.55); if (bare) return null; const cs = sub(s, b), d = size * 0.62, o = { columns: 3, gap: 0.35, empty: "clear", width: d, height: d };
  return ZStack({ width: d, height: d, opacity: s.big[b] === "D" ? 0.45 : 1 }, Dots({ ...o, data: cs.map(() => 0), shape: "circle", empty: FAINT }), Dots({ ...o, data: cs.map(v => v === "X" ? 1 : null), shape: "rounded", color: XC }), Dots({ ...o, data: cs.map(v => v === "O" ? 1 : null), shape: "circle", color: OC })); };

// The board in play: 3x3 big glass cells you tap.
const play = (s, b, size) => { const gap = size >= 180 ? 8 : size > 110 ? 4 : 3, c = (size - gap * 2) / 3, r = Math.min(10, c * 0.28);
  return grid3(gap, i => { const v = s.cells[b * 9 + i], live = !v && !s.over, tile = glass(c, r, live, [mark(v, c * 0.5, s.last === b * 9 + i ? false : false)], { label: NAMES[b] + " board, " + NAMES[i].toLowerCase() + ", " + (v === "X" ? "your X" : v === "O" ? "computer's O" : "empty") });
    return live ? Button({ action: "move", args: { b, c: i }, style: "plain" }, tile) : tile; }); };
// The big board as 9 glass squares; in a free choice the open ones take a tap.
const map = (s, size, tap, bare) => { const gap = size >= 150 ? 8 : size > 110 || size < 100 ? 4 : 3, c = (size - gap * 2) / 3, r = Math.min(10, c * 0.28), now = boardsNow(s), f = focusOf(s);
  return grid3(gap, b => { const can = tap && now.includes(b), tile = glass(c, r, can || b === f, [b === f ? RoundedRectangle({ radius: r, stroke: P("#1F3FB8", "#8FB2FF"), lineWidth: 2, width: c - 1, height: c - 1 }) : null, mini(s, b, c, bare)], { label: NAMES[b] + " board, " + sayBig(s.big[b]) + (b === f ? ", in play" : "") });
    return can ? Button({ action: "pick", args: { b }, style: "plain" }, tile) : tile; }); };
// The whole game, 81 cells, where the playable boards take taps (extra large only).
const whole = (s, size) => { const G = 6, g = 1, c = (size - G * 2 - g * 6) / 9, now = boardsNow(s);
  return grid3(G, b => { const lit = now.includes(b), won = s.big[b] && s.big[b] !== "D";
    if (won) return glass(c * 3 + g * 2, 6, false, [mark(s.big[b], c * 1.8)], { label: NAMES[b] + " board, " + sayBig(s.big[b]) });
    return ZStack({ width: c * 3 + g * 2, height: c * 3 + g * 2 }, grid3(g, i => { const v = s.cells[b * 9 + i], live = lit && !v, tile = glass(c, 4, live, [won ? null : mark(v, c * 0.5)], { label: NAMES[b] + " board, " + NAMES[i].toLowerCase() + ", " + (v === "X" ? "your X" : v === "O" ? "computer's O" : "empty") });
      return live ? Button({ action: "move", args: { b, c: i }, style: "plain" }, tile) : tile; })); }); };

const say = s => s.over === "X" ? "You won" : s.over === "O" ? "Computer won" : s.over === "D" ? "It's a draw" : focusOf(s) < 0 ? "Pick a board" : "Your move";
const where = s => s.over ? "Boards " + s.big.filter(v => v === "X").length + "–" + s.big.filter(v => v === "O").length : focusOf(s) < 0 ? "Any open board" : NAMES[focusOf(s)] + " board";
const again = (s, o) => (s.over ? main : quiet)("New game", "newGame", undefined, { icon: "arrow-counter-clockwise", ...o });
const head = s => VStack({ align: "leading", spacing: 2, ...LEFT }, second("Ultimate tic-tac-toe", 15), t(say(s), 28, "bold", { accentable: true }));
const score = s => "You " + s.score.w + " · CPU " + s.score.l + " · Draws " + s.score.d;
const center = (s, size, bare) => focusOf(s) >= 0 ? play(s, focusOf(s), size) : map(s, size, true, bare);

widget = {
  layout: 2,
  initialState: { cells: Array(81).fill(""), big: Array(9).fill(""), next: -1, pick: -1, last: -1, over: "", first: "X", score: { w: 0, d: 0, l: 0 } },
  actions: {
    move(ctx, a) { const s = ctx.state; if (!a || !boardsNow(s).includes(a.b) || s.cells[a.b * 9 + a.c]) return; place(s, a.b, a.c, "X"); if (s.over) return; const [b, c] = brain(s); place(s, b, c, "O"); },
    pick(ctx, a) { const s = ctx.state; if (a && boardsNow(s).includes(a.b)) s.pick = a.b; },
    back(ctx) { ctx.state.pick = -1; },
    newGame(ctx) { const s = ctx.state; s.cells = Array(81).fill(""); s.big = Array(9).fill(""); s.next = -1; s.pick = -1; s.last = -1; s.over = ""; s.first = s.first === "X" ? "O" : "X";
      if (s.first === "O") place(s, 4, 4, "O"); },
  },
  leftOut: { small: ["back"], extraLarge: ["pick", "back"] },   // extra large shows all 81 cells, so any open board takes a tap there
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const s = ctx.state, f = ctx.family, root = { ...base, containerBackground: SKY, design: "rounded" }, free = boardsNow(s).length > 1 && focusOf(s) >= 0;
    const backKey = (o = {}) => Button({ action: "back", hidden: !free }, Icon("squares-four", { label: "All boards", font: 17, color: INK, width: 36, height: 36, background: TAKEN, clip: "circle", ...o }));
    if (f === "small") { const B = 122 - 44;
      if (s.over) return ZStack({ ...root }, ZStack({ width: 116, height: 116 }, RoundedRectangle({ radius: 10, fill: PANEL, width: 116, height: 116 }), RoundedRectangle({ radius: 10, stroke: RIM, lineWidth: 1, width: 115, height: 115 }),
        VStack({ spacing: 10 }, t(say(s), 15, "bold", { lineLimit: 2, textAlign: "center" }), main("New game", "newGame", undefined, { height: 36, padding: { horizontal: 12 } }))));
      const f0 = focusOf(s);   // a 3x3 locator: the board in play is the solid dot
      return VStack({ ...root, spacing: 4 }, HStack({ spacing: 6, height: 16, maxWidth: "infinity" }, Dots({ data: Array(9).fill(0).map((_, b) => b === f0 ? 1 : 0.25), columns: 3, gap: 0.3, shape: "rounded", color: INK, width: 14, height: 14, label: f0 < 0 ? "Any board" : NAMES[f0] + " board" }),
        t(say(s), 13, "bold", LEFT)), center(s, 102, true));
    }
    if (f === "medium") { const B = 122;
      return HStack({ ...root, spacing: 16 }, center(s, B, true),
        VStack({ align: "leading", spacing: 0, ...FULL, frameAlign: "leading" },
          second("Ultimate", 15), t(say(s), 20, "bold", { accentable: true, padding: { top: 2 } }), second(where(s), 15, { padding: { top: 8 } }),
          Spacer({ minLength: 8 }), HStack({ spacing: 8, margin: { bottom: -4 } }, again(s, { height: 36, width: 124, icon: null }), backKey())));
    }
    if (f === "large") { const B = 196, w = ctx.width - 40 - B - 16;
      return VStack({ ...root, spacing: 16 }, head(s),
        HStack({ spacing: 16, align: "top" }, center(s, B, true),
          VStack({ align: "leading", spacing: 8, width: w, height: B }, focusOf(s) >= 0 ? map(s, w, false) : null, VStack({ align: "leading", spacing: 4 }, second("You " + s.score.w, 13), second("CPU " + s.score.l, 13)), Spacer({ minLength: 0 }), backKey())),
        HStack({ margin: { horizontal: -4, bottom: -4 } }, again(s, { height: 40, maxWidth: "infinity" })));
    }
    if (f === "extraWide") { const B = 310, w = ctx.width - 40 - B - 32;
      return HStack({ ...root, spacing: 32 }, center(s, B),
        VStack({ align: "leading", spacing: 16, width: w, maxHeight: "infinity" }, head(s),
          HStack({ spacing: 16, align: "top" }, map(s, 120, false), VStack({ align: "leading", spacing: 8, ...LEFT }, second(where(s), 15, { lineLimit: 2 }), second(score(s), 15, { lineLimit: 2 }))),
          Spacer({ minLength: 0 }), HStack({ spacing: 8, margin: { bottom: -4 }, maxWidth: "infinity" }, again(s, { height: 40, maxWidth: "infinity" }), backKey({ width: 40, height: 40 }))));
    }
    const B = Math.min(ctx.width - 32, 310);
    return VStack({ ...root, spacing: 16 }, head(s), HStack({ margin: { horizontal: -4 } }, whole(s, B)),
      VStack({ align: "leading", spacing: 8, ...LEFT }, second(where(s), 15), second(score(s), 15)), Spacer({ minLength: 0 }),
      HStack({ margin: { horizontal: -4, bottom: -4 } }, again(s, { height: 40, maxWidth: "infinity" })));
  },
};

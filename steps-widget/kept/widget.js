// Step goal: log today's steps with buttons, see the ring fill toward 10,000, the week and the streak.
const GOAL = 10000;
const P = (light, dark) => ({ light, dark });
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const streak = (markOf, today) => { if (markOf(today) === false) return 0; let n = 0; for (let day = markOf(today) ? today : today - 1; markOf(day) && n < 3660; day--) n++; return n; };
const share = (part, whole) => (!(whole > 0) || !(part > 0) ? 0 : part >= whole ? 100 : Math.min(Math.max(Math.round(part / whole * 100), 1), 99));

const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const S = system({ ground: P("#FEC4BE", "#431614"), well: P("#FFABA3", "#572220"), ink: P("#371210", "#FFEDEB"), gray: P("#371210BF", "#FFEDEBB8"), accent: P("#8A0314", "#FFB0A9"), muted: P("#371210B8", "#FFEDEB9E") });
const { t, second, hero, main, quiet, root, ink: INK, accent: ACCENT } = S;
const TRACK = { color: INK, opacity: 0.15 };
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
const stepsOn = (ctx, day) => ctx.state.log[String(day)] ?? 0;
const fmt = (n, ctx) => new Intl.NumberFormat(ctx.locale).format(n);
const short = (n, ctx) => new Intl.NumberFormat(ctx.locale, { notation: "compact", maximumFractionDigits: 1 }).format(n);
const left = (n, ctx) => n >= GOAL ? "Goal reached" : fmt(GOAL - n, ctx) + " to go";
const streakOf = ctx => { const d = todayOf(ctx); return streak(day => stepsOn(ctx, day) >= GOAL ? true : undefined, d); };

// The ring: a thick arc on a faint track, full at the goal.
const ring = (d, n, lw, ...inner) => ZStack({ width: d, height: d },
  Circle({ stroke: TRACK, lineWidth: lw, padding: lw / 2 }),
  Circle({ stroke: ACCENT, lineWidth: lw, lineCap: "round", trim: [0, Math.min(n, GOAL) / GOAL], rotation: -90, padding: lw / 2, accentable: true }),
  VStack({ spacing: 6 }, inner));
const bigRing = (ctx, n, d) => ring(d, n, d > 100 ? 14 : 12,
  n >= GOAL ? Icon("check", { font: 28, weight: "bold", color: ACCENT, label: "Goal reached" }) : t(share(n, GOAL) + "%", 20, "bold", { contentTransition: "numericText" }),
  second("of " + short(GOAL, ctx), 15));

const minus = (by, ctx, n) => Button({ action: "add", args: { by: -by }, hidden: n <= 0 },
  Icon("minus", { label: "Remove " + fmt(by, ctx) + " steps", font: 17, weight: "semibold", color: INK, width: 36, height: 36, border: { color: { color: INK, opacity: 0.3 }, width: 1 }, clip: "circle" }));
const plus = (by, ctx, o = {}) => main("+" + fmt(by, ctx), "add", { by }, { height: 36, padding: { horizontal: 0 }, maxWidth: "infinity", ...o });
const plusSmall = (by, ctx) => quiet("+" + fmt(by, ctx), "add", { by }, { height: 36 });
const buttons = (ctx, n, wide) => HStack({ spacing: 8, margin: { horizontal: -4, bottom: -4 } },
  minus(wide ? 500 : 1000, ctx, n), wide ? plusSmall(500, ctx) : null, plus(1000, ctx, wide === "big" ? { height: 40 } : {}));

// The last 7 days: a bar for each, a dot on the base line for a day with no steps.
function week(ctx, h) {
  const today = todayOf(ctx);
  return HStack({ spacing: 0 }, Array.from({ length: 7 }, (_, i) => {
    const day = today - 6 + i, v = stepsOn(ctx, day), w = 14;
    return [i ? Spacer({ minLength: 0 }) : null, VStack({ spacing: 6, width: 32 },
      ZStack({ align: "bottom", width: w, height: h },
        Capsule({ fill: v > 0 || day === today ? ACCENT : TRACK, width: w, height: Math.max(w, Math.min(v, GOAL) / GOAL * h), opacity: v >= GOAL || day === today ? 1 : 0.6 })),
      t(sayDay(day, ctx.locale, { weekday: "narrow" }), 13, day === today ? "semibold" : "regular", { label: sayDay(day, ctx.locale, { weekday: "long" }) + ", " + fmt(v, ctx) + " steps", color: day === today ? INK : S.gray }))];
  }));
}

function month(ctx) {
  const today = todayOf(ctx), days = Array.from({ length: 28 }, (_, i) => today - 27 + i);
  const vals = days.map(d => stepsOn(ctx, d)), logged = vals.filter(v => v > 0);
  const avg = logged.length ? Math.round(logged.reduce((a, b) => a + b, 0) / logged.length) : 0, met = vals.filter(v => v >= GOAL).length;
  return VStack({ spacing: 12, align: "leading", ...LEFT },
    t("Last 4 weeks", 17, "semibold"),
    Dots({ data: vals.map(v => Math.min(v, GOAL) / GOAL), columns: 7, gap: 0.3, shape: "rounded", color: ACCENT, empty: TRACK, today: 27, maxWidth: "infinity", label: met + " goal days in 4 weeks" }),
    HStack({ spacing: 16 }, stat("Average", logged.length ? fmt(avg, ctx) : "—"), stat("Goal days", String(met)), stat("Best", fmt(Math.max(0, ...vals), ctx))));
}
const stat = (label, value) => VStack({ align: "leading", spacing: 4, ...LEFT }, second(label, 13), t(value, 15, "semibold", { monospacedDigit: true }));

function large(ctx, n, rows) {
  const st = streakOf(ctx), d = 112;
  return VStack({ spacing: 0, align: "leading", ...FULL },
    HStack({ spacing: 16, align: "top" },
      VStack({ spacing: 6, align: "leading", ...LEFT }, hero("Steps today", fmt(n, ctx), 34, { minScale: 0.8 }), second(left(n, ctx), 15),
        second(st ? st + "-day streak" : "Goal " + fmt(GOAL, ctx) + " a day", 15)),
      bigRing(ctx, n, d)),
    Spacer({ minLength: 12 }), buttons(ctx, n, "big"), Spacer({ minLength: 16 }),
    t("Last 7 days", 17, "semibold", { padding: { bottom: 8 } }), week(ctx, rows ? 64 : 56),
    rows ? [Spacer({ minLength: 16 }), month(ctx)] : null);
}

widget = {
  layout: 2,
  initialState: { log: {} },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    add(ctx, args) {
      const key = String(todayOf(ctx)), v = Math.max(0, Math.min(99999, (ctx.state.log[key] ?? 0) + (args?.by ?? 1000)));
      ctx.state.log[key] = v;
      const keep = todayOf(ctx) - 60;
      for (const k of Object.keys(ctx.state.log)) if (+k < keep) delete ctx.state.log[k];
    },
  },
  render(ctx) {
    const n = stepsOn(ctx, todayOf(ctx)), f = ctx.family;
    let body;
    if (f === "small") body = VStack({ spacing: 0, align: "leading", ...FULL },
      HStack({ spacing: 8, align: "top" }, second("Steps", 15, LEFT), ring(36, n, 5, Icon("person-simple-walk", { font: 17, weight: "bold", color: ACCENT, label: share(n, GOAL) + "% of goal" }))),
      t(fmt(n, ctx), 28, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.8, ...LEFT, margin: { top: -8 } }),
      Spacer({ minLength: 4 }), buttons(ctx, n, false));
    else if (f === "medium") body = HStack({ spacing: 16, ...FULL },
      VStack({ spacing: 0, align: "leading", ...FULL }, hero("Steps today", fmt(n, ctx), 34, { minScale: 0.8 }), second(left(n, ctx), 15, { padding: { top: 2 } }), Spacer({ minLength: 8 }), buttons(ctx, n, false)),
      bigRing(ctx, n, 122));
    else if (f === "extraWide") {
      const w = (ctx.width - 40 - 32) / 2;
      body = HStack({ spacing: 32, align: "top", ...FULL }, VStack({ width: w, maxHeight: "infinity" }, large(ctx, n, false)), VStack({ width: w, maxHeight: "infinity" }, month(ctx), Spacer({ minLength: 0 })));
    } else body = large(ctx, n, f === "extraLarge");
    return ZStack({ ...root, design: "rounded" }, body);
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const n = stepsOn(ctx, todayOf(ctx)); return Gauge({ value: Math.min(n, GOAL), max: GOAL, valueLabel: short(n, ctx), label: "Steps", style: "circularCapacity" }); },
    rectangular: ctx => { const n = stepsOn(ctx, todayOf(ctx)); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("Steps", { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(fmt(n, ctx) + " of " + fmt(GOAL, ctx), { font: 15, lineLimit: 1, minScale: 0.6 }),
      Progress({ value: Math.min(n, GOAL), total: GOAL })); },
    inline: ctx => Text(fmt(stepsOn(ctx, todayOf(ctx)), ctx) + " of " + short(GOAL, ctx) + " steps"),
  },
  control: ctx => ({ title: "Add 1,000", value: short(stepsOn(ctx, todayOf(ctx)), ctx) + " steps", icon: "person-simple-walk", action: "add", args: { by: 1000 } }),
};

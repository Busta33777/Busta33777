// Daylight: where the sun is on today's arc, how much light is left, and the day's sun times, worked out on the phone from the place alone.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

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
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const moonPhase = k => {
  const T = k / 1236.85, E = 1 - 0.002516 * T, r = Math.PI / 180, q = Math.round((k % 1 + 1) % 1 * 4);
  const M = (2.5534 + 29.1053567 * k) * r, A = (201.5643 + 385.81693528 * k + 0.0107582 * T * T) * r, F = (160.7108 + 390.67050284 * k - 0.0016118 * T * T) * r, O = (124.7746 - 1.56375588 * k) * r, s = Math.sin, c = Math.cos;
  const fix = q % 2 === 0
    ? (q ? -0.40614 : -0.4072) * s(A) + (q ? 0.17302 : 0.17241) * E * s(M) + (q ? 0.01614 : 0.01608) * s(2 * A) + (q ? 0.01043 : 0.01039) * s(2 * F) + (q ? 0.00734 : 0.00739) * E * s(A - M) - (q ? 0.00515 : 0.00514) * E * s(A + M) + (q ? 0.00209 : 0.00208) * E * E * s(2 * M)
      - 0.00111 * s(A - 2 * F) - 0.00057 * s(A + 2 * F) + 0.00056 * E * s(2 * A + M) - 0.00042 * s(3 * A) + 0.00042 * E * s(M + 2 * F) + 0.00038 * E * s(M - 2 * F) - 0.00024 * E * s(2 * A - M) - 0.00017 * s(O)
    : -0.62801 * s(A) + 0.17172 * E * s(M) - 0.01183 * E * s(A + M) + 0.00862 * s(2 * A) + 0.00804 * s(2 * F) + 0.00454 * E * s(A - M) + 0.00204 * E * E * s(2 * M) - 0.0018 * s(A - 2 * F) - 0.0007 * s(A + 2 * F) - 0.0004 * s(3 * A)
      - 0.00034 * E * s(2 * A - M) + 0.00032 * E * s(M + 2 * F) + 0.00032 * E * s(M - 2 * F) - 0.00028 * E * E * s(A + 2 * M) + 0.00027 * E * s(2 * A + M) - 0.00017 * s(O)
      + (q === 1 ? 1 : -1) * (0.00306 - 0.00038 * E * c(M) + 0.00026 * c(A));
  return (2451550.09766 + 29.530588861 * k + 0.00015437 * T * T + fix - 2440587.5) * DAY - 70000;
};
const MOON_0 = 10962.76, MOON_MONTH = 29.530588861;
const MOON_NAMES = ["New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous", "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"];
const nextMoonPhases = (now, n = 4) => { let k = Math.floor((now / DAY - MOON_0) / MOON_MONTH * 4) / 4 - 0.5; while (moonPhase(k) <= now) k += 0.25; return Array.from({ length: n }, (_, i) => ({ at: moonPhase(k + i / 4), name: MOON_NAMES[Math.round(((k + i / 4) % 1 + 1) % 1 * 4) % 4 * 2] })); };
const moonAt = (now, zone) => {
  const next = nextMoonPhases(now, 1)[0], q = MOON_NAMES.indexOf(next.name) / 2, k = Math.round((next.at / DAY - MOON_0) / MOON_MONTH * 4) / 4, before = moonPhase(k - 0.25);
  const turn = (((q - 1 + (now - before) / (next.at - before)) / 4) % 1 + 1) % 1, today = dayOf(now, zone);
  const name = dayOf(next.at, zone) === today ? next.name : dayOf(before, zone) === today ? MOON_NAMES[(q + 3) % 4 * 2] : MOON_NAMES[Math.floor(turn * 4) * 2 + 1];
  return { turn, lit: (1 - Math.cos(turn * 2 * Math.PI)) / 2, waxing: turn < 0.5, name };
};

// THE SUN. The sunrise equation (NOAA / Meeus, low precision: right to about 1 minute away from the poles). day: a calendar day as above.
const RAD = Math.PI / 180;
const sunDay = (day, lat, lon) => {
  const J = day - 10957 - lon / 360, M = (((357.5291 + 0.98560028 * J) % 360) + 360) % 360 * RAD;
  const L = ((M / RAD + 1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M) + 282.9372) % 360) * RAD;
  const transit = 2451545 + J + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L), dec = Math.asin(Math.sin(L) * Math.sin(23.4397 * RAD)), phi = lat * RAD;
  const cosOf = alt => (Math.sin(alt * RAD) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec)), ms = j => (j - 2440587.5) * DAY;
  const at = (alt, sign) => { const c = cosOf(alt); return c > 1 || c < -1 ? null : ms(transit + sign * Math.acos(c) / (2 * Math.PI)); };
  const c = cosOf(-0.833), rise = at(-0.833, -1), set = at(-0.833, 1);
  return { day, noon: ms(transit), rise, set, gold: at(6, 1), dusk: at(-6, 1), alt: 90 - Math.abs(lat - dec / RAD), polar: rise === null ? (c < -1 ? "up" : "down") : null, len: rise === null ? (c < -1 ? DAY : 0) : set - rise };
};

const P = (light, dark) => ({ light, dark });
const AMBER = P("#A85F00", "#FFB340"), INK = P("#1A1A1A", "#EFEFEF");
const S = system({ accent: AMBER });
const LIMIT = 366;
const dur = ms => { const m = Math.round(ms / 60000); return Math.floor(m / 60) + "h " + (m % 60) + "m"; };
const change = ms => { const s = Math.round(Math.abs(ms) / 1000), sign = ms > 0 ? "+" : ms < 0 ? "−" : "±"; return sign + (s >= 60 ? Math.floor(s / 60) + "m " + (s % 60) + "s" : s + "s"); };
const clockOf = ctx => ms => ms == null ? "—" : formatOf(ctx.units.hours === 12 ? ctx.locale : "en-GB", ctx.units.hours === 12 ? { hour: "numeric", minute: "2-digit", hour12: true, timeZone: ctx.timeZone } : { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: ctx.timeZone }).format(new Date(ms));

// What the widget knows at this moment: the shown day, its sun, where the sun is now, and what the hero says.
const view = ctx => {
  const loc = ctx.state.loc; if (!loc) return null;
  const today = dayOf(ctx.now, ctx.timeZone), off = (ctx.state.off || {})[ctx.family] ?? 0, day = today + off;
  const sun = sunDay(day, loc.lat, loc.lon), prev = sunDay(day - 1, loc.lat, loc.lon), live = off === 0;
  let label, target = null, value = null, k = null;
  if (!live) { label = "Day length"; value = dur(sun.len); k = 1; }
  else if (sun.polar) { label = sun.polar === "up" ? "Midnight sun" : "Polar night"; value = sun.polar === "up" ? "24h of light" : "No sunrise"; }
  else if (ctx.now < sun.rise) { label = "Sunrise in"; target = sun.rise; k = 0; }
  else if (ctx.now < sun.set) { label = "Daylight left"; target = sun.set; k = (ctx.now - sun.rise) / sun.len; }
  else { label = "Sunrise in"; k = 1; target = sunDay(day + 1, loc.lat, loc.lon).rise; value = target == null ? "No sunrise" : null; }
  return { loc, today, off, day, sun, prev, live, label, target, value, k, peak: Math.min(1, 0.35 + 0.65 * Math.max(0, sun.alt) / 90) };
};

// The motif: the sun's path over the horizon, as high as the sun climbs that day. The part already lit is amber, the sun sits on it now.
const arc = (w, h, v) => {
  const s = Math.max(12, Math.round(h / 5)), base = h - 2, amp = (base - s / 2 - 1) * (v ? v.peak : 0.6);
  const pt = t => [(s / 2 + t * (w - s)) / w, (base - amp * Math.sin(Math.PI * t)) / h];
  const curve = (a, b) => Array.from({ length: 41 }, (_, i) => { const [x, y] = pt(a + (b - a) * i / 40); return [i ? "L" : "M", x, y]; });
  const k = v?.k, sunAt = k == null ? null : pt(k), up = v && !v.sun.polar;
  const said = !v ? "Sun path" : k == null ? "Sun path of the day" : !v.live ? "Sun path of the day" : k === 0 ? "Sun not up yet" : k === 1 ? "Sun has set" : "Sun " + Math.round(k * 100) + "% across the sky";
  return ZStack({ align: "topLeading", width: w, height: h, label: said },
    Path({ d: [...curve(0, 1), ["Z"]], width: w, height: h, fill: { color: AMBER, opacity: 0.12 } }),
    Path({ d: [["M", 0, base / h], ["L", 1, base / h]], width: w, height: h, stroke: { color: INK, opacity: 0.2 }, lineWidth: 1.5 }),
    Path({ d: curve(0, 1), width: w, height: h, stroke: { color: INK, opacity: 0.28 }, lineWidth: 2, dash: [2, 5], lineCap: "round" }),
    up && k > 0 ? Path({ d: curve(0, k), width: w, height: h, stroke: AMBER, lineWidth: 3, lineCap: "round" }) : null,
    up && sunAt && v.live ? Circle({ fill: AMBER, width: s, height: s, offset: { x: sunAt[0] * w - s / 2, y: sunAt[1] * h - s / 2 } }) : null);
};

const heroValue = (v, font, o = {}) => v && v.target != null
  ? Text({ date: v.target, style: "timer", font, weight: "bold", color: INK, monospacedDigit: true, lineLimit: 1, minScale: 0.7, accentable: true, ...o })
  : S.t(v ? v.value : "—", font, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.7, ...o });
const hero = (v, font, lf = 15) => VStack({ align: "leading", spacing: 2, maxWidth: "infinity", frameAlign: "leading" }, S.second(v ? v.label : "Daylight", lf), heroValue(v, font));
const ends = (v, clock, font = 13) => HStack({ spacing: 0, maxWidth: "infinity" }, S.t(clock(v.sun.rise), font, "semibold", { monospacedDigit: true }), Spacer({ minLength: 4 }), S.t(clock(v.sun.set), font, "semibold", { monospacedDigit: true }));
const cell = (label, value) => VStack({ align: "leading", spacing: 2, maxWidth: "infinity", frameAlign: "leading" }, S.second(label, 13), S.t(value, 15, "semibold", { monospacedDigit: true }));
const times = (v, clock) => Grid({ hSpacing: 8, vSpacing: 12 },
  GridRow(cell("Sunrise", clock(v.sun.rise)), cell("Solar noon", clock(v.sun.noon)), cell("Sunset", clock(v.sun.set))),
  GridRow(cell("Golden hour", clock(v.sun.gold)), cell("Dusk", clock(v.sun.dusk)), cell("Vs day before", change(v.sun.len - v.prev.len))));
const stepper = (ctx, v, o = {}) => HStack({ spacing: 8, height: 32, maxWidth: "infinity", ...o },
  S.round("caret-left", "Day before", "step", { by: -1 }, { hidden: v.off <= -LIMIT }),
  S.t(v.live ? "Today" : sayDay(v.day, ctx.locale), 15, "semibold", { maxWidth: "infinity", textAlign: "center", contentTransition: "numericText" }),
  S.quiet("Today", "today", {}, { hidden: v.live, font: 13 }),
  S.round("caret-right", "Day after", "step", { by: 1 }, { hidden: v.off >= LIMIT }));
const year = (ctx, v, h) => {
  const y = partsOf(v.day).year, first = dayAt(y, 1, 1), days = Array.from({ length: dayAt(y + 1, 1, 1) - first }, (_, i) => sunDay(first + i, v.loc.lat, v.loc.lon).len / 3600000);
  const weeks = Array.from({ length: 53 }, (_, i) => ({ x: i, y: Math.round(days[Math.min(days.length - 1, i * 7)] * 100) / 100 }));
  return VStack({ align: "leading", spacing: 6, maxWidth: "infinity" },
    HStack({ spacing: 8 }, S.t("Daylight in " + y, 15, "semibold", { maxWidth: "infinity", frameAlign: "leading" }), S.second(dur(Math.min(...days) * 3600000) + " – " + dur(Math.max(...days) * 3600000), 13, { monospacedDigit: true })),
    Chart({ type: "area", data: weeks, color: AMBER, fill: { from: 0.3, to: 0 }, smooth: true, mark: { at: Math.min(52, Math.floor((v.day - first) / 7)), dot: 8 }, xAxis: false, yAxis: false, domain: [0, 24], height: h, label: "Hours of daylight by week" }),
    HStack({ spacing: 0 }, S.second("Jan", 13), Spacer(), S.second("Jul", 13), Spacer(), S.second("Dec", 13)));
};
const moon = (ctx, v) => {
  const at = v.live ? ctx.now : (v.day + 0.5) * DAY, m = moonAt(at, ctx.timeZone), full = nextMoonPhases(at, 4).find(p => p.name === "Full Moon");
  return HStack({ spacing: 12, maxWidth: "infinity" }, Icon("moon", { font: 20, style: "duotone", color: INK, fill: AMBER, width: 36, height: 36, label: "Moon" }),
    VStack({ align: "leading", spacing: 6, maxWidth: "infinity", frameAlign: "leading" }, S.t(m.name, 15, "semibold"), S.second(Math.round(m.lit * 100) + "% lit · Full moon " + sayDay(dayOf(full.at, ctx.timeZone), ctx.locale, { month: "short", day: "numeric" }), 15)));
};

widget = {
  layout: 2,
  initialState: { loc: null, off: {} },
  refreshMinutes: 60,
  async load(ctx) {
    let here;
    try { here = await location.current({ maxAge: 3600, place: true }); } catch (e) { if (!ctx.state.loc) throw e; ctx.state.loc = null; return; }
    ctx.state.loc = { lat: Math.round(here.latitude * 100) / 100, lon: Math.round(here.longitude * 100) / 100, city: here.place?.city ?? here.place?.name ?? "" };
  },
  actions: {
    async step(ctx, args) { const off = ctx.state.off || (ctx.state.off = {}); off[ctx.family] = Math.max(-LIMIT, Math.min(LIMIT, (off[ctx.family] ?? 0) + (args?.by ?? 1))); },
    async today(ctx) { (ctx.state.off || (ctx.state.off = {}))[ctx.family] = 0; },
    async locate(ctx) { await widget.load(ctx); },
  },
  leftOut: { small: ["step", "today"] },
  // The sun moves on between 2 loads: a picture each hour, and at sunrise, golden hour and sunset.
  timeline(ctx) {
    const loc = ctx.state.loc, next = Math.ceil((ctx.now + 1000) / 3600000) * 3600000, at = Array.from({ length: 8 }, (_, i) => next + i * 3600000);
    if (loc) { const d = dayOf(ctx.now, ctx.timeZone); for (const s of [sunDay(d, loc.lat, loc.lon), sunDay(d + 1, loc.lat, loc.lon)]) at.push(s.rise, s.gold, s.set); }
    return [...new Set(at.filter(t => t && t > ctx.now && t < ctx.now + DAY).map(t => Math.round(t / 1000) * 1000 + 1000))].sort((a, b) => a - b).slice(0, 16).map(t => ({ at: t, state: {} }));
  },
  relevantNow(ctx) { const v = view(ctx); return !!(v && v.sun.gold && v.sun.set && ctx.now >= v.sun.gold && ctx.now <= v.sun.set + 1200000); },
  render(ctx) {
    const f = ctx.family, W = ctx.width - 40, v = view(ctx), clock = clockOf(ctx), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
    const root = (...kids) => VStack({ ...S.root, align: "leading", spacing: 0 }, kids);
    if (!v) return root(S.second("Daylight", 15), S.t(ctx.loadError ? "Place needed" : "Finding you", f === "small" ? 20 : 28, "bold"), Spacer({ minLength: 8 }),
      Icon("sun-horizon", { font: f === "small" ? 34 : 48, style: "duotone", color: INK, fill: AMBER, label: "Sunrise", frameAlign: "leading", maxWidth: "infinity" }), Spacer({ minLength: 8 }),
      S.quiet("Find my place", "locate", {}, { icon: "map-pin", font: 13, margin: { leading: -4 } }));
    if (f === "small") return root(hero(v, 34, 13), Spacer({ minLength: 4 }), arc(W, 38, v), Spacer({ minLength: 4 }), ends(v, clock));
    if (f === "medium") return root(
      HStack({ align: "top", spacing: 12, height: 82 }, VStack({ align: "leading", spacing: 4, ...LEFT }, hero(v, 28), S.second(v.live ? dur(v.sun.len) + " of light" : change(v.sun.len - v.prev.len) + " vs day before", 13)),
        VStack({ spacing: 4, width: 140 }, arc(140, 62, v), ends(v, clock))),
      Spacer({ minLength: 8 }), stepper(ctx, v, { margin: { horizontal: -4 } }));
    const where = v.loc.city ? v.loc.city + " · " : "";
    const top = HStack({ align: "top", spacing: 12, ...LEFT }, VStack({ align: "leading", spacing: 4, ...LEFT }, hero(v, 34), S.second(where + (v.live ? dur(v.sun.len) + " of light" : sayDay(v.day, ctx.locale, { weekday: "long" })), 15)));
    if (f === "extraWide") {
      const C = (ctx.width - 40 - 32) / 2;
      return HStack({ ...S.root, align: "top", spacing: 32 },
        VStack({ align: "leading", spacing: 0, width: C, maxHeight: "infinity" }, top, Spacer({ minLength: 12 }), arc(C, 120, v), Spacer({ minLength: 12 }), stepper(ctx, v, { margin: { horizontal: -4 } })),
        VStack({ align: "leading", spacing: 0, width: C, maxHeight: "infinity" }, times(v, clock), Spacer({ minLength: 16 }), year(ctx, v, 110)));
    }
    const xl = f === "extraLarge";
    return root(top, Spacer({ minLength: 12 }), arc(W, xl ? 80 : 84, v), Spacer({ minLength: 12 }), times(v, clock),
      xl ? [Spacer({ minLength: 16 }), year(ctx, v, 64), Spacer({ minLength: 12 }), moon(ctx, v)] : null,
      Spacer({ minLength: 12 }), stepper(ctx, v, { margin: { horizontal: -4 } }));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const v = view(ctx); return v && v.k != null && v.live
      ? Gauge({ value: v.k, min: 0, max: 1, valueLabel: Math.max(0, Math.round((v.sun.set - ctx.now) / 3600000 * 10) / 10) + "h", label: "Light", style: "circularCapacity" })
      : VStack({ spacing: 0 }, Icon("sun-horizon", { font: 17, label: "Sunrise" }), Text(v ? clockOf(ctx)(v.sun.polar ? null : (ctx.now < v.sun.rise ? v.sun.rise : sunDay(v.today + 1, v.loc.lat, v.loc.lon).rise)) : "—", { font: 13, lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const v = view(ctx), clock = clockOf(ctx), sun = v && sunDay(v.today, v.loc.lat, v.loc.lon);
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text("Daylight", { font: 15, weight: "semibold" }),
        Text(sun ? "↑ " + clock(sun.rise) + "  ↓ " + clock(sun.set) : "Place needed", { font: 15, lineLimit: 1, minScale: 0.6 }),
        sun && !sun.polar ? Progress({ value: Math.max(0, Math.min(1, (ctx.now - sun.rise) / sun.len)), total: 1 }) : Text(sun ? dur(sun.len) + " of light" : "Open to set up", { font: 15, color: "secondary", lineLimit: 1 })); },
    inline: ctx => { const v = view(ctx), sun = v && sunDay(v.today, v.loc.lat, v.loc.lon); return Text(sun ? "Sunset " + clockOf(ctx)(sun.set) : "Daylight", { lineLimit: 1, minScale: 0.6 }); },
  },
};

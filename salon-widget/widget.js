// Salon prompt pack: which prompt to run next, a tick per prompt, a 14-pan palette of progress.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    round: (icon, label, action, args, o = {}) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    chip: (value, font = 15, o = {}) => t(value, font, "bold", { color: ground, background: accent, cornerRadius: 10, height: 36, padding: { horizontal: 8 }, ...o }),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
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
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const { ground, ink, gray, muted, accent, t, second, hero, main, quiet, box, root } = system({
  ground: { light: "#5A0E1F", dark: "#34081A" }, well: { light: "#721E33", dark: "#4C1328" },
  ink: { light: "#FFFFFF", dark: "#FFFFFF" }, gray: { light: "#FFFFFFC7", dark: "#FFFFFFB8" },
  accent: { light: "#F6C1CB", dark: "#F2AFBC" }, muted: { light: "#FFFFFFBF", dark: "#FFFFFF9E" } });
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const PAGE = "https://claude.ai/artifact/8gtbhYxXFJ19vJysU6LXUC";
const STEPS = [
  ["sheet", "Fact sheet", "Step 1 · 20 to 30 min", "sheet"],
  ["master", "Master prompt", "Step 2 · diagnose and plan", "master"],
  ["m1", "Offer and pricing", "Module 1 · fix this first", "modules"],
  ["m2", "Google and reviews", "Module 2 · local search", "modules"],
  ["m3", "Instagram content", "Module 3 · reels and posts", "modules"],
  ["m4", "Paid ads", "Module 4 · Meta and Google", "modules"],
  ["m5", "WhatsApp system", "Module 5 · chat flows", "modules"],
  ["m6", "Booking, no-shows", "Module 6 · protect slots", "modules"],
  ["m7", "Client database", "Module 7 · repeat clients", "modules"],
  ["m8", "Experience, staff", "Module 8 · lively visits", "modules"],
  ["m9", "Partnerships", "Module 9 · wedding trade", "modules"],
  ["m10", "KPI dashboard", "Module 10 · weekly numbers", "modules"],
  ["m11", "Bridal sprint", "Module 11 · run first", "modules"],
  ["m12", "Monthly review", "Module 12 · every month", "modules"],
].map(([id, name, note, at], i) => ({ id, name, note, i, url: PAGE + "#" + at }));
const ALL = STEPS.length;
// Wedding windows, approximate: muhurat dates vary by panchang.
const WINDOWS = [[dayAt(2027, 1, 15), dayAt(2027, 3, 14)], [dayAt(2027, 4, 27), dayAt(2027, 7, 12)], [dayAt(2027, 11, 1), dayAt(2027, 12, 14)]];
const season = (now, zone) => { const d = dayOf(now, zone);
  for (const [a, b] of WINDOWS) { if (d < a) return { open: false, n: a - d, day: a }; if (d <= b) return { open: true, n: b - d, day: b }; }
  return null; };
const isOn = (s, x) => s.done?.[x.id] != null;
const openOf = s => STEPS.filter(x => !isOn(s, x));

widget = {
  layout: 2,
  initialState: { done: {}, last: [] },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    async tick(ctx, a) { const s = ctx.state, id = a?.id;
      if (!STEPS.some(x => x.id === id)) return;
      if (s.done[id] != null) delete s.done[id]; else s.done[id] = dayOf(ctx.now, ctx.timeZone);
      s.last = [...s.last, { id }].slice(-20); },
    async undo(ctx) { const s = ctx.state, e = s.last[s.last.length - 1];
      if (!e) return;
      s.last = s.last.slice(0, -1);
      if (e.reset) s.done = { ...e.reset };
      else if (s.done[e.id] != null) delete s.done[e.id]; else s.done[e.id] = dayOf(ctx.now, ctx.timeZone); },
    async reset(ctx) { const s = ctx.state;
      if (!Object.keys(s.done).length) return;
      s.last = [...s.last, { reset: { ...s.done } }].slice(-20); s.done = {}; },
  },
  render(ctx) {
    const f = ctx.family, s = ctx.state, small = f === "small", medium = f === "medium", xl = f === "extraLarge", wide = f === "extraWide";
    // The list holds the open prompts in pack order; the palette keeps the done ones. Undo brings one back.
    const open = openOf(s), k = ALL - open.length, next = open[0], noTop = { ...root, padding: { top: 0, bottom: 4, leading: 4, trailing: 4 } };
    const icon = (name, label, action, hidden) => Button({ action, hidden }, Icon(name, { label, font: 17, color: gray, width: 32, height: 32 }));
    const undo = icon("arrow-bend-up-left", "Undo", "undo", !s.last.length), reset = icon("arrow-counter-clockwise", "Start over", "reset", !k);
    const again = (h, o = {}) => main("Start over", "reset", {}, { icon: "arrow-counter-clockwise", maxWidth: "infinity", height: h, ...o });
    const palette = w => { const c = w / (7 + 6 * 0.3);
      return Dots({ data: STEPS.map(x => (isOn(s, x) ? 1 : 0)), columns: 7, gap: 0.3, shape: "circle", color: accent, empty: { color: ink, opacity: 0.2 }, ...(next ? { today: next.i } : {}),
        width: w, height: Math.round(c * 2.3), label: "Palette of " + ALL + " prompts, " + k + " done" }); };
    const pan = x => Button({ action: "tick", args: { id: x.id } }, ZStack({ width: 32, height: 32, label: "Not done, " + x.name },
      Circle({ stroke: { color: ink, opacity: 0.65 }, lineWidth: 2, width: 30, height: 30 })));
    const row = (x, h) => HStack({ spacing: 12, height: h, ...LEFT }, pan(x),
      Link(x.url, HStack({ spacing: 8, ...LEFT }, VStack({ align: "leading", spacing: 4, ...LEFT }, t(x.name, 13, "semibold", LEFT), t(x.note, 13, "regular", { color: gray, ...LEFT })),
        Icon("caret-right", { font: 17, color: muted, label: "Open the prompt" }))));
    const corner = (...b) => HStack({ spacing: 8, height: 32 }, b);
    const top = hero("Prompts done", next ? k + " of " + ALL : "All " + ALL, 34);
    const head = HStack({ align: "bottom", maxWidth: "infinity", height: 61 }, top, Spacer({ minLength: 12 }), palette(126));
    const finished = h => VStack({ align: "leading", spacing: 6, ...FULL }, Spacer({ minLength: 0 }), t("All " + ALL + " prompts done", 20, "semibold"),
      second("Run the monthly review each month", 15), Spacer({ minLength: 0 }), HStack({ spacing: 8 }, again(h), undo));

    if (small) {
      if (!next) return VStack({ ...root, align: "leading", spacing: 0 }, HStack({ align: "top", maxWidth: "infinity" }, hero("Prompts", "All " + ALL, 28), Spacer(), undo), Spacer(),
        main("Restart", "reset", {}, { icon: "arrow-counter-clockwise", maxWidth: "infinity", height: 36, padding: { horizontal: 8 } }));
      const h = ctx.height - 36 - 32;
      const srow = x => VStack({ align: "leading", spacing: 0, height: h, ...LEFT },
        t(x.name, 17, "bold", { lineLimit: 2, maxWidth: "infinity", frameAlign: "leading" }), Spacer({ minLength: 0 }),
        HStack({ spacing: 8 }, main("Done", "tick", { id: x.id }, { maxWidth: "infinity", height: 36, label: x.name }), undo));
      return VStack({ ...noTop, spacing: 0 }, List({ id: "steps", spacing: 0 },
        Header({ height: 32 }, t(count(open.length, "step"), 15, "regular", { color: gray, contentTransition: "numericText", ...LEFT })), open.map(srow)));
    }

    if (medium) {
      if (!next) return VStack({ ...root, spacing: 8 }, head, Spacer({ minLength: 0 }), HStack({ spacing: 8 }, again(40), undo));
      const h = Math.floor((ctx.height - 36 - 32) / 2);
      return ZStack({ ...noTop, align: "topTrailing" },
        List({ id: "steps", spacing: 0 }, Header({ height: 32, padding: { trailing: 40 } },
          t(count(open.length, "prompt") + " left", 15, "semibold", { contentTransition: "numericText", ...LEFT })), open.map(x => row(x, h))),
        corner(undo));
    }

    const steps = h => !next ? finished(40) : ZStack({ align: "topTrailing", ...FULL },
      List({ id: "steps", spacing: 0 }, Header({ height: 32, padding: { trailing: 80 } }, t("Up next", 17, "semibold", LEFT)), open.map(x => row(x, h))),
      corner(undo, reset));
    const wed = () => { const w = season(ctx.now, ctx.timeZone), on = d => sayDay(d, ctx.locale, { month: "short", day: "numeric" });
      const [label, value, line] = !w ? ["Wedding dates", "Check 2028 list", "Plan with the panchang"]
        : w.open ? ["Wedding window open", "till " + on(w.day), "About " + count(w.n, "day") + " left in it"]
        : ["Wedding dates resume", w.n === 1 ? "tomorrow" : "in " + count(w.n, "day"), "About " + on(w.day) + (isOn(s, STEPS[12]) ? ", by panchang" : " · do module 11")];
      return box({ height: 106, maxWidth: "infinity", cornerRadius: "concentric" }, second(label, 15), t(value, 28, "bold", { contentTransition: "numericText" }), t(line, 15, "regular", { color: muted })); };

    if (wide) {
      const col = (ctx.width - 40 - 32) / 2, h = Math.floor((ctx.height - 40 - 32) / 5);
      return HStack({ ...root, spacing: 32, align: "top" },
        VStack({ align: "leading", spacing: 16, width: col, maxHeight: "infinity" }, top, palette(col), Spacer({ minLength: 0 }), wed()),
        VStack({ width: col, maxHeight: "infinity" }, steps(h)));
    }

    const room = ctx.height - 40 - 61 - 16 - 32 - (xl ? 122 : 0), n = xl ? 5 : 4;
    return VStack({ ...root, spacing: 16 }, head, steps(Math.floor(room / n)), xl ? wed() : null);
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const k = ALL - openOf(ctx.state).length;
      return Gauge({ value: k, min: 0, max: ALL, valueLabel: String(k), label: "Prompts", style: "circularCapacity" }); },
    rectangular: ctx => { const open = openOf(ctx.state), next = open[0];
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text("Salon prompts", { font: 15, weight: "semibold", lineLimit: 1 }),
        Text(next ? "Next: " + next.name : "All " + ALL + " done", { font: 15, lineLimit: 1, minScale: 0.6 }),
        Progress({ value: ALL - open.length, total: ALL })); },
    inline: ctx => { const next = openOf(ctx.state)[0]; return Text(next ? "Next: " + next.name : "All salon prompts done"); },
  },
};

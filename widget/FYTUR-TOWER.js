// FYTUR TOWER — name it exactly: FYTUR TOWER
// Figures below are a snapshot. Replace the FEED block to refresh,
// or set up BOOKMARK (see bottom) to make it live.

const FEED = {
  account: "First account",
  asOf: "2026-12-31T09:00:00Z",
  headline: "1,002 events no written rule covers",
  tiles: [
    { k: "Need a decision", v: "18",     tone: "warn" },
    { k: "No rule covers",  v: "1002",   tone: "bad"  },
    { k: "Coverage",        v: "1%",     tone: "bad"  },
    { k: "At risk",         v: "$3,000", tone: "warn" }
  ],
  needs: [{ src: "Ruleset", what: "Teach the matcher your own event wording" }]
};

// LIVE (optional): Scriptable -> Settings -> File Bookmarks -> +
// pick your tower-widget.json -> name it exactly  tower-feed
const BOOKMARK = "tower-feed";

function live() {
  for (const mk of [() => FileManager.iCloud(), () => FileManager.local()]) {
    try {
      const fm = mk(), p = fm.bookmarkedPath(BOOKMARK);
      if (!p || !fm.fileExists(p)) continue;
      if (fm.isFileStoredIniCloud && fm.isFileStoredIniCloud(p) && !fm.isFileDownloaded(p)) fm.downloadFileFromiCloud(p);
      const raw = fm.readString(p);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
  }
  return null;
}

const L = live(), F = L || FEED, IS_LIVE = !!L;
const INK = new Color("#ECEBE8"), MUTE = new Color("#8B8985"), BG = new Color("#0B0C0E");
const GOOD = new Color("#6E9E78"), WARN = new Color("#D98A2B"), BAD = new Color("#C4615B");
const tone = t => t === "bad" ? BAD : t === "warn" ? WARN : t === "good" ? GOOD : INK;

function age(iso) {
  if (!iso) return "";
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 60) return m + " min old";
  const h = Math.round(m / 60);
  return h < 48 ? h + "h old" : Math.round(h / 24) + "d old";
}

const small = (config.widgetFamily || "medium") === "small";
const w = new ListWidget();
w.backgroundColor = BG;
w.setPadding(14, 14, 14, 14);

const head = w.addStack();
head.centerAlignContent();
const b = head.addText("FYTUR");
b.font = Font.boldSystemFont(9);
b.textColor = MUTE;
head.addSpacer();
const a = head.addText((IS_LIVE ? "" : "snapshot · ") + age(F.asOf));
a.font = Font.systemFont(9);
a.textColor = IS_LIVE ? MUTE : WARN;

w.addSpacer(7);
const line = w.addText(F.headline || "—");
line.font = Font.semiboldSystemFont(small ? 13 : 15);
line.textColor = INK;
line.lineLimit = small ? 2 : 1;

w.addSpacer(9);
const row = w.addStack();
row.spacing = 14;
(F.tiles || []).slice(0, small ? 2 : 4).forEach(t => {
  const c = row.addStack();
  c.layoutVertically();
  c.spacing = 2;
  const n = c.addText(String(t.v));
  n.font = new Font("Menlo-Bold", 19);
  n.textColor = tone(t.tone);
  n.lineLimit = 1;
  const k = c.addText(String(t.k).toUpperCase());
  k.font = Font.semiboldSystemFont(8);
  k.textColor = MUTE;
  k.lineLimit = 1;
});

if (!small && (F.needs || []).length) {
  w.addSpacer(9);
  const n = F.needs[0];
  const t = w.addText("→ " + n.src + ": " + n.what);
  t.font = Font.systemFont(10.5);
  t.textColor = MUTE;
  t.lineLimit = 2;
}

w.addSpacer();
const f = w.addText(F.account || "");
f.font = Font.systemFont(9);
f.textColor = MUTE;
f.lineLimit = 1;

if (config.runsInWidget) { Script.setWidget(w); } else { small ? w.presentSmall() : w.presentMedium(); }
Script.complete();

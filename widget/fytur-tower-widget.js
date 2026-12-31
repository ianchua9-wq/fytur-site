// fytur control tower — iPhone home screen widget
// Free app required: Scriptable (App Store). No server, no account, no network.
//
// FASTEST WAY TO SEE IT WORK (no files at all):
//   paste your feed JSON between the backticks of INLINE below, save, done.
//
// FILE WAY (so you can refresh without editing the script):
//   1. Tower → Workspace → "Download the feed"  → tower-widget.json
//   2. Put it in  iCloud Drive / Scriptable /   (same folder your scripts live in)
//   3. Scriptable → + → paste this file → name it "Fytur Tower"
//   4. Long-press home screen → + → Scriptable → Small or Medium
//      → Edit Widget → Script: Fytur Tower
//
// Tap the widget, or press ▶ in Scriptable, to see a diagnostic of where it looked.

const FILE = "tower-widget.json";

// Paste a feed here to skip files entirely. Leave empty to read the file.
const INLINE = ``;

const INK   = new Color("#ECEBE8");
const MUTE  = new Color("#8B8985");
const BG    = new Color("#0B0C0E");
const GOOD  = new Color("#6E9E78");
const WARN  = new Color("#D98A2B");
const BAD   = new Color("#C4615B");
const toneColour = t => t === "bad" ? BAD : t === "warn" ? WARN : t === "good" ? GOOD : INK;

// Look in every place the file could reasonably be, and remember what we tried.
function locate() {
  const tried = [];
  const managers = [];
  try { managers.push(["iCloud", FileManager.iCloud()]); } catch (e) { tried.push("iCloud not available"); }
  try { managers.push(["local",  FileManager.local()]);  } catch (e) { tried.push("local not available"); }

  for (const [label, fm] of managers) {
    let dirs = [];
    try { dirs.push(["documents", fm.documentsDirectory()]); } catch (e) {}
    try { dirs.push(["library",   fm.libraryDirectory()]);   } catch (e) {}
    for (const [dlabel, dir] of dirs) {
      const path = fm.joinPath(dir, FILE);
      tried.push(label + "/" + dlabel);
      try {
        if (!fm.fileExists(path)) continue;
        if (fm.isFileStoredIniCloud && fm.isFileStoredIniCloud(path) && !fm.isFileDownloaded(path)) {
          fm.downloadFileFromiCloud(path);
        }
        const raw = fm.readString(path);
        if (!raw) continue;
        return { feed: JSON.parse(raw), where: label + "/" + dlabel, tried: tried };
      } catch (e) {
        tried.push(label + "/" + dlabel + " error: " + e.message);
      }
    }
    // also scan the folder, in case the name picked up a suffix like (1)
    try {
      const dir = fm.documentsDirectory();
      for (const name of fm.listContents(dir)) {
        if (!/^tower-widget.*\.json$/i.test(name)) continue;
        const p = fm.joinPath(dir, name);
        if (fm.isFileStoredIniCloud && fm.isFileStoredIniCloud(p) && !fm.isFileDownloaded(p)) fm.downloadFileFromiCloud(p);
        const raw = fm.readString(p);
        if (raw) return { feed: JSON.parse(raw), where: label + "/" + name, tried: tried };
      }
    } catch (e) {}
  }
  return { feed: null, where: null, tried: tried };
}

function ageOf(iso) {
  if (!iso) return "age unknown";
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return mins + " min old";
  const hrs = Math.round(mins / 60);
  if (hrs < 48) return hrs + "h old";
  return Math.round(hrs / 24) + "d old";
}

function shell() {
  const w = new ListWidget();
  w.backgroundColor = BG;
  w.setPadding(14, 14, 14, 14);
  return w;
}

function noFeed(found) {
  const w = shell();
  const t = w.addText("No feed yet");
  t.font = Font.semiboldSystemFont(15);
  t.textColor = WARN;
  w.addSpacer(5);
  const d = w.addText("Put " + FILE + " in iCloud Drive → Scriptable, or paste the JSON into INLINE at the top of the script.");
  d.font = Font.systemFont(10.5);
  d.textColor = MUTE;
  d.lineLimit = 4;
  w.addSpacer(4);
  const p = w.addText("Looked in: " + (found.tried.join(", ") || "nowhere"));
  p.font = Font.systemFont(8.5);
  p.textColor = MUTE;
  p.lineLimit = 3;
  return w;
}

function tile(stack, item) {
  const col = stack.addStack();
  col.layoutVertically();
  col.spacing = 2;
  const v = col.addText(String(item.v));
  v.font = new Font("Menlo-Bold", 19);
  v.textColor = toneColour(item.tone);
  v.lineLimit = 1;
  const k = col.addText(String(item.k).toUpperCase());
  k.font = Font.semiboldSystemFont(8);
  k.textColor = MUTE;
  k.lineLimit = 1;
}

function build(feed, small) {
  const w = shell();
  const head = w.addStack();
  head.centerAlignContent();
  const brand = head.addText("FYTUR");
  brand.font = Font.boldSystemFont(9);
  brand.textColor = MUTE;
  head.addSpacer();
  const age = head.addText(ageOf(feed.asOf));
  age.font = Font.systemFont(9);
  age.textColor = MUTE;

  w.addSpacer(7);
  const line = w.addText(feed.headline || "—");
  line.font = Font.semiboldSystemFont(small ? 13 : 15);
  line.textColor = INK;
  line.lineLimit = small ? 2 : 1;

  w.addSpacer(9);
  const row = w.addStack();
  row.spacing = 14;
  (feed.tiles || []).slice(0, small ? 2 : 4).forEach(t => tile(row, t));

  if (!small && (feed.needs || []).length) {
    w.addSpacer(9);
    const n = feed.needs[0];
    const need = w.addText("→ " + n.src + ": " + n.what);
    need.font = Font.systemFont(10.5);
    need.textColor = MUTE;
    need.lineLimit = 2;
  }
  w.addSpacer();
  const foot = w.addText(feed.account || "");
  foot.font = Font.systemFont(9);
  foot.textColor = MUTE;
  foot.lineLimit = 1;
  return w;
}

let found = { feed: null, where: null, tried: [] };
if (INLINE && INLINE.trim()) {
  try { found = { feed: JSON.parse(INLINE), where: "pasted into the script", tried: ["INLINE"] }; }
  catch (e) { found = { feed: null, where: null, tried: ["INLINE is not valid JSON: " + e.message] }; }
} else {
  found = locate();
}

const small = (config.widgetFamily || "medium") === "small";
const widget = found.feed ? build(found.feed, small) : noFeed(found);

if (config.runsInWidget) {
  Script.setWidget(widget);
} else {
  // run by hand: say plainly what happened before drawing
  const msg = found.feed
    ? "Feed read from: " + found.where
    : "No feed found.\n\nLooked in:\n" + found.tried.join("\n");
  console.log(msg);
  small ? widget.presentSmall() : widget.presentMedium();
}
Script.complete();

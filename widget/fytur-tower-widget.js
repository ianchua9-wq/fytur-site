// fytur control tower — iPhone home screen widget
// Free app required: Scriptable (App Store). No server, no account, no network.
//
// SETUP, once:
//   1. Install Scriptable from the App Store.
//   2. On the Workspace screen of the tower, press "Download the feed".
//      You get tower-widget.json.
//   3. Put that file in  iCloud Drive / Scriptable /  on your Mac or phone.
//   4. Scriptable → + → paste this whole file → name it "Fytur Tower".
//   5. Long-press the home screen → + → Scriptable → pick Small or Medium,
//      Edit Widget → Script: Fytur Tower.
//
// To refresh the numbers, export the feed again and replace the file.
// Nothing here reaches the network, so no shipment data leaves the phone.

const FILE = "tower-widget.json";

const INK   = new Color("#ECEBE8");
const MUTE  = new Color("#8B8985");
const PANEL = new Color("#131517");
const BG    = new Color("#0B0C0E");
const GOOD  = new Color("#6E9E78");
const WARN  = new Color("#D98A2B");
const BAD   = new Color("#C4615B");
const toneColour = t => t === "bad" ? BAD : t === "warn" ? WARN : t === "good" ? GOOD : INK;

function readFeed() {
  const fm = FileManager.iCloud();
  const path = fm.joinPath(fm.documentsDirectory(), FILE);
  if (!fm.fileExists(path)) return null;
  try {
    if (!fm.isFileDownloaded(path)) fm.downloadFileFromiCloud(path);
    return JSON.parse(fm.readString(path));
  } catch (e) {
    return null;
  }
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

function missing() {
  const w = shell();
  const t = w.addText("No feed");
  t.font = Font.semiboldSystemFont(15);
  t.textColor = INK;
  w.addSpacer(4);
  const d = w.addText("Put " + FILE + " in iCloud Drive / Scriptable, then refresh.");
  d.font = Font.systemFont(11);
  d.textColor = MUTE;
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

function build(feed, size) {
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
  line.font = Font.semiboldSystemFont(size === "small" ? 13 : 15);
  line.textColor = INK;
  line.lineLimit = size === "small" ? 2 : 1;

  w.addSpacer(9);

  const tiles = (feed.tiles || []).slice(0, size === "small" ? 2 : 4);
  const row = w.addStack();
  row.spacing = 14;
  tiles.forEach(t => tile(row, t));

  if (size !== "small" && (feed.needs || []).length) {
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

const feed = readFeed();
const size = config.widgetFamily || "medium";
const widget = feed ? build(feed, size === "small" ? "small" : "medium") : missing();

if (config.runsInWidget) {
  Script.setWidget(widget);
} else {
  size === "small" ? widget.presentSmall() : widget.presentMedium();
}
Script.complete();

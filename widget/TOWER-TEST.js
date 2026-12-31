// TOWER TEST — paste this, name it exactly:  TOWER TEST
// It reads no file. If you see numbers, Scriptable and the widget are fine.

const w = new ListWidget();
w.backgroundColor = new Color("#0B0C0E");
w.setPadding(14, 14, 14, 14);

const h = w.addText("TOWER TEST");
h.font = Font.boldSystemFont(10);
h.textColor = new Color("#8B8985");

w.addSpacer(6);
const big = w.addText("IT WORKS");
big.font = Font.boldSystemFont(22);
big.textColor = new Color("#6E9E78");

w.addSpacer(8);
const row = w.addStack();
row.spacing = 16;
[["9", "NEED A DECISION"], ["4", "NO RULE COVERS"], ["88%", "COVERAGE"]].forEach(([v, k]) => {
  const c = row.addStack();
  c.layoutVertically();
  c.spacing = 2;
  const n = c.addText(v);
  n.font = new Font("Menlo-Bold", 18);
  n.textColor = new Color("#ECEBE8");
  const l = c.addText(k);
  l.font = Font.semiboldSystemFont(8);
  l.textColor = new Color("#8B8985");
});

w.addSpacer();
const f = w.addText("if you can read this, the widget is wired correctly");
f.font = Font.systemFont(8.5);
f.textColor = new Color("#8B8985");
f.lineLimit = 2;

if (config.runsInWidget) { Script.setWidget(w); } else { w.presentMedium(); }
Script.complete();

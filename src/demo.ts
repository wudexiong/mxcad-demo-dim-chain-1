// 由 autoPushMxcad 脚手架生成 — 知识点: dim-chain-hand-drawn
// title: 建筑尺寸三道链手绘（45° 短划，非箭头）
// 说明: 本文件嵌入知识点的 MxCAD 代码（agent 训练语料）。setupDemo 在 MxCADView 创建后调用。


// —— 知识点核心代码（源自 corpus，原样保留）——
import { MxCpp, McDbLine, McGePoint3d } from "mxcad";

const mxcad = MxCpp.getCurrentMxCAD();
const LAYER = "TK-标注";
mxcad.addLayer(LAYER);
const layId = mxcad.getDatabase().getLayerTable().get(LAYER);

const H = 300;      // 字高 = 纸面 mm × 比例分母
const TICK = 160;   // 45° 短划（对角 ±160）
const OVER = 150;   // 尺寸界线超出尺寸线量
const GAP = 1600;   // 小于此宽放不下字 → 引出线外移

function line(x1: number, y1: number, x2: number, y2: number) {
  const l = new McDbLine();
  l.startPoint = new McGePoint3d(x1, y1, 0);
  l.endPoint = new McGePoint3d(x2, y2, 0);
  l.layerId = layId;            // 未入库赋层只认 layerId（pitfalls 同名规则——配方自己先示范）
  mxcad.drawEntity(l);
}
function textC(x: number, y: number, s: string, rot = 0) {
  const id = mxcad.drawText(x, y, s, H, rot, 1, 0);   // 实例款！horizontalMode 1=水平居中
  id.getMcDbEntity()!.layerId = layId;                // 入库后设同样认（同一规则的另一合法路）
}
const tick = (x: number, y: number) => line(x - TICK, y - TICK, x + TICK, y + TICK);

// 水平尺寸一道：尺寸线在 y=dy，界线从特征点 featY 起画
function dimH(x1: number, x2: number, dy: number, featY: number, txt?: string) {
  const over = dy > featY ? OVER : -OVER;
  line(x1, featY, x1, dy + over);            // 界线 ×2（超出尺寸线 150）
  line(x2, featY, x2, dy + over);
  line(x1, dy, x2, dy);                      // 尺寸线
  tick(x1, dy); tick(x2, dy);                // 45° 起止短划
  const s = txt ?? String(Math.round(Math.abs(x2 - x1)));   // 默认标实测值，别手抄
  if (Math.abs(x2 - x1) < GAP) {             // 放不下：引出线 + 字外移
    const dir = x1 < x2 ? -1 : 1, mid = (x1 + x2) / 2;
    line(mid - 900 * dir, dy + 700, mid + 900 * dir, dy + 700);
    textC(mid + 1800 * dir, dy + 700, s);
  } else textC((x1 + x2) / 2, dy + 320, s);  // 字在尺寸线上方
}
// dimV 同构（尺寸线 x=dx、界线自 featX 起、短划用同一 tick）；
// 竖字走 textC(dx - 320, (y1 + y2) / 2, s, 90)——实战口径 rot=90 出竖排。

// 三道链排布：最近道 offset=3000~4000，逐道外推 3000；下道文字底距上道尺寸线 ≥1500。
// 图名注记：700 高文字 + 双横线（文字下方 620/820，左右出头 300），比例字号小两档。


export function setupDemo(view) {
  const toolbar = document.getElementById("toolbar");
  const mxcad = MxCpp.getCurrentMxCAD();
  if (!mxcad) { console.warn("MxCAD 未就绪"); return; }
  // 演示按钮：触发知识点主逻辑（不同知识点可在此接线）
  const btn = document.createElement("button");
  btn.textContent = "建筑尺寸三道链手绘（45° 短划";
  btn.onclick = () => {
    try {
      // —— 知识点主逻辑入口（脚手架占位：可按知识点定制）——
      // 例如 dim-chain: dimH(0, 3000, 4000, 0) 序列
      mxcad.drawCircle(0, 0, 50);
      mxcad.updateDisplay();
    } catch (e) { console.error(e); }
  };
  toolbar.appendChild(btn);
}
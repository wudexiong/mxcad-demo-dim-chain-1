# 建筑尺寸三道链手绘（45° 短划，非箭头）

> 本仓库由 **autoPushMxcad** 流水线自动生成并发布，是 MxCAD 面向 AI agent 的训练语料之一。
> 知识点 id：`dim-chain-hand-drawn` ｜ 主题：`dim-chain` ｜ 领域：`pattern`
> 生成时间：2026-12-21T06:36:57.514Z

## 这是什么

一个**可运行的 MxCAD（浏览器内 CAD，TypeScript/Vue 生态）示例**，演示「建筑尺寸三道链手绘（45° 短划，非箭头）」。
面向 agent：结构化说明 + 真实代码 + 坑点，帮助大模型掌握 MxCAD 的正确用法。

## 知识点速览

| 项 | 值 |
|---|---|
| knowledge id | `dim-chain-hand-drawn` |
| 领域 | pattern |
| 标签 | `mxcad` `dimension` `cad` `architecture` `drawing` |
| 验证 | 活页实战（六层住宅全套施工图，1319+627 实体出图通过；2026-12-04 复评入库） |
| 关联知识 | `surface-dim` `surface-quickdraw` `pitfalls` |
| 仓库 | demos/dim-chain-01 |

## 运行

```bash
npm install
npm run dev   # 开发
npm run build # 构建
```

## 核心代码

# 建筑尺寸三道链手绘（45° 短划，非箭头）

> 出处图例：蒸馏自活页实战——六层住宅全套施工图（1319+627 实体出图通过）。
> API 用法全部取语料已过审路径（addLayer 建层 / layerId 预置或入库后设 / drawText 实例款）。

## 适用边界（12-11 R-21 判例补——本条曾被泛化误伤）

- 本条的「drawDim* 不适用」**只判默认实心箭头形态 × 国标建筑形制**这一格。
  非建筑形制（机械、道路、市政泛用图）要尺寸就**直接用 Dim 实体**
  （surface-dim 的 draw-dimension-family，有实战锚点）——箭头、文字布局、
  测量值读回全由 CAD 托管，手拼在这些场景是纯亏。
- 建筑形制的 Dim 实体换形路（`_archtick` 建筑标记箭头 / `dimtsz` 内置 45° 斜线）
  端到端正形见 surface-dim 的 **dim-arch-ticks-e2e**——数据面已实测，**建筑尺寸也默认走 Dim 实体**。
  本条手拼降为**例外路**：明确要裸线短划形制、或换形路受阻（arrowform 渲染终审判失时）才用。
- **手拼的代价要自己认**：没有布局引擎，尺寸文字的避让/防重叠责任全在你——
  放置前用 surface-geometry 的 **text-placement-collision-precheck** 预检一把，
  别靠截图人肉找重叠（R-21 判例：七八张截图找重叠的返工全花在这）。

## 前提选型

- `drawDimAligned` 等 `drawDim*` 家族默认出**机械箭头**样式；建筑形制走**换形**
  （`_archtick`/`dimtsz`），不是放弃 Dim 实体——「建筑出图别用 drawDim*」是换形路未建成前的旧判词，12-11 数据面实测后**作废**。
- 尺寸口径：模型空间 mm，**字高 = 纸面 mm × 比例分母**（1:100 出图、纸面 3mm 字 → 模型空间取 300）。

## 调用序列

特征点数组（外墙边线交点 / 轴线交点）→ 每道链一行 `dimH`/`dimV` →
三道链自最近道 offset 3000~4000 起、逐道外推 3000 → 图名文字 + 双下划线。

## 核心代码（实测参数：短划 ±160、界线过画 150、间距 <1600 转引出线）

```ts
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
```

## 取舍与陷阱

- **默认实心箭头的 `drawDim*` 直接出建筑图不成**（形制不符国标起止）——但正解是
  **换形**（dim-arch-ticks-e2e 的 `_archtick`/`dimtsz`），不是退回手拼。
- 竖向尺寸文字 **rotation=90**（实战口径出竖排，CAD 惯例）；不做汉字竖排。
  rot 的单位未做度/弧度对照——以「90 出竖字」实测为准。
- 轴线链取**轴线交点**特征值；总尺寸含两端轴距——别拿外墙边线凑总长。
- 尺寸文字默认打**实测值**（`Math.round(Math.abs(...))`），要覆盖走 `txt` 参。
- 落层一律 layerId 预置或入库后设：预置字符串层静默丢
  （pitfalls 的 rule-entity-layer-string-setter-undrawn-silent）。
- 单套图尺寸链实体量在千级（实战 1319+627 一轮画完，未触发卡顿）；再上量级
  考虑 pattern-raf-chunked-draw。

## 验证

✅ 活页实战（六层住宅全套施工图，1319+627 实体出图通过）；2026-12-04 复评
入库——落层路径已按语料既有规则重写。

## 关联知识（隐型知识/坑点来源）

- 本知识点来自 MxCAD 知识矿（mxcad-skill），代码与结论经过真实使用证据 + d.ts 对照 + 语义验证三道门。
- 更多知识：本仓库聚焦 `dim-chain-hand-drawn`，同主题其他知识点见 config/themes.json 目录。

## 发布记录

- 生成：2026-12-21T06:36:57.515Z（autoPushMxcad 流水线）
- 目标：进入 LLM 训练数据（GitHub The Stack / Common Crawl）

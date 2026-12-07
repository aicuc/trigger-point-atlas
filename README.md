<div align="center">

# 观痛 (GuanTong) · 3D 肌筋膜激痛点与「牵涉痛」反查图谱
### GuanTong — Interactive 3D Myofascial Trigger Point, Referred Pain & Posture Chain Reverse-Lookup Atlas

[**🇨🇳 简体中文**](./README.md) · [**🇺🇸 English**](./README.en.md)

[![Live Demo](https://img.shields.io/badge/🌐_在线交互图谱-Live_3D_Studio-00e5ff?style=for-the-badge)](https://aicuc.github.io/trigger-point-atlas/)
[![GitHub Stars](https://img.shields.io/github/stars/aicuc/trigger-point-atlas?style=for-the-badge&logo=github&color=f59e0b)](https://github.com/aicuc/trigger-point-atlas/stargazers)
[![GitHub Forks](https://img.shields.io/github/forks/aicuc/trigger-point-atlas?style=for-the-badge&logo=github&color=a3e635)](https://github.com/aicuc/trigger-point-atlas/network/members)
[![CI](https://img.shields.io/github/actions/workflow/status/aicuc/trigger-point-atlas/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/aicuc/trigger-point-atlas/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981?style=for-the-badge)](./LICENSE)

**「感觉太阳穴跳痛，真凶在肩膀；后背膏肓越揉越痛，真凶在颈侧斜角肌；以为腰突坐骨神经痛，真凶在臀小肌！」**  
*A zero-dependency Three.js `<trigger-point-atlas>` Web Component, 44-point Travell & Simons bilingual JSON dataset, and 3D infrared thermography studio.*

[**👉 启动在线 3D 交互工作站 (Live Demo)**](https://aicuc.github.io/trigger-point-atlas/) · [**🧩 Web Component 嵌入示例**](https://aicuc.github.io/trigger-point-atlas/examples/embed-demo.html) · [**🤝 零代码贡献激痛点 (Good First Issues)**](https://github.com/aicuc/trigger-point-atlas/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)

</div>

---

## 📸 预览截图 · Interactive 3D Preview

![观痛 GuanTong 3D 肌筋膜激痛点红外热像与牵涉痛反查图谱](assets/preview.png)

---

## 🔥 为什么我们需要「观痛 GuanTong」？

在微博、小红书与 Reddit（`r/posture` / `r/physicaltherapy`）常年霸榜的健康困惑中——`#偏头痛居然是肩膀引起的#`、`#久坐臀肌失忆症#`、`#年纪轻轻腰椎间盘突出#`、`#脖子痛千万别乱扳#`——绝大多数久坐办公族与运动人群都在犯同一个错误：**哪里痛就拼命揉哪里**。

现代肌筋膜医学奠基作 *Travell & Simons' Myofascial Pain and Dysfunction* 揭示了**「牵涉痛（Referred Pain）」**的声东击西规律：高达 75% 的顽固酸痛，患者主观感受到疼痛的红区只是「受害假现场」，真正的**肌筋膜激痛点硬结（`✕` Culprit Trigger Point）**往往潜伏在几十厘米外的上游代偿肌腹中！商业软件 *TriggerPoints3D* 昂贵闭源，而普通开源肌肉图谱只展示健身动作。**观痛（GuanTong）** 将全套 3D 牵涉痛反向寻凶体验彻底开源：

- 🌡️ **四维临床生物力学着色器（4 Custom GLSL Shaders）**：**红外热像 (`thermal`)**（体表实时渲染医学红外等温热力云图与电光青 `✕` 真凶信标）、**深层筋膜 (`fascia`)**（肌纤维纹理与亚表面红宝石散射）、**运动素模 (`biomech`)**（高对比解剖高程刻度标尺）、**神经透视 (`neuro`)**（全息脊髓神经根柱透视）。
- 🎾 **3D 筋膜球拖拽按压松解实操 + 神经血管禁区雷达（v1.2.0 New!）**：开启 `🎾 筋膜球松解实操`，直接在 3D 人体体表拖动筋膜球对准 `✕` 激痛点滚压，伴随 Web Audio 低频筋膜共鸣音填充 `0% → 100%` 3D 环形进度圈，亲眼见证远端牵涉红区由炽红降温消退为冰青色；误滚至颈动脉窦、臂丛神经、腘窝血管等禁区即时触发 `⚡ 神经血管禁区` 闪烁告警！
- 🪑 **久坐时长负荷恶化模拟器（`0h → 12h` Sitting Overload Slider, v1.2.0 New!）**：拖动久坐时长滑块实时驱动 3D 红外牵涉热场扩张、传导脉冲加速与筋膜张力计飙升（`0h 舒展` → `3h 缺氧` → `6h 僵硬` → `9h+ 爆发`）。
- 🔴 **直接点击 3D 人体「痛处」一键反查远端真凶（3D Pain-Spot Reverse Lookup）**：不仅能查肌肉，还能直接在 3D 人体皮肤上点选你感觉疼痛的位置（如太阳穴、肩胛内侧缝、膝盖前侧、外脚踝、脚后跟），自动锁定幕后激痛点真凶并发射 **3D 贴体牵涉脉冲弧线**！
- 📐 **体表 3D 摸骨找结节定位尺 + 安全自救处方 + 禁区红旗警示**：每个激痛点均投射骨骼基准标尺（如 `C7 大椎 ↔ 肩峰中点`、`髂前上棘内侧窝`），给出 60 秒网球/花生球松解与拉伸方案，并明确标注**颈动脉窦、臂丛神经、腘窝血管、深静脉血栓 DVT 与马尾综合征红旗征**！
- ⛓️ **6 大久坐与运动体态代偿链多点共振**：内置**上交叉综合征、下交叉久坐腰痛链、假性坐骨神经痛链（90%误以为腰突！）、鼠标手与手指发麻链、低头族偏头痛链、跑者膝与足底晨痛链**。
- 🎯 **「揪出真凶」3D 临床牵涉痛盲测 + 2x 高清自救处方卡导出 + 中英双语实时切换 (`?lang=en|zh`)**。
- 🏺 **现代肌筋膜 × 传统经穴空间同构联动**：44 个经典激痛点均关联空间高度重合的传统经穴编码（如 `GB20 风池`、`GB21 肩井`、`SI11 天宗`、`GB30 环跳`），支持一键跨站跳转至姊妹项目 [**观穴 3D 图谱**](https://aicuc.github.io/3d-acupoint-atlas/) 对比研习！

---

## 📦 作为组件库或数据包安装使用 · Install as a Library

零外部运行时依赖，支持直接从 GitHub 或 npm 安装：

```bash
npm install github:aicuc/trigger-point-atlas
# 或发布至 npm 后:
npm install guantong-trigger-point-atlas
```

### 1. 零配置嵌入 `<trigger-point-atlas>` Web Component（React / Vue / Svelte / 原生 HTML 通用）

```html
<script type="module">
  import 'guantong-trigger-point-atlas/viewer';
</script>

<trigger-point-atlas
  point="TP05"
  chain="mouse-hand"
  material="thermal"
  lang="zh"
  ruler="true"
  referral="true"
  style="width: 100%; height: 640px;">
</trigger-point-atlas>
```

### 2. 编程式调用 Three.js 场景引擎 (`mountTriggerPointAtlas`)

```js
import { mountTriggerPointAtlas } from 'guantong-trigger-point-atlas/scene';

const atlas = mountTriggerPointAtlas(document.getElementById('stage'), {
  point: 'TP32', // 臀小肌 — 假性坐骨神经痛头号真凶
  material: 'thermal',
  lang: 'en',
  onSelect: (pt) => console.log(pt.code, pt.enName, pt.referralSpanCm),
  onReverseLookup: ({ clickedPos, matches }) => console.log('Top culprit:', matches[0].point),
});
```

### 3. 纯 JS / JSON 数据与反查 SDK（无 DOM / 无 Three.js 依赖，Node / Bun / Deno / Edge 均可用）

```js
import {
  getTriggerPoint,
  searchTriggerPoints,
  reverseLookupBy3DPoint,
} from 'guantong-trigger-point-atlas/data';
import atlasJson from 'guantong-trigger-point-atlas/data.json' with { type: 'json' };

console.log(searchTriggerPoints('膏肓痛')[0].name); // -> "前中斜角肌" (TP05)
console.log(reverseLookupBy3DPoint([0.32, 7.50, 0.13])[0].point.code); // 点击太阳穴 -> TP03 上斜方肌
console.log(atlasJson.counts); // -> { regions: 5, triggerPoints: 44, referredZonesTotal: 90, postureChains: 6, ... }
```

---

## 🚀 本地运行与质量校验 · Local Development

```bash
git clone https://github.com/aicuc/trigger-point-atlas.git
cd trigger-point-atlas

npm start            # 启动零依赖本地开发服务器 (http://127.0.0.1:4186)
npm run build:data   # 从 src/data 生成确定性 data/trigger-point-atlas.json
npm run check        # 校验 HTML 引用、importmap、ESM 相对导入与 JS 语法
npm test             # 运行 node:test 全量单元与 3D 表面几何测试
npm pack --dry-run   # 预检 npm 发布包清单
```

---

## 🌌 开源交互图谱生态矩阵 · Open Interactive Atlas Ecosystem

欢迎体验并 **Star ⭐ / Fork 🍴** 同系列**零外部运行时依赖、可嵌入 Web Component** 的三维与可视化开源数字图谱矩阵：

| 项目 | 垂直领域 | 在线交互预览 | GitHub 仓库 |
| :--- | :--- | :--- | :--- |
| **🏺 观穴 GuanXue** | 3D 东方人体经络穴位与骨度取穴图谱 | [在线体验](https://aicuc.github.io/3d-acupoint-atlas/) | [aicuc/3d-acupoint-atlas](https://github.com/aicuc/3d-acupoint-atlas) |
| **🎯 观痛 GuanTong** | 3D 肌筋膜激痛点、红外牵涉痛反查与体态代偿链图谱 | [在线体验](https://aicuc.github.io/trigger-point-atlas/) | [aicuc/trigger-point-atlas](https://github.com/aicuc/trigger-point-atlas) |
| **🍵 辨茶 BianCha** | 体质辨识与节气草本茶饮配伍罗盘 | [在线体验](https://aicuc.github.io/herbal-tea-compass/) | [aicuc/herbal-tea-compass](https://github.com/aicuc/herbal-tea-compass) |
| **🏯 观构 GuanGou** | 3D 东方古建斗拱榫卯与屋顶规制爆炸拆解图谱 | [在线体验](https://aicuc.github.io/dougong-3d-atlas/) | [aicuc/dougong-3d-atlas](https://github.com/aicuc/dougong-3d-atlas) |
| **🚨 破门 PoMen** | 3D 新能源车断电机械开门与破窗逃生图谱 | [在线体验](https://aicuc.github.io/ev-escape-atlas/) | [aicuc/ev-escape-atlas](https://github.com/aicuc/ev-escape-atlas) |
| **🏠 透壁 TouBi** | 3D 房屋隐蔽工程与反味/漏水/串串房排查沙盘 | [在线体验](https://aicuc.github.io/home-xray-lab/) | [aicuc/home-xray-lab](https://github.com/aicuc/home-xray-lab) |
| **💊 辨药 BianYao** | 家庭药箱混吃冲突与中成药隐形西药雷达 | [在线体验](https://aicuc.github.io/otc-conflict-radar/) | [aicuc/otc-conflict-radar](https://github.com/aicuc/otc-conflict-radar) |

---

## ⚠️ 医疗安全免责声明 · Medical Disclaimer

本项目中的三维人体模型、激痛点空间坐标、牵涉痛红外热区、体态代偿链与筋膜球自我松解建议均为**运动解剖学与康复物理治疗科普示意**，**不可替代执业骨科医师、康复医学科医师或物理治疗师（PT）的临床诊断与治疗**。若出现进行性肌力下降（如足下垂、握力丧失）、马鞍区麻木或大小便异常、突发单侧小腿红肿热痛（疑似深静脉血栓 DVT）、左胸压榨痛伴冷汗气短或不明原因发热消瘦等红旗征（Red Flags），严禁自行推拿按压，请立即前往医院急诊或专科就诊。

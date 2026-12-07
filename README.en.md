<div align="center">

# GuanTong (观痛) · 3D Myofascial Trigger Point & Referred Pain Atlas
### Zero-Dependency Three.js `<trigger-point-atlas>` Web Component, 44-Point Bilingual Dataset & Biomechanics Studio

[**🇨🇳 简体中文**](./README.md) · [**🇺🇸 English**](./README.en.md)

[![Live Demo](https://img.shields.io/badge/🌐_Live_3D_Studio-Open_Atlas-00e5ff?style=for-the-badge)](https://aicuc.github.io/trigger-point-atlas/?lang=en)
[![GitHub Stars](https://img.shields.io/github/stars/aicuc/trigger-point-atlas?style=for-the-badge&logo=github&color=f59e0b)](https://github.com/aicuc/trigger-point-atlas/stargazers)
[![GitHub Forks](https://img.shields.io/github/forks/aicuc/trigger-point-atlas?style=for-the-badge&logo=github&color=a3e635)](https://github.com/aicuc/trigger-point-atlas/network/members)
[![CI](https://img.shields.io/github/actions/workflow/status/aicuc/trigger-point-atlas/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/aicuc/trigger-point-atlas/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981?style=for-the-badge)](./LICENSE)

*Feel a throbbing temple headache? The culprit is in your Upper Trapezius. Inner shoulder-blade ache? Check your neck Scalenes. Sciatica-like leg pain? Check Gluteus Minimus!*

[**👉 Launch Live 3D Studio (`?lang=en`)**](https://aicuc.github.io/trigger-point-atlas/?lang=en) · [**🧩 Web Component Embed Demo**](https://aicuc.github.io/trigger-point-atlas/examples/embed-demo.html) · [**🤝 Contribute a Trigger Point**](https://github.com/aicuc/trigger-point-atlas/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)

</div>

---

## 📸 Interactive 3D Preview

![GuanTong 3D Myofascial Trigger Point & Referred Pain Infrared Thermography Atlas](assets/preview.png)

---

## ✨ Why GuanTong?

Across `r/posture`, `r/physicaltherapy`, and desk-worker wellness communities, millions of people fall into the **Referred Pain Trap**: rubbing the exact spot that hurts while the true **Myofascial Trigger Point (`✕`)** hides tens of centimeters away in an overloaded muscle. Commercial tools like *TriggerPoints3D* are expensive and closed-source, while open-source muscle viewers only list gym exercises. **GuanTong** brings clinical Travell & Simons referred-pain reverse lookup to the open web:

- 🌡️ **4 Custom GLSL Biomechanical Shaders**: Switch instantly between **Thermal IR (`thermal`)** (real-time medical infrared isotherm clouds + electric-cyan `✕` culprit beacons), **Myofascia (`fascia`)** (striated muscle-fiber directionality), **Biomech Matte (`biomech`)** (clinical sculpture with elevation grid lines), and **Neuro X-Ray (`neuro`)** (translucent shell revealing the 3D spinal cord & nerve roots).
- 🎾 **Tactile 3D Fascia-Ball Release & Forbidden-Zone Radar (v1.2.0 New!)**: Drag and scrub a 3D Lacrosse/Fascia Ball directly along the skin surface over active cyan `✕` knots—watch the 3D circular progress ring fill (`0% → 100%`) with soothing Web Audio low-frequency resonance as fiery crimson referred-pain clouds melt into calm cyan, with real-time `⚡ Forbidden Zone` alerts over carotid sinus, brachial plexus, and popliteal vessels!
- 🪑 **`0h → 12h` Sitting Overload Simulator (v1.2.0 New!)**: Drag the sitting-duration slider to dynamically intensify 3D thermal pain fields, referral impulse speed, and myofascial tension telemetry in real time.
- 🔴 **Click Where It Hurts -> Reverse-Trace the Hidden Culprit**: Click **any spot directly on the 3D skin** (or search colloquial complaints like *temple headache*, *inner scapula*, *sciatica*, *morning heel pain*) to see surface-hugging 3D impulse arcs trace straight back to the true culprit muscle!
- 📐 **On-Body 3D Bony Landmark Rulers & Safe Self-Release**: Projects anatomical palpation calipers (`C7 <-> Acromion`, `ASIS <-> Greater Trochanter`), 60-second tennis/lacrosse ball release protocols, and explicit **neurovascular forbidden-zone & medical red-flag warnings** (carotid sinus, brachial plexus, popliteal vessels, DVT, cauda equina).
- ⛓️ **6 Classic Desk & Sport Posture Compensation Chains**: *Upper Crossed Syndrome*, *Lower Crossed Sitting Back-Pain Chain*, *Pseudo-Sciatica Gluteal Chain*, *Thoracic Outlet & Mouse-Arm Tingling Chain*, *Tech-Neck Migraine Chain*, and *Runner's Knee & Morning Heel-Pain Chain*.
- 🎯 **Blind Culprit 3D Quiz (`#quizToggleBtn`) + 2x Retina Prescription Card PNG Export + Instant `EN / 中文` Toggle**.
- 📦 **Installable `<trigger-point-atlas>` Web Component & Pure-JS Data SDK**: Zero external runtime dependencies.

---

## 📦 Install & Embed in 30 Seconds

```bash
npm install github:aicuc/trigger-point-atlas
```

### 1. Drop-in `<trigger-point-atlas>` Web Component

```html
<script type="module">
  import 'guantong-trigger-point-atlas/viewer';
</script>

<trigger-point-atlas
  lang="en"
  point="TP32"
  chain="pseudo-sciatica"
  material="thermal"
  ruler="true"
  style="width: 100%; height: 640px;">
</trigger-point-atlas>
```

### 2. Programmatic Three.js Scene Engine & Pure Data SDK

```js
import { getTriggerPoint, searchTriggerPoints, reverseLookupBy3DPoint } from 'guantong-trigger-point-atlas/data';

console.log(searchTriggerPoints('plantar heel')[0]); // -> TP42 Soleus
console.log(reverseLookupBy3DPoint([0.32, 7.50, 0.13])[0].point.enName); // -> "Upper Trapezius"
```

---

## 🚀 Local Development & Verification

```bash
git clone https://github.com/aicuc/trigger-point-atlas.git
cd trigger-point-atlas

npm start            # Start zero-dependency dev server (http://127.0.0.1:4186)
npm run build:data   # Build deterministic data/trigger-point-atlas.json
npm run check        # Verify HTML asset links, importmap, ESM imports & JS syntax
npm test             # Run automated node:test unit & 3D mesh suite
```

---

## 🌌 Open Interactive Atlas Ecosystem by [@aicuc](https://github.com/aicuc)

Explore and **Star ⭐ / Fork 🍴** our sibling **zero-dependency, embeddable 3D & visual interactive atlases**:

| Project | Domain | Live Interactive Studio | Repository |
| :--- | :--- | :--- | :--- |
| **🏺 观穴 GuanXue** | 3D Oriental Acupoint, Meridian & Proportional Bone-Ruler Atlas | [Live Demo](https://aicuc.github.io/3d-acupoint-atlas/) | [aicuc/3d-acupoint-atlas](https://github.com/aicuc/3d-acupoint-atlas) |
| **🎯 观痛 GuanTong** | 3D Myofascial Trigger Point, Referred Pain & Posture Chain Atlas | [Live Demo](https://aicuc.github.io/trigger-point-atlas/?lang=en) | [aicuc/trigger-point-atlas](https://github.com/aicuc/trigger-point-atlas) |
| **🍵 辨茶 BianCha** | Constitutional Herbal Tea & Solar-Term Pairing Compass | [Live Demo](https://aicuc.github.io/herbal-tea-compass/) | [aicuc/herbal-tea-compass](https://github.com/aicuc/herbal-tea-compass) |
| **🏯 观构 GuanGou** | 3D Ancient Chinese Timber, Dougong & Joinery Exploded Atlas | [Live Demo](https://aicuc.github.io/dougong-3d-atlas/) | [aicuc/dougong-3d-atlas](https://github.com/aicuc/dougong-3d-atlas) |
| **🚨 破门 PoMen** | 3D EV Power-Loss Mechanical Door Release & Escape Atlas | [Live Demo](https://aicuc.github.io/ev-escape-atlas/) | [aicuc/ev-escape-atlas](https://github.com/aicuc/ev-escape-atlas) |
| **🏠 透壁 TouBi** | 3D Home Hidden Plumbing, Odor & Inspection X-Ray Lab | [Live Demo](https://aicuc.github.io/home-xray-lab/) | [aicuc/home-xray-lab](https://github.com/aicuc/home-xray-lab) |
| **💊 辨药 BianYao** | Household OTC Medication Overlap & Hidden Ingredient Radar | [Live Demo](https://aicuc.github.io/otc-conflict-radar/) | [aicuc/otc-conflict-radar](https://github.com/aicuc/otc-conflict-radar) |

---

## ⚠️ Medical Disclaimer

All 3D models, trigger-point coordinates, infrared referral maps, posture chains, and self-release guides in **GuanTong** are provided **strictly for biomechanics and physical-therapy education**. They do **not** constitute medical diagnosis or clinical treatment advice. Seek immediate medical evaluation for red-flag symptoms including progressive motor weakness, saddle anesthesia, bowel/bladder changes, unilateral hot swollen calf (suspected DVT), or chest pain with shortness of breath.

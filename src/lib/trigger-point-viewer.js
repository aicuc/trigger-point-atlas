/**
 * Self-contained `<trigger-point-atlas>` Web Component built on Three.js r170.
 * Zero external runtime dependencies — works in plain HTML, React, Vue, Svelte, Astro, or Next.js.
 *
 * Supported attributes:
 *   point="TP01..TP44"
 *   chain="upper-crossed|lower-crossed|pseudo-sciatica|mouse-hand|tech-migraine|runner-knee-heel"
 *   material="thermal|fascia|biomech|neuro"
 *   lang="zh|en"
 *   view="front|back|side|head|upper|hand|lumbar|legs"
 *   referral="true|false"
 *   ruler="true|false"
 *   labels="true|false"
 *   bilateral="true|false"
 *   auto-rotate="true|false"
 *   controls="true|false"
 */
import { mountTriggerPointAtlas, SHADER_MODES, CAMERA_VIEWS } from '../scene/atlas-scene.js';
import { triggerPoints, UI_TEXT, localizePoint } from '../data/index.js';

const COMPONENT_CSS = `
:host {
  display: block;
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 480px;
  background: radial-gradient(ellipse at 50% 44%, #151d2e 0%, #0b0d13 78%);
  border-radius: 14px;
  border: 1px solid rgba(0, 229, 255, 0.2);
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, "Inter", "PingFang SC", "Noto Sans SC", sans-serif;
  color: #f1f5f9;
}
.stage {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: inherit;
}
#canvas, #leaderLines, #labels, #zoneLabels, #rulerLabels {
  position: absolute;
  inset: 0;
}
#canvas canvas {
  display: block;
  width: 100%;
  height: 100%;
}
#leaderLines {
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 2;
}
#labels, #zoneLabels, #rulerLabels {
  pointer-events: none;
  z-index: 3;
}
.leader-path {
  fill: none;
  stroke: rgba(0, 229, 255, 0.65);
  stroke-width: 1.25;
}
.leader-path.selected { stroke: #00e5ff; stroke-width: 1.6; }
.leader-path.chain { stroke: #a3e635; stroke-width: 1.3; stroke-dasharray: 4 2.5; }
.leader-path.pain { stroke: #ff4d4f; stroke-width: 1.35; stroke-dasharray: 3.5 2.5; }
.leader-dot.selected { fill: #00e5ff; }
.leader-dot.chain { fill: #a3e635; }
.leader-dot.pain { fill: #ff4d4f; }
.pin-label, .zone-label {
  position: absolute;
  white-space: nowrap;
  pointer-events: auto;
  background: rgba(11, 13, 19, 0.88);
  border: 1px solid rgba(0, 229, 255, 0.45);
  backdrop-filter: blur(8px);
  border-radius: 6px;
  padding: 2px 8px;
  font-size: 11px;
  color: #e2e8f0;
  cursor: pointer;
  transform: translate(0, -50%);
}
.pin-label[data-align="left"], .zone-label[data-align="left"] {
  transform: translate(-100%, -50%);
}
.pin-label[hidden], .zone-label[hidden], .landmark-pill[hidden], .ruler-badge-pill[hidden], .hover-tip[hidden] {
  display: none;
}
.pin-label .x-glyph { color: #00e5ff; font-weight: 700; margin-right: 4px; }
.pin-label.chain { border-color: rgba(163, 230, 53, 0.58); }
.pin-label.chain .x-glyph { color: #a3e635; }
.pin-label small {
  margin-left: 5px;
  font-size: 9.5px;
  color: #00e5ff;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}
.zone-label {
  pointer-events: none;
  border-color: rgba(255, 77, 79, 0.62);
  color: #fecaca;
}
.zone-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #ff4d4f;
  box-shadow: 0 0 8px #ff4d4f;
  margin-right: 5px;
  vertical-align: middle;
}
.landmark-pill {
  position: absolute;
  transform: translate(-50%, -100%);
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 9.5px;
  font-weight: 600;
  color: #d9f99d;
  background: rgba(11, 15, 22, 0.9);
  border: 1px solid rgba(163, 230, 53, 0.55);
  white-space: nowrap;
}
.ruler-badge-pill {
  position: absolute;
  transform: translate(-50%, -50%);
  padding: 2px 8px;
  border-radius: 5px;
  font-size: 9.5px;
  font-weight: 600;
  color: #ecfccb;
  background: rgba(15, 23, 12, 0.92);
  border: 1px solid rgba(163, 230, 53, 0.65);
  white-space: nowrap;
}
.hover-tip {
  position: absolute;
  z-index: 9;
  pointer-events: none;
  transform: translate(-50%, calc(-100% - 14px));
  background: rgba(11, 13, 19, 0.95);
  border: 1px solid rgba(0, 229, 255, 0.6);
  border-radius: 8px;
  padding: 6px 10px;
  color: #f8fafc;
  font-size: 11.5px;
}
.hover-tip small {
  color: #00e5ff;
  margin-left: 5px;
  font-family: ui-monospace, monospace;
}
.hover-tip .hover-sub {
  margin-top: 2px;
  font-size: 10px;
  color: #fca5a5;
}
.mini-card {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 6;
  max-width: 280px;
  padding: 9px 12px;
  border-radius: 10px;
  background: rgba(11, 13, 19, 0.86);
  border: 1px solid rgba(0, 229, 255, 0.34);
  backdrop-filter: blur(10px);
}
.mini-card h4 {
  margin: 0;
  font-size: 13px;
  color: #00e5ff;
}
.mini-card p {
  margin: 4px 0 0;
  font-size: 11px;
  line-height: 1.42;
  color: #cbd5e1;
}
.hud-bar {
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 12px;
  z-index: 7;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}
.hud-bar[hidden], .mini-card[hidden] { display: none; }
.hud-group {
  display: inline-flex;
  gap: 4px;
  padding: 4px 6px;
  border-radius: 999px;
  background: rgba(11, 13, 19, 0.88);
  border: 1px solid rgba(0, 229, 255, 0.25);
  backdrop-filter: blur(10px);
  pointer-events: auto;
}
.hud-btn {
  border: 1px solid transparent;
  background: transparent;
  color: #94a3b8;
  border-radius: 999px;
  padding: 3px 9px;
  font-size: 11px;
  cursor: pointer;
}
.hud-btn:hover { color: #fff; background: rgba(255, 255, 255, 0.06); }
.hud-btn.active {
  color: #00e5ff;
  background: rgba(0, 229, 255, 0.14);
  border-color: rgba(0, 229, 255, 0.45);
}
`;

const BaseHTMLElement = typeof globalThis.HTMLElement === 'function' ? globalThis.HTMLElement : class {};

export class TriggerPointAtlasElement extends BaseHTMLElement {
  static get observedAttributes() {
    return [
      'point',
      'chain',
      'material',
      'lang',
      'view',
      'referral',
      'ruler',
      'labels',
      'bilateral',
      'auto-rotate',
      'controls',
    ];
  }

  constructor() {
    super();
    this._atlas = null;
    this._syncing = false;
  }

  connectedCallback() {
    if (!this.shadowRoot) {
      const root = this.attachShadow({ mode: 'open' });
      root.innerHTML = `
        <style>${COMPONENT_CSS}</style>
        <div class="stage">
          <div id="canvas"></div>
          <svg id="leaderLines" aria-hidden="true"></svg>
          <div id="labels"></div>
          <div id="zoneLabels"></div>
          <div id="rulerLabels" aria-hidden="true"></div>
          <div id="miniCard" class="mini-card">
            <h4 id="miniTitle"></h4>
            <p id="miniSub"></p>
          </div>
          <div id="hoverTip" class="hover-tip" hidden></div>
          <div id="hudBar" class="hud-bar"></div>
        </div>
      `;
    }
    if (!this._atlas) this._mount();
  }

  disconnectedCallback() {
    this._atlas?.destroy();
    this._atlas = null;
  }

  attributeChangedCallback(name, _oldVal, newVal) {
    if (!this._atlas || this._syncing) return;
    if (name === 'point' && newVal) this._atlas.selectPoint(newVal, { focus: true });
    else if (name === 'chain') this._atlas.selectChain(newVal || null, { focus: true });
    else if (name === 'material' && SHADER_MODES.includes(newVal)) this._atlas.setBodyMaterial(newVal);
    else if (name === 'lang') {
      this._atlas.setLanguage(newVal === 'en' ? 'en' : 'zh');
      this._renderHudButtons();
      this._updateMiniCard(this._atlas.getActivePoint());
    } else if (name === 'view' && CAMERA_VIEWS.includes(newVal)) this._atlas.setView(newVal);
    else if (name === 'referral') this._atlas.setShowReferral(newVal !== 'false');
    else if (name === 'ruler') this._atlas.setShowRuler(newVal !== 'false');
    else if (name === 'labels') this._atlas.setShowLabels(newVal !== 'false');
    else if (name === 'bilateral') this._atlas.setBilateral(newVal === 'true' || newVal === '');
    else if (name === 'auto-rotate') this._atlas.setAutoRotate(newVal === 'true' || newVal === '');
    else if (name === 'controls') this._syncControlsVisibility();
  }

  _getLang() {
    return this.getAttribute('lang') === 'en' ? 'en' : 'zh';
  }

  _syncControlsVisibility() {
    const hide = this.getAttribute('controls') === 'false';
    const hud = this.shadowRoot?.getElementById('hudBar');
    const card = this.shadowRoot?.getElementById('miniCard');
    if (hud) hud.hidden = hide;
    if (card) card.hidden = hide;
  }

  _renderHudButtons() {
    const hud = this.shadowRoot?.getElementById('hudBar');
    if (!hud) return;
    const t = UI_TEXT[this._getLang()];
    const curMat = this._atlas?.getState().material || this.getAttribute('material') || 'thermal';
    hud.innerHTML = `
      <div class="hud-group">
        ${SHADER_MODES.map(
          (m) =>
            `<button class="hud-btn ${m === curMat ? 'active' : ''}" data-mat="${m}" type="button">${t.shaders[m]}</button>`
        ).join('')}
      </div>
      <div class="hud-group">
        <button class="hud-btn" data-view="front" type="button">${t.views.front}</button>
        <button class="hud-btn" data-view="back" type="button">${t.views.back}</button>
        <button class="hud-btn" data-action="focus" type="button">${t.views.focus}</button>
      </div>
    `;
    hud.querySelectorAll('[data-mat]').forEach((b) => {
      b.onclick = () => this.setMaterial(b.dataset.mat);
    });
    hud.querySelectorAll('[data-view]').forEach((b) => {
      b.onclick = () => this.setView(b.dataset.view);
    });
    const focusBtn = hud.querySelector('[data-action="focus"]');
    if (focusBtn) focusBtn.onclick = () => this.focusPoint();
  }

  _updateMiniCard(pt) {
    if (!pt || !this.shadowRoot) return;
    const lp = localizePoint(pt, this._getLang());
    this.shadowRoot.getElementById('miniTitle').textContent = `✕ ${lp.displayName} (${pt.code})`;
    this.shadowRoot.getElementById('miniSub').textContent = `🔴 ${lp.displayZones
      .map((z) => z.displayLabel)
      .join(' · ')}`;
  }

  _mount() {
    const q = (id) => this.shadowRoot.getElementById(id);
    const lang = this._getLang();
    const mat = this.getAttribute('material') || 'thermal';

    this._syncControlsVisibility();
    this._atlas = mountTriggerPointAtlas(q('canvas'), {
      point: this.getAttribute('point') || 'TP05',
      chain: this.getAttribute('chain') || null,
      material: mat,
      lang,
      view: this.getAttribute('view') || null,
      showReferral: this.getAttribute('referral') !== 'false',
      showRuler: this.getAttribute('ruler') !== 'false',
      showLabels: this.getAttribute('labels') !== 'false',
      bilateral: this.getAttribute('bilateral') === 'true' || this.getAttribute('bilateral') === '',
      autoRotate: this.getAttribute('auto-rotate') === 'true' || this.getAttribute('auto-rotate') === '',
      overlays: {
        leaderSvgEl: q('leaderLines'),
        labelsEl: q('labels'),
        zoneLabelsEl: q('zoneLabels'),
        rulerLabelsEl: q('rulerLabels'),
        hoverTipEl: q('hoverTip'),
      },
      onSelect: (pt) => {
        this._syncing = true;
        this.setAttribute('point', pt.code);
        this._syncing = false;
        this._updateMiniCard(pt);
        this.dispatchEvent(new CustomEvent('pointselect', { detail: pt, bubbles: true, composed: true }));
      },
      onReverseLookup: (payload) => {
        this.dispatchEvent(new CustomEvent('reverselookup', { detail: payload, bubbles: true, composed: true }));
      },
      onMaterialChange: (mode) => {
        this.shadowRoot.querySelectorAll('[data-mat]').forEach((b) => {
          b.classList.toggle('active', b.dataset.mat === mode);
        });
      },
    });

    this._renderHudButtons();
    this._updateMiniCard(this._atlas.getActivePoint());

    this.dispatchEvent(
      new CustomEvent('ready', {
        detail: { triggerPointCount: triggerPoints.length },
        bubbles: true,
        composed: true,
      })
    );
  }

  selectPoint(code, focus = true) {
    return this._atlas?.selectPoint(code, { focus }) || null;
  }

  selectChain(chainId, focus = true) {
    return this._atlas?.selectChain(chainId, { focus }) || null;
  }

  setMaterial(mode) {
    this._atlas?.setBodyMaterial(mode);
  }

  setView(view) {
    this._atlas?.setView(view);
  }

  focusPoint() {
    this._atlas?.focusPoint();
  }
}

export function registerTriggerPointViewer(tagName = 'trigger-point-atlas') {
  if (typeof globalThis.customElements !== 'undefined' && !globalThis.customElements.get(tagName)) {
    globalThis.customElements.define(tagName, TriggerPointAtlasElement);
  }
  return tagName;
}

registerTriggerPointViewer();

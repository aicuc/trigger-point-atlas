/**
 * Standalone Studio Controller for GuanTong (观痛) v1.2.0 · Tactile Release & Posture Simulator Edition.
 */
import { mountTriggerPointAtlas, SHADER_MODES } from './scene/atlas-scene.js';
import {
  triggerPoints,
  triggerPointsByCode,
  regions,
  postureChains,
  postureChainsById,
  hotPainShortcuts,
  searchTriggerPoints,
  localizePoint,
  localizeChain,
  UI_TEXT,
} from './data/index.js';
import { exportPrescriptionCardPng } from './card-exporter.js';

// High-yield distant-referral clinical cases for Blind Culprit 3D Quiz
const QUIZ_DECK = [
  {
    code: 'TP05',
    zhCase: '肩胛骨内侧缝（膏肓区）深层酸痛，越揉后背越痛，伴拇指发麻！',
    enCase: 'Stubborn inner shoulder-blade ache that worsens when rubbed, plus thumb tingling!',
  },
  {
    code: 'TP32',
    zhCase: '臀外侧连大腿外后侧、小腿串痛到外脚踝（酷似坐骨神经痛），腰椎核磁正常！',
    enCase: 'Sciatica-like pain shooting down outer thigh & calf to ankle, yet lumbar MRI is clean!',
  },
  {
    code: 'TP10',
    zhCase: '肩膀正前方深处剧痛，反手扣内衣/摸后兜卡住刺痛！',
    enCase: 'Deep FRONT-of-shoulder pain hurting sharply when reaching behind the back!',
  },
  {
    code: 'TP42',
    zhCase: '早晨下床第一步脚后跟底心像踩钉子刺痛，揉脚底换鞋垫无效！',
    enCase: 'Piercing morning plantar heel pain unresponsive to soft heel cushions!',
  },
  {
    code: 'TP03',
    zhCase: '单侧太阳穴反复跳痛（偏头痛），耸肩盯电脑下午加重！',
    enCase: 'Throbbing unilateral temple headache worsening while typing at a high desk!',
  },
  {
    code: 'TP28',
    zhCase: '久坐起身前几步直不起腰，后腰竖条状痛，捶后腰无效！',
    enCase: 'Cannot stand straight after prolonged sitting; vertical lumbar pain—rubbing back fails!',
  },
  {
    code: 'TP35',
    zhCase: '下楼梯膝盖骨正前方刺痛，膝关节无红肿积液！',
    enCase: 'Sharp kneecap pain walking DOWN stairs with zero joint swelling!',
  },
  {
    code: 'TP24',
    zhCase: '掌心朝下握鼠标半天后，手腕掌侧与大鱼际麻痛（伪腕管）！',
    enCase: 'Palm-side wrist & thumb-pad tingling after hours on a flat mouse!',
  },
];

/**
 * Pure Web Audio API Low-Frequency Fascia-Release Resonance & Neurovascular Hazard Synthesizer.
 */
function createFasciaAudio() {
  let ctx = null;
  let lastHumAt = 0;
  let lastHazardAt = 0;

  function ensureCtx() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function playReleaseGrain(progress) {
    const nowMs = performance.now();
    if (nowMs - lastHumAt < 75) return;
    lastHumAt = nowMs;
    const ac = ensureCtx();
    if (!ac || ac.state !== 'running') return;

    const t = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    // Warm therapeutic low-frequency hum rising gently from 108 Hz -> 196 Hz
    osc.frequency.setValueAtTime(108 + progress * 88, t);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.exponentialRampToValueAtTime(0.038, t + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.14);
    osc.connect(gain).connect(ac.destination);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  function playCompleteChime() {
    const ac = ensureCtx();
    if (!ac || ac.state !== 'running') return;
    const t = ac.currentTime;
    [396, 528].forEach((freq, idx) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t + idx * 0.11);
      gain.gain.setValueAtTime(0.001, t + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.065, t + idx * 0.11 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + idx * 0.11 + 0.42);
      osc.connect(gain).connect(ac.destination);
      osc.start(t + idx * 0.11);
      osc.stop(t + idx * 0.11 + 0.44);
    });
  }

  function playDangerBlip() {
    const nowMs = performance.now();
    if (nowMs - lastHazardAt < 450) return;
    lastHazardAt = nowMs;
    const ac = ensureCtx();
    if (!ac || ac.state !== 'running') return;
    const t = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(210, t);
    osc.frequency.linearRampToValueAtTime(145, t + 0.16);
    gain.gain.setValueAtTime(0.035, t);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.18);
    osc.connect(gain).connect(ac.destination);
    osc.start(t);
    osc.stop(t + 0.19);
  }

  return { playReleaseGrain, playCompleteChime, playDangerBlip };
}

const fasciaAudio = createFasciaAudio();

const urlParams = new URLSearchParams(window.location.search);
const initialLang = urlParams.get('lang') === 'en' ? 'en' : 'zh';
const hasExplicitPoint = urlParams.has('point');
const initialPointCode = (urlParams.get('point') || 'TP03').toUpperCase();
const initialChainId = urlParams.has('chain')
  ? urlParams.get('chain')
  : hasExplicitPoint
    ? null
    : 'upper-crossed';
const initialShader = SHADER_MODES.includes(urlParams.get('shader')) ? urlParams.get('shader') : 'thermal';
const initialBallMode = urlParams.get('ball') === '1';
const initialReleaseVal = Number(urlParams.get('release')) || 0;
const initialSitHours = urlParams.has('sit') ? Math.max(0, Math.min(12, Number(urlParams.get('sit')) || 6)) : 6;

const uiState = {
  lang: initialLang,
  wideMode: false,
  ballMode: initialBallMode,
  releaseProgress: initialReleaseVal,
  sittingHours: initialSitHours,
  activeDanger: null,
  regionFilter: 'all',
  query: '',
  selectedCode: triggerPointsByCode[initialPointCode] ? initialPointCode : 'TP03',
  activeChainId: postureChainsById[initialChainId] ? initialChainId : null,
  activeHotId: null,
  quizActive: false,
  quizIdx: 0,
  quizScore: 0,
  quizStreak: 0,
  tourTimer: null,
  toastTimer: null,
};

const el = (id) => document.getElementById(id);

function showToast(msg) {
  const toast = el('appToast');
  if (!toast) return;
  toast.textContent = msg;
  toast.hidden = false;
  clearTimeout(uiState.toastTimer);
  uiState.toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 3000);
}

function syncUrlParams() {
  const url = new URL(window.location.href);
  url.searchParams.set('lang', uiState.lang);
  url.searchParams.set('point', uiState.selectedCode);
  if (uiState.activeChainId) url.searchParams.set('chain', uiState.activeChainId);
  else url.searchParams.delete('chain');
  window.history.replaceState({}, '', url);
}

let atlas = null;

atlas = mountTriggerPointAtlas(el('canvasHost'), {
  point: uiState.selectedCode,
  chain: uiState.activeChainId,
  material: initialShader,
  lang: uiState.lang,
  ballMode: uiState.ballMode,
  initialReleaseProgress: uiState.releaseProgress,
  sittingHours: uiState.sittingHours,
  showReferral: true,
  showRuler: true,
  showLabels: true,
  overlays: {
    leaderSvgEl: el('leaderLines'),
    labelsEl: el('pinLabels'),
    zoneLabelsEl: el('zoneLabels'),
    rulerLabelsEl: el('rulerLabels'),
    hoverTipEl: el('hoverTip'),
  },
  onSelect: (pt) => {
    uiState.selectedCode = pt.code;
    syncUrlParams();
    renderDossier(pt);
    renderChainCard();
    renderDirectoryList();
    if (atlas) updateTelemetry(pt);
  },
  onChainChange: (chain) => {
    uiState.activeChainId = chain ? chain.id : null;
    syncUrlParams();
    renderChainsGrid();
    renderChainCard();
  },
  onMaterialChange: (mode) => {
    document.querySelectorAll('#shaderGroup .dock-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.shader === mode);
    });
    if (atlas) updateTelemetry(atlas.getActivePoint());
  },
  onBallModeChange: (enabled) => {
    uiState.ballMode = enabled;
    syncBallHud();
  },
  onBallProgress: ({ progress, releasing, justCompleted }) => {
    uiState.releaseProgress = progress;
    if (releasing && progress < 1) {
      fasciaAudio.playReleaseGrain(progress);
    }
    if (justCompleted) {
      fasciaAudio.playCompleteChime();
    }
    syncBallHud(releasing);
    if (atlas) updateTelemetry(atlas.getActivePoint());
  },
  onDangerZone: (danger) => {
    uiState.activeDanger = danger;
    if (danger) fasciaAudio.playDangerBlip();
    renderDangerBanner();
  },
  onSittingChange: (hrs) => {
    uiState.sittingHours = hrs;
    renderSittingHud();
    if (atlas) updateTelemetry(atlas.getActivePoint());
  },
  onReverseLookup: ({ matches }) => {
    renderReverseLookupBar(matches);
  },
  onQuizAnswer: (res) => {
    handleQuizAnswer(res);
  },
});

function syncBallHud(releasing = false) {
  const t = UI_TEXT[uiState.lang];
  const btn = el('ballModeToggleBtn');
  const tryBtn = el('dossierTryBallBtn');
  const hud = el('ballStatusHud');

  btn.classList.toggle('active', uiState.ballMode);
  btn.textContent = uiState.ballMode ? t.ballModeActiveBtn : t.ballModeBtn;
  tryBtn.classList.toggle('active', uiState.ballMode);

  hud.hidden = !uiState.ballMode;
  if (!uiState.ballMode) return;

  const pct = Math.round(uiState.releaseProgress * 100);
  const circum = 94.25;
  el('ballRingArc').setAttribute('stroke-dashoffset', String((circum * (1 - uiState.releaseProgress)).toFixed(2)));
  el('ballPctText').textContent = `${pct}%`;
  hud.classList.toggle('done', pct >= 100);

  if (pct >= 100) {
    el('ballHintText').textContent = t.tactile.ballDone;
  } else if (releasing || pct > 0) {
    el('ballHintText').textContent = `${t.tactile.ballReleasing} (${pct}%)`;
  } else {
    el('ballHintText').textContent = t.tactile.ballIdleHint;
  }
}

function renderDangerBanner() {
  const banner = el('dangerAlertHud');
  if (!uiState.activeDanger || !uiState.ballMode) {
    banner.hidden = true;
    return;
  }
  const t = UI_TEXT[uiState.lang].tactile;
  const z = uiState.activeDanger.zone;
  const zName = uiState.lang === 'en' ? z.enName : z.name;
  banner.textContent = `${t.dangerPrefix}${zName}${t.dangerSuffix}`;
  banner.hidden = false;
}

function renderSittingHud() {
  const t = UI_TEXT[uiState.lang].tactile;
  const hrs = uiState.sittingHours;
  el('sittingSlider').value = String(hrs);
  el('sittingLabel').textContent = t.sitLabel;

  const stageIdx = hrs <= 2 ? 0 : hrs <= 5 ? 1 : hrs <= 8 ? 2 : 3;
  const stageText = t.sitStages[stageIdx].replace(/^\d+h\+?\s*/, '');
  const badge = el('sittingStageBadge');
  badge.textContent = `${hrs}h ${stageText}`;
  badge.className = `sit-badge ${hrs <= 3 ? 'calm' : hrs <= 7 ? 'warn' : 'flare'}`;
}

function renderStaticI18n() {
  const t = UI_TEXT[uiState.lang];
  document.documentElement.lang = uiState.lang === 'en' ? 'en' : 'zh-CN';

  el('brandTitle').textContent = t.brandTitle;
  el('brandSub').textContent = t.brandSub;
  el('wideToggleBtn').textContent = uiState.wideMode ? t.wideActiveBtn : t.wideBtn;
  el('langToggleBtn').textContent = t.langBtn;
  el('langToggleBtn').title = t.langTitle;
  el('quizToggleBtn').textContent = uiState.quizActive ? t.quizActiveBtn : t.quizBtn;
  el('tourToggleBtn').textContent = uiState.tourTimer ? t.tourActiveBtn : t.tourBtn;
  el('exportCardBtn').textContent = t.exportCardBtn;
  el('starLinkBtn').textContent = t.starBtn;
  el('contribOpenBtn').textContent = t.forkBtn;

  el('searchInput').placeholder = t.searchPlaceholder;
  el('hotLabel').textContent = t.hotLabel;
  el('chainsLabel').textContent = t.chainsLabel;
  el('clearChainBtn').textContent = t.clearChain;
  el('directoryLabel').textContent = t.directoryLabel;

  el('teleCulpritLabel').textContent = t.telemetry.culpritCode;
  el('teleSpanLabel').textContent = t.telemetry.referralSpan;
  el('teleTensionLabel').textContent = t.telemetry.tensionLoad;
  el('teleModeLabel').textContent = t.telemetry.mode;
  el('reverseMatchLabel').textContent = t.clickReverseBadge;
  el('resetKnotBtn').textContent = t.tactile.resetKnot;

  el('legPain').textContent = t.legend.painZone;
  el('legCulprit').textContent = t.legend.culprit;
  el('legArc').textContent = t.legend.arc;

  document.querySelectorAll('#shaderGroup .dock-btn').forEach((b) => {
    b.textContent = t.shaders[b.dataset.shader] || b.dataset.shader;
  });
  document.querySelectorAll('#viewGroup .dock-btn[data-view]').forEach((b) => {
    b.textContent = t.views[b.dataset.view] || b.dataset.view;
  });
  el('focusCulpritBtn').textContent = t.views.focus;
  el('toggleReferralBtn').textContent = t.toggles.referral;
  el('toggleRulerBtn').textContent = t.toggles.ruler;
  el('toggleLabelsBtn').textContent = t.toggles.labels;
  el('toggleBilateralBtn').textContent = t.toggles.bilateral;
  el('toggleRotateBtn').textContent = t.toggles.rotate;

  // Compact Right Panel
  el('dossierCulpritTag').textContent = t.dossier.culpritTag;
  el('dossierTryBallBtn').textContent = t.dossier.tryBallBtn;
  el('badgeLocLbl').textContent = t.dossier.badgeLoc;
  el('badgeRelLbl').textContent = t.dossier.badgeRel;
  el('badgeWarnLbl').textContent = t.dossier.badgeWarn;
  el('replayRulerBtn').textContent = t.dossier.replayRuler;
  el('referredTitle').textContent = t.dossier.referredTitle;
  el('symptomsTitle').textContent = t.dossier.symptomsTitle;
  el('acupointJumpText').textContent = t.dossier.acupointJump;
  el('chainBoxTitle').textContent = t.dossier.chainBoxTitle;
  el('detailsSummary').textContent = t.dossier.detailsSummary;
  el('habitTitle').textContent = t.dossier.habitTitle;
  el('rulerTitle').textContent = t.dossier.rulerTitle;
  el('releaseTitle').textContent = t.dossier.releaseTitle;
  el('redFlagTitle').textContent = t.dossier.redFlagTitle;
  el('disclaimerShort').textContent = t.disclaimerShort;

  // Quiz card
  el('quizBadge').textContent = t.quiz.badge;
  el('quizScoreLabel').textContent = t.quiz.scoreLabel;
  el('quizStreakLabel').textContent = t.quiz.streakLabel;
  el('quizRevealBtn').textContent = t.quiz.revealBtn;
  el('quizNextBtn').textContent = t.quiz.nextBtn;

  // Contributor modal
  el('contribModalTitle').textContent = t.contrib.title;
  el('contribModalSub').textContent = t.contrib.subtitle;
  el('lblMuscleZh').textContent = t.contrib.muscleZh;
  el('lblMuscleEn').textContent = t.contrib.muscleEn;
  el('lblRegion').textContent = t.contrib.region;
  el('lblCulpritPos').textContent = t.contrib.culpritPos;
  el('lblPainLabel').textContent = t.contrib.painZoneLabel;
  el('lblPainPos').textContent = t.contrib.painZonePos;
  el('lblSymptoms').textContent = t.contrib.symptoms;
  el('lblRelease').textContent = t.contrib.releaseTip;
  el('lblRedFlag').textContent = t.contrib.redFlag;
  el('copyContribJsonBtn').textContent = t.contrib.copyBtn;
  el('forkEditLink').textContent = t.contrib.forkEditBtn;
  el('openIssueLink').textContent = t.contrib.issueBtn;

  syncBallHud();
  renderSittingHud();
  renderDangerBanner();
  renderHotShortcuts();
  renderChainsGrid();
  renderRegionTabs();
  renderDirectoryList();
  renderChainCard();
  renderDossier(atlas.getActivePoint());
  updateTelemetry(atlas.getActivePoint());
  if (uiState.quizActive) renderQuizCaseText();
}

function renderHotShortcuts() {
  const wrap = el('hotShortcuts');
  wrap.innerHTML = hotPainShortcuts
    .map((h) => {
      const label = uiState.lang === 'en' ? h.enLabel : h.label;
      const active = uiState.activeHotId === h.id ? 'active' : '';
      return `<button class="hot-pill ${active}" data-hot="${h.id}" type="button">${label}</button>`;
    })
    .join('');

  wrap.querySelectorAll('[data-hot]').forEach((btn) => {
    btn.onclick = () => {
      const item = hotPainShortcuts.find((x) => x.id === btn.dataset.hot);
      if (!item) return;
      stopQuizIfActive();
      uiState.activeHotId = item.id;
      uiState.activeChainId = null;
      atlas.selectChain(null, { focus: false });
      atlas.selectPoint(item.primaryCode, { focus: true });
      renderHotShortcuts();
    };
  });
}

function renderChainsGrid() {
  const wrap = el('chainsList');
  el('clearChainBtn').hidden = !uiState.activeChainId;

  wrap.innerHTML = postureChains
    .map((c) => {
      const lc = localizeChain(c, uiState.lang);
      const shortTitle = lc.displayName
        .split('·')[0]
        .replace(/Chain$/i, '')
        .trim();
      const active = uiState.activeChainId === c.id ? 'active' : '';
      return `
        <button class="chain-btn ${active}" data-chain="${c.id}" type="button">
          <strong>${shortTitle}</strong>
          <em>${c.pointCodes.length}✕</em>
        </button>
      `;
    })
    .join('');

  wrap.querySelectorAll('[data-chain]').forEach((btn) => {
    btn.onclick = () => {
      stopQuizIfActive();
      const cid = btn.dataset.chain;
      if (uiState.activeChainId === cid) {
        uiState.activeChainId = null;
        atlas.selectChain(null);
      } else {
        uiState.activeHotId = null;
        uiState.activeChainId = cid;
        atlas.selectChain(cid, { focus: true });
      }
      renderHotShortcuts();
      renderChainsGrid();
      renderChainCard();
    };
  });
}

function renderRegionTabs() {
  const wrap = el('regionTabs');
  const t = UI_TEXT[uiState.lang];
  const tabs = [
    { id: 'all', label: t.allRegions },
    ...regions.map((r) => ({ id: r.id, label: uiState.lang === 'en' ? r.enShort : r.short })),
  ];

  wrap.innerHTML = tabs
    .map(
      (tab) =>
        `<button class="reg-tab ${uiState.regionFilter === tab.id ? 'active' : ''}" data-reg="${tab.id}" type="button">${tab.label}</button>`
    )
    .join('');

  wrap.querySelectorAll('[data-reg]').forEach((btn) => {
    btn.onclick = () => {
      uiState.regionFilter = btn.dataset.reg;
      renderRegionTabs();
      renderDirectoryList();
    };
  });
}

function renderDirectoryList() {
  const matches = searchTriggerPoints(uiState.query, { region: uiState.regionFilter });
  el('directoryCount').textContent = String(matches.length);

  if (uiState.regionFilter !== 'all' || uiState.query.trim()) {
    atlas.setVisibleCodes(matches.map((p) => p.code));
  } else {
    atlas.setVisibleCodes(null);
  }

  const listEl = el('pointsList');
  listEl.innerHTML = matches
    .map((p) => {
      const lp = localizePoint(p, uiState.lang);
      const active = p.code === uiState.selectedCode ? 'active' : '';
      return `
        <button class="pt-item ${active}" data-code="${p.code}" type="button">
          <div class="pt-title-line">
            <span class="pt-code">${p.code}</span>
            <span class="pt-name">${lp.shortDisplayName}</span>
          </div>
          <div class="pt-right-chips">
            <span class="pt-pain-chip">🔴 ${lp.painChip}</span>
            <span class="pt-span-tag">Δ${p.referralSpanCm}cm</span>
          </div>
        </button>
      `;
    })
    .join('');

  listEl.querySelectorAll('[data-code]').forEach((btn) => {
    btn.onclick = () => {
      stopQuizIfActive();
      uiState.activeHotId = null;
      renderHotShortcuts();
      atlas.selectPoint(btn.dataset.code, { focus: true });
    };
  });
}

function renderChainCard() {
  const box = el('activeChainCard');
  const detailWrap = el('detailsChainWrap');
  if (!uiState.activeChainId || !postureChainsById[uiState.activeChainId]) {
    box.hidden = true;
    detailWrap.hidden = true;
    return;
  }
  box.hidden = false;
  detailWrap.hidden = false;

  const chain = localizeChain(postureChainsById[uiState.activeChainId], uiState.lang);
  el('chainHotTag').textContent = chain.displayHotTag;
  el('chainCardName').textContent = chain.displayName.split('·')[0].trim();
  el('chainCardMechanism').textContent = chain.displayMechanism;
  el('chainCardOrder').textContent = chain.displayReleaseOrder;

  const pillsWrap = el('chainStepPills');
  pillsWrap.innerHTML = chain.pointCodes
    .map((code, idx) => {
      const pt = localizePoint(triggerPointsByCode[code], uiState.lang);
      if (!pt) return '';
      const active = code === uiState.selectedCode ? 'active' : '';
      const arrow = idx < chain.pointCodes.length - 1 ? '<span class="chain-arrow">➔</span>' : '';
      return `<button class="chain-step-pill ${active}" data-chain-pt="${code}" type="button">${idx + 1} ${pt.shortDisplayName}</button>${arrow}`;
    })
    .join('');

  pillsWrap.querySelectorAll('[data-chain-pt]').forEach((btn) => {
    btn.onclick = () => {
      atlas.selectPoint(btn.dataset.chainPt, { focus: true });
    };
  });
}

function renderDossier(pt) {
  if (!pt) return;
  const lp = localizePoint(pt, uiState.lang);

  el('dossierRegionBadge').textContent = lp.displayRegion;
  el('dossierCode').textContent = pt.code;
  el('dossierName').textContent = lp.shortDisplayName;
  el('dossierLatin').textContent = uiState.lang === 'en' ? pt.latin : pt.enName;

  el('dossierSpanText').textContent =
    uiState.lang === 'en'
      ? `Δ ${pt.referralSpanCm} cm · ${pt.isDistantReferral ? 'DISTANT' : 'LOCAL'}`
      : `跨度 Δ ${pt.referralSpanCm} cm · ${pt.isDistantReferral ? '远端真凶' : '邻近'}`;
  el('dossierSpanFill').style.width = `${Math.min(100, Math.max(18, pt.referralSpanCm * 2.1))}%`;

  // 3 Crisp Visual Action Badges
  el('badgeLocVal').textContent = lp.rulerChip;
  el('badgeRelVal').textContent = lp.releaseChip;
  el('badgeWarnVal').textContent = lp.warnChip;

  // Compact chips instead of bullets/paragraphs
  el('dossierZonesChips').innerHTML = lp.displayZones
    .map((z) => `<span class="zone-chip">🔴 ${z.displayLabel}</span>`)
    .join('');

  el('dossierSymptoms').innerHTML = lp.displaySymptoms
    .map((s) => `<span class="symptom-chip">${s}</span>`)
    .join('');

  // Collapsible clinical details drawer content
  el('dossierHabit').textContent = lp.displayHabit;
  el('dossierRulerTip').textContent = lp.displayRuler.displayTip;
  el('dossierRelease').textContent = lp.displayRelease;
  el('dossierRedFlag').textContent = lp.displayRedFlag;

  const acuSec = el('acupointCrossSection');
  if (pt.relatedAcupoint) {
    acuSec.hidden = false;
    el('dossierAcupointCode').textContent = `🏺 ${pt.relatedAcupoint.code} · ${pt.relatedAcupoint.name}`;
    el('dossierAcupointLink').href = pt.relatedAcupoint.url;
  } else {
    acuSec.hidden = true;
  }
}

function updateTelemetry(pt) {
  if (!pt) return;
  const st = atlas.getState();
  const modeLabels = {
    thermal: 'THERMAL IR',
    fascia: 'MYOFASCIA',
    biomech: 'BIOMECH',
    neuro: 'NEURO X-RAY',
  };
  const lp = localizePoint(pt, uiState.lang);
  el('teleCulpritVal').textContent = `${pt.code} · ${lp.shortDisplayName}`;
  el('teleSpanVal').textContent = `≈ ${pt.referralSpanCm} cm`;

  // Live Muscle Tension Load % combining sitting duration (0..12h) and fascia-ball release (0..100%)
  const baseTension = 22 + Math.round((uiState.sittingHours / 12) * 76);
  const effectiveTension = Math.max(8, Math.round(baseTension * (1 - uiState.releaseProgress * 0.84)));
  const tEl = el('teleTensionVal');
  tEl.textContent = `${effectiveTension}%`;
  tEl.className = `tele-v ${effectiveTension <= 34 ? 'lime' : effectiveTension <= 72 ? 'coral' : 'coral'}`;
  const fill = el('teleTensionFill');
  fill.style.width = `${effectiveTension}%`;
  fill.style.background =
    uiState.releaseProgress >= 0.99
      ? 'linear-gradient(90deg, #00e5ff, #a3e635)'
      : 'linear-gradient(90deg, #a3e635, #ff7a45, #ff4d4f)';

  el('teleModeVal').textContent = modeLabels[st.material] || st.material.toUpperCase();
}

function renderReverseLookupBar(matches) {
  const bar = el('reverseMatchBar');
  const pills = el('reverseMatchPills');
  if (!matches || matches.length === 0) {
    bar.hidden = true;
    return;
  }
  bar.hidden = false;
  pills.innerHTML = matches
    .map((m, idx) => {
      const lp = localizePoint(m.point, uiState.lang);
      return `<button class="rev-pill ${idx === 0 ? 'active' : ''}" data-rev="${m.point.code}" type="button">#${idx + 1} ✕ ${lp.shortDisplayName}</button>`;
    })
    .join('');

  pills.querySelectorAll('[data-rev]').forEach((btn) => {
    btn.onclick = () => {
      pills.querySelectorAll('.rev-pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      atlas.selectPoint(btn.dataset.rev, { focus: true, keepProbe: true });
    };
  });
}

/* ---------------- Blind Culprit 3D Quiz ---------------- */
function renderQuizCaseText() {
  const t = UI_TEXT[uiState.lang].quiz;
  const item = QUIZ_DECK[uiState.quizIdx % QUIZ_DECK.length];
  el('quizCasePrompt').textContent = `${t.promptPrefix}${uiState.lang === 'en' ? item.enCase : item.zhCase}`;
  el('quizInstruction').textContent = t.instruction;
  el('quizScoreVal').textContent = String(uiState.quizScore);
  el('quizStreakVal').textContent = String(uiState.quizStreak);
}

function launchQuizRound() {
  const item = QUIZ_DECK[uiState.quizIdx % QUIZ_DECK.length];
  el('quizFeedbackBox').hidden = true;
  el('quizRevealBtn').disabled = false;
  renderQuizCaseText();
  atlas.startQuizCase(item.code);
}

function handleQuizAnswer(res) {
  const t = UI_TEXT[uiState.lang].quiz;
  uiState.quizScore += res.pointsAwarded;
  if (res.grade === 'perfect' || res.grade === 'close') {
    uiState.quizStreak += 1;
  } else {
    uiState.quizStreak = 0;
  }
  el('quizScoreVal').textContent = String(uiState.quizScore);
  el('quizStreakVal').textContent = String(uiState.quizStreak);
  el('quizRevealBtn').disabled = true;

  const lp = localizePoint(res.point, uiState.lang);
  const msgMap = {
    perfect: t.hitPerfect,
    close: t.hitClose,
    trap: t.hitFellForTrap,
    miss: t.hitMiss,
  };
  const fb = el('quizFeedbackBox');
  fb.hidden = false;
  fb.innerHTML = `<strong>${msgMap[res.grade]}</strong><br/><span>✕ ${lp.shortDisplayName} (${res.point.code}) · ${t.distanceUnit} ≈ ${res.errorCm} cm (+${res.pointsAwarded})</span>`;
}

function stopQuizIfActive() {
  if (!uiState.quizActive) return;
  uiState.quizActive = false;
  el('quizHudCard').hidden = true;
  el('quizToggleBtn').classList.remove('active');
  el('quizToggleBtn').textContent = UI_TEXT[uiState.lang].quizBtn;
  atlas.stopQuiz();
}

/* ---------------- Auto Tour ---------------- */
function toggleAutoTour() {
  const t = UI_TEXT[uiState.lang];
  if (uiState.tourTimer) {
    clearInterval(uiState.tourTimer);
    uiState.tourTimer = null;
    el('tourToggleBtn').textContent = t.tourBtn;
    return;
  }
  stopQuizIfActive();

  const stepTour = () => {
    const sequence = uiState.activeChainId
      ? postureChainsById[uiState.activeChainId]?.pointCodes || []
      : ['TP05', 'TP03', 'TP10', 'TP14', 'TP28', 'TP32', 'TP35', 'TP42'];
    const curIdx = sequence.indexOf(uiState.selectedCode);
    const nextCode = sequence[(curIdx + 1) % sequence.length];
    atlas.selectPoint(nextCode, { focus: true });
  };

  stepTour();
  uiState.tourTimer = setInterval(stepTour, 4000);
  el('tourToggleBtn').textContent = t.tourActiveBtn;
}

/* ---------------- Zero-Code Contributor Wizard ---------------- */
function parseCoordInput(str, fallback) {
  const nums = String(str || '')
    .split(/[,\s]+/)
    .map(Number)
    .filter((n) => Number.isFinite(n));
  return nums.length >= 3 ? [nums[0], nums[1], nums[2]] : fallback;
}

function buildContribJsonObject() {
  const zhName = el('inMuscleZh').value.trim() || '示例肌群';
  const enRaw = el('inMuscleEn').value.trim() || 'Example Muscle';
  const reg = el('inRegion').value;
  const pos = parseCoordInput(el('inCulpritPos').value, [0.5, 6.1, 0.12]);
  const zLabel = el('inPainLabel').value.trim() || '远端牵涉痛区';
  const zPos = parseCoordInput(el('inPainPos').value, [0.8, 5.4, 0.1]);
  const syms = el('inSymptoms')
    .value.split(/[,，]/)
    .map((s) => s.trim())
    .filter(Boolean);
  const release = el('inRelease').value.trim();
  const redFlag = el('inRedFlag').value.trim();

  return {
    code: `TP${triggerPoints.length + 1}`,
    name: zhName,
    enName: enRaw,
    latin: enRaw,
    region: reg,
    pos,
    bilateral: true,
    referredZones: [{ label: zLabel, enLabel: zLabel, pos: zPos, radius: 0.24 }],
    symptoms: syms.length ? syms : [zLabel],
    enSymptoms: syms.length ? syms : [zLabel],
    selfRelease: release,
    enSelfRelease: release,
    redFlag,
    enRedFlag: redFlag,
  };
}

function refreshContribPreview() {
  const obj = buildContribJsonObject();
  const jsonStr = JSON.stringify(obj, null, 2);
  el('contribJsonPreview').textContent = jsonStr;

  const isLower = obj.region === 'lumbar-pelvis' || obj.region === 'lower-limb';
  const targetFile = isLower ? 'src/data/trigger-points-lower.js' : 'src/data/trigger-points-upper.js';
  el('forkEditLink').href = `https://github.com/aicuc/trigger-point-atlas/edit/main/${targetFile}`;

  const issueTitle = encodeURIComponent(`[Trigger Point Contribution] ${obj.name} (${obj.enName})`);
  const issueBody = encodeURIComponent(
    `### Proposed Myofascial Trigger Point Entry\n\nTarget file: \`${targetFile}\`\n\n\`\`\`json\n${jsonStr}\n\`\`\`\n`
  );
  el('openIssueLink').href = `https://github.com/aicuc/trigger-point-atlas/issues/new?title=${issueTitle}&body=${issueBody}`;
}

/* ---------------- Bind UI Controls ---------------- */
el('wideToggleBtn').onclick = () => {
  uiState.wideMode = !uiState.wideMode;
  el('workspaceGrid').classList.toggle('wide-mode', uiState.wideMode);
  el('wideToggleBtn').classList.toggle('active', uiState.wideMode);
  el('wideToggleBtn').textContent = uiState.wideMode
    ? UI_TEXT[uiState.lang].wideActiveBtn
    : UI_TEXT[uiState.lang].wideBtn;
};

el('ballModeToggleBtn').onclick = () => {
  stopQuizIfActive();
  atlas.setBallMode(!uiState.ballMode);
};

el('dossierTryBallBtn').onclick = () => {
  stopQuizIfActive();
  atlas.setBallMode(true);
  atlas.focusPoint();
};

el('resetKnotBtn').onclick = () => {
  atlas.resetBallRelease();
};

el('sittingSlider').addEventListener('input', (e) => {
  atlas.setSittingHours(Number(e.target.value));
});

el('langToggleBtn').onclick = () => {
  uiState.lang = uiState.lang === 'en' ? 'zh' : 'en';
  atlas.setLanguage(uiState.lang);
  syncUrlParams();
  renderStaticI18n();
};

el('quizToggleBtn').onclick = () => {
  if (uiState.quizActive) {
    stopQuizIfActive();
  } else {
    if (uiState.tourTimer) toggleAutoTour();
    if (uiState.ballMode) atlas.setBallMode(false);
    uiState.quizActive = true;
    el('reverseMatchBar').hidden = true;
    el('quizHudCard').hidden = false;
    el('quizToggleBtn').classList.add('active');
    el('quizToggleBtn').textContent = UI_TEXT[uiState.lang].quizActiveBtn;
    launchQuizRound();
  }
};

el('quizRevealBtn').onclick = () => {
  const pt = atlas.revealQuizAnswer();
  if (pt) {
    el('quizRevealBtn').disabled = true;
    const lp = localizePoint(pt, uiState.lang);
    const fb = el('quizFeedbackBox');
    fb.hidden = false;
    fb.innerHTML = `<strong>✕ ${lp.shortDisplayName} (${pt.code})</strong> · <span>${lp.rulerChip}</span>`;
  }
};

el('quizNextBtn').onclick = () => {
  uiState.quizIdx = (uiState.quizIdx + 1) % QUIZ_DECK.length;
  launchQuizRound();
};

el('tourToggleBtn').onclick = () => toggleAutoTour();

el('exportCardBtn').onclick = async () => {
  const pt = atlas.getActivePoint();
  const snap = atlas.captureSnapshotDataUrl();
  const ok = await exportPrescriptionCardPng({
    point: pt,
    lang: uiState.lang,
    snapshotDataUrl: snap,
  });
  if (ok) showToast(UI_TEXT[uiState.lang].cardExport.toastSuccess);
};

el('searchInput').addEventListener('input', (e) => {
  uiState.query = e.target.value;
  el('clearSearchBtn').hidden = !uiState.query;
  renderDirectoryList();
});

el('clearSearchBtn').onclick = () => {
  uiState.query = '';
  el('searchInput').value = '';
  el('clearSearchBtn').hidden = true;
  renderDirectoryList();
};

el('clearChainBtn').onclick = () => {
  uiState.activeChainId = null;
  atlas.selectChain(null);
  renderChainsGrid();
  renderChainCard();
};

el('closeReverseBarBtn').onclick = () => {
  el('reverseMatchBar').hidden = true;
};

document.querySelectorAll('#shaderGroup .dock-btn').forEach((btn) => {
  btn.onclick = () => atlas.setBodyMaterial(btn.dataset.shader);
});

document.querySelectorAll('#viewGroup .dock-btn[data-view]').forEach((btn) => {
  btn.onclick = () => atlas.setView(btn.dataset.view);
});

el('focusCulpritBtn').onclick = () => atlas.focusPoint();
el('replayRulerBtn').onclick = () => atlas.replayRuler();

el('toggleReferralBtn').onclick = (e) => {
  const next = !e.currentTarget.classList.contains('active');
  e.currentTarget.classList.toggle('active', next);
  atlas.setShowReferral(next);
};

el('toggleRulerBtn').onclick = (e) => {
  const next = !e.currentTarget.classList.contains('active');
  e.currentTarget.classList.toggle('active', next);
  atlas.setShowRuler(next);
};

el('toggleLabelsBtn').onclick = (e) => {
  const next = !e.currentTarget.classList.contains('active');
  e.currentTarget.classList.toggle('active', next);
  atlas.setShowLabels(next);
};

el('toggleBilateralBtn').onclick = (e) => {
  const next = !e.currentTarget.classList.contains('active');
  e.currentTarget.classList.toggle('active', next);
  atlas.setBilateral(next);
};

el('toggleRotateBtn').onclick = (e) => {
  const next = !e.currentTarget.classList.contains('active');
  e.currentTarget.classList.toggle('active', next);
  atlas.setAutoRotate(next);
};

// Contributor Modal events
el('contribOpenBtn').onclick = () => {
  refreshContribPreview();
  el('contribModal').hidden = false;
};

el('contribCloseBtn').onclick = () => {
  el('contribModal').hidden = true;
};

el('contribModal').addEventListener('click', (e) => {
  if (e.target === el('contribModal')) el('contribModal').hidden = true;
});

['inMuscleZh', 'inMuscleEn', 'inRegion', 'inCulpritPos', 'inPainLabel', 'inPainPos', 'inSymptoms', 'inRelease', 'inRedFlag'].forEach(
  (id) => {
    el(id).addEventListener('input', refreshContribPreview);
    el(id).addEventListener('change', refreshContribPreview);
  }
);

el('copyContribJsonBtn').onclick = async () => {
  const text = el('contribJsonPreview').textContent;
  await navigator.clipboard?.writeText(text);
  showToast(UI_TEXT[uiState.lang].contrib.copied);
};

// Initial render
renderStaticI18n();

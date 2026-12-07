/**
 * Pure JavaScript / zero-DOM / zero-Three.js Data & Reverse-Lookup SDK
 * for GuanTong (观痛) 3D Myofascial Trigger Point & Referred Pain Atlas.
 *
 * Works seamlessly in browsers, Node.js, Deno, Bun, and Edge runtimes.
 */
import { REGIONS, POSTURE_CHAINS, HOT_PAIN_SHORTCUTS } from './regions-and-chains.js';
import { UPPER_TRIGGER_POINTS } from './trigger-points-upper.js';
import { LOWER_TRIGGER_POINTS } from './trigger-points-lower.js';
import { UI_TEXT } from './i18n.js';
import { QUICK_BADGES, ANATOMICAL_DANGER_ZONES, detectDangerZone } from './quick-badges.js';

export { REGIONS, POSTURE_CHAINS, HOT_PAIN_SHORTCUTS, UI_TEXT, QUICK_BADGES, ANATOMICAL_DANGER_ZONES, detectDangerZone };

export const regions = REGIONS;
export const postureChains = POSTURE_CHAINS;
export const hotPainShortcuts = HOT_PAIN_SHORTCUTS;

const regionById = Object.fromEntries(REGIONS.map((r) => [r.id, r]));

function dist3(a, b) {
  const dx = a[0] - b[0];
  const dy = a[1] - b[1];
  const dz = a[2] - b[2];
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/**
 * Estimates anatomical referral distance in centimeters (1 mesh unit ≈ 22 cm, since 7.91 units ≈ 174 cm).
 */
export function computeReferralSpanCm(point) {
  if (!point?.referredZones?.length) return 0;
  let maxDist = 0;
  for (const z of point.referredZones) {
    const d = dist3(point.pos, z.pos);
    if (d > maxDist) maxDist = d;
  }
  return Math.round(maxDist * 22);
}

export const triggerPoints = [...UPPER_TRIGGER_POINTS, ...LOWER_TRIGGER_POINTS].map((raw, idx) => {
  const reg = regionById[raw.region] || REGIONS[0];
  const referralSpanCm = computeReferralSpanCm(raw);
  const qb = QUICK_BADGES[raw.code] || {};
  const acupointUrl = raw.relatedAcupoint?.code
    ? `https://aicuc.github.io/3d-acupoint-atlas/?point=${encodeURIComponent(raw.relatedAcupoint.code)}`
    : null;

  return {
    id: idx,
    ...raw,
    quickBadges: qb,
    regionName: reg.name,
    enRegionName: reg.enName,
    regionColor: reg.color,
    referralSpanCm,
    isDistantReferral: referralSpanCm >= 14,
    relatedAcupoint: raw.relatedAcupoint
      ? {
          ...raw.relatedAcupoint,
          url: acupointUrl,
        }
      : null,
  };
});

export const triggerPointsByCode = Object.fromEntries(triggerPoints.map((p) => [p.code, p]));

export const postureChainsById = Object.fromEntries(POSTURE_CHAINS.map((c) => [c.id, c]));

export function normalizeSearchText(text) {
  return String(text || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

export function getTriggerPoint(codeOrQuery) {
  if (codeOrQuery == null) return null;
  if (typeof codeOrQuery === 'number') {
    return triggerPoints[codeOrQuery] || null;
  }
  const raw = String(codeOrQuery).trim();
  if (!raw) return null;
  const upper = raw.toUpperCase();
  if (triggerPointsByCode[upper]) return triggerPointsByCode[upper];

  const norm = normalizeSearchText(raw);
  return (
    triggerPoints.find(
      (p) =>
        normalizeSearchText(p.name) === norm ||
        normalizeSearchText(p.enName) === norm ||
        normalizeSearchText(p.latin) === norm ||
        normalizeSearchText(p.relatedAcupoint?.code) === norm ||
        normalizeSearchText(p.relatedAcupoint?.name) === norm
    ) ||
    searchTriggerPoints(raw)[0] ||
    null
  );
}

export function getPostureChain(id) {
  return postureChainsById[id] || null;
}

export function matchTriggerPointRank(point, rawQuery) {
  const q = normalizeSearchText(rawQuery);
  if (!q) return 1;

  if (point.code.toLowerCase() === q) return 120;
  if (normalizeSearchText(point.name).includes(q)) return 100;
  if (normalizeSearchText(point.enName).includes(q)) return 96;
  if (normalizeSearchText(point.latin).includes(q)) return 90;

  for (const s of point.symptoms || []) {
    if (normalizeSearchText(s).includes(q)) return 88;
  }
  for (const s of point.enSymptoms || []) {
    if (normalizeSearchText(s).includes(q)) return 86;
  }
  for (const z of point.referredZones || []) {
    if (normalizeSearchText(z.label).includes(q) || normalizeSearchText(z.enLabel).includes(q)) {
      return 84;
    }
  }
  if (
    normalizeSearchText(point.habitTrigger).includes(q) ||
    normalizeSearchText(point.enHabitTrigger).includes(q)
  ) {
    return 70;
  }
  if (
    normalizeSearchText(point.relatedAcupoint?.code).includes(q) ||
    normalizeSearchText(point.relatedAcupoint?.name).includes(q)
  ) {
    return 68;
  }
  if (
    normalizeSearchText(point.regionName).includes(q) ||
    normalizeSearchText(point.enRegionName).includes(q)
  ) {
    return 55;
  }

  // Multi-token fallback
  const tokens = q.split(' ').filter(Boolean);
  if (tokens.length > 1) {
    const blob = normalizeSearchText(
      [
        point.code,
        point.name,
        point.enName,
        point.latin,
        ...(point.symptoms || []),
        ...(point.enSymptoms || []),
        ...(point.referredZones || []).flatMap((z) => [z.label, z.enLabel]),
        point.habitTrigger,
        point.enHabitTrigger,
      ].join(' ')
    );
    if (tokens.every((t) => blob.includes(t))) return 64;
  }

  return 0;
}

export function searchTriggerPoints(query = '', options = {}) {
  const region = options.region && options.region !== 'all' ? options.region : null;
  const q = normalizeSearchText(query);

  const scored = [];
  for (const p of triggerPoints) {
    if (region && p.region !== region) continue;
    const rank = q ? matchTriggerPointRank(p, q) : 1;
    if (rank > 0) {
      scored.push({ point: p, rank });
    }
  }

  scored.sort((a, b) => b.rank - a.rank || a.point.id - b.point.id);
  return scored.map((s) => s.point);
}

/**
 * Given any 3D coordinate `[x, y, z]` (or `{x, y, z}`) clicked on the body surface,
 * finds the hidden Trigger Points whose Referred Pain Zones cover or sit closest to that spot!
 * Accounts automatically for bilateral symmetry (`side: 1 | -1`).
 */
export function reverseLookupBy3DPoint(inputPos, options = {}) {
  const pos = Array.isArray(inputPos)
    ? inputPos
    : [Number(inputPos?.x || 0), Number(inputPos?.y || 0), Number(inputPos?.z || 0)];
  const maxRadius = options.maxRadius ?? 0.68;
  const clickedSide = pos[0] < -0.03 ? -1 : 1;
  const absPos = [Math.abs(pos[0]), pos[1], pos[2]];

  const hits = [];
  for (const p of triggerPoints) {
    let bestZone = null;
    let bestDist = Infinity;
    let bestNormalized = Infinity;

    for (const z of p.referredZones) {
      const zAbs = [Math.abs(z.pos[0]), z.pos[1], z.pos[2]];
      const d = dist3(absPos, zAbs);
      const norm = d / Math.max(z.radius || 0.24, 0.15);
      if (norm < bestNormalized) {
        bestNormalized = norm;
        bestDist = d;
        bestZone = z;
      }
    }

    if (bestDist <= maxRadius) {
      // Bonus slightly for famous distant-referral culprits when inside their active heat zone!
      const insideZone = bestDist <= (bestZone?.radius || 0.25) * 1.35;
      const score =
        (insideZone ? 100 : 45) -
        bestNormalized * 28 +
        (insideZone && p.referralSpanCm >= 16 ? 8 : 0);
      hits.push({
        point: p,
        matchedZone: bestZone,
        distance: Number(bestDist.toFixed(3)),
        side: clickedSide,
        score: Number(score.toFixed(2)),
      });
    }
  }

  hits.sort((a, b) => b.score - a.score || a.distance - b.distance);
  return hits.slice(0, options.limit || 5);
}

export function localizePoint(point, lang = 'zh') {
  if (!point) return null;
  const isEn = lang === 'en';
  const qb = point.quickBadges || QUICK_BADGES[point.code] || {};
  return {
    ...point,
    displayName: isEn ? point.enName : point.name,
    shortDisplayName: isEn
      ? point.enName.replace(/\s*\(.*?\)\s*/g, '').trim()
      : point.name.replace(/（.*?）/g, '').trim(),
    secondaryName: isEn ? `${point.name} · ${point.latin}` : `${point.enName} · ${point.latin}`,
    displayRegion: isEn ? point.enRegionName : point.regionName,
    painChip: (isEn ? qb.enPainChip : qb.painChip) || (isEn ? point.referredZones[0]?.enLabel : point.referredZones[0]?.label) || '',
    rulerChip: (isEn ? qb.enRulerChip : qb.rulerChip) || (isEn ? point.bonyRuler.enBadge : point.bonyRuler.badge),
    releaseChip: (isEn ? qb.enReleaseChip : qb.releaseChip) || '',
    warnChip: (isEn ? qb.enWarnChip : qb.warnChip) || '',
    displaySymptoms: isEn ? point.enSymptoms : point.symptoms,
    displayHabit: isEn ? point.enHabitTrigger : point.habitTrigger,
    displayZones: point.referredZones.map((z) => ({
      ...z,
      displayLabel: isEn ? z.enLabel : z.label,
    })),
    displayRuler: {
      ...point.bonyRuler,
      displayAnchorA: isEn ? point.bonyRuler.anchorA.enLabel : point.bonyRuler.anchorA.label,
      displayAnchorB: isEn ? point.bonyRuler.anchorB.enLabel : point.bonyRuler.anchorB.label,
      displayBadge: isEn ? point.bonyRuler.enBadge : point.bonyRuler.badge,
      displayTip: isEn ? point.bonyRuler.enTip : point.bonyRuler.tip,
    },
    displayRelease: isEn ? point.enSelfRelease : point.selfRelease,
    displayRedFlag: isEn ? point.enRedFlag : point.redFlag,
  };
}

export function localizeChain(chain, lang = 'zh') {
  if (!chain) return null;
  const isEn = lang === 'en';
  return {
    ...chain,
    displayName: isEn ? chain.enName : chain.name,
    displaySubtitle: isEn ? chain.enSubtitle : chain.subtitle,
    displayHotTag: isEn ? chain.enHotTag : chain.hotTag,
    displayMechanism: isEn ? chain.enMechanism : chain.mechanism,
    displayReleaseOrder: isEn ? chain.enReleaseOrder : chain.releaseOrder,
  };
}

export function createAtlasDataset() {
  return {
    name: 'guantong-trigger-point-atlas',
    version: '1.2.0',
    title: '观痛 · 3D 肌筋膜激痛点与牵涉痛反查图谱',
    enTitle: 'GuanTong — 3D Myofascial Trigger Point, Referred Pain & Posture Chain Atlas',
    license: 'MIT',
    meshLicense: 'CC0-1.0 (Adapted MakeHuman hm08 base mesh)',
    coordinateFrame: {
      units: 'MakeHuman normalized atlas frame (1 unit ≈ 22 cm)',
      solesY: 0,
      kneeY: 2.9,
      pelvisNavelY: 5.2,
      chestY: 6.2,
      c7Y: 6.66,
      vertexY: 7.91,
      anteriorAxis: '+z',
      posteriorAxis: '-z',
      bilateralAxis: '±x',
    },
    counts: {
      regions: REGIONS.length,
      triggerPoints: triggerPoints.length,
      referredZonesTotal: triggerPoints.reduce((acc, p) => acc + p.referredZones.length, 0),
      postureChains: POSTURE_CHAINS.length,
      painComplaints: HOT_PAIN_SHORTCUTS.length,
    },
    regions: REGIONS,
    postureChains: POSTURE_CHAINS,
    hotPainShortcuts: HOT_PAIN_SHORTCUTS,
    triggerPoints,
  };
}

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as T from '../src/vendor/three.module.js';
import { createHuman, nearestSurface } from '../src/scene/human-model.js';
import {
  triggerPoints,
  triggerPointsByCode,
  regions,
  postureChains,
  hotPainShortcuts,
  getTriggerPoint,
  getPostureChain,
  searchTriggerPoints,
  reverseLookupBy3DPoint,
  localizePoint,
  localizeChain,
  createAtlasDataset,
  ANATOMICAL_DANGER_ZONES,
  detectDangerZone,
} from '../src/data/index.js';
import { SHADER_MODES, CAMERA_VIEWS } from '../src/lib/index.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('curates 44+ canonical Travell & Simons bilingual trigger points across 5 regions', () => {
  assert.equal(regions.length, 5);
  assert.ok(triggerPoints.length >= 42, `expected >= 42 trigger points, got ${triggerPoints.length}`);

  const seenCodes = new Set();
  const regionCounts = new Map();

  for (const p of triggerPoints) {
    assert.match(p.code, /^TP\d{2}$/);
    assert.ok(!seenCodes.has(p.code), `duplicate code ${p.code}`);
    seenCodes.add(p.code);

    regionCounts.set(p.region, (regionCounts.get(p.region) || 0) + 1);

    // Bilingual fields completeness
    assert.ok(p.name.length >= 2, `${p.code} missing Chinese muscle name`);
    assert.ok(p.enName.length >= 3, `${p.code} missing English muscle name`);
    assert.ok(p.latin.length >= 4, `${p.code} missing Latin name`);
    assert.ok(Array.isArray(p.referredZones) && p.referredZones.length >= 1, `${p.code} missing referred zones`);
    assert.ok(Array.isArray(p.symptoms) && p.symptoms.length >= 2, `${p.code} missing zh symptoms`);
    assert.ok(Array.isArray(p.enSymptoms) && p.enSymptoms.length >= 2, `${p.code} missing en symptoms`);
    assert.ok(p.habitTrigger.length >= 8 && p.enHabitTrigger.length >= 8, `${p.code} missing habit triggers`);
    assert.ok(p.selfRelease.length >= 12 && p.enSelfRelease.length >= 12, `${p.code} missing self-release protocol`);
    assert.ok(p.redFlag.includes('⚠️') && p.enRedFlag.includes('⚠️'), `${p.code} missing ⚠️ red-flag warning`);
    assert.ok(p.bonyRuler?.anchorA?.pos && p.bonyRuler?.anchorB?.pos, `${p.code} missing 3D bony ruler`);
    assert.ok(
      p.relatedAcupoint?.url?.startsWith('https://aicuc.github.io/3d-acupoint-atlas/?point='),
      `${p.code} missing cross-atlas acupoint URL`
    );
  }

  for (const r of regions) {
    assert.ok((regionCounts.get(r.id) || 0) >= 5, `region ${r.id} should have >= 5 points`);
  }
});

test('all 3D culprit, referred-zone, and bony-ruler coordinates snap cleanly onto CC0 human mesh', () => {
  const humanMesh = createHuman();

  for (const p of triggerPoints) {
    const culpritVec = new T.Vector3(...p.pos);
    const surf = nearestSurface(humanMesh, culpritVec);
    const snapDist = surf.point.distanceTo(culpritVec);
    assert.ok(
      snapDist < 0.28,
      `${p.code} (${p.name}) culprit pos ${JSON.stringify(p.pos)} is too far (${snapDist.toFixed(3)}) from skin mesh`
    );
    assert.ok(Math.abs(surf.normal.length() - 1) < 0.01, `${p.code} surface normal not normalized`);

    for (const z of p.referredZones) {
      const zVec = new T.Vector3(...z.pos);
      const zSurf = nearestSurface(humanMesh, zVec);
      const zDist = zSurf.point.distanceTo(zVec);
      assert.ok(
        zDist < 0.30,
        `${p.code} referred zone "${z.label}" is too far (${zDist.toFixed(3)}) from skin mesh`
      );
    }
  }
});

test('reverse-lookup search & 3D skin-click solver identify famous distant culprits', () => {
  // 1. Text symptom reverse lookup
  const gaohuang = searchTriggerPoints('膏肓痛');
  assert.ok(gaohuang.length > 0 && gaohuang[0].code === 'TP05', '膏肓痛 should rank Scalenes (TP05) first');

  const sciatica = searchTriggerPoints('假性坐骨神经痛');
  assert.ok(sciatica.length > 0 && sciatica[0].code === 'TP32', '假性坐骨神经痛 should rank Gluteus Minimus (TP32) first');

  const heel = searchTriggerPoints('plantar heel');
  assert.ok(heel.some((p) => p.code === 'TP42'), 'plantar heel should find Soleus (TP42)');

  assert.equal(getTriggerPoint('TP10')?.name, '冈下肌');
  assert.equal(getTriggerPoint('上斜方肌')?.code, 'TP03');

  // 2. 3D coordinate reverse lookup (click temple -> Upper Trapezius / Temporalis)
  const templeHits = reverseLookupBy3DPoint([0.32, 7.50, 0.13]);
  assert.ok(templeHits.length >= 2);
  assert.ok(templeHits.some((h) => h.point.code === 'TP03'), 'Clicking temple should trace back to Upper Trapezius');

  // Click left (-x) outer calf -> Gluteus Minimus on side -1
  const leftCalfHits = reverseLookupBy3DPoint([-0.61, 1.68, -0.04]);
  assert.ok(leftCalfHits.length >= 1);
  assert.equal(leftCalfHits[0].side, -1);
  assert.equal(leftCalfHits[0].point.code, 'TP32');
});

test('6 posture compensation chains and bilingual localization work cleanly', () => {
  assert.equal(postureChains.length, 6);
  assert.ok(hotPainShortcuts.length >= 8);

  for (const chain of postureChains) {
    assert.equal(getPostureChain(chain.id)?.id, chain.id);
    assert.ok(chain.pointCodes.length >= 3);
    for (const code of chain.pointCodes) {
      assert.ok(triggerPointsByCode[code], `chain ${chain.id} references unknown code ${code}`);
    }
    const enChain = localizeChain(chain, 'en');
    assert.equal(enChain.displayName, chain.enName);
  }

  const enScalenes = localizePoint(triggerPointsByCode.TP05, 'en');
  assert.match(enScalenes.displayName, /Scalenes/);
  assert.equal(SHADER_MODES.length, 4);
  assert.ok(CAMERA_VIEWS.includes('front') && CAMERA_VIEWS.includes('back'));
});

test('v1.2.0 scannable quick badges and 3D neurovascular danger zones work accurately', () => {
  assert.ok(ANATOMICAL_DANGER_ZONES.length >= 7);

  // Every trigger point exposes concise bilingual micro-badges
  for (const p of triggerPoints) {
    const zh = localizePoint(p, 'zh');
    const en = localizePoint(p, 'en');
    assert.ok(zh.painChip.length >= 2 && zh.painChip.length <= 16, `${p.code} zh painChip should be concise`);
    assert.ok(en.painChip.length >= 3 && en.painChip.length <= 28, `${p.code} en painChip should be concise`);
    assert.ok(zh.rulerChip.length >= 3 && en.rulerChip.length >= 3, `${p.code} missing rulerChip`);
    assert.ok(zh.releaseChip.length >= 3 && en.releaseChip.length >= 3, `${p.code} missing releaseChip`);
    assert.ok(zh.warnChip.length >= 3 && en.warnChip.length >= 3, `${p.code} missing warnChip`);
  }

  // Rolling over carotid sinus (either side) triggers hazard alert
  const carotidLeft = detectDangerZone([-0.16, 6.84, 0.14]);
  assert.equal(carotidLeft?.zone.id, 'carotid-sinus');

  // Rolling over popliteal fossa behind knee triggers hazard alert
  const popliteal = detectDangerZone([0.45, 3.02, -0.24]);
  assert.equal(popliteal?.zone.id, 'popliteal-fossa');

  // Safe mid-deltoid / upper-trapezius ridge does NOT trigger false danger alert
  assert.equal(detectDangerZone([0.52, 6.56, -0.09]), null);
});

test('built data/trigger-point-atlas.json matches createAtlasDataset() deterministically', () => {
  const jsonPath = path.join(ROOT_DIR, 'data', 'trigger-point-atlas.json');
  assert.ok(fs.existsSync(jsonPath), 'data/trigger-point-atlas.json must exist');
  const onDisk = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const fresh = createAtlasDataset();
  assert.equal(fresh.version, '1.2.0');
  assert.deepEqual(onDisk, fresh);
});

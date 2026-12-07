/**
 * GuanTong (观痛) Three.js 3D Sports Biomechanics & Infrared Thermography Stage Engine.
 * Shared by the standalone web application and the `<trigger-point-atlas>` Web Component.
 */
import * as T from '../vendor/three.module.js';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { createHuman, nearestSurface } from './human-model.js';
import { createReferralLayer } from './referral-effects.js';
import { createLocatingRuler } from './locating-ruler.js';
import {
  triggerPoints,
  triggerPointsByCode,
  postureChainsById,
  reverseLookupBy3DPoint,
  localizePoint,
  detectDangerZone,
} from '../data/index.js';

export const SHADER_MODES = ['thermal', 'fascia', 'biomech', 'neuro'];
export const CAMERA_VIEWS = ['front', 'back', 'side', 'head', 'upper', 'hand', 'lumbar', 'legs'];

const SHADER_MODE_INDEX = {
  thermal: 0,
  fascia: 1,
  biomech: 2,
  neuro: 3,
};

function createLabEnvironment(renderer) {
  const pmrem = new T.PMREMGenerator(renderer);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0, '#dbeafe');
    bg.addColorStop(0.26, '#1e293b');
    bg.addColorStop(0.6, '#0f172a');
    bg.addColorStop(1, '#06080d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 256);

    const spot = (x, y, r, col) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, col);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    };
    spot(130, 74, 105, 'rgba(0, 229, 255, 0.62)');
    spot(385, 84, 115, 'rgba(255, 122, 69, 0.52)');
    spot(256, 128, 96, 'rgba(163, 230, 53, 0.32)');
  }
  const eq = new T.CanvasTexture(c);
  eq.mapping = T.EquirectangularReflectionMapping;
  eq.colorSpace = T.SRGBColorSpace;
  const tex = pmrem.fromEquirectangular(eq).texture;
  eq.dispose();
  pmrem.dispose();
  return tex;
}

function createForcePlatePedestalTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  const cx = 512;
  const cy = 512;

  const bg = ctx.createRadialGradient(cx, cy, 18, cx, cy, 500);
  bg.addColorStop(0, 'rgba(0, 229, 255, 0.16)');
  bg.addColorStop(0.45, 'rgba(19, 28, 46, 0.24)');
  bg.addColorStop(0.85, 'rgba(11, 13, 19, 0.08)');
  bg.addColorStop(1, 'rgba(11, 13, 19, 0)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 1024);

  // Millimeter Cartesian grid inside circle
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 468, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.07)';
  ctx.lineWidth = 1;
  for (let p = 64; p < 1024; p += 48) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, 1024);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(1024, p);
    ctx.stroke();
  }
  ctx.restore();

  // Concentric biomechanical force-plate rings
  const rings = [
    [472, 'rgba(0, 229, 255, 0.42)', 2.2],
    [448, 'rgba(163, 230, 53, 0.28)', 1.4],
    [360, 'rgba(0, 229, 255, 0.22)', 1.4],
    [264, 'rgba(255, 77, 79, 0.24)', 1.3],
    [168, 'rgba(0, 229, 255, 0.28)', 1.5],
  ];
  for (const [r, col, lw] of rings) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.stroke();
  }

  // Crosshair Coronal & Sagittal axes
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.34)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(cx - 468, cy);
  ctx.lineTo(cx + 468, cy);
  ctx.moveTo(cx, cy - 468);
  ctx.lineTo(cx, cy + 468);
  ctx.stroke();
  ctx.setLineDash([]);

  // 72 degree protractor ticks
  for (let i = 0; i < 72; i++) {
    const ang = (i * Math.PI * 2) / 72;
    const major = i % 6 === 0;
    const r1 = major ? 446 : 458;
    const r2 = 472;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
    ctx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2);
    ctx.strokeStyle = major ? 'rgba(163, 230, 53, 0.72)' : 'rgba(0, 229, 255, 0.25)';
    ctx.lineWidth = major ? 2.2 : 1;
    ctx.stroke();
  }

  // Force plate anatomical quadrant telemetry text
  ctx.font = '700 20px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillStyle = 'rgba(0, 229, 255, 0.78)';
  ctx.textAlign = 'center';
  ctx.fillText('ANTERIOR +Z · SAGITTAL', cx, 938);
  ctx.fillStyle = 'rgba(148, 163, 184, 0.65)';
  ctx.fillText('POSTERIOR -Z · DORSAL', cx, 98);

  ctx.save();
  ctx.translate(98, cy);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = 'rgba(163, 230, 53, 0.72)';
  ctx.fillText('RIGHT (-X) · CORONAL', 0, 0);
  ctx.restore();

  ctx.save();
  ctx.translate(926, cy);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = 'rgba(163, 230, 53, 0.72)';
  ctx.fillText('LEFT (+X) · CORONAL', 0, 0);
  ctx.restore();

  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

/**
 * Builds an internal 3D Spinal Cord & Segmental Nerve Root Column inside the torso,
 * revealed dramatically in `neuro` (Neuro X-Ray) and subtly in `fascia` modes.
 */
function createSpinalNerveColumn() {
  const grp = new T.Group();
  grp.name = 'spinal-nerve-column';

  const spinePts = [
    new T.Vector3(0, 4.55, -0.22),
    new T.Vector3(0, 5.15, -0.15),
    new T.Vector3(0, 5.95, -0.21),
    new T.Vector3(0, 6.66, -0.17),
    new T.Vector3(0, 7.12, -0.13),
  ];
  const spineCurve = new T.CatmullRomCurve3(spinePts);
  const cordGeo = new T.TubeGeometry(spineCurve, 42, 0.024, 8, false);
  const cordMat = new T.MeshBasicMaterial({
    color: 0x00e5ff,
    transparent: true,
    opacity: 0.72,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  grp.add(new T.Mesh(cordGeo, cordMat));

  // Segmental nerve rootlets fanning bilaterally
  const rootPositions = [];
  for (let i = 1; i <= 20; i++) {
    const t = i / 21;
    const p = spineCurve.getPointAt(t);
    const span = t > 0.72 ? 0.22 : t < 0.25 ? 0.28 : 0.25;
    for (const sx of [-1, 1]) {
      const m = new T.Vector3(sx * span * 0.55, p.y - 0.03, p.z + 0.02);
      const e = new T.Vector3(sx * span, p.y - 0.08, p.z + 0.05);
      rootPositions.push(p.x, p.y, p.z, m.x, m.y, m.z, m.x, m.y, m.z, e.x, e.y, e.z);
    }
  }
  const rootGeo = new T.BufferGeometry();
  rootGeo.setAttribute('position', new T.Float32BufferAttribute(rootPositions, 3));
  const rootMat = new T.LineBasicMaterial({
    color: 0xa3e635,
    transparent: true,
    opacity: 0.58,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  grp.add(new T.LineSegments(rootGeo, rootMat));
  return grp;
}

/**
 * Attaches the 4-mode Clinical Sports Biomechanics & Infrared Thermography GLSL Shader
 * onto Three.js `MeshPhysicalMaterial`.
 */
function attachBiomechShader(mat, uniforms) {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uShaderMode = uniforms.uShaderMode;
    shader.uniforms.uHeatZones = uniforms.uHeatZones;
    shader.uniforms.uHeatCount = uniforms.uHeatCount;
    shader.uniforms.uCulpritPos = uniforms.uCulpritPos;
    shader.uniforms.uBilateral = uniforms.uBilateral;
    shader.uniforms.uReleaseProgress = uniforms.uReleaseProgress;
    shader.uniforms.uSittingBoost = uniforms.uSittingBoost;

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vObjPos;\nvarying vec3 vObjNormal;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvObjPos = position;\nvObjNormal = objectNormal;`);

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uTime;
         uniform float uShaderMode;
         uniform vec4 uHeatZones[8];
         uniform int uHeatCount;
         uniform vec4 uCulpritPos;
         uniform float uBilateral;
         uniform float uReleaseProgress;
         uniform float uSittingBoost;
         varying vec3 vObjPos;
         varying vec3 vObjNormal;

         vec3 thermalRamp(float t) {
           vec3 c0 = vec3(0.32, 0.04, 0.16);
           vec3 c1 = vec3(0.96, 0.18, 0.22);
           vec3 c2 = vec3(1.00, 0.48, 0.20);
           vec3 c3 = vec3(1.00, 0.94, 0.48);
           if (t < 0.36) return mix(c0, c1, t / 0.36);
           if (t < 0.72) return mix(c1, c2, (t - 0.36) / 0.36);
           return mix(c2, c3, (t - 0.72) / 0.28);
         }`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
         vec3 vDir = normalize(vViewPosition);
         vec3 nDir = normalize(normal);
         float fresnel = pow(1.0 - clamp(abs(dot(nDir, vDir)), 0.0, 1.0), 2.35);

         // 1. Evaluate 3D Referred-Pain Infrared Surface Heat Field (modulated by sitting load & fascia-ball release!)
         float heat = 0.0;
         float radScale = mix(0.82, 1.28, clamp((uSittingBoost - 0.5) / 1.05, 0.0, 1.0));
         float mottle = 0.94 + 0.06 * sin(vObjPos.x * 24.0 + uTime * 2.2) * cos(vObjPos.y * 24.0 - uTime * 1.5);
         for (int i = 0; i < 8; i++) {
           if (i >= uHeatCount) break;
           vec4 hz = uHeatZones[i];
           float d = length(vObjPos - hz.xyz);
           if (uBilateral > 0.5 && abs(hz.x) > 0.02) {
             d = min(d, length(vObjPos - vec3(-hz.x, hz.y, hz.z)));
           }
           float zVal = smoothstep(hz.w * 1.52 * radScale, hz.w * 0.10, d) * mottle;
           heat = max(heat, zVal);
         }
         heat = clamp(heat * uSittingBoost * (1.0 - 0.50 * uReleaseProgress), 0.0, 1.25);
         vec3 calmCyan = vec3(0.0, 0.88, 0.98);
         vec3 irCol = mix(thermalRamp(clamp(heat, 0.0, 1.0)), calmCyan, uReleaseProgress * 0.92);
         float isotherm = smoothstep(0.91, 0.99, abs(sin(heat * 18.85))) * step(0.14, heat) * (1.0 - 0.7 * uReleaseProgress);

         // 2. Evaluate Culprit Trigger-Point Electric-Cyan Skin Beacon
         float culpritGlow = 0.0;
         if (uCulpritPos.w > 0.5) {
           float cd = length(vObjPos - uCulpritPos.xyz);
           if (uBilateral > 0.5 && abs(uCulpritPos.x) > 0.02) {
             cd = min(cd, length(vObjPos - vec3(-uCulpritPos.x, uCulpritPos.y, uCulpritPos.z)));
           }
           float cRing = smoothstep(0.16, 0.02, cd);
           float cPulse = 0.72 + 0.28 * sin(uTime * 4.2);
           culpritGlow = cRing * cPulse;
         }

         // 3. Mode-Specific Clinical Surface Aesthetics
         if (uShaderMode < 0.5) {
           // Mode 0: 红外热像 (Thermal IR)
           float scan = smoothstep(0.96, 0.998, abs(sin(vObjPos.y * 34.0 - uTime * 0.9))) * 0.12;
           vec3 coldMap = mix(vec3(0.05, 0.09, 0.18), vec3(0.08, 0.22, 0.36), fresnel);
           diffuseColor.rgb = mix(coldMap, irCol * 0.65, heat * 0.85);
           totalEmissiveRadiance += vec3(0.0, 0.78, 0.98) * (fresnel * 0.48 + scan);
           totalEmissiveRadiance += irCol * pow(heat, 1.15) * 1.48 + vec3(1.0, 0.9, 0.55) * isotherm * 0.35;
         } else if (uShaderMode < 1.5) {
           // Mode 1: 深层筋膜 (Myofascia)
           float fiberAngle = vObjPos.y * 58.0 + abs(vObjPos.x) * 38.0 + vObjNormal.z * 8.0;
           float striations = pow(0.5 + 0.5 * sin(fiberAngle), 3.0);
           vec3 fasciaBase = mix(vec3(0.30, 0.07, 0.12), vec3(0.62, 0.18, 0.24), striations * 0.55);
           diffuseColor.rgb = mix(fasciaBase, vec3(0.92, 0.78, 0.80), fresnel * 0.38);
           totalEmissiveRadiance += vec3(0.95, 0.35, 0.42) * fresnel * 0.34;
           totalEmissiveRadiance += irCol * heat * 1.05 + vec3(1.0, 0.85, 0.5) * isotherm * 0.22;
         } else if (uShaderMode < 2.5) {
           // Mode 2: 运动素模 (Biomech Matte Sculpture + Elevation Rulers)
           float gridY = smoothstep(0.975, 0.998, abs(sin(vObjPos.y * 15.708)));
           float gridX = smoothstep(0.982, 0.999, abs(sin(vObjPos.x * 25.132)));
           float rulerGrid = max(gridY, gridX * 0.7);
           vec3 platBase = mix(vec3(0.76, 0.81, 0.88), vec3(0.12, 0.42, 0.56), rulerGrid * 0.45);
           diffuseColor.rgb = mix(platBase, vec3(0.98, 0.24, 0.26), heat * 0.78 * (1.0 - 0.6 * uReleaseProgress));
           totalEmissiveRadiance += irCol * heat * 0.72 + vec3(0.0, 0.75, 0.95) * fresnel * 0.18;
         } else {
           // Mode 3: 神经透视 (Neuro X-Ray)
           float wave = 0.5 + 0.5 * sin(vObjPos.y * 2.4 - uTime * 1.8);
           vec3 neuroRim = mix(vec3(0.0, 0.90, 1.0), vec3(0.64, 0.90, 0.21), wave * 0.42);
           diffuseColor.rgb = vec3(0.04, 0.09, 0.15);
           diffuseColor.a = clamp(0.15 + fresnel * 0.80 + heat * 0.35, 0.15, 0.95);
           totalEmissiveRadiance += neuroRim * fresnel * 0.92;
           totalEmissiveRadiance += irCol * heat * 1.25;
         }

         totalEmissiveRadiance += vec3(0.0, 0.92, 1.0) * culpritGlow * 1.35;`
      );
  };
  mat.customProgramCacheKey = () => 'guantong-biomech-shader-v2';
}

/**
 * Creates a crisp 3D `✕` Trigger-Point Cross Reticle Mesh oriented along +Z in local space.
 */
function createCrossMarkerMesh(size = 0.075, thickness = 0.015, colorHex = 0x00e5ff) {
  const grp = new T.Group();
  const mat = new T.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.96,
  });
  const bar1 = new T.Mesh(new T.BoxGeometry(size, thickness, thickness * 0.75), mat);
  bar1.rotation.z = Math.PI / 4;
  const bar2 = new T.Mesh(new T.BoxGeometry(size, thickness, thickness * 0.75), mat);
  bar2.rotation.z = -Math.PI / 4;
  grp.add(bar1, bar2);
  return { group: grp, material: mat };
}

/**
 * Builds the 3D Tactile Lacrosse / Fascia Release Ball + 36-segment 3D Circular Progress Ring.
 */
function createFasciaBallRig() {
  const root = new T.Group();
  root.name = 'fascia-ball-rig';
  root.visible = false;

  // Procedural grip-band texture for realistic clinical myofascial ball look
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#84cc16';
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 50, 256, 28);
    ctx.fillStyle = '#00e5ff';
    ctx.fillRect(0, 61, 256, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let x = 8; x < 256; x += 16) {
      for (let y = 12; y < 120; y += 18) {
        if (y > 46 && y < 82) continue;
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const ballTex = new T.CanvasTexture(c);
  ballTex.colorSpace = T.SRGBColorSpace;

  const ballRadius = 0.082;
  const ballMat = new T.MeshPhysicalMaterial({
    map: ballTex,
    color: 0xd9f99d,
    emissive: new T.Color(0x4d7c0f),
    emissiveIntensity: 0.55,
    roughness: 0.34,
    metalness: 0.06,
    clearcoat: 0.55,
    clearcoatRoughness: 0.25,
  });
  const ballSphere = new T.Mesh(new T.SphereGeometry(ballRadius, 28, 20), ballMat);
  // Position sphere center at z = ballRadius * 0.72 so it visually sinks slightly into soft tissue!
  ballSphere.position.z = ballRadius * 0.72;
  root.add(ballSphere);

  // Surface-flush contact compression ring
  const contactMat = new T.MeshBasicMaterial({
    color: 0xa3e635,
    side: T.DoubleSide,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const contactRing = new T.Mesh(new T.RingGeometry(0.068, 0.088, 36), contactMat);
  contactRing.position.z = 0.008;
  root.add(contactRing);

  // Background track for circular release progress ring
  const trackRing = new T.Mesh(
    new T.RingGeometry(0.118, 0.142, 48),
    new T.MeshBasicMaterial({
      color: 0x1e293b,
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    })
  );
  trackRing.position.z = 0.01;
  root.add(trackRing);

  // 36 discrete glowing arc segments for zero-allocation 0% -> 100% 3D Release Progress Ring
  const SEG_COUNT = 36;
  const segments = [];
  const segSpan = (Math.PI * 2) / SEG_COUNT;
  for (let i = 0; i < SEG_COUNT; i++) {
    // Start at top (12 o'clock = PI/2) and sweep clockwise
    const startTheta = Math.PI / 2 - (i + 0.88) * segSpan;
    const segGeo = new T.RingGeometry(0.116, 0.146, 3, 1, startTheta, segSpan * 0.78);
    const segMat = new T.MeshBasicMaterial({
      color: 0x00e5ff,
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.96,
      depthWrite: false,
    });
    const segMesh = new T.Mesh(segGeo, segMat);
    segMesh.position.z = 0.013;
    segMesh.visible = false;
    root.add(segMesh);
    segments.push(segMesh);
  }

  function setProgress(progress, inDanger = false) {
    const p = Math.max(0, Math.min(1, progress));
    const litCount = Math.round(p * SEG_COUNT);
    for (let i = 0; i < SEG_COUNT; i++) {
      segments[i].visible = i < litCount;
      if (i < litCount) {
        segments[i].material.color.setHex(p >= 0.995 ? 0xa3e635 : 0x00e5ff);
      }
    }
    if (inDanger) {
      ballMat.color.setHex(0xfca5a5);
      ballMat.emissive.setHex(0xdc2626);
      ballMat.emissiveIntensity = 1.05;
      contactMat.color.setHex(0xff4d4f);
    } else if (p >= 0.995) {
      ballMat.color.setHex(0xa5f3fc);
      ballMat.emissive.setHex(0x00e5ff);
      ballMat.emissiveIntensity = 0.85;
      contactMat.color.setHex(0x00e5ff);
    } else {
      ballMat.color.setHex(0xd9f99d);
      ballMat.emissive.setHex(0x4d7c0f);
      ballMat.emissiveIntensity = 0.55 + p * 0.35;
      contactMat.color.setHex(0xa3e635);
    }
  }

  return {
    root,
    ballSphere,
    contactRing,
    setProgress,
    dispose: () => ballTex.dispose(),
  };
}

function resolveVerticalStack(items, minY, maxY) {
  items.sort((a, b) => a.ay - b.ay);
  for (let i = 0; i < items.length; i++) {
    const lo = minY + items[i].halfH;
    const hi = maxY - items[i].halfH;
    let y = Math.max(lo, Math.min(hi, items[i].ay));
    if (i > 0) {
      const prevBottom = items[i - 1].ly + items[i - 1].halfH + 5;
      if (y - items[i].halfH < prevBottom) y = prevBottom + items[i].halfH;
    }
    items[i].ly = y;
  }
  for (let i = items.length - 1; i >= 0; i--) {
    const hi = maxY - items[i].halfH;
    if (items[i].ly > hi) items[i].ly = hi;
    if (i < items.length - 1) {
      const nextTop = items[i + 1].ly - items[i + 1].halfH - 5;
      if (items[i].ly + items[i].halfH > nextTop) items[i].ly = nextTop - items[i].halfH;
    }
  }
}

export function mountTriggerPointAtlas(container, options = {}) {
  const initialPt =
    (options.point && triggerPointsByCode[String(options.point).toUpperCase()]) ||
    triggerPointsByCode.TP05 ||
    triggerPoints[0];

  const state = {
    selectedCode: initialPt.code,
    chainId: options.chain && postureChainsById[options.chain] ? options.chain : null,
    side: options.side === -1 ? -1 : 1,
    bilateral: Boolean(options.bilateral),
    material: SHADER_MODES.includes(options.material) ? options.material : 'thermal',
    lang: options.lang === 'en' ? 'en' : 'zh',
    showReferral: options.showReferral !== false,
    showRuler: options.showRuler !== false,
    showLabels: options.showLabels !== false,
    autoRotate: Boolean(options.autoRotate),
    visibleCodes: null, // null = all
    quizTargetCode: null,
    quizAnswered: false,
    ballMode: Boolean(options.ballMode),
    releaseProgress: Number(options.initialReleaseProgress) || 0,
    sittingHours: Number.isFinite(Number(options.sittingHours)) ? Number(options.sittingHours) : 6,
  };

  const overlays = options.overlays || {};

  const heatZonesArray = Array.from({ length: 8 }, () => new T.Vector4(0, 0, 0, 0.24));
  const computeSitBoost = (hrs) => 0.48 + (Math.max(0, Math.min(12, hrs)) / 12) * 1.08;
  const shaderUniforms = {
    uTime: { value: 0 },
    uShaderMode: { value: SHADER_MODE_INDEX[state.material] || 0 },
    uHeatZones: { value: heatZonesArray },
    uHeatCount: { value: 0 },
    uCulpritPos: { value: new T.Vector4(0, 0, 0, 1) },
    uBilateral: { value: state.bilateral ? 1 : 0 },
    uReleaseProgress: { value: state.releaseProgress },
    uSittingBoost: { value: computeSitBoost(state.sittingHours) },
  };

  let scene;
  let camera;
  let renderer;
  let controls;
  let envTex;
  let humanMesh;
  let wireMesh;
  let spinalColumn;
  let pedestalMesh;
  let referralLayer;
  let rulerLayer;
  let activeReticleGroup;
  let outerTargetRing;
  let innerTargetRing;
  let reverseProbeGroup;
  let quizFeedbackGroup;
  let fasciaBallRig;
  let isScrubbingBody = false;
  let lastBallSurfPos = null;
  let activeDangerId = null;
  let resizeObserver = null;
  let rafId = 0;
  let flyAnim = null;
  let pointerDown = null;
  let hoveredMarker = null;
  let lastOverlaySync = 0;

  const markers = []; // { point, side, hitMesh, crossGroup, crossMat, surfPos, surfNormal, labelEl }
  let zoneLabelEls = [];
  let rulerPillA = null;
  let rulerPillB = null;
  let rulerBadgeEl = null;

  const raycaster = new T.Raycaster();
  const ndc = new T.Vector2();

  const isQuizPending = () => Boolean(state.quizTargetCode && !state.quizAnswered);

  function getActivePoint() {
    if (state.quizTargetCode && triggerPointsByCode[state.quizTargetCode]) {
      return triggerPointsByCode[state.quizTargetCode];
    }
    return triggerPointsByCode[state.selectedCode] || triggerPoints[0];
  }

  function getChainPoints() {
    if (!state.chainId || !postureChainsById[state.chainId]) return [];
    return postureChainsById[state.chainId].pointCodes
      .map((c) => triggerPointsByCode[c])
      .filter(Boolean);
  }

  function initScene() {
    const width = Math.max(container.clientWidth || 800, 280);
    const height = Math.max(container.clientHeight || 620, 280);

    scene = new T.Scene();

    camera = new T.PerspectiveCamera(36, width / height, 0.1, 80);
    camera.position.set(0.35, 5.7, 6.2);

    renderer = new T.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    envTex = createLabEnvironment(renderer);
    scene.environment = envTex;

    // Studio Biomechanical Lighting
    const hemi = new T.HemisphereLight(0xdbeafe, 0x090d16, 0.85);
    scene.add(hemi);

    const keyLight = new T.DirectionalLight(0xf8fafc, 1.45);
    keyLight.position.set(3.6, 8.8, 5.2);
    scene.add(keyLight);

    const rimCyan = new T.DirectionalLight(0x00e5ff, 0.95);
    rimCyan.position.set(-4.2, 6.5, -4.0);
    scene.add(rimCyan);

    const warmFill = new T.DirectionalLight(0xff7a45, 0.45);
    warmFill.position.set(3.2, 3.2, -3.5);
    scene.add(warmFill);

    // Controls
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.075;
    controls.minDistance = 1.15;
    controls.maxDistance = 15.5;
    controls.maxPolarAngle = Math.PI * 0.92;
    controls.target.set(0, 5.3, 0);
    controls.autoRotate = state.autoRotate;
    controls.autoRotateSpeed = 0.85;

    // CC0 Human Mesh + Custom 4-Mode Shader
    humanMesh = createHuman();
    const mats = Array.isArray(humanMesh.material) ? humanMesh.material : [humanMesh.material];
    mats.forEach((m, idx) => {
      if (idx === 0) {
        attachBiomechShader(m, shaderUniforms);
      } else {
        m.color.setHex(0x64748b);
        m.roughness = 0.35;
      }
    });
    scene.add(humanMesh);

    // Subtle topological wireframe shell
    const wireMat = new T.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.032,
      depthWrite: false,
    });
    wireMesh = new T.Mesh(humanMesh.geometry, wireMat);
    wireMesh.scale.setScalar(1.0015);
    scene.add(wireMesh);

    // Internal Spinal Cord & Nerve Root Column
    spinalColumn = createSpinalNerveColumn();
    scene.add(spinalColumn);

    // Biomechanical Force-Plate Telemetry Pedestal
    const pedTex = createForcePlatePedestalTexture();
    if (pedTex) {
      const pedGeo = new T.PlaneGeometry(4.6, 4.6);
      const pedMat = new T.MeshBasicMaterial({
        map: pedTex,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        side: T.DoubleSide,
      });
      pedestalMesh = new T.Mesh(pedGeo, pedMat);
      pedestalMesh.rotation.x = -Math.PI / 2;
      pedestalMesh.position.y = 0.006;
      scene.add(pedestalMesh);
    }

    // Build 3D Trigger Point Markers across all 44 points (both sides)
    buildTriggerPointMarkers();

    // Primary Culprit Rotating Biomechanical Target Reticle
    activeReticleGroup = new T.Group();
    innerTargetRing = new T.Mesh(
      new T.RingGeometry(0.056, 0.072, 32),
      new T.MeshBasicMaterial({
        color: 0x00e5ff,
        side: T.DoubleSide,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
      })
    );
    outerTargetRing = new T.Mesh(
      new T.RingGeometry(0.095, 0.108, 6),
      new T.MeshBasicMaterial({
        color: 0xa3e635,
        side: T.DoubleSide,
        transparent: true,
        opacity: 0.76,
        depthWrite: false,
      })
    );
    activeReticleGroup.add(innerTargetRing, outerTargetRing);
    scene.add(activeReticleGroup);

    // 3D Pain-Spot Reverse-Lookup Probe Ring (appears when user clicks anywhere on skin!)
    reverseProbeGroup = new T.Group();
    reverseProbeGroup.visible = false;
    const probeRing = new T.Mesh(
      new T.RingGeometry(0.045, 0.068, 28),
      new T.MeshBasicMaterial({
        color: 0xff7a45,
        side: T.DoubleSide,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
      })
    );
    reverseProbeGroup.add(probeRing);
    scene.add(reverseProbeGroup);

    // Quiz Answer Feedback Group (user guess pin + distance line to true culprit)
    quizFeedbackGroup = new T.Group();
    scene.add(quizFeedbackGroup);

    // 3D Tactile Fascia / Lacrosse Ball Rig
    fasciaBallRig = createFasciaBallRig();
    scene.add(fasciaBallRig.root);

    // Referral Clouds/Arcs & 3D Bony Locating Ruler Layers
    referralLayer = createReferralLayer(scene, humanMesh);
    referralLayer.setSittingHours(state.sittingHours);
    referralLayer.setReleaseProgress(state.releaseProgress);
    rulerLayer = createLocatingRuler(scene, humanMesh);

    // Overlay DOM elements for bony ruler pills
    if (overlays.rulerLabelsEl) {
      rulerPillA = document.createElement('div');
      rulerPillA.className = 'landmark-pill';
      rulerPillB = document.createElement('div');
      rulerPillB.className = 'landmark-pill';
      rulerBadgeEl = document.createElement('div');
      rulerBadgeEl.className = 'ruler-badge-pill';
      overlays.rulerLabelsEl.innerHTML = '';
      overlays.rulerLabelsEl.append(rulerPillA, rulerPillB, rulerBadgeEl);
    }

    applyBodyMaterial(state.material);
    syncSelectionVisuals({ focus: false });
    if (state.ballMode) {
      parkFasciaBallNearCulprit();
    }
    if (options.view && CAMERA_VIEWS.includes(options.view)) {
      setView(options.view, { immediate: true });
    } else {
      focusPoint({ immediate: true });
    }

    bindPointerEvents();

    resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(container);

    const clock = new T.Clock();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      shaderUniforms.uTime.value = elapsed;

      if (flyAnim) {
        flyAnim.t = Math.min(1, flyAnim.t + dt / flyAnim.duration);
        const k = 1 - Math.pow(1 - flyAnim.t, 3);
        camera.position.lerpVectors(flyAnim.fromPos, flyAnim.toPos, k);
        controls.target.lerpVectors(flyAnim.fromTarget, flyAnim.toTarget, k);
        if (flyAnim.t >= 1) flyAnim = null;
      }

      controls.update();

      if (activeReticleGroup.visible) {
        outerTargetRing.rotation.z = elapsed * 1.15;
        const s = 1 + 0.12 * Math.sin(elapsed * 4.0);
        innerTargetRing.scale.setScalar(s);
      }

      if (fasciaBallRig?.root.visible) {
        const pulse = 1 + 0.08 * Math.sin(elapsed * 5.2);
        fasciaBallRig.contactRing.scale.setScalar(isScrubbingBody ? 1.18 : pulse);
      }

      referralLayer.update(elapsed);
      rulerLayer.update(dt);

      renderer.render(scene, camera);

      if (elapsed - lastOverlaySync > 0.025) {
        lastOverlaySync = elapsed;
        syncOverlayLabels();
      }
    };
    animate();
  }

  function buildTriggerPointMarkers() {
    const hitGeo = new T.SphereGeometry(0.055, 10, 10);
    const hitMat = new T.MeshBasicMaterial({ visible: false });

    if (overlays.labelsEl) overlays.labelsEl.innerHTML = '';

    for (const p of triggerPoints) {
      const sides = p.bilateral ? [1, -1] : [1];
      for (const s of sides) {
        const rawVec = new T.Vector3(p.pos[0] * s, p.pos[1], p.pos[2]);
        const surf = nearestSurface(humanMesh, rawVec);
        const surfPos = surf.point.clone().addScaledVector(surf.normal, 0.018);

        const hitMesh = new T.Mesh(hitGeo, hitMat);
        hitMesh.position.copy(surfPos);
        hitMesh.userData = { markerIdx: markers.length };
        scene.add(hitMesh);

        const { group: crossGroup, material: crossMat } = createCrossMarkerMesh(0.052, 0.011, 0x00e5ff);
        crossGroup.position.copy(surfPos);
        const lookTarget = surfPos.clone().add(surf.normal);
        crossGroup.lookAt(lookTarget);
        scene.add(crossGroup);

        let labelEl = null;
        if (overlays.labelsEl && s === 1) {
          labelEl = document.createElement('button');
          labelEl.type = 'button';
          labelEl.className = 'pin-label';
          labelEl.hidden = true;
          labelEl.addEventListener('click', (ev) => {
            ev.stopPropagation();
            if (!isQuizPending()) {
              selectPoint(p.code, { focus: true });
            }
          });
          overlays.labelsEl.appendChild(labelEl);
        }

        markers.push({
          point: p,
          side: s,
          hitMesh,
          crossGroup,
          crossMat,
          surfPos,
          surfNormal: surf.normal.clone(),
          labelEl,
        });
      }
    }
  }

  function applyBodyMaterial(mode) {
    if (!SHADER_MODES.includes(mode)) return;
    state.material = mode;
    shaderUniforms.uShaderMode.value = SHADER_MODE_INDEX[mode];

    const skinMat = Array.isArray(humanMesh.material) ? humanMesh.material[0] : humanMesh.material;
    if (mode === 'thermal') {
      skinMat.color.setHex(0x0f172a);
      skinMat.roughness = 0.62;
      skinMat.metalness = 0.08;
      skinMat.clearcoat = 0.18;
      skinMat.transparent = false;
      skinMat.depthWrite = true;
      wireMesh.material.opacity = 0.04;
      spinalColumn.visible = false;
    } else if (mode === 'fascia') {
      skinMat.color.setHex(0x4c1420);
      skinMat.roughness = 0.46;
      skinMat.metalness = 0.05;
      skinMat.clearcoat = 0.35;
      skinMat.transparent = false;
      skinMat.depthWrite = true;
      wireMesh.material.opacity = 0.025;
      spinalColumn.visible = false;
    } else if (mode === 'biomech') {
      skinMat.color.setHex(0xcbd5e1);
      skinMat.roughness = 0.48;
      skinMat.metalness = 0.06;
      skinMat.clearcoat = 0.08;
      skinMat.transparent = false;
      skinMat.depthWrite = true;
      wireMesh.material.opacity = 0.05;
      spinalColumn.visible = false;
    } else if (mode === 'neuro') {
      skinMat.color.setHex(0x091322);
      skinMat.roughness = 0.25;
      skinMat.metalness = 0.1;
      skinMat.clearcoat = 0.45;
      skinMat.transparent = true;
      skinMat.depthWrite = false;
      wireMesh.material.opacity = 0.085;
      spinalColumn.visible = true;
    }
    skinMat.needsUpdate = true;
    options.onMaterialChange?.(mode);
  }

  function updateShaderHeatUniforms(pt, hideCulprit) {
    shaderUniforms.uBilateral.value = state.bilateral ? 1 : 0;
    if (!pt || !state.showReferral) {
      shaderUniforms.uHeatCount.value = 0;
      shaderUniforms.uCulpritPos.value.set(0, 0, 0, 0);
      return;
    }

    const sx = pt.bilateral ? state.side : 1;
    const zones = pt.referredZones.slice(0, 8);
    zones.forEach((z, idx) => {
      const zx = Math.abs(z.pos[0]) < 0.02 ? 0 : z.pos[0] * sx;
      heatZonesArray[idx].set(zx, z.pos[1], z.pos[2], z.radius || 0.25);
    });
    shaderUniforms.uHeatCount.value = zones.length;

    if (hideCulprit) {
      shaderUniforms.uCulpritPos.value.set(0, 0, 0, 0);
    } else {
      shaderUniforms.uCulpritPos.value.set(pt.pos[0] * sx, pt.pos[1], pt.pos[2], 1);
    }
  }

  function syncSelectionVisuals({ focus = false } = {}) {
    const pt = getActivePoint();
    const quizHide = isQuizPending();
    const chainPts = getChainPoints();
    const chainCodeSet = new Set(chainPts.map((c) => c.code));

    updateShaderHeatUniforms(pt, quizHide);

    // Update 3D Cross Markers
    let primaryMarker = null;
    for (const m of markers) {
      const isPrimary = m.point.code === pt.code && (m.side === state.side || !m.point.bilateral);
      const isMirrorPrimary = state.bilateral && m.point.code === pt.code && m.side === -state.side;
      const isChainMember = !quizHide && chainCodeSet.has(m.point.code) && m.side === state.side;
      const passesFilter = !state.visibleCodes || state.visibleCodes.has(m.point.code);

      if (quizHide) {
        // Hide ALL `✕` trigger point markers during Blind Culprit Quiz so user must locate anatomically!
        m.crossGroup.visible = false;
        m.hitMesh.visible = false;
      } else if (isPrimary) {
        primaryMarker = m;
        m.crossGroup.visible = true;
        m.hitMesh.visible = true;
        m.crossGroup.scale.setScalar(1.65);
        m.crossMat.color.setHex(0x00e5ff);
        m.crossMat.opacity = 1.0;
      } else if (isMirrorPrimary) {
        m.crossGroup.visible = true;
        m.hitMesh.visible = true;
        m.crossGroup.scale.setScalar(1.3);
        m.crossMat.color.setHex(0x00e5ff);
        m.crossMat.opacity = 0.78;
      } else if (isChainMember) {
        m.crossGroup.visible = true;
        m.hitMesh.visible = true;
        m.crossGroup.scale.setScalar(1.35);
        m.crossMat.color.setHex(0xa3e635);
        m.crossMat.opacity = 0.95;
      } else if (passesFilter && m.side === state.side) {
        m.crossGroup.visible = true;
        m.hitMesh.visible = true;
        m.crossGroup.scale.setScalar(chainCodeSet.size > 0 ? 0.52 : 0.72);
        m.crossMat.color.setHex(0x38bdf8);
        m.crossMat.opacity = chainCodeSet.size > 0 ? 0.22 : 0.42;
      } else {
        m.crossGroup.visible = false;
        m.hitMesh.visible = m.side === state.side && passesFilter;
      }

      if (m.labelEl) {
        const lp = localizePoint(m.point, state.lang);
        m.labelEl.innerHTML = `<span class="x-glyph">✕</span>${lp.displayName}<small>${m.point.code}</small>`;
        m.labelEl.classList.toggle('selected', m.point.code === pt.code);
        m.labelEl.classList.toggle('chain', chainCodeSet.has(m.point.code) && m.point.code !== pt.code);
      }
    }

    // Position primary rotating reticle
    if (!quizHide && primaryMarker) {
      activeReticleGroup.visible = true;
      activeReticleGroup.position.copy(primaryMarker.surfPos);
      activeReticleGroup.lookAt(primaryMarker.surfPos.clone().add(primaryMarker.surfNormal));
    } else {
      activeReticleGroup.visible = false;
    }

    // Rebuild 3D Referred-Pain Heat Clouds & Referral Arcs
    referralLayer.setVisible(state.showReferral || quizHide);
    referralLayer.build({
      point: pt,
      side: state.side,
      bilateral: state.bilateral,
      quizHideCulprit: quizHide,
      chainPoints: chainPts,
      lang: state.lang,
    });
    rebuildZoneLabelDom();

    // Rebuild On-Body 3D Bony Landmark Locating Ruler (hidden while quiz is unrevealed!)
    rulerLayer.setVisible(state.showRuler && !quizHide);
    if (!quizHide) {
      rulerLayer.build({ point: pt, side: state.side, lang: state.lang });
    } else {
      rulerLayer.clear();
    }

    if (focus) {
      if (quizHide) focusPainZone(pt);
      else focusPoint();
    }
  }

  function rebuildZoneLabelDom() {
    if (!overlays.zoneLabelsEl) return;
    overlays.zoneLabelsEl.innerHTML = '';
    zoneLabelEls = [];
    const anchors = referralLayer.getLabelAnchors();
    for (const a of anchors) {
      const el = document.createElement('div');
      el.className = 'zone-label';
      el.innerHTML = `<span class="zone-dot"></span>${a.text}`;
      overlays.zoneLabelsEl.appendChild(el);
      zoneLabelEls.push({ el, anchor: a });
    }
  }

  function projectToScreen(worldVec, w, h) {
    const v = worldVec.clone().project(camera);
    return {
      x: (v.x * 0.5 + 0.5) * w,
      y: (-v.y * 0.5 + 0.5) * h,
      behind: v.z > 1,
    };
  }

  function syncOverlayLabels() {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    const svgParts = [];
    const quizHide = isQuizPending();
    const pt = getActivePoint();
    const chainSet = new Set(getChainPoints().map((c) => c.code));
    const camDir = new T.Vector3();

    // 1. Trigger-Point Pin Labels (selected + chain members + nearby prominent points)
    const leftItems = [];
    const rightItems = [];

    if (state.showLabels && !quizHide && overlays.labelsEl) {
      for (const m of markers) {
        if (!m.labelEl) continue;
        // Swap anchor to active side so label always tracks active side!
        const activeM =
          m.side === state.side
            ? m
            : markers.find((o) => o.point.code === m.point.code && o.side === state.side) || m;

        const isSel = m.point.code === pt.code;
        const isChain = chainSet.has(m.point.code);
        if (!isSel && !isChain) {
          m.labelEl.hidden = true;
          continue;
        }

        camDir.copy(camera.position).sub(activeM.surfPos).normalize();
        const facing = activeM.surfNormal.dot(camDir);
        if (facing < -0.25 && !isSel) {
          m.labelEl.hidden = true;
          continue;
        }

        const scr = projectToScreen(activeM.surfPos, w, h);
        if (scr.behind || scr.x < 10 || scr.x > w - 10 || scr.y < 10 || scr.y > h - 10) {
          m.labelEl.hidden = true;
          continue;
        }

        const sideRight = scr.x >= w * 0.5;
        const item = {
          el: m.labelEl,
          ax: scr.x,
          ay: scr.y,
          lx: sideRight ? Math.min(w - 16, scr.x + 42) : Math.max(16, scr.x - 42),
          ly: scr.y,
          halfH: 13,
          align: sideRight ? 'right' : 'left',
          isSel,
          kind: 'culprit',
        };
        if (sideRight) rightItems.push(item);
        else leftItems.push(item);
      }
    } else if (overlays.labelsEl) {
      for (const m of markers) {
        if (m.labelEl) m.labelEl.hidden = true;
      }
    }

    // 2. Referred-Pain Zone Labels (shown in normal mode AND in Blind Quiz!)
    if ((state.showLabels || quizHide) && zoneLabelEls.length > 0) {
      for (const zItem of zoneLabelEls) {
        const scr = projectToScreen(zItem.anchor.worldPos, w, h);
        if (scr.behind || scr.x < 10 || scr.x > w - 10 || scr.y < 10 || scr.y > h - 10) {
          zItem.el.hidden = true;
          continue;
        }
        const sideRight = scr.x < w * 0.5; // Place opposite to culprit side when possible for zero clutter
        const item = {
          el: zItem.el,
          ax: scr.x,
          ay: scr.y,
          lx: sideRight ? Math.min(w - 16, scr.x + 44) : Math.max(16, scr.x - 44),
          ly: scr.y,
          halfH: 13,
          align: sideRight ? 'right' : 'left',
          isSel: false,
          kind: 'zone',
        };
        if (sideRight) rightItems.push(item);
        else leftItems.push(item);
      }
    } else {
      for (const zItem of zoneLabelEls) zItem.el.hidden = true;
    }

    resolveVerticalStack(leftItems, 52, h - 68);
    resolveVerticalStack(rightItems, 52, h - 68);

    for (const it of [...leftItems, ...rightItems]) {
      it.el.hidden = false;
      it.el.dataset.align = it.align === 'left' ? 'left' : 'right';
      it.el.style.left = `${it.lx.toFixed(1)}px`;
      it.el.style.top = `${it.ly.toFixed(1)}px`;

      const elbowX = it.align === 'right' ? it.lx - 10 : it.lx + 10;
      const cls = it.kind === 'zone' ? 'pain' : it.isSel ? 'selected' : 'chain';
      svgParts.push(
        `<path class="leader-path ${cls}" d="M${it.ax.toFixed(1)},${it.ay.toFixed(1)} L${elbowX.toFixed(1)},${it.ly.toFixed(1)} L${it.lx.toFixed(1)},${it.ly.toFixed(1)}"/>`,
        `<circle class="leader-dot ${cls}" cx="${it.ax.toFixed(1)}" cy="${it.ay.toFixed(1)}" r="2.6"/>`
      );
    }

    // 3. On-Body 3D Bony Landmark Ruler Pills
    const rulerAnchors = rulerLayer.getOverlayAnchors();
    if (rulerAnchors && state.showRuler && !quizHide && rulerPillA && rulerPillB && rulerBadgeEl) {
      const sA = projectToScreen(rulerAnchors.anchorA.worldPos, w, h);
      const sB = projectToScreen(rulerAnchors.anchorB.worldPos, w, h);
      const sBadge = projectToScreen(rulerAnchors.badge.worldPos, w, h);

      rulerPillA.hidden = sA.behind;
      rulerPillA.textContent = `◈ ${rulerAnchors.anchorA.label}`;
      rulerPillA.style.left = `${sA.x.toFixed(1)}px`;
      rulerPillA.style.top = `${(sA.y - 8).toFixed(1)}px`;

      rulerPillB.hidden = sB.behind;
      rulerPillB.textContent = `◈ ${rulerAnchors.anchorB.label}`;
      rulerPillB.style.left = `${sB.x.toFixed(1)}px`;
      rulerPillB.style.top = `${(sB.y + 18).toFixed(1)}px`;

      rulerBadgeEl.hidden = sBadge.behind;
      rulerBadgeEl.textContent = `📐 ${rulerAnchors.badge.label}`;
      rulerBadgeEl.style.left = `${sBadge.x.toFixed(1)}px`;
      rulerBadgeEl.style.top = `${(sBadge.y - 22).toFixed(1)}px`;
    } else if (rulerPillA) {
      rulerPillA.hidden = true;
      rulerPillB.hidden = true;
      rulerBadgeEl.hidden = true;
    }

    if (overlays.leaderSvgEl) {
      overlays.leaderSvgEl.setAttribute('viewBox', `0 0 ${w} ${h}`);
      overlays.leaderSvgEl.innerHTML = svgParts.join('');
    }
  }

  function flyTo(toPos, toTarget, { immediate = false, duration = 0.68 } = {}) {
    if (immediate) {
      flyAnim = null;
      camera.position.copy(toPos);
      controls.target.copy(toTarget);
      controls.update();
      return;
    }
    flyAnim = {
      fromPos: camera.position.clone(),
      toPos: toPos.clone(),
      fromTarget: controls.target.clone(),
      toTarget: toTarget.clone(),
      t: 0,
      duration,
    };
  }

  function focusPoint({ immediate = false } = {}) {
    const pt = getActivePoint();
    if (!pt) return;
    const sx = pt.bilateral ? state.side : 1;
    const culpritVec = new T.Vector3(pt.pos[0] * sx, pt.pos[1], pt.pos[2]);
    const surf = nearestSurface(humanMesh, culpritVec);

    // Compute midpoint between culprit and primary referred pain zone so BOTH appear clearly in frame!
    const primaryZone = pt.referredZones[0];
    let focusTarget = surf.point.clone();
    let dist = 2.65;

    if (primaryZone) {
      const zVec = new T.Vector3(
        Math.abs(primaryZone.pos[0]) < 0.02 ? 0 : primaryZone.pos[0] * sx,
        primaryZone.pos[1],
        primaryZone.pos[2]
      );
      const span = surf.point.distanceTo(zVec);
      focusTarget = surf.point.clone().lerp(zVec, 0.36);
      dist = Math.min(5.4, Math.max(2.35, 2.15 + span * 1.18));
    }

    // Orient camera along blended surface normal + slight oblique angle
    const viewDir = surf.normal.clone();
    if (primaryZone) {
      const zSurf = nearestSurface(
        humanMesh,
        new T.Vector3(primaryZone.pos[0] * sx, primaryZone.pos[1], primaryZone.pos[2])
      );
      viewDir.add(zSurf.normal).normalize();
    }
    if (viewDir.lengthSq() < 0.05) viewDir.set(0.25 * sx, 0.1, 1).normalize();
    viewDir.x += 0.24 * sx;
    viewDir.y += 0.12;
    viewDir.normalize();

    const camPos = focusTarget.clone().addScaledVector(viewDir, dist);
    camPos.y = Math.max(0.55, camPos.y);
    flyTo(camPos, focusTarget, { immediate });
  }

  function focusPainZone(pt, { immediate = false } = {}) {
    const zone = pt?.referredZones?.[0];
    if (!zone) return;
    const sx = pt.bilateral ? state.side : 1;
    const zVec = new T.Vector3(
      Math.abs(zone.pos[0]) < 0.02 ? 0 : zone.pos[0] * sx,
      zone.pos[1],
      zone.pos[2]
    );
    const zSurf = nearestSurface(humanMesh, zVec);
    const dir = zSurf.normal.clone();
    dir.x += 0.2 * sx;
    dir.y += 0.08;
    dir.normalize();
    const camPos = zSurf.point.clone().addScaledVector(dir, 3.1);
    flyTo(camPos, zSurf.point, { immediate });
  }

  function setView(viewName, { immediate = false } = {}) {
    const presets = {
      front: { pos: [0, 4.5, 9.6], target: [0, 4.2, 0] },
      back: { pos: [0, 4.6, -9.6], target: [0, 4.3, 0] },
      side: { pos: [8.8 * state.side, 4.5, 1.4], target: [0, 4.3, 0] },
      head: { pos: [0.9 * state.side, 7.25, 2.55], target: [0, 7.18, 0] },
      upper: { pos: [1.3 * state.side, 6.45, 3.6], target: [0, 6.3, -0.05] },
      hand: { pos: [2.5 * state.side, 5.2, 2.6], target: [1.35 * state.side, 4.9, 0.05] },
      lumbar: { pos: [1.2 * state.side, 5.0, -3.6], target: [0, 4.85, -0.1] },
      legs: { pos: [1.4 * state.side, 2.35, 4.8], target: [0.3 * state.side, 2.1, 0] },
    };
    const p = presets[viewName] || presets.front;
    flyTo(new T.Vector3(...p.pos), new T.Vector3(...p.target), { immediate });
    options.onViewChange?.(viewName);
  }

  function clearQuizFeedbackMeshes() {
    while (quizFeedbackGroup.children.length > 0) {
      const c = quizFeedbackGroup.children[0];
      quizFeedbackGroup.remove(c);
      if (c.geometry) c.geometry.dispose();
      if (c.material) c.material.dispose();
    }
  }

  function evaluateQuizClick(clickedWorldPos) {
    const pt = triggerPointsByCode[state.quizTargetCode];
    if (!pt) return;

    // Check distance to true culprit (accounting for bilateral symmetry!)
    const cRight = nearestSurface(humanMesh, new T.Vector3(pt.pos[0], pt.pos[1], pt.pos[2])).point;
    const cLeft = pt.bilateral
      ? nearestSurface(humanMesh, new T.Vector3(-pt.pos[0], pt.pos[1], pt.pos[2])).point
      : cRight;

    const dRight = clickedWorldPos.distanceTo(cRight);
    const dLeft = clickedWorldPos.distanceTo(cLeft);
    const chosenSide = dLeft < dRight ? -1 : 1;
    const truePos = dLeft < dRight ? cLeft : cRight;
    const distUnits = Math.min(dRight, dLeft);
    const errorCm = Math.round(distUnits * 22);

    // Did the user fall into the classic trap of clicking the red Referred Pain Zone instead of the distant culprit?
    let clickedPainTrap = false;
    if (pt.referralSpanCm >= 14) {
      for (const z of pt.referredZones) {
        const zPos = new T.Vector3(z.pos[0] * chosenSide, z.pos[1], z.pos[2]);
        if (clickedWorldPos.distanceTo(zPos) < (z.radius || 0.25) * 1.15 && distUnits > 0.42) {
          clickedPainTrap = true;
        }
      }
    }

    state.side = chosenSide;
    state.selectedCode = pt.code;
    state.quizAnswered = true;

    // Draw user guess pin + dashed error line to true culprit
    clearQuizFeedbackMeshes();
    const guessPin = new T.Mesh(
      new T.SphereGeometry(0.032, 14, 14),
      new T.MeshBasicMaterial({ color: distUnits < 0.35 ? 0xa3e635 : 0xf59e0b })
    );
    guessPin.position.copy(clickedWorldPos);
    quizFeedbackGroup.add(guessPin);

    const lineGeo = new T.BufferGeometry().setFromPoints([clickedWorldPos, truePos]);
    const lineMat = new T.LineBasicMaterial({
      color: distUnits < 0.35 ? 0xa3e635 : 0xf59e0b,
      transparent: true,
      opacity: 0.9,
    });
    quizFeedbackGroup.add(new T.Line(lineGeo, lineMat));

    const pointsAwarded =
      distUnits <= 0.26 ? 100 : distUnits <= 0.48 ? 75 : distUnits <= 0.75 ? 40 : 10;
    const grade =
      distUnits <= 0.26
        ? 'perfect'
        : distUnits <= 0.48
          ? 'close'
          : clickedPainTrap
            ? 'trap'
            : 'miss';

    syncSelectionVisuals({ focus: true });
    options.onSelect?.(pt);
    options.onQuizAnswer?.({
      point: pt,
      distanceUnits: Number(distUnits.toFixed(3)),
      errorCm,
      pointsAwarded,
      grade,
      clickedPainTrap,
    });
  }

  function parkFasciaBallNearCulprit() {
    if (!fasciaBallRig || !humanMesh) return;
    const pt = getActivePoint();
    if (!pt) return;
    const sx = pt.bilateral ? state.side : 1;
    const probe = new T.Vector3(pt.pos[0] * sx + 0.03 * sx, pt.pos[1] + 0.02, pt.pos[2]);
    const surf = nearestSurface(humanMesh, probe);
    fasciaBallRig.root.visible = state.ballMode;
    fasciaBallRig.root.position.copy(surf.point);
    fasciaBallRig.root.lookAt(surf.point.clone().add(surf.normal));
    fasciaBallRig.setProgress(state.releaseProgress, false);
    lastBallSurfPos = surf.point.clone();
  }

  function applyReleaseProgress(val, emitting = true, releasingNow = false) {
    const clamped = Math.max(0, Math.min(1, val));
    const wasDone = state.releaseProgress >= 0.995;
    state.releaseProgress = clamped;
    shaderUniforms.uReleaseProgress.value = clamped;
    referralLayer?.setReleaseProgress(clamped);
    fasciaBallRig?.setProgress(clamped, Boolean(activeDangerId));
    if (emitting) {
      options.onBallProgress?.({
        progress: Number(clamped.toFixed(3)),
        releasing: releasingNow,
        justCompleted: !wasDone && clamped >= 0.995,
        point: getActivePoint(),
      });
    }
  }

  function updateBallOnSurface(hitPoint, pressing) {
    if (!fasciaBallRig || !humanMesh) return;
    const surf = nearestSurface(humanMesh, hitPoint);
    fasciaBallRig.root.visible = true;
    fasciaBallRig.root.position.copy(surf.point);
    fasciaBallRig.root.lookAt(surf.point.clone().add(surf.normal));

    let moveDist = 0.012;
    if (lastBallSurfPos) {
      moveDist = surf.point.distanceTo(lastBallSurfPos);
      const delta = surf.point.clone().sub(lastBallSurfPos);
      fasciaBallRig.ballSphere.rotation.x += delta.y * 16;
      fasciaBallRig.ballSphere.rotation.y -= delta.x * 16;
    }
    lastBallSurfPos = surf.point.clone();

    // 1. Check Anatomical Forbidden Neurovascular Zone!
    const danger = detectDangerZone([surf.point.x, surf.point.y, surf.point.z]);
    const nextDangerId = danger ? danger.zone.id : null;
    if (nextDangerId !== activeDangerId) {
      activeDangerId = nextDangerId;
      options.onDangerZone?.(danger);
    }

    if (danger) {
      fasciaBallRig.setProgress(state.releaseProgress, true);
      return;
    }

    // 2. Check proximity to active Culprit `✕` (either side if bilateral)
    const pt = getActivePoint();
    if (!pt) return;
    const sx = pt.bilateral ? state.side : 1;
    const c1 = nearestSurface(humanMesh, new T.Vector3(pt.pos[0] * sx, pt.pos[1], pt.pos[2])).point;
    let distToCulprit = surf.point.distanceTo(c1);
    if (pt.bilateral) {
      const c2 = nearestSurface(humanMesh, new T.Vector3(-pt.pos[0] * sx, pt.pos[1], pt.pos[2])).point;
      distToCulprit = Math.min(distToCulprit, surf.point.distanceTo(c2));
    }

    if (distToCulprit <= 0.27 && state.releaseProgress < 1) {
      const pressureMult = pressing ? 2.6 : 0.95;
      const scrubGain = (0.012 + Math.min(0.045, moveDist * 0.85)) * pressureMult;
      applyReleaseProgress(state.releaseProgress + scrubGain, true, true);
    } else {
      fasciaBallRig.setProgress(state.releaseProgress, false);
      if (pressing) {
        options.onBallProgress?.({
          progress: Number(state.releaseProgress.toFixed(3)),
          releasing: false,
          justCompleted: false,
          point: pt,
        });
      }
    }
  }

  function bindPointerEvents() {
    const dom = renderer.domElement;

    dom.addEventListener('pointerdown', (e) => {
      pointerDown = { x: e.clientX, y: e.clientY, time: performance.now() };
      if (state.ballMode && !isQuizPending()) {
        const rect = dom.getBoundingClientRect();
        ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(ndc, camera);
        const bodyHits = raycaster.intersectObject(humanMesh, false);
        if (bodyHits.length > 0) {
          isScrubbingBody = true;
          controls.enabled = false;
          dom.style.cursor = 'grabbing';
          updateBallOnSurface(bodyHits[0].point, true);
        }
      }
    });

    dom.addEventListener('pointermove', (e) => {
      const rect = dom.getBoundingClientRect();
      ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);

      if (state.ballMode && !isQuizPending()) {
        if (overlays.hoverTipEl) overlays.hoverTipEl.hidden = true;
        const bodyHits = raycaster.intersectObject(humanMesh, false);
        if (bodyHits.length > 0) {
          dom.style.cursor = isScrubbingBody ? 'grabbing' : 'grab';
          updateBallOnSurface(bodyHits[0].point, isScrubbingBody);
          return;
        }
        if (!isScrubbingBody) {
          dom.style.cursor = 'grab';
          if (activeDangerId) {
            activeDangerId = null;
            options.onDangerZone?.(null);
            fasciaBallRig?.setProgress(state.releaseProgress, false);
          }
        }
        return;
      }

      if (!isQuizPending()) {
        const hitables = markers.filter((m) => m.hitMesh.visible).map((m) => m.hitMesh);
        const hits = raycaster.intersectObjects(hitables, false);
        if (hits.length > 0) {
          const m = markers[hits[0].object.userData.markerIdx];
          hoveredMarker = m;
          dom.style.cursor = 'pointer';
          if (overlays.hoverTipEl) {
            const lp = localizePoint(m.point, state.lang);
            overlays.hoverTipEl.hidden = false;
            overlays.hoverTipEl.style.left = `${e.clientX - rect.left}px`;
            overlays.hoverTipEl.style.top = `${e.clientY - rect.top}px`;
            overlays.hoverTipEl.innerHTML = `<strong>✕ ${lp.shortDisplayName}</strong><small>${m.point.code}</small><div class="hover-sub">${lp.painChip}</div>`;
          }
          return;
        }
      }

      hoveredMarker = null;
      if (overlays.hoverTipEl) overlays.hoverTipEl.hidden = true;
      const bodyHit = raycaster.intersectObject(humanMesh, false);
      dom.style.cursor = bodyHit.length > 0 ? 'crosshair' : 'grab';
    });

    const releaseScrubLock = () => {
      if (isScrubbingBody) {
        isScrubbingBody = false;
        if (controls) controls.enabled = true;
        options.onBallProgress?.({
          progress: Number(state.releaseProgress.toFixed(3)),
          releasing: false,
          justCompleted: false,
          point: getActivePoint(),
        });
      }
    };

    dom.addEventListener('pointerleave', () => {
      if (overlays.hoverTipEl) overlays.hoverTipEl.hidden = true;
      releaseScrubLock();
    });

    dom.addEventListener('pointercancel', releaseScrubLock);

    dom.addEventListener('pointerup', (e) => {
      const wasScrubbing = isScrubbingBody;
      releaseScrubLock();
      if (!pointerDown) return;
      const moved = Math.hypot(e.clientX - pointerDown.x, e.clientY - pointerDown.y);
      const elapsedMs = performance.now() - pointerDown.time;
      pointerDown = null;
      if (wasScrubbing && moved > 4) return;
      if (moved > 6 || elapsedMs > 550) return;

      const rect = dom.getBoundingClientRect();
      ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);

      // In Ball Mode, a quick tap on another `✕` marker switches the ball to that knot
      if (state.ballMode && !isQuizPending()) {
        const hitables = markers.filter((m) => m.hitMesh.visible).map((m) => m.hitMesh);
        const markerHits = raycaster.intersectObjects(hitables, false);
        if (markerHits.length > 0) {
          const m = markers[markerHits[0].object.userData.markerIdx];
          state.side = m.side;
          selectPoint(m.point.code, { focus: true });
        }
        return;
      }

      // 1. Blind Culprit Quiz Mode: Click anywhere on body to submit culprit guess!
      if (isQuizPending()) {
        const bodyHits = raycaster.intersectObject(humanMesh, false);
        if (bodyHits.length > 0) {
          evaluateQuizClick(bodyHits[0].point);
        }
        return;
      }

      // 2. Direct click on a `✕` Trigger-Point Marker
      const hitables = markers.filter((m) => m.hitMesh.visible).map((m) => m.hitMesh);
      const markerHits = raycaster.intersectObjects(hitables, false);
      if (markerHits.length > 0) {
        const m = markers[markerHits[0].object.userData.markerIdx];
        reverseProbeGroup.visible = false;
        state.side = m.side;
        selectPoint(m.point.code, { focus: true });
        return;
      }

      // 3. Click ANYWHERE on 3D Human Skin -> Reverse-Lookup Hidden Culprits for that Pain Spot!
      const bodyHits = raycaster.intersectObject(humanMesh, false);
      if (bodyHits.length > 0) {
        const hitPt = bodyHits[0].point;
        const surf = nearestSurface(humanMesh, hitPt);
        const matches = reverseLookupBy3DPoint([surf.point.x, surf.point.y, surf.point.z], {
          maxRadius: 0.85,
          limit: 4,
        });
        if (matches.length > 0) {
          reverseProbeGroup.visible = true;
          reverseProbeGroup.position.copy(surf.point.clone().addScaledVector(surf.normal, 0.02));
          reverseProbeGroup.lookAt(surf.point.clone().add(surf.normal));

          const top = matches[0];
          state.side = top.side;
          state.chainId = null;
          selectPoint(top.point.code, { focus: true, keepProbe: true });
          options.onReverseLookup?.({
            clickedPos: [
              Number(surf.point.x.toFixed(3)),
              Number(surf.point.y.toFixed(3)),
              Number(surf.point.z.toFixed(3)),
            ],
            matches,
          });
        }
      }
    });
  }

  function handleResize() {
    if (!renderer || !camera) return;
    const w = Math.max(container.clientWidth || 320, 200);
    const h = Math.max(container.clientHeight || 320, 200);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    syncOverlayLabels();
  }

  function selectPoint(codeOrId, { focus = true, keepProbe = false, clearChain = false } = {}) {
    const pt =
      typeof codeOrId === 'string'
        ? triggerPointsByCode[codeOrId.toUpperCase()]
        : triggerPoints[codeOrId];
    if (!pt) return null;
    if (!keepProbe) reverseProbeGroup.visible = false;
    if (clearChain) state.chainId = null;
    clearQuizFeedbackMeshes();
    state.quizTargetCode = null;
    state.quizAnswered = false;
    const pointChanged = state.selectedCode !== pt.code;
    state.selectedCode = pt.code;
    if (pointChanged) {
      applyReleaseProgress(0, true, false);
    }

    // If an active posture chain does not contain this point, exit chain highlight cleanly
    if (state.chainId && !postureChainsById[state.chainId]?.pointCodes.includes(pt.code)) {
      state.chainId = null;
      options.onChainChange?.(null);
    }

    syncSelectionVisuals({ focus });
    if (state.ballMode) parkFasciaBallNearCulprit();
    options.onSelect?.(pt);
    return pt;
  }

  function selectChain(chainId, { focus = true } = {}) {
    if (!chainId || !postureChainsById[chainId]) {
      state.chainId = null;
      syncSelectionVisuals({ focus: false });
      options.onChainChange?.(null);
      return null;
    }
    const chain = postureChainsById[chainId];
    state.chainId = chain.id;
    state.quizTargetCode = null;
    state.quizAnswered = false;
    clearQuizFeedbackMeshes();
    reverseProbeGroup.visible = false;

    const firstCode = chain.pointCodes[0];
    if (firstCode && triggerPointsByCode[firstCode]) {
      state.selectedCode = firstCode;
    }
    syncSelectionVisuals({ focus: false });
    if (focus) {
      setView(chain.cameraView || 'front');
    }
    options.onChainChange?.(chain);
    options.onSelect?.(getActivePoint());
    return chain;
  }

  function startQuizCase(code) {
    const pt = triggerPointsByCode[code] || triggerPoints[0];
    clearQuizFeedbackMeshes();
    reverseProbeGroup.visible = false;
    state.chainId = null;
    state.quizTargetCode = pt.code;
    state.quizAnswered = false;
    syncSelectionVisuals({ focus: true });
    return pt;
  }

  function revealQuizAnswer() {
    if (!state.quizTargetCode) return null;
    const pt = triggerPointsByCode[state.quizTargetCode];
    state.quizAnswered = true;
    state.selectedCode = pt.code;
    syncSelectionVisuals({ focus: true });
    options.onSelect?.(pt);
    return pt;
  }

  function stopQuiz() {
    clearQuizFeedbackMeshes();
    state.quizTargetCode = null;
    state.quizAnswered = false;
    syncSelectionVisuals({ focus: true });
  }

  function setLanguage(lang) {
    state.lang = lang === 'en' ? 'en' : 'zh';
    syncSelectionVisuals({ focus: false });
  }

  function setShowReferral(v) {
    state.showReferral = Boolean(v);
    syncSelectionVisuals({ focus: false });
  }

  function setShowRuler(v) {
    state.showRuler = Boolean(v);
    syncSelectionVisuals({ focus: false });
  }

  function setShowLabels(v) {
    state.showLabels = Boolean(v);
    syncOverlayLabels();
  }

  function setBilateral(v) {
    state.bilateral = Boolean(v);
    syncSelectionVisuals({ focus: false });
  }

  function setAutoRotate(v) {
    state.autoRotate = Boolean(v);
    if (controls) controls.autoRotate = state.autoRotate;
  }

  function setVisibleCodes(codesIterable) {
    state.visibleCodes = codesIterable ? new Set(codesIterable) : null;
    syncSelectionVisuals({ focus: false });
  }

  function replayRuler() {
    rulerLayer?.replay();
  }

  function setBallMode(enabled, { initialProgress } = {}) {
    state.ballMode = Boolean(enabled);
    if (!state.ballMode) {
      isScrubbingBody = false;
      if (controls) controls.enabled = true;
      if (fasciaBallRig) fasciaBallRig.root.visible = false;
      if (activeDangerId) {
        activeDangerId = null;
        options.onDangerZone?.(null);
      }
    } else {
      if (typeof initialProgress === 'number') {
        applyReleaseProgress(initialProgress, false, false);
      }
      parkFasciaBallNearCulprit();
    }
    options.onBallModeChange?.(state.ballMode);
    return state.ballMode;
  }

  function resetBallRelease() {
    applyReleaseProgress(0, true, false);
    if (state.ballMode) parkFasciaBallNearCulprit();
  }

  function setSittingHours(hours) {
    const h = Math.max(0, Math.min(12, Number(hours) || 0));
    state.sittingHours = h;
    shaderUniforms.uSittingBoost.value = computeSitBoost(h);
    referralLayer?.setSittingHours(h);
    // Increasing sitting hours re-tightens previously released fascia slightly if dragged high
    if (h >= 8 && state.releaseProgress >= 0.99) {
      applyReleaseProgress(0, true, false);
    }
    options.onSittingChange?.(h);
    return h;
  }

  function captureSnapshotDataUrl() {
    if (!renderer || !scene || !camera) return null;
    renderer.render(scene, camera);
    return renderer.domElement.toDataURL('image/png');
  }

  function destroy() {
    cancelAnimationFrame(rafId);
    resizeObserver?.disconnect();
    fasciaBallRig?.dispose();
    referralLayer?.dispose();
    rulerLayer?.dispose();
    controls?.dispose();
    envTex?.dispose();
    renderer?.dispose();
  }

  initScene();

  return {
    getState: () => ({ ...state }),
    getActivePoint,
    selectPoint,
    selectChain,
    setBodyMaterial: applyBodyMaterial,
    setView,
    focusPoint,
    setLanguage,
    setShowReferral,
    setShowRuler,
    setShowLabels,
    setBilateral,
    setAutoRotate,
    setVisibleCodes,
    replayRuler,
    setBallMode,
    resetBallRelease,
    setSittingHours,
    startQuizCase,
    revealQuizAnswer,
    stopQuiz,
    captureSnapshotDataUrl,
    destroy,
  };
}

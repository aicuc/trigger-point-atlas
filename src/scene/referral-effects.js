/**
 * 3D Referred-Pain Surface Heat Clouds, Surface-Hugging Referral Arcs,
 * Streaming Pain-Impulse Particles, and 6-Chain Kinetic Compensation Conduits.
 */
import * as T from '../vendor/three.module.js';
import { nearestSurface } from './human-model.js';

function createHeatPatchTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(128, 128, 6, 128, 128, 124);
    g.addColorStop(0.0, 'rgba(254, 240, 138, 0.92)');
    g.addColorStop(0.24, 'rgba(255, 122, 69, 0.84)');
    g.addColorStop(0.56, 'rgba(255, 77, 79, 0.56)');
    g.addColorStop(0.82, 'rgba(185, 28, 28, 0.22)');
    g.addColorStop(1.0, 'rgba(127, 29, 29, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle isotherm diagnostic rings
    ctx.strokeStyle = 'rgba(255, 237, 160, 0.42)';
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.arc(128, 128, 56, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 95, 86, 0.48)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([10, 6]);
    ctx.beginPath();
    ctx.arc(128, 128, 92, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function createPulseDotTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0.0, 'rgba(255, 255, 255, 1)');
    g.addColorStop(0.32, 'rgba(255, 158, 102, 0.92)');
    g.addColorStop(0.7, 'rgba(255, 77, 79, 0.4)');
    g.addColorStop(1.0, 'rgba(255, 77, 79, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

/**
 * Builds a smooth 3D CatmullRomCurve3 from culprit `startSurf` to referred pain `endSurf`
 * that wraps cleanly OUTSIDE the body mesh (never slicing blindly through chest/pelvis).
 */
export function buildSurfaceClearingCurve(humanMesh, startSurf, endSurf, sideSign = 1) {
  const p0 = startSurf.point.clone().addScaledVector(startSurf.normal, 0.025);
  const p1 = endSurf.point.clone().addScaledVector(endSurf.normal, 0.028);
  const chordDist = p0.distanceTo(p1);

  if (chordDist < 0.08) {
    const mid = p0.clone().lerp(p1, 0.5).addScaledVector(startSurf.normal, 0.06);
    return new T.CatmullRomCurve3([p0, mid, p1]);
  }

  const crossesFrontBack = p0.z * p1.z < -0.015;
  const steps = Math.min(12, Math.max(5, Math.round(chordDist * 4.5)));
  const waypoints = [p0];

  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const arch = Math.sin(t * Math.PI);
    const sample = p0.clone().lerp(p1, t);

    // Bow laterally when wrapping from anterior to posterior (e.g., Scalenes -> Medial Scapula, Infraspinatus -> Front Shoulder)
    if (crossesFrontBack) {
      const lateralSign = Math.abs(p0.x) > 0.05 || Math.abs(p1.x) > 0.05 ? sideSign : 1;
      sample.x += lateralSign * arch * Math.min(0.42, 0.18 + chordDist * 0.14);
    }

    const snapped = nearestSurface(humanMesh, sample);
    // Keep whichever is further from the body centerline/interior, plus a graceful arc clearance above skin
    const clearance = 0.038 + arch * Math.min(0.22, 0.055 + chordDist * 0.065);
    const lifted = snapped.point.clone().addScaledVector(snapped.normal, clearance);
    waypoints.push(lifted);
  }

  waypoints.push(p1);
  return new T.CatmullRomCurve3(waypoints, false, 'catmullrom', 0.45);
}

function createGradientArcMesh(curve, colorStartHex, colorMidHex, colorEndHex, radius = 0.013) {
  const tubularSegments = 48;
  const geo = new T.TubeGeometry(curve, tubularSegments, radius, 8, false);
  const posAttr = geo.attributes.position;
  const colors = new Float32Array(posAttr.count * 3);

  const cStart = new T.Color(colorStartHex);
  const cMid = new T.Color(colorMidHex);
  const cEnd = new T.Color(colorEndHex);
  const tmp = new T.Color();

  const ringVerts = 9; // radialSegments(8) + 1
  for (let i = 0; i < posAttr.count; i++) {
    const segIdx = Math.floor(i / ringVerts);
    const t = Math.min(1, segIdx / tubularSegments);
    if (t < 0.5) {
      tmp.copy(cStart).lerp(cMid, t * 2);
    } else {
      tmp.copy(cMid).lerp(cEnd, (t - 0.5) * 2);
    }
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  geo.setAttribute('color', new T.BufferAttribute(colors, 3));
  const mat = new T.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  return new T.Mesh(geo, mat);
}

/**
 * Conforms a circular multi-ring disc mesh onto the curved 3D skin around `centerSurf`
 * so Referred Pain Heat Clouds hug temples, shoulder blades, knees, and heels seamlessly!
 */
function createConformingHeatCloudMesh(humanMesh, centerVec, radius, heatTex) {
  const rings = 4;
  const segs = 24;
  const positions = [];
  const uvs = [];
  const indices = [];

  const surfCenter = nearestSurface(humanMesh, centerVec);
  const n = surfCenter.normal.clone();
  const refUp = Math.abs(n.y) > 0.9 ? new T.Vector3(0, 0, 1) : new T.Vector3(0, 1, 0);
  const tangentU = new T.Vector3().crossVectors(refUp, n).normalize();
  const tangentV = new T.Vector3().crossVectors(n, tangentU).normalize();

  // Center vertex
  const cLift = surfCenter.point.clone().addScaledVector(n, 0.016);
  positions.push(cLift.x, cLift.y, cLift.z);
  uvs.push(0.5, 0.5);

  const visualRadius = Math.max(0.16, radius * 0.96);

  for (let r = 1; r <= rings; r++) {
    const frac = r / rings;
    const rad = visualRadius * frac;
    for (let s = 0; s < segs; s++) {
      const ang = (s / segs) * Math.PI * 2;
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      const probe = surfCenter.point
        .clone()
        .addScaledVector(tangentU, cosA * rad)
        .addScaledVector(tangentV, sinA * rad);
      const snap = nearestSurface(humanMesh, probe);
      // Blend toward probe if snap jumped across an air gap (e.g., between legs or fingers)
      const useSnap = snap.point.distanceTo(surfCenter.point) <= visualRadius * 1.65;
      const pt = useSnap
        ? snap.point.clone().addScaledVector(snap.normal, 0.015)
        : probe.addScaledVector(n, 0.015);
      positions.push(pt.x, pt.y, pt.z);
      uvs.push(0.5 + cosA * frac * 0.5, 0.5 + sinA * frac * 0.5);
    }
  }

  // Ring 1 triangles around center (index 0)
  for (let s = 0; s < segs; s++) {
    const next = (s + 1) % segs;
    indices.push(0, 1 + s, 1 + next);
  }
  // Outer rings
  for (let r = 1; r < rings; r++) {
    const baseA = 1 + (r - 1) * segs;
    const baseB = 1 + r * segs;
    for (let s = 0; s < segs; s++) {
      const next = (s + 1) % segs;
      indices.push(baseA + s, baseB + s, baseB + next);
      indices.push(baseA + s, baseB + next, baseA + next);
    }
  }

  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);

  const mat = new T.MeshBasicMaterial({
    map: heatTex,
    transparent: true,
    opacity: 0.86,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });

  const mesh = new T.Mesh(geo, mat);
  return { mesh, surfCenter };
}

export function createReferralLayer(scene, humanMesh) {
  const root = new T.Group();
  root.name = 'referral-layer';
  scene.add(root);

  const heatTex = createHeatPatchTexture();
  const pulseTex = createPulseDotTexture();

  let activePatches = [];
  let activeArcs = [];
  let impulseSprites = [];
  let labelAnchors = [];
  let chainGroup = null;
  let releaseProgress = 0; // 0..1 (1 = knot fully released, red heat cools to calm cyan)
  let sittingHours = 6; // 0..12h sitting overload simulator

  function clearGroupChildren(grp) {
    while (grp.children.length > 0) {
      const child = grp.children[0];
      grp.remove(child);
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
        else child.material.dispose();
      }
    }
  }

  function clear() {
    if (chainGroup) {
      clearGroupChildren(chainGroup);
      root.remove(chainGroup);
      chainGroup = null;
    }
    clearGroupChildren(root);
    activePatches = [];
    activeArcs = [];
    impulseSprites = [];
    labelAnchors = [];
  }

  /**
   * Rebuilds referred pain clouds, surface-hugging referral arcs, and posture-chain conduits.
   * @param {object} params
   * @param {object} params.point - Selected trigger point
   * @param {number} params.side - 1 or -1
   * @param {boolean} params.bilateral - Whether to mirror on both sides
   * @param {boolean} params.quizHideCulprit - When true (Blind Quiz!), shows ONLY red pain clouds, hiding arcs!
   * @param {Array<object>} params.chainPoints - Optional array of points in an active Posture Chain
   * @param {string} params.lang - 'zh' | 'en'
   */
  function build({ point, side = 1, bilateral = false, quizHideCulprit = false, chainPoints = [], lang = 'zh' }) {
    clear();
    if (!point) return;

    const sides = bilateral && point.bilateral ? [side, -side] : [side];

    sides.forEach((s, sideIdx) => {
      const sx = point.bilateral ? s : 1;
      const culpritVec = new T.Vector3(point.pos[0] * sx, point.pos[1], point.pos[2]);
      const culpritSurf = nearestSurface(humanMesh, culpritVec);

      point.referredZones.forEach((zone, zIdx) => {
        const zx = Math.abs(zone.pos[0]) < 0.02 ? 0 : zone.pos[0] * sx;
        const zoneVec = new T.Vector3(zx, zone.pos[1], zone.pos[2]);
        const { mesh: patchMesh, surfCenter } = createConformingHeatCloudMesh(
          humanMesh,
          zoneVec,
          zone.radius || 0.24,
          heatTex
        );
        root.add(patchMesh);
        activePatches.push({ mesh: patchMesh, phase: zIdx * 0.9 + sideIdx * 0.4 });

        // Primary side gets floating pain-zone HTML label anchor
        if (sideIdx === 0) {
          labelAnchors.push({
            id: `${point.code}-Z${zIdx}`,
            text: lang === 'en' ? zone.enLabel : zone.label,
            worldPos: surfCenter.point.clone().addScaledVector(surfCenter.normal, 0.04),
            normal: surfCenter.normal.clone(),
          });
        }

        // Build surface-hugging referral arc + streaming impulses ONLY when culprit is revealed
        if (!quizHideCulprit) {
          const curve = buildSurfaceClearingCurve(humanMesh, culpritSurf, surfCenter, sx);
          const arcMesh = createGradientArcMesh(
            curve,
            0x00e5ff,
            0xff9f43,
            0xff4d4f,
            sideIdx === 0 ? 0.0135 : 0.0095
          );
          if (sideIdx > 0) arcMesh.material.opacity = 0.55;
          root.add(arcMesh);
          activeArcs.push(arcMesh);

          const pulseCount = sideIdx === 0 ? 3 : 2;
          for (let p = 0; p < pulseCount; p++) {
            const spMat = new T.SpriteMaterial({
              map: pulseTex,
              color: p % 2 === 0 ? 0x00e5ff : 0xff7a45,
              transparent: true,
              opacity: sideIdx === 0 ? 0.95 : 0.6,
              blending: T.AdditiveBlending,
              depthWrite: false,
            });
            const sprite = new T.Sprite(spMat);
            const scale = sideIdx === 0 ? 0.095 : 0.068;
            sprite.scale.set(scale, scale, scale);
            root.add(sprite);
            impulseSprites.push({
              sprite,
              curve,
              offset: p / pulseCount + zIdx * 0.17,
              speed: 0.42 + zIdx * 0.05,
              isChain: false,
            });
          }
        }
      });
    });

    // Build 6-Chain Kinetic Compensation Conduits (Volt Lime #a3e635) if a posture chain is active
    if (!quizHideCulprit && chainPoints && chainPoints.length >= 2) {
      chainGroup = new T.Group();
      root.add(chainGroup);
      const sx = side;
      for (let i = 0; i < chainPoints.length - 1; i++) {
        const a = chainPoints[i];
        const b = chainPoints[i + 1];
        const surfA = nearestSurface(
          humanMesh,
          new T.Vector3(a.pos[0] * (a.bilateral ? sx : 1), a.pos[1], a.pos[2])
        );
        const surfB = nearestSurface(
          humanMesh,
          new T.Vector3(b.pos[0] * (b.bilateral ? sx : 1), b.pos[1], b.pos[2])
        );
        const chainCurve = buildSurfaceClearingCurve(humanMesh, surfA, surfB, sx);
        const conduit = createGradientArcMesh(chainCurve, 0xa3e635, 0x22d3ee, 0xa3e635, 0.011);
        conduit.material.opacity = 0.78;
        chainGroup.add(conduit);

        for (let k = 0; k < 2; k++) {
          const spMat = new T.SpriteMaterial({
            map: pulseTex,
            color: 0xa3e635,
            transparent: true,
            opacity: 0.9,
            blending: T.AdditiveBlending,
            depthWrite: false,
          });
          const sp = new T.Sprite(spMat);
          sp.scale.set(0.085, 0.085, 0.085);
          chainGroup.add(sp);
          impulseSprites.push({
            sprite: sp,
            curve: chainCurve,
            offset: k * 0.5 + i * 0.2,
            speed: 0.34,
            isChain: true,
          });
        }
      }
    }
  }

  function update(elapsed) {
    const sitNorm = Math.max(0, Math.min(1, sittingHours / 12));
    const sitBoost = 0.52 + sitNorm * 0.96; // 0.52 at 0h -> 1.0 at 6h -> 1.48 at 12h
    const calmFactor = 1 - releaseProgress * 0.68;

    const hotTint = new T.Color(0xffffff);
    const coolCyanTint = new T.Color(0x00e5ff);
    const patchTint = hotTint.clone().lerp(coolCyanTint, releaseProgress * 0.92);

    for (const patch of activePatches) {
      const pulseSpeed = (2.2 + sitNorm * 2.4) * calmFactor;
      const pulse = (0.62 + 0.24 * Math.sin(elapsed * pulseSpeed + patch.phase)) * sitBoost * calmFactor;
      patch.mesh.material.opacity = Math.min(0.98, Math.max(0.18, pulse));
      patch.mesh.material.color.copy(patchTint);
      const s = (0.86 + sitNorm * 0.28) * (1 - releaseProgress * 0.18);
      patch.mesh.scale.setScalar(1);
      // subtle breathing scale via opacity/color keeps surface vertices flush with skin
      void s;
    }

    for (const arc of activeArcs) {
      arc.material.opacity = Math.min(0.96, (0.58 + sitNorm * 0.36) * (1 - releaseProgress * 0.65));
    }

    const colorCyan = new T.Color(0x00e5ff);
    const colorCoral = new T.Color(0xff4d4f).lerp(colorCyan, releaseProgress * 0.9);
    const speedScale = (0.55 + sitNorm * 1.45) * (1 - releaseProgress * 0.65);

    for (const item of impulseSprites) {
      const t = (elapsed * item.speed * speedScale + item.offset) % 1;
      item.curve.getPointAt(t, item.sprite.position);
      if (!item.isChain) {
        item.sprite.material.color.copy(colorCyan).lerp(colorCoral, t);
        const s = (0.058 + 0.044 * Math.sin(t * Math.PI)) * (0.85 + sitNorm * 0.32);
        item.sprite.scale.set(s, s, s);
      }
    }
  }

  function setReleaseProgress(val) {
    releaseProgress = Math.max(0, Math.min(1, Number(val) || 0));
  }

  function setSittingHours(hours) {
    sittingHours = Math.max(0, Math.min(12, Number(hours) ?? 6));
  }

  function setVisible(v) {
    root.visible = Boolean(v);
  }

  function getLabelAnchors() {
    return root.visible ? labelAnchors : [];
  }

  function dispose() {
    clear();
    heatTex.dispose();
    pulseTex.dispose();
    scene.remove(root);
  }

  return {
    build,
    update,
    clear,
    setVisible,
    setReleaseProgress,
    setSittingHours,
    getLabelAnchors,
    dispose,
  };
}

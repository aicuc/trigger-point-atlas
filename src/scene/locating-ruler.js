/**
 * On-Body 3D Bony Landmark Locating Ruler (`bonyRuler`) for GuanTong (观痛).
 * Projects a clinical surface-hugging biomechanical caliper between bony landmarks
 * (e.g., C7 <-> Acromion, ASIS <-> Greater Trochanter, Fibular Head <-> Lateral Malleolus)
 * showing palpation ticks and target crosshair right on the 3D skin surface.
 */
import * as T from '../vendor/three.module.js';
import { nearestSurface } from './human-model.js';

export function createLocatingRuler(scene, humanMesh) {
  const root = new T.Group();
  root.name = 'bony-locating-ruler';
  scene.add(root);

  let anchorsData = null;
  let sweepProgress = 1;
  let caliperSprite = null;
  let rulerCurve = null;

  function clear() {
    while (root.children.length > 0) {
      const child = root.children[0];
      root.remove(child);
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
        else child.material.dispose();
      }
    }
    anchorsData = null;
    caliperSprite = null;
    rulerCurve = null;
  }

  function build({ point, side = 1, lang = 'zh' }) {
    clear();
    if (!point?.bonyRuler) return;

    const sx = point.bilateral ? side : 1;
    const rawA = point.bonyRuler.anchorA.pos;
    const rawB = point.bonyRuler.anchorB.pos;

    const vecA = new T.Vector3(Math.abs(rawA[0]) < 0.02 ? 0 : rawA[0] * sx, rawA[1], rawA[2]);
    const vecB = new T.Vector3(Math.abs(rawB[0]) < 0.02 ? 0 : rawB[0] * sx, rawB[1], rawB[2]);
    const vecTarget = new T.Vector3(point.pos[0] * sx, point.pos[1], point.pos[2]);

    const surfA = nearestSurface(humanMesh, vecA);
    const surfB = nearestSurface(humanMesh, vecB);
    const surfTarget = nearestSurface(humanMesh, vecTarget);

    // Surface-hugging curve passing from Anchor A -> Target Knot -> Anchor B
    const pA = surfA.point.clone().addScaledVector(surfA.normal, 0.024);
    const pT = surfTarget.point.clone().addScaledVector(surfTarget.normal, 0.028);
    const pB = surfB.point.clone().addScaledVector(surfB.normal, 0.024);

    const mid1Snap = nearestSurface(humanMesh, pA.clone().lerp(pT, 0.5));
    const mid2Snap = nearestSurface(humanMesh, pT.clone().lerp(pB, 0.5));
    const m1 = mid1Snap.point.clone().addScaledVector(mid1Snap.normal, 0.026);
    const m2 = mid2Snap.point.clone().addScaledVector(mid2Snap.normal, 0.026);

    rulerCurve = new T.CatmullRomCurve3([pA, m1, pT, m2, pB]);

    // Main volt-lime ruler rail
    const tubeGeo = new T.TubeGeometry(rulerCurve, 36, 0.0068, 6, false);
    const tubeMat = new T.MeshBasicMaterial({
      color: 0xa3e635,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });
    root.add(new T.Mesh(tubeGeo, tubeMat));

    // Graduation caliper tick marks along the curve
    const tickPositions = [];
    const tickCount = 10;
    for (let i = 0; i <= tickCount; i++) {
      const t = i / tickCount;
      const pt = rulerCurve.getPointAt(t);
      const tangent = rulerCurve.getTangentAt(t).normalize();
      const surf = nearestSurface(humanMesh, pt);
      const perp = new T.Vector3().crossVectors(tangent, surf.normal).normalize();
      const halfLen = i % 5 === 0 ? 0.036 : 0.019;
      const t1 = pt.clone().addScaledVector(perp, -halfLen);
      const t2 = pt.clone().addScaledVector(perp, halfLen);
      tickPositions.push(t1.x, t1.y, t1.z, t2.x, t2.y, t2.z);
    }
    const tickGeo = new T.BufferGeometry();
    tickGeo.setAttribute('position', new T.Float32BufferAttribute(tickPositions, 3));
    const tickMat = new T.LineBasicMaterial({
      color: 0xd9f99d,
      transparent: true,
      opacity: 0.88,
    });
    root.add(new T.LineSegments(tickGeo, tickMat));

    // Diamond bony landmark beacons at Anchor A & Anchor B
    const anchorGeo = new T.OctahedronGeometry(0.024, 0);
    const anchorMat = new T.MeshBasicMaterial({ color: 0xa3e635 });
    const meshA = new T.Mesh(anchorGeo, anchorMat);
    meshA.position.copy(pA);
    const meshB = new T.Mesh(anchorGeo.clone(), anchorMat.clone());
    meshB.position.copy(pB);
    root.add(meshA, meshB);

    // Animated caliper probe bead
    const beadGeo = new T.SphereGeometry(0.018, 12, 12);
    const beadMat = new T.MeshBasicMaterial({ color: 0x00e5ff });
    caliperSprite = new T.Mesh(beadGeo, beadMat);
    caliperSprite.position.copy(pA);
    root.add(caliperSprite);

    sweepProgress = 0;

    anchorsData = {
      anchorA: {
        label: lang === 'en' ? point.bonyRuler.anchorA.enLabel : point.bonyRuler.anchorA.label,
        worldPos: pA.clone().addScaledVector(surfA.normal, 0.02),
      },
      anchorB: {
        label: lang === 'en' ? point.bonyRuler.anchorB.enLabel : point.bonyRuler.anchorB.label,
        worldPos: pB.clone().addScaledVector(surfB.normal, 0.02),
      },
      badge: {
        label: lang === 'en' ? point.bonyRuler.enBadge : point.bonyRuler.badge,
        worldPos: pT.clone().addScaledVector(surfTarget.normal, 0.045),
      },
    };
  }

  function replay() {
    sweepProgress = 0;
  }

  function update(dt) {
    if (!rulerCurve || !caliperSprite) return;
    if (sweepProgress < 1) {
      sweepProgress = Math.min(1, sweepProgress + dt * 0.85);
      // Sweep from A (0) to Target (0.5) with smooth ease
      const eased = 1 - Math.pow(1 - sweepProgress, 3);
      rulerCurve.getPointAt(eased * 0.5, caliperSprite.position);
    }
  }

  function setVisible(v) {
    root.visible = Boolean(v);
  }

  function getOverlayAnchors() {
    return root.visible ? anchorsData : null;
  }

  function dispose() {
    clear();
    scene.remove(root);
  }

  return {
    build,
    replay,
    update,
    clear,
    setVisible,
    getOverlayAnchors,
    dispose,
  };
}

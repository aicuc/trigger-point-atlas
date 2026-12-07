/**
 * Main library entrypoint for `guantong-trigger-point-atlas`.
 * Re-exports the `<trigger-point-atlas>` Web Component, Three.js scene engine, and pure-JS Data SDK.
 */
export {
  TriggerPointAtlasElement,
  registerTriggerPointViewer,
} from './trigger-point-viewer.js';

export {
  mountTriggerPointAtlas,
  SHADER_MODES,
  CAMERA_VIEWS,
} from '../scene/atlas-scene.js';

export {
  triggerPoints,
  triggerPointsByCode,
  regions,
  postureChains,
  postureChainsById,
  hotPainShortcuts,
  getTriggerPoint,
  getPostureChain,
  searchTriggerPoints,
  reverseLookupBy3DPoint,
  computeReferralSpanCm,
  localizePoint,
  localizeChain,
  createAtlasDataset,
  UI_TEXT,
  QUICK_BADGES,
  ANATOMICAL_DANGER_ZONES,
  detectDangerZone,
} from '../data/index.js';

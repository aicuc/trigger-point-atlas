export type ShaderMode = 'thermal' | 'fascia' | 'biomech' | 'neuro';
export type CameraView = 'front' | 'back' | 'side' | 'head' | 'upper' | 'hand' | 'lumbar' | 'legs';
export type AtlasLanguage = 'zh' | 'en';

export interface ReferredPainZone {
  label: string;
  enLabel: string;
  pos: [number, number, number];
  radius: number;
}

export interface BonyLandmarkAnchor {
  label: string;
  enLabel: string;
  pos: [number, number, number];
}

export interface BonyLocatingRuler {
  anchorA: BonyLandmarkAnchor;
  anchorB: BonyLandmarkAnchor;
  badge: string;
  enBadge: string;
  tip: string;
  enTip: string;
}

export interface TriggerPointEntry {
  id: number;
  code: string;
  name: string;
  enName: string;
  latin: string;
  region: string;
  regionName: string;
  enRegionName: string;
  regionColor: string;
  pos: [number, number, number];
  bilateral: boolean;
  referredZones: ReferredPainZone[];
  referralSpanCm: number;
  isDistantReferral: boolean;
  symptoms: string[];
  enSymptoms: string[];
  habitTrigger: string;
  enHabitTrigger: string;
  bonyRuler: BonyLocatingRuler;
  selfRelease: string;
  enSelfRelease: string;
  redFlag: string;
  enRedFlag: string;
  relatedAcupoint: {
    code: string;
    name: string;
    url: string;
  } | null;
}

export interface PostureChain {
  id: string;
  name: string;
  enName: string;
  subtitle: string;
  enSubtitle: string;
  hotTag: string;
  enHotTag: string;
  pointCodes: string[];
  cameraView: CameraView;
  mechanism: string;
  enMechanism: string;
  releaseOrder: string;
  enReleaseOrder: string;
}

export interface ReverseLookupMatch {
  point: TriggerPointEntry;
  matchedZone: ReferredPainZone;
  distance: number;
  side: 1 | -1;
  score: number;
}

export declare const SHADER_MODES: ShaderMode[];
export declare const CAMERA_VIEWS: CameraView[];
export declare const triggerPoints: TriggerPointEntry[];
export declare const triggerPointsByCode: Record<string, TriggerPointEntry>;
export declare const postureChains: PostureChain[];
export declare const postureChainsById: Record<string, PostureChain>;

export declare function getTriggerPoint(codeOrQuery: string | number): TriggerPointEntry | null;
export declare function getPostureChain(id: string): PostureChain | null;
export declare function searchTriggerPoints(
  query?: string,
  options?: { region?: string }
): TriggerPointEntry[];
export declare function reverseLookupBy3DPoint(
  pos: [number, number, number] | { x: number; y: number; z: number },
  options?: { maxRadius?: number; limit?: number }
): ReverseLookupMatch[];

export interface DangerZoneEntry {
  id: string;
  name: string;
  enName: string;
  pos: [number, number, number];
  bilateral: boolean;
  radius: number;
}

export declare const ANATOMICAL_DANGER_ZONES: DangerZoneEntry[];
export declare function detectDangerZone(
  pos: [number, number, number] | { x: number; y: number; z: number }
): { zone: DangerZoneEntry; distance: number } | null;

export declare function mountTriggerPointAtlas(
  container: HTMLElement,
  options?: {
    point?: string;
    chain?: string | null;
    material?: ShaderMode;
    lang?: AtlasLanguage;
    view?: CameraView;
    showReferral?: boolean;
    showRuler?: boolean;
    showLabels?: boolean;
    bilateral?: boolean;
    autoRotate?: boolean;
    ballMode?: boolean;
    sittingHours?: number;
    onSelect?: (point: TriggerPointEntry) => void;
    onReverseLookup?: (payload: { clickedPos: [number, number, number]; matches: ReverseLookupMatch[] }) => void;
    onBallProgress?: (payload: { progress: number; releasing: boolean; justCompleted: boolean; point: TriggerPointEntry }) => void;
    onDangerZone?: (danger: { zone: DangerZoneEntry; distance: number } | null) => void;
  }
): {
  selectPoint: (code: string, opts?: { focus?: boolean }) => TriggerPointEntry | null;
  selectChain: (chainId: string | null, opts?: { focus?: boolean }) => PostureChain | null;
  setBodyMaterial: (mode: ShaderMode) => void;
  setView: (view: CameraView) => void;
  setLanguage: (lang: AtlasLanguage) => void;
  focusPoint: () => void;
  replayRuler: () => void;
  setBallMode: (enabled: boolean, opts?: { initialProgress?: number }) => boolean;
  resetBallRelease: () => void;
  setSittingHours: (hours: number) => number;
  captureSnapshotDataUrl: () => string | null;
  destroy: () => void;
};

export declare class TriggerPointAtlasElement extends HTMLElement {
  selectPoint(code: string, focus?: boolean): TriggerPointEntry | null;
  selectChain(chainId: string | null, focus?: boolean): PostureChain | null;
  setMaterial(mode: ShaderMode): void;
  setView(view: CameraView): void;
  focusPoint(): void;
}

export declare function registerTriggerPointViewer(tagName?: string): string;

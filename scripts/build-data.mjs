/**
 * Builds deterministic `data/trigger-point-atlas.json` from `src/data/`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createAtlasDataset } from '../src/data/index.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_PATH = path.join(ROOT_DIR, 'data', 'trigger-point-atlas.json');

const dataset = createAtlasDataset();
fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, `${JSON.stringify(dataset, null, 2)}\n`, 'utf8');

console.log(
  `Built data/trigger-point-atlas.json: ${dataset.counts.triggerPoints} trigger points across ${dataset.counts.regions} regions, ${dataset.counts.postureChains} posture chains, ${dataset.counts.painComplaints} reverse-lookup complaints.`
);

# Contributing to GuanTong (观痛) · 3D Trigger Point Atlas

Thank you for helping make clinical myofascial trigger-point & referred-pain biomechanics accessible, open-source, and inspectable in 3D!

## 5-Minute Zero-Code / Low-Code Contribution Guide

1. **Use the In-App Contributor Wizard (`➕ 贡献痛点 / Fork`)**:
   - Click `➕ 贡献痛点 / Fork` in the top-right header of the live app.
   - Fill out the muscle name (Chinese + English/Latin), 3D culprit coordinate `[x, y, z]`, referred pain zone coordinate, colloquial symptoms, safe self-release protocol, and neurovascular safety warning.
   - Click **Copy Validated JSON** or **1-Click Pre-Filled GitHub Issue**.

2. **Add or Refine Trigger Points via Pull Request**:
   - Upper-body points (`head-neck`, `shoulder-back`, `upper-limb`) live in `src/data/trigger-points-upper.js`.
   - Lower-body points (`lumbar-pelvis`, `lower-limb`) live in `src/data/trigger-points-lower.js`.
   - Coordinate frame on our CC0 MakeHuman mesh:
     - `y = 0` soles, `y ≈ 2.9` knee, `y ≈ 5.2` navel/pelvis, `y ≈ 6.2` mid-chest, `y ≈ 6.66` C7 spinous process, `y ≈ 7.91` vertex of head.
     - `+z` anterior, `-z` posterior, `±x` bilateral (`nearestSurface()` automatically snaps coordinates onto the exact skin vertex and surface normal!).

3. **Rebuild & Verify Before Opening a PR**:
   ```bash
   npm run build:data   # Regenerate data/trigger-point-atlas.json
   npm run check        # Verify HTML links, ESM imports & syntax
   npm test             # Run automated schema, 3D surface & reverse-lookup tests
   ```

## Clinical Safety Standards for All Contributions

Every contributed trigger point **must** include:
- **Safe Self-Release Protocol**: Gentle ischemic compression or pin-and-stretch (never recommend high-force percussion over bony prominences or neurovascular bundles).
- **Red-Flag & Forbidden Zone Warning (`redFlag` / `enRedFlag`)**: Explicitly warn about nearby arteries, nerves (e.g. carotid sinus, brachial plexus, sciatic nerve, popliteal fossa, common peroneal nerve), DVT, or visceral/neurological red flags.

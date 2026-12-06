# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.1.x   | :white_check_mark: |

## Zero-Dependency Security Posture

`guantong-trigger-point-atlas` ships with **zero external npm runtime dependencies**:
- No third-party CDN scripts, analytics trackers, or external network requests at runtime.
- Vendored Three.js r170 ES modules live locally in `src/vendor/`.
- Static development server (`scripts/dev-server.mjs`) enforces strict path-traversal containment within the repository root.

## Reporting a Vulnerability

If you discover a security issue (such as DOM XSS in custom element attributes or static server path handling), please open a private GitHub Security Advisory at:
`https://github.com/aicuc/trigger-point-atlas/security/advisories/new`

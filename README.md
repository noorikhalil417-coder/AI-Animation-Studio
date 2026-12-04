# AI-Animation-Studio
Code-driven 3D character animation and cinematic video production.

## Phase 2 — Remotion foundation
Node.js 22, npm, React and Remotion 4.0.545 (matched package versions). This is a minimal 3-second animated title smoke test, not yet a character animation or audio/lip-sync engine. No paid API, credentials, or user media included.

### Run in Codespaces or locally
Install Node.js 22 and FFmpeg (including ffprobe), then:

```sh
npm install
npm test
npm run dev
npm run render:smoke
npm run verify:smoke
```

Open the forwarded Studio port in Codespaces; use the MP4 at `out/smoke.mp4`. The render is vertical 1080x1920, 60 fps, H.264. Remotion may need to download its browser at first run.

### CI and review
The workflow renders the smoke clip and verifies its codec, dimensions, frame count, frame rate and full decoding. Download the artifact from the successful Actions run.

The first connected installation must generate `package-lock.json`; review and commit it before merging. Subsequent installs should use `npm ci`. Direct dependencies are pinned, but transitive dependencies are not locked because npm registry DNS was unavailable in the preparation environment. Only dependency-free unit tests were run locally. Browser rendering and dependency security review are still required.

Use a private storage location for customer audio/images and credentials; the repository is public. Do not commit sensitive media. The next phase adds scene and asset management, audio synchronization and character animation. No deployment or plugin registration is included here. Review Remotion licensing for your intended use: https://www.remotion.dev/docs/license/pricing

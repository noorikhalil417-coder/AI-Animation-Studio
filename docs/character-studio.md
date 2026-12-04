# Character Studio — Phase 5, first independent milestone

Status: preflight and provenance only. Phase 4 3D render must pass before integrating the model loader. This branch does not add a renderer, UI, database, upload endpoint, skeletal retargeting or automatic speech animation. Synthetic tests exercise metadata checks, not renderable models or full glTF conformance.

## Free-first tool choices

- Three.js (MIT): browser preview and rendering. https://threejs.org/license/
- Blender (GPL): authoring, rigging, GLB export and optional offline final render. https://www.blender.org/about/license/
- Khronos glTF Validator: full format validation, to be integrated before accepting untrusted assets. https://github.com/KhronosGroup/glTF-Validator
- Poly Haven: CC0 environments, textures and models; download assets rather than assume the hosted API is free for commercial automation. https://polyhaven.com/license
- Rhubarb Lip Sync: optional local phonetic recognizer for non-English audio; Dari and Pashto quality needs evaluation with native speakers. https://github.com/DanielSWolf/rhubarb-lip-sync
- FFmpeg: LGPL/GPL depending on build and codecs. https://ffmpeg.org/legal.html
- Remotion: source-available, free under its eligibility conditions (individuals/teams up to three people); review before expanding or selling automated services. https://www.remotion.dev/docs/license/pricing

Hosting, GPU/CPU time and storage are not inherently free. No paid API, new npm dependency, or paid hosting is introduced in this milestone.

## Preflight policy

GLB 2.0 or self-contained glTF 2.0 JSON, maximum 50 MiB, metadata complexity limits, no external resources, required extensions rejected initially. The gate checks file framing, basic metadata and embedded-buffer lengths, not full format or security validation. Models requiring external BIN/images must first be packed as GLB. Do not expose it directly to untrusted uploads: full validation, decompression/texture/geometry budgets, sandboxed loading, auth, and private storage are mandatory before public ingestion. Never commit customer assets to this public repository.

Character records store stable IDs, SHA-256 asset fingerprints and rights/provenance information. CC0, CC BY 4.0, owned, or explicitly authorized commercial assets only, with evidence and human confirmation. NC assets excluded; BY attribution must accompany the output. Rights confirmation is not verification of the legal status.

## Next milestones

1. Phase 4 render verification and dependency lock/audit review.
2. Khronos validation, resource budgets and isolated GLTFLoader, first with a known-good original fixture.
3. Reusable character catalog with versioning, animations, bounds normalization, deterministic animation sampling and tests for out-of-order frame rendering.
4. Morph targets and rig mapping, then lip sync benchmark with licensed Dari audio.
5. Studio preview and export; visual quality and cost-per-minute approval before customer use.

Run independent tests with Node 22: `node --test test/studio-preflight.test.mjs`.

## Local model preview (phase 5b)
Phase 4 render and Phase 5 preflight passed CI. This draft adds official Khronos gltf-validator (Apache-2.0), GLTFLoader and frame-based clip sampling. Only trusted, operator-approved assets in a local workspace: no public uploads, external resources, texture images, or extensions yet. Untextured materials, meshes and embedded animation clips are supported in the initial subset; full rig retargeting and morph mapping are not implemented. Studio is a local Remotion preview, not a customer-facing UI.

After npm install, run npm run studio:fixtures before npm test or opening Studio. The original fixture is a CC0 geometric object, not a character. For local imports, supply an independently verified rights JSON (license, creator, source, evidence, commercialUseConfirmed and attribution if required) to npm run studio:import -- MODEL RIGHTS.json. Save the printed JSON as props and render with npm run render:model -- --props=/path/to/props.json. Do not expose the workspace publicly or commit private assets.

CI checks both real binary GLB and embedded JSON glTF fixtures at 1080x1920, 60 FPS, plus validation and animation timing. No new paid service. Dependency lockfile, audit, textured model decoder isolation, visual inspection and actual rigged character tests remain release gates. The validator is a format check, not a security guarantee.

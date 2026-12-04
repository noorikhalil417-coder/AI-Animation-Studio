# AI-Animation-Studio
Code-driven character animation and cinematic video production.

## Phase 2 — verified foundation
Node.js 22, npm, React and Remotion 4.0.545. The three-second vertical 1080p / 60 FPS H.264 smoke render and complete decode passed GitHub Actions run 47368725225.

## Phase 3 — experimental deterministic 2D rig
A procedural, original illustrated Afghan-inspired teacher, using layered SVG and frame-driven head, eye, body, arm and mouth motion. The mouth uses manually timed viseme cues, not automatic Dari lip-sync. No 3D model, AI image rigging, or paid API yet. The default preview is silent. A CI-only generated tone tests audio muxing, not speech.

```sh
npm install
npm test
npm run dev
npm run render:smoke
npm run verify:smoke
npm run render:character
```

For narration: put a local audio file in public/private/ (gitignored; never commit personal media to this public repository). Keep it in a trusted local workspace; do not expose Studio publicly. Supply JSON with durationSeconds (1–60, set to actual audio duration), audioFile (e.g. private/narration.mp3), and cues sorted by start/end seconds. Allowed mouth shapes: rest, A, E, O, M. Cues must not overlap. The original source file is untouched; MP4 output audio is normally encoded. Example:

```json
{"durationSeconds":6,"audioFile":"private/narration.mp3","cues":[{"start":0.2,"end":0.5,"shape":"A"},{"start":0.5,"end":0.9,"shape":"O"}]}
```

Save the JSON outside the repository if it contains private information. Run:

```sh
npm run render:character -- --props=/absolute/path/to/props.json
```

The CI character clip uses a generated test tone and checks H.264, 1080x1920, 60 FPS, 360 frames, AAC audio and complete decoding. It does not prove natural speech synchronization.

Before merging, review and commit the lockfile produced by CI, audit dependencies and verify Phase 3 renders. Subsequent installs should use npm ci. No deployment or plugin registration. Review intended-use Remotion licensing: https://www.remotion.dev/docs/license/pricing

## Phase 4 — experimental Three.js engine
Adds an original procedural 3D teacher built from geometric meshes (not an imported photorealistic character), classroom, lighting, shadows, frame-based motion and mouth cues. Uses ThreeCanvas with React Three Fiber and matching Remotion package versions. The small scene translation is a simulated camera push, not a fully animated camera rig. No automatic lip sync or image-to-3D conversion.

```sh
npm run render:three -- --props=/absolute/path/to/props.json
```

CI renders 6 seconds at 1080x1920, 60 FPS using software WebGL (swangle), tests decoding, audio and sampled frame changes. GPU performance and visual quality remain to be tested. The lockfile and dependency audit remain release gates. Phase 2 and 3 passed CI; Phase 4 is a new draft.

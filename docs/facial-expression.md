# Phase 9 — Facial Expression Engine (0.9.0)

Parent voice-automation run 47382204454 passed after fixing an unsorted test fixture; real Dari automatic recognition succeeded. No new dependencies or paid services. This milestone adds authored expression and gaze timelines, six emotion presets, speech priority and an explicit per-mesh morph binding adapter. The preview is still the original geometric teacher, not a professional human model or automatic emotional understanding.

## Render
npm run studio:fixtures
npm run render:face -- --props=/absolute/path/to/props.json

Props extend the MotionLab performance schema with emotionCues: sorted non-overlapping {start,end,emotion,intensity} (neutral, joy, sadness, anger, fear, surprise; intensity 0–1) and gazeCues: {start,end,x,y}, x/y -1 to 1. Times are seconds. Missing cues default to neutral. Cues fade to neutral at boundaries (max 180ms emotion, 150ms gaze); adjacent emotions pass through neutral. A future director can author smoother crossfades. Speech channels remain exactly unchanged. Smile/frown are attenuated during closure, rounded lips or lip bite; eyes maintain blink priority. This policy reduces numeric interference but cannot guarantee anatomical lip contact or prevent mesh collisions on arbitrary rigs.

Morph binding takes an explicit mapping from 15 semantic channels to distinct named relative morph targets on one Three.js mesh. By default all channels required; controlled subsets can be specified by the caller. It validates every weight before applying, leaves unrelated weights alone, supports reset and deterministic seek. Tests use actual Three.js mesh geometry and vertex evaluation. No imported human rig integration in the preview yet; the adapter is a separate foundation. Avoid overlapping animation mixer tracks writing the same morphs. Actual rig sculpting, calibrated per-target weights, corrective shapes, jaw/tongue/eye bones, multi-mesh synchronization, visual testing and native-language quality evaluation are still required.

CI runs all unit tests and renders a six-second 1080x1920 60fps procedural facial demo with synthetic tone; tests technical MP4 properties and frame changes and verifies source audio hash. No emotion recognition, naturalness or commercial-quality claim. Production gates remain: real character models, human-reviewed audio/face and gestures, dependency lock/audit, worker isolation, licenses and render cost.

References: https://threejs.org/docs/pages/Mesh.html ; https://threejs.org/docs/pages/BufferGeometry.html ; https://docs.blender.org/manual/en/latest/animation/shape_keys/introduction.html

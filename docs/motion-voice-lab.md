# Motion & Voice Research Lab — phase 7 (0.7.0)

Phase 6 model render and catalog CI passed (47372765652). This milestone creates a deterministic, replaceable performance timeline and procedural 3D demo. No new dependency or paid API. No automatic recognizer installed, no tested Dari/Pashto recognition, no production facial rig, emotion analysis, collision/IK or motion capture yet.

## Local workflow
Use only approved audio with consent. Keep files under ignored public/private; never upload user audio to public CI or expose Studio publicly. For a trusted local machine with FFmpeg and separately installed official Rhubarb binary:
1. Use Rhubarb's phonetic recognizer on a local WAV file: rhubarb -r phonetic -f json -o cues.json public/private/voice.wav
2. Check cue accuracy manually with a native speaker. Rhubarb is designed for 2D mouth shapes; labels A-H/X are not phonemes. The adapter maps them into six semantic facial controls with bounded 35ms transitions and rest gaps. The current geometric face only approximates these controls; proper blendshape mapping is a subsequent milestone.
3. Author gesture JSON separately: start/end in seconds, kind explain/emphasis/question/point, strength 0–1, sorted non-overlapping events. No automatic inference from speech.
4. node scripts/prepare-voice.mjs private/voice.wav cues.json prs gestures.json > props.json (ps for Pashto, en for English)
5. npm run render:motion -- --props=/absolute/path/to/props.json

The CLI measures audio duration with ffprobe, validates timing, logs original SHA-256 without modifying the source. It does not guarantee cues originate from the same recording; confirm provenance manually. Output MP4 normally re-encodes audio; original source remains intact. For a final delivery requiring untouched encoded audio, use a separate compatible stream-copy export and verify packet hashes; not implemented here.

## Benchmark before production
- Obtain consent and usage rights for at least 30 Dari and 30 Pashto samples; include fast/slow, emotional, noise, pauses and different speakers. Keep data local and separate training/evaluation splits.
- Compare Rhubarb phonetic baseline with a GPU facial animation candidate (Audio2Face-3D, after checking SDK/model license and hardware requirements), and transcript alignment alternatives. Whisper word timestamps are not phoneme timings.
- Annotate visible bilabial closures, vowel peaks and pauses independently with native reviewers; report median and p95 absolute timing error, missed closures and false mouth movement in silence. Target p95 <=50ms on annotated cues, not a guarantee.
- Evaluate face, hands and finger pose with blinded native reviewers (1–5); target >=4, no objectionable repeated movement, clipping or jitter. Inspect hand contacts and joint limits. Compare authored motion to consented MediaPipe capture once retargeting is implemented.
- Record render seconds per output second, hardware, peak memory and cost per minute. Choose best quality/cost combination. Review licenses and dependency audit before commercial release.

CI uses synthetic tone and hand-authored cue JSON, verifies technical MP4/audio properties, sample frame variation and unchanged source audio hash. This is not a real-language quality benchmark. Existing version 0.6 render is unchanged by default; new gestures use a separate optional detailed arm. Finger demo is geometric FK, not anatomical, no IK or collision validation.

References: https://github.com/DanielSWolf/rhubarb-lip-sync ; https://github.com/NVIDIA/Audio2Face-3D ; https://github.com/openai/whisper ; https://ai.google.dev/edge/mediapipe/solutions/guide ; https://www.remotion.dev/docs/html5-audio/

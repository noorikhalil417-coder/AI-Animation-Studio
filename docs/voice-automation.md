# Phase 8 — automated alignment and measurable quality gates

Previous real speech pilot passed: 15 tests, four recordings. Cue coverage 99.53–99.75%; processing 505–631 ms on CI; 35 ms non-closed in known padding for one Pashto sample. These are engineering metrics, not pronunciation accuracy. Sources and attribution are in benchmarks/rhubarb/samples.json and prior CI 47377819826.

No new npm dependencies or paid service. A trusted local Rhubarb executable is required. CI pins the SHA-256 observed from the earlier successful official download (trust on first use; not an independently signed upstream checksum). Do not expose this command to public uploads. An isolated worker, hard resource limits and a license/audit review remain required.

## Usage
1. Place an approved recording in ignored public/private/voice.wav, keep the workspace private.
2. Set RHUBARB_PATH to the reviewed local executable.
3. npm run voice:auto -- private/voice.wav prs > props.json (ps for Pashto, en for English).
4. npm run render:motion -- --props=/absolute/path/to/props.json

The CLI snapshots the source, probes duration, creates temporary mono PCM, runs real Rhubarb phonetic recognition, validates cues, checks source hash, removes temporary files, emits Remotion props. It rejects major duration mismatch; no automatic semantic gestures or emotions. Original audio is not overwritten; the final renderer normally encodes audio. The CI fixture is Babr's CC0 Dari word recording "روشن" (source listed in the benchmark manifest), normalized and padded. CI exports only cue JSON.

## Human reference and scoring
An independent reviewer must annotate onset events (closure=A, wide=D, rounded=E/F, rest=X) against the actual audio, ideally with consented reference video. Record JSON fields: language, durationSeconds, reviewer (pseudonymous ID), reviewed:true, audioSha256, events (array of {type,time} sorted by seconds). Do not derive reference events from engine predictions. A cue onset is not necessarily the actual lip contact or vowel apex; this evaluates cue timing only. Separate rendered face and hand review is needed.

npm run voice:evaluate -- props.json reference.json

Evaluation matches events of each type in order, without reuse, within 250ms by default; maximizes matches then minimizes absolute timing error. Reports median and p95 (nearest-rank), false positives, misses, precision/recall, closure recall, signed matched errors. Pilot threshold: at least ten references and two closures, precision/recall >=90%, closure recall >=95%, p95 <=50ms. This is a per-clip engineering gate, not commercial acceptance. No real human reference supplied yet. A synthetic test is not a real-language accuracy score. For commercial qualification collect >=30 independently reviewed clips per language, report distribution across speakers, capture blinded face/hand scores and compare alternative engines on the same recordings.

Next: professional facial morph-target binding, consented native speaker dataset, two-handed pose and IK with object-contact tests, camera/story orchestration, then GPU comparison and final visual benchmark. No human character footage or private audio committed.

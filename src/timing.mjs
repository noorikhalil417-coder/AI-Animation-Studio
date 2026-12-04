export const VIDEO = Object.freeze({width: 1080, height: 1920, fps: 60, smokeFrames: 180});
export function secondsToFrames(seconds, fps = VIDEO.fps) {
  if (!Number.isFinite(seconds) || seconds <= 0 || !Number.isInteger(fps) || fps <= 0) {
    throw new RangeError('Expected positive duration and integer frame rate');
  }
  const frames = Math.round(seconds * fps);
  if (!Number.isSafeInteger(frames) || frames < 1) throw new RangeError('Invalid frame count');
  return frames;
}

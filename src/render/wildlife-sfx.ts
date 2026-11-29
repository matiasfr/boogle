import { reducedMotion } from '../constants.ts';
import { audioSettings } from './audio-tuning.ts';
import { dbToGain, getAudio, isMuted } from './audio.ts';
import { hearGain } from './hearing.ts';
import { brownNoiseBuffer } from './noise.ts';
import { camera } from './scene.ts';

const cooldown = { flock: 3.5, school: 2.5, scuttle: 2, visitor: 2 };
type Cue = keyof typeof cooldown;
type Point = { x: number; y?: number; z: number };
const lastHabitat = new Map<string, number>();
const counts = { flock: 0, school: 0, scuttle: 0, visitor: 0 };
let last = -Infinity,
  voices = 0;
export const wildlifeAudioState = () => ({
  ...counts,
  voices,
  total: counts.flock + counts.school + counts.scuttle + counts.visitor,
});

export function wildlifeListenerDistance(point: Point, spatial = false) {
  return Math.hypot(
    camera.position.x - point.x,
    !spatial || point.y === undefined ? 0 : camera.position.y - point.y,
    camera.position.z - point.z,
  );
}

export function playWildlifeBurst(kind: Cue, habitat: string, point: Point, range = 18, pitchScale = 1) {
  if (reducedMotion || isMuted() || voices >= 2) return;
  const audio = getAudio('ambience');
  if (!audio) return;
  const { ctx, out } = audio,
    now = ctx.currentTime;
  const distance = wildlifeListenerDistance(point, kind === 'visitor');
  const attenuation = hearGain(distance, range);
  if (!attenuation || now - last < 0.45 || now - (lastHabitat.get(habitat) ?? -Infinity) < cooldown[kind]) return;
  const pitch = pitchScale * 2 ** (((Math.random() - 0.5) * 100) / 1200);
  const gain =
    attenuation * dbToGain(audioSettings.wildlifeDb + (Math.random() - 0.5) * 3 - (kind === 'scuttle' ? 4 : 0));
  last = now;
  lastHabitat.set(habitat, now);
  voices++;
  counts[kind]++;
  const pulses = kind === 'visitor' ? 1 : 3;
  for (let i = 0; i < pulses; i++) {
    const t = now + i * (kind === 'flock' ? 0.08 : 0.045);
    const duration =
      kind === 'visitor' ? 0.68 : kind === 'scuttle' ? 0.018 : kind === 'school' && i === 2 ? 0.12 : 0.055;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(gain, t + (kind === 'visitor' ? 0.16 : 0.005));
    env.gain.linearRampToValueAtTime(0, t + duration);
    env.connect(out);
    let source: AudioScheduledSourceNode;
    if (kind === 'school') {
      const drop = ctx.createOscillator();
      drop.frequency.setValueAtTime((i === 2 ? 600 : 500) * pitch, t);
      drop.frequency.exponentialRampToValueAtTime((i === 2 ? 380 : 1100) * pitch, t + duration);
      drop.connect(env);
      source = drop;
    } else {
      const puff = ctx.createBufferSource();
      puff.buffer = brownNoiseBuffer(ctx, 1);
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 1.4;
      filter.frequency.setValueAtTime(
        (kind === 'visitor' ? 290 : kind === 'flock' ? 450 + 300 * i : 1400 + 360 * i) * pitch,
        t,
      );
      puff.connect(filter);
      filter.connect(env);
      source = puff;
    }
    if (i === pulses - 1)
      source.onended = () => {
        voices--;
      };
    source.start(t);
    source.stop(t + duration);
  }
}

export function wildlifeAlarm(habitat: string, kind: Cue, range = 18, pitchScale = 1) {
  let active = false;
  return (point: Point | undefined) => {
    if (point && !active) playWildlifeBurst(kind, habitat, point, range, pitchScale);
    active = !!point;
  };
}

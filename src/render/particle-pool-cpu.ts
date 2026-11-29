import { DynamicDrawUsage, InstancedBufferAttribute, MathUtils, type Sprite } from 'three/webgpu';
import { attribute } from 'three/tsl';

const { lerp, smoothstep } = MathUtils;

function drawAttribute(capacity: number) {
  return new InstancedBufferAttribute(new Float32Array(capacity * 4), 4).setUsage(DynamicDrawUsage);
}

// CPU counterpart of the two compute passes. Births write straight into their ring slot.
export function createCpuParticles(capacity: number, stride: number, clock: { time: number }) {
  const records = new Float32Array(capacity * stride);
  const positions = drawAttribute(capacity),
    colors = drawAttribute(capacity),
    looks = drawAttribute(capacity);
  let active = false;
  function update(queued: number, dt: number, withinLifetime: boolean) {
    if (!active && !queued) return false;
    active = false;
    // The tab can sleep longer than its longest birth while the game clamps the next frame's dt.
    if (!withinLifetime) {
      records.fill(0);
      positions.array.fill(0);
      positions.needsUpdate = true;
      return false;
    }
    const windPhase = clock.time * 1.57;
    for (let slot = 0; slot < capacity; slot++) {
      const p = slot * stride,
        v = p + 4,
        color = p + 8,
        size = p + 12,
        motion = p + 16,
        look = p + 20,
        sizeKeys = p + 24,
        alphaKeys = p + 28,
        mid = p + 32,
        end = p + 36;
      if (records[p + 3]! <= 0) continue;
      let life = records[p + 3]! - dt;
      const drag = Math.exp(-dt * records[motion + 2]!);
      records[v] = records[v]! * drag;
      records[v + 1] = records[v + 1]! * drag - records[motion + 1]! * dt;
      records[v + 2] = records[v + 2]! * drag;
      for (let axis = 0; axis < 3; axis++) records[p + axis] = records[p + axis]! + records[v + axis]! * dt;
      const shape = records[look]!;
      if (shape === 5) {
        // Match windAt in wind.ts, including the renderer's local TSL clock.
        const wind = Math.sin(windPhase - records[p]! * 0.18 - records[p + 2]! * 0.07);
        records[p] = records[p]! + (wind * 0.85 + 1.05) * dt;
      }
      const floor = records[motion + 3]!,
        bounce = records[end + 3]!;
      if (records[v + 1]! < 0 && records[p + 1]! < floor) {
        if (bounce < 0) {
          records[p + 1] = floor;
          records[v] = records[v + 1] = records[v + 2] = records[motion + 1] = 0;
          records[look + 1] = Math.sin(records[look + 1]! + records[look + 2]! * records[look + 3]!) * 0.35;
          records[look + 2] = 0;
        } else if (bounce > 0) {
          records[p + 1] = floor;
          records[v + 1] = -records[v + 1]! * bounce;
          records[v] = records[v]! * 0.35;
          records[v + 2] = records[v + 2]! * 0.35;
          life = Math.min(life, 0.18);
        } else life = 0;
      }
      records[p + 3] = life;
      const f = Math.max(0, life) / records[v + 3]!,
        age = 1 - f;
      const first = smoothstep(age, 0, 0.5),
        second = smoothstep(age, 0.5, 1);
      const pop = shape === 1 ? 0.35 + 0.65 * smoothstep(age, 0, 0.16) : 1;
      const shrink = records[size + 3]!,
        fade = records[motion]!;
      const scale =
        records[size]! *
        lerp(records[size + 1]!, records[size + 2]!, age) *
        (shrink > 0 ? Math.min(1, f / shrink) : 1) *
        curve(sizeKeys, first, second) *
        (shape === 1 ? pop * 1.8 : 1);
      positions.setXYZW(slot, records[p]!, records[p + 1]!, records[p + 2]!, life > 0 ? scale : 0);
      for (let channel = 0; channel < 3; channel++) {
        colors.array[slot * 4 + channel] = lerp(
          lerp(records[color + channel]!, records[mid + channel]!, first),
          records[end + channel]!,
          second,
        );
      }
      colors.setW(
        slot,
        records[color + 3]! * (fade > 0 ? Math.min(1, f / fade) : 1) * curve(alphaKeys, first, second) * pop,
      );
      records[look + 3] = records[look + 3]! + dt;
      looks.setXYZW(slot, shape, records[look + 1]! + records[look + 2]! * records[look + 3]!, age, records[look + 3]!);
      if (life > 0) active = true;
    }
    positions.needsUpdate = colors.needsUpdate = looks.needsUpdate = true;
    return active;
  }
  function curve(start: number, first: number, second: number) {
    return lerp(lerp(records[start]!, records[start + 1]!, first), records[start + 2]!, second);
  }
  return {
    records,
    update,
    position: attribute('particlePosition', 'vec4'),
    color: attribute('particleColor', 'vec4'),
    look: attribute('particleLook', 'vec4'),
    prepare: () => Promise.resolve(),
    ready: () => true,
    alive: (slot: number) => records[slot * stride + 3]! > 0,
    recordOffset(slot: number) {
      positions.setW(slot, 0);
      return slot * stride;
    },
    attach(sprite: Sprite) {
      // Three shares its default quad geometry across all Sprite instances.
      sprite.geometry = sprite.geometry.clone();
      sprite.geometry.setAttribute('particlePosition', positions);
      sprite.geometry.setAttribute('particleColor', colors);
      sprite.geometry.setAttribute('particleLook', looks);
    },
  };
}

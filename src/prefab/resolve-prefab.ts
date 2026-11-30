// Authored seat headings stay in degrees in JSON; runtime attachments keep their existing radians contract.
import type { Attach, ColliderDef, JsonObject, PrefabDef } from './types.ts';
import { lighthouseColliders, lighthouseDims } from './lighthouse.ts';
import { cellarRackCollider, cellarRackDims } from './cellar.ts';
function roofSolids(w: number, d: number, high: number, rise: number): ColliderDef[] {
  const eave = d / 2 + 0.5;
  const pitch = Math.atan2(rise, eave);
  const slopes = [-1, 1].map((side): ColliderDef => ({
    shape: 'box',
    at: [0, high + 0.36 + rise / 2 + 0.08 * Math.cos(pitch), side * (eave / 2 + 0.08 * Math.sin(pitch))],
    half: [(w + 0.8) / 2, 0.08, Math.hypot(eave, rise) / 2],
    rot: [0, side * pitch, 0],
  }));
  // Keep the attic too shallow to enclose a standing player when the complete roof appears.
  const coreHalfHeight = (0.36 + rise / 2) / 2;
  return [
    ...slopes,
    { shape: 'box', at: [0, high + coreHalfHeight, 0], half: [w / 2, coreHalfHeight, eave / 2] },
    { shape: 'box', at: [0, high + rise + 0.43, 0], half: [(w + 1) / 2, 0.13, 0.22] },
  ];
}
function object(value: unknown): JsonObject {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new Error('prefabs: expected authored seat attachment object');
  return value as JsonObject;
}
export function resolvePrefab(record: PrefabDef, records: Readonly<Record<string, PrefabDef>> = {}): PrefabDef {
  if (!Array.isArray(record?.colliders)) throw new Error('prefabs: expected array for colliders');
  if (record.layout === undefined) return record;
  let layout = record.layout;
  // The POIs' derived solids come from the dimensions their builders draw with (visual.params), never from JSON.
  if (layout?.kind === 'lighthouse' || layout?.kind === 'cellar-rack') {
    if (Object.keys(layout).length !== 1 || record.colliders.length || !('builder' in record.visual))
      throw new Error(`prefabs: invalid ${layout.kind} recipe`);
    const params = record.visual.params;
    const colliders =
      layout.kind === 'lighthouse'
        ? lighthouseColliders(lighthouseDims(params))
        : [cellarRackCollider(cellarRackDims(params))];
    const resolved = { ...record, colliders };
    delete resolved.layout;
    return resolved;
  }
  // A polygonal pit wall stores authored dimensions, not forty-eight derived trig transforms in JSON.
  if (layout?.kind === 'pit-ring') {
    const { inner, outer, bottom, top, segments } = layout;
    if (
      typeof inner !== 'number' ||
      typeof outer !== 'number' ||
      typeof bottom !== 'number' ||
      typeof top !== 'number' ||
      typeof segments !== 'number' ||
      ![inner, outer, bottom, top, segments].every(Number.isFinite) ||
      inner <= 0 ||
      outer <= inner ||
      top <= bottom ||
      !Number.isInteger(segments) ||
      segments < 8 ||
      segments > 256
    )
      throw new Error('prefabs: invalid pit ring dimensions');
    const radius = (inner + outer) / 2;
    const ring = Array.from({ length: segments }, (_, k) => {
      const yaw = (k * Math.PI * 2) / segments;
      return {
        shape: 'box',
        at: [Math.sin(yaw) * radius, (bottom + top) / 2, Math.cos(yaw) * radius],
        half: [outer * Math.tan(Math.PI / segments), (top - bottom) / 2, (outer - inner) / 2],
        rot: [yaw, 0, 0],
      } satisfies ColliderDef;
    });
    const resolved = { ...record, colliders: [...record.colliders, ...ring] };
    // Greybox yard rings draw the same tangent boxes they stand on.
    if ('builder' in record.visual && record.visual.builder === 'greybox.box')
      resolved.visual = {
        ...record.visual,
        instances: ring.map(({ at, rot, half }) => ({ pos: at, rot, scale: [2 * half[0], 2 * half[1], 2 * half[2]] })),
      };
    delete resolved.layout;
    return resolved;
  }
  if (layout?.kind === 'closed-house-roof') {
    const spec = records['town.plot-house']?.visual;
    if (!spec || !('builder' in spec)) throw new Error('prefabs: missing plot house');
    const { w, d, high, rise } = object(spec.params.spec);
    if (typeof w !== 'number' || typeof d !== 'number' || typeof high !== 'number' || typeof rise !== 'number')
      throw new Error('prefabs: invalid plot house dimensions');
    const resolved = { ...record, colliders: [...record.colliders, ...roofSolids(w, d, high, rise)] };
    delete resolved.layout;
    return resolved;
  }
  if (layout?.source !== undefined) {
    const source =
      typeof layout.source === 'string' && Object.hasOwn(records, layout.source) ? records[layout.source] : undefined;
    if (
      layout.kind !== 'room-hull' ||
      ['w', 'd', 'high', 'rise'].some((key) => Object.hasOwn(layout, key)) ||
      !source ||
      source.layout !== undefined ||
      !('builder' in source.visual) ||
      source.visual.builder !== 'town.room-shell'
    )
      throw new Error('prefabs: invalid room dimension source');
    layout = { ...object(source.visual.params.spec), ...layout };
  }
  if (layout?.kind === 'room-hull') {
    if (record.colliders.length || record.attach !== undefined)
      throw new Error('prefabs: room hull must be recipe-only');
    const number = (key: string) => {
      const value = layout[key];
      if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0)
        throw new Error('prefabs: invalid room hull operand');
      return value;
    };
    const w = number('w'),
      d = number('d'),
      high = number('high'),
      rise = number('rise');
    const index = layout.index,
      phase = layout.phase;
    if (
      typeof index !== 'number' ||
      !Number.isInteger(index) ||
      index < 0 ||
      (phase !== 'hulls' && phase !== 'poles') ||
      index >= (phase === 'hulls' ? 8 : 5)
    )
      throw new Error('prefabs: invalid room hull recipe');
    const floor = 0.14,
      door = 2.6,
      side = (w - door) / 2,
      t = 0.14;
    const rows = Math.round((high - floor) / 0.82);
    if (rows < 3 || side <= 0) throw new Error('prefabs: invalid room doorway');
    const top = floor + (3 * (high - floor)) / rows;
    const hulls = [
      [0, high / 2, -d / 2, w / 2 + t, high / 2, t],
      [-w / 2, high / 2, 0, t, high / 2, d / 2 + t],
      [w / 2, high / 2, 0, t, high / 2, d / 2 + t],
      [-(door + side) / 2, high / 2, d / 2, side / 2, high / 2, t],
      [(door + side) / 2, high / 2, d / 2, side / 2, high / 2, t],
      [0, (top + high) / 2, d / 2, door / 2, (high - top) / 2, t],
      [0, high + 0.08, 0, w / 2 + 0.2, 0.08, d / 2 + 0.2],
      [0, floor / 2, 0, w / 2 + 0.8, floor / 2, d / 2 + 0.8],
    ];
    const poleTop = high + rise + 0.8;
    const poles = [];
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        poles.push([(sx * (w + 1.4)) / 2, poleTop / 2, (sz * (d + 1.4)) / 2, 0.13, poleTop / 2, 0.13]);
    poles.push([0, 1.8 + 0.18, (d + 1.4) / 2, (w + 1.4) / 2, 0.06, 0.35]);
    const h = (phase === 'hulls' ? hulls : poles)[index]!;
    const resolved: PrefabDef = {
      ...record,
      colliders: [
        {
          shape: 'box',
          at: [h[0]!, h[1]!, h[2]!],
          half: [h[3]!, h[4]!, h[5]!],
          ...(phase === 'hulls' && index < 7 ? { group: 'room' as const } : {}),
        },
        ...(phase === 'hulls' && index === 6
          ? roofSolids(w, d, high, rise).map((c) => ({ ...c, group: 'room' as const }))
          : []),
      ],
    };
    delete resolved.layout;
    return resolved;
  }

  if (
    !layout ||
    typeof layout !== 'object' ||
    Array.isArray(layout) ||
    layout.kind !== 'seat-attachments' ||
    record.attach !== undefined
  )
    throw new Error('prefabs: invalid seat attachment layout');
  const entries = layout.attach;
  if (!entries || typeof entries !== 'object' || Array.isArray(entries))
    throw new Error('prefabs: expected authored seat attachments');
  const attach = Object.fromEntries(
    Object.entries(entries).map(([name, value]) => {
      const attachment = object(value);
      if (attachment.kind !== 'seat' || 'yaw' in attachment)
        throw new Error('prefabs: expected seat with authored yawDegrees');
      const { yawDegrees, ...seat } = attachment;
      if (typeof yawDegrees !== 'number' || !Number.isFinite(yawDegrees))
        throw new Error('prefabs: yawDegrees must be finite');
      // Divide the authored angle first: cardinal headings retain main's exact PI and PI/2 values.
      return [name, { ...seat, yaw: (yawDegrees / 180) * Math.PI }];
    }),
  ) as unknown as Record<string, Attach>;
  const resolved = { ...record, attach };
  delete resolved.layout;
  return resolved;
}

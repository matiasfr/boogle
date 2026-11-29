// Local metres in the frame of the jib, centred seven metres behind the shed.
export const QUAY_CRANE = {
  pivot: 4.85,
  chain: 3.65,
  radius: 0.58,
  limit: 0.92,
  bellAngles: [-0.65, -0.3, 0.6],
  notes: [440, 554, 659],
} as const;
export function fenderAt(angle: number) {
  return { x: QUAY_CRANE.chain * Math.sin(angle), y: QUAY_CRANE.pivot - QUAY_CRANE.chain * Math.cos(angle) };
}

import { defineLevel } from '../../prefab/types.ts';
import { frame, unit, perp, layoutData } from '../../prefab/authoring.ts';
// <baked>
// prettier-ignore
const shores = {
 "saltLand": {
  "centre": {
   "x": 546.53,
   "z": 700.68
  }
 },
 "portIsle": {
  "centre": {
   "x": -186.79,
   "z": 1080.02
  },
  "beach": [
   {
    "x": 180.23,
    "z": 1094.65,
    "yaw": 1.97814,
    "w": 37.36
   },
   {
    "x": 195.42,
    "z": 1127.41,
    "yaw": 2.03025,
    "w": 39.3
   },
   {
    "x": 203.41,
    "z": 1160.31,
    "yaw": 1.52265,
    "w": 30.46
   },
   {
    "x": 183.48,
    "z": 1187.28,
    "yaw": 0.50289,
    "w": 41.22
   },
   {
    "x": 139.26,
    "z": 1204.05,
    "yaw": 0.26004,
    "w": 56.1
   },
   {
    "x": 90.79,
    "z": 1219.14,
    "yaw": 0.34889,
    "w": 50.24
   },
   {
    "x": 56.65,
    "z": 1238.79,
    "yaw": 0.76133,
    "w": 37.56
   },
   {
    "x": 34.91,
    "z": 1263.99,
    "yaw": 0.96447,
    "w": 34.99
   },
   {
    "x": 12.27,
    "z": 1288.78,
    "yaw": 0.69525,
    "w": 34.6
   },
   {
    "x": -20.73,
    "z": 1305.66,
    "yaw": 0.28955,
    "w": 41.79
   },
   {
    "x": -62.66,
    "z": 1314.05,
    "yaw": 0.11513,
    "w": 46.66
   },
   {
    "x": -106.9,
    "z": 1316.61,
    "yaw": -0.00139,
    "w": 45.18
   },
   {
    "x": -148.3,
    "z": 1311.96,
    "yaw": -0.23461,
    "w": 40.84
   },
   {
    "x": -186,
    "z": 1300.17,
    "yaw": -0.37067,
    "w": 41.26
   },
   {
    "x": -223.86,
    "z": 1289.76,
    "yaw": -0.17097,
    "w": 43.26
   },
   {
    "x": -267.47,
    "z": 1291.4,
    "yaw": 0.20569,
    "w": 52.63
   },
   {
    "x": -318.64,
    "z": 1305.22,
    "yaw": 0.31609,
    "w": 58.43
   },
   {
    "x": -370.36,
    "z": 1317.48,
    "yaw": 0.13651,
    "w": 50.86
   },
   {
    "x": -417.49,
    "z": 1314.39,
    "yaw": -0.28791,
    "w": 46.3
   },
   {
    "x": -458.36,
    "z": 1295.91,
    "yaw": -0.56199,
    "w": 46.04
   },
   {
    "x": -490.3,
    "z": 1269.74,
    "yaw": -0.83362,
    "w": 39.12
   },
   {
    "x": -506.08,
    "z": 1238.14,
    "yaw": -1.42486,
    "w": 33.84
   },
   {
    "x": -504.51,
    "z": 1203.2,
    "yaw": -1.78373,
    "w": 38.34
   },
   {
    "x": -499.16,
    "z": 1169.59,
    "yaw": -1.66737,
    "w": 34.77
   },
   {
    "x": -501.41,
    "z": 1141.99,
    "yaw": -1.27041,
    "w": 28.94
   },
   {
    "x": -511.33,
    "z": 1118.43,
    "yaw": -1.07022,
    "w": 28.05
   },
   {
    "x": -524.6,
    "z": 1094.5,
    "yaw": -1.05911,
    "w": 30.78
   },
   {
    "x": -542.12,
    "z": 1066.69,
    "yaw": -0.97045,
    "w": 39.74
   },
   {
    "x": -564.23,
    "z": 1034.43,
    "yaw": -0.96944,
    "w": 42.49
   },
   {
    "x": -578.65,
    "z": 1001.4,
    "yaw": -1.41482,
    "w": 31.74
   },
   {
    "x": -566.18,
    "z": 971.74,
    "yaw": -2.44185,
    "w": 37.05
   },
   {
    "x": -529.17,
    "z": 950.54,
    "yaw": -2.751,
    "w": 50.77
   },
   {
    "x": -484.6,
    "z": 932.87,
    "yaw": -2.77791,
    "w": 48.92
   },
   {
    "x": -445.01,
    "z": 917.06,
    "yaw": -2.742,
    "w": 40.63
   },
   {
    "x": -409.93,
    "z": 902.92,
    "yaw": -2.77579,
    "w": 38.76
   },
   {
    "x": -375.44,
    "z": 889.98,
    "yaw": -2.78941,
    "w": 38.79
   },
   {
    "x": -340.99,
    "z": 877.13,
    "yaw": -2.77984,
    "w": 38.84
   },
   {
    "x": -306.38,
    "z": 864.3,
    "yaw": -2.79333,
    "w": 38.86
   },
   {
    "x": -270.33,
    "z": 852.37,
    "yaw": -2.84962,
    "w": 40.67
   },
   {
    "x": -230.74,
    "z": 840.77,
    "yaw": -2.86229,
    "w": 45.75
   },
   {
    "x": -187.32,
    "z": 829.39,
    "yaw": -2.90744,
    "w": 47.69
   },
   {
    "x": -143.73,
    "z": 823.51,
    "yaw": -3.11871,
    "w": 43.08
   },
   {
    "x": -104.95,
    "z": 831.74,
    "yaw": 2.67306,
    "w": 38.63
   },
   {
    "x": -73.1,
    "z": 853.69,
    "yaw": 2.41235,
    "w": 41.31
   },
   {
    "x": -41.43,
    "z": 876.62,
    "yaw": 2.6135,
    "w": 42.9
   },
   {
    "x": -0.03,
    "z": 889,
    "yaw": 3.03956,
    "w": 52.96
   },
   {
    "x": 53.23,
    "z": 891.37,
    "yaw": -3.13454,
    "w": 58.7
   },
   {
    "x": 104.38,
    "z": 895.36,
    "yaw": 2.95649,
    "w": 46.83
   },
   {
    "x": 139.71,
    "z": 913.11,
    "yaw": 2.30072,
    "w": 35.16
   },
   {
    "x": 156.36,
    "z": 943.72,
    "yaw": 1.84704,
    "w": 36.68
   },
   {
    "x": 164.17,
    "z": 977.18,
    "yaw": 1.75148,
    "w": 35.33
   },
   {
    "x": 168.99,
    "z": 1008.11,
    "yaw": 1.69519,
    "w": 30.85
   },
   {
    "x": 170.86,
    "z": 1036.94,
    "yaw": 1.57436,
    "w": 30.06
   },
   {
    "x": 172.21,
    "z": 1065.13,
    "yaw": 1.66152,
    "w": 31.14
   }
  ]
 },
 "salt": [
  [
   {
    "x": 561.17,
    "z": 681.78
   },
   {
    "x": 549.61,
    "z": 700.27
   },
   {
    "x": 532.62,
    "z": 713.98
   }
  ],
  [
   {
    "x": 550.49,
    "z": 677.26
   },
   {
    "x": 540.95,
    "z": 692.55
   },
   {
    "x": 526.98,
    "z": 703.84
   }
  ]
 ],
 "saltBed": [
  {
   "x": 583.13,
   "z": 589.58,
   "y": 3.85
  },
  {
   "x": 580.25,
   "z": 599.16,
   "y": 3.85
  },
  {
   "x": 577.38,
   "z": 608.74,
   "y": 3.85
  },
  {
   "x": 574.51,
   "z": 618.32,
   "y": 3.85
  },
  {
   "x": 571.63,
   "z": 627.9,
   "y": 3.85
  },
  {
   "x": 568.76,
   "z": 637.47,
   "y": 3.85
  },
  {
   "x": 565.89,
   "z": 647.05,
   "y": 3.85
  },
  {
   "x": 563.01,
   "z": 656.63,
   "y": 3.55
  },
  {
   "x": 560.14,
   "z": 666.21,
   "y": 3.16
  },
  {
   "x": 557.23,
   "z": 675.78,
   "y": 3.03
  },
  {
   "x": 553.26,
   "z": 684.94,
   "y": 3.03
  },
  {
   "x": 547.84,
   "z": 693.33,
   "y": 3.03
  },
  {
   "x": 541.09,
   "z": 700.7,
   "y": 3.03
  },
  {
   "x": 533.21,
   "z": 706.84,
   "y": 3.03
  },
  {
   "x": 524.43,
   "z": 711.6,
   "y": 3.03
  },
  {
   "x": 515.33,
   "z": 715.73,
   "y": 3.27
  },
  {
   "x": 506.22,
   "z": 719.86,
   "y": 3.66
  },
  {
   "x": 497.12,
   "z": 724,
   "y": 3.85
  },
  {
   "x": 488.01,
   "z": 728.13,
   "y": 3.85
  },
  {
   "x": 478.9,
   "z": 732.26,
   "y": 3.85
  },
  {
   "x": 469.8,
   "z": 736.39,
   "y": 3.85
  },
  {
   "x": 460.69,
   "z": 740.52,
   "y": 3.85
  },
  {
   "x": 451.58,
   "z": 744.65,
   "y": 3.85
  },
  {
   "x": 442.48,
   "z": 748.78,
   "y": 3.85
  },
  {
   "x": 433.37,
   "z": 752.92,
   "y": 3.85
  },
  {
   "x": 424.26,
   "z": 757.05,
   "y": 3.85
  },
  {
   "x": 415.16,
   "z": 761.18,
   "y": 3.85
  }
 ],
 "quayBed": [
  {
   "x": 120,
   "z": 960,
   "y": 3.05
  },
  {
   "x": 116.29,
   "z": 963.34,
   "y": 3.24
  },
  {
   "x": 112.24,
   "z": 966.27,
   "y": 3.43
  },
  {
   "x": 107.91,
   "z": 968.76,
   "y": 3.63
  },
  {
   "x": 103.36,
   "z": 970.83,
   "y": 3.82
  },
  {
   "x": 98.64,
   "z": 972.49,
   "y": 3.85
  },
  {
   "x": 93.82,
   "z": 973.8,
   "y": 3.85
  },
  {
   "x": 88.91,
   "z": 974.76,
   "y": 3.85
  },
  {
   "x": 83.96,
   "z": 975.45,
   "y": 3.85
  },
  {
   "x": 78.98,
   "z": 975.87,
   "y": 3.85
  },
  {
   "x": 73.98,
   "z": 976.06,
   "y": 3.85
  }
 ]
};
// </baked>

const shorePieces = (isle: typeof shores.portIsle) =>
  isle.beach.map((edge, i) => ({
    id: 'beach-' + i,
    ...edge,
    d: 8.5,
    h: 0.5,
    top: 3,
    rise: -4.5,
    tone: 'sandstone',
  }));
const stop = { x: 137.6, z: 942.25 };
const outbound = unit(-17.6, 17.75);
const quay = frame(stop, outbound, perp(outbound));
const saltPieces = shores.salt.flatMap((cuts, side) =>
  cuts.slice(1).flatMap((b, i) => {
    const a = cuts[i]!;
    const dx = Math.round((b.x - a.x) * 100),
      dz = Math.round((b.z - a.z) * 100);
    const u = unit(dx, dz),
      f = frame(a, u, perp(u)),
      length = Math.round(Math.hypot(dx, dz)) / 100;
    return [
      f.box(
        'platform-' + side + '-' + i,
        i === 0 ? 0 : -0.45,
        i === 0 ? Math.round((length + 0.45) * 100) / 100 : length,
        side === 0 ? -1.7 : -1.85,
        1.85,
        3.9,
        1,
        'light',
      ),
      ...(i === 0 ? [f.ramp('platform-step-' + side, 0, 3.9, -3, 3, side === 0 ? -1.7 : -1.85, 1.85, 'grey')] : []),
    ];
  }),
);
const bedPieces = (points: typeof shores.saltBed) =>
  points.slice(1).map((b, i) => {
    const a = points[i]!;
    const dx = Math.round((b.x - a.x) * 100),
      dz = Math.round((b.z - a.z) * 100);
    const along = unit(dx, dz);
    return frame(a, along, perp(along)).ramp(
      'bed-' + i,
      0,
      a.y,
      Math.round(Math.hypot(dx, dz)) / 100,
      b.y,
      -3.8,
      3.8,
      'dark',
    );
  });
const saltFrame = frame(shores.saltLand.centre, unit(0, 1), unit(1, 0));
// From the waterfront apron to the east rim of the 55 m top. The head overlaps the rim.
const rampFrame = frame({ x: 109, z: 982 }, unit(-99, 14), unit(14, 99));
// Road 0 crosses the table on the yard's diagonal and stops 2 m before platform 1.
const road = frame({ x: 109.91, z: 914.79 }, unit(1, 1), unit(1, -1));
const quayPieces = [
  road.box('roundhouse-bridge', -7.85, 7.85, -1.6, 1.6, 3.95, 0.4, 'sandstone'),
  ...[-1, 1].flatMap((side) => {
    const across = side * 0.5;
    return [
      road.box('bridge-rail-' + side, -7.85, 7.85, across - 0.05, across + 0.05, 4.135, 0.135, 'dark'),
      road.box('approach-rail-' + side, 8.6, 29.2, across - 0.05, across + 0.05, 4.135, 0.135, 'dark'),
      road.box('buffer-post-' + side, 29.06, 29.34, across - 0.12, across + 0.12, 4.8, 0.9, 'sandstone'),
    ].map((piece) => ({ ...piece, solid: false }));
  }),
  // The beam is a little deeper than the posts so their faces never share its plane (z-fighting).
  { ...road.box('buffer-beam', 29.02, 29.38, -1.15, 1.15, 4.9, 0.3, 'dark'), solid: false },
  ...bedPieces(shores.quayBed),
  ...shorePieces(shores.portIsle),
  quay.box('quay-slab', -26, 26, -10, 18, 2.96, 2, 'grey'),
  ...[-1, 1].flatMap((side) => [
    quay.box('platform-' + (side + 1), -20, 20, side * 5.8 - 2, side * 5.8 + 2, 3.9, 1, 'light'),
    quay.ramp('platform-step-' + (side + 1), -20, 3.9, -23, 3, side * 5.8 - 2, side * 5.8 + 2, 'grey'),
  ]),
  quay.box('apron', -31, 35, -70, -7.8, 3.02, 1, 'grey'),
  quay.box('yard-back', -22, 22, -66, -47.6, 3.9, 0.88, 'grey'),
  quay.box('yard-front', -22, 22, -30.4, -7.8, 3.9, 0.88, 'grey'),
  quay.box('yard-west', -22, -8.6, -47.6, -30.4, 3.9, 0.88, 'grey'),
  quay.box('yard-east', 8.6, 22, -47.6, -30.4, 3.9, 0.88, 'grey'),
  quay.ramp('yard-ramp', 22, 3.9, 25, 3.02, -40, -34, 'grey'),
  quay.box('apron-mid', 35, 48, -70, -12, 3.02, 1, 'grey'),
  quay.box('apron-end', 48, 64, -70, -24, 3.02, 1, 'grey'),
  quay.box('apron-ramp-side', 25, 52, 5, 12, 3.02, 1, 'grey'),
  quay.ramp('platform-crossing-step', 20, 3.9, 28, 3.35, -7.8, -3.8, 'grey'),
  ...Array.from({ length: 16 }, (_, i) =>
    quay.box('foot-plank-' + i, 28, 30, (100 * i - 780) / 100, (100 * i - 682) / 100, 3.35, 0.24, 'sandstone'),
  ),
  rampFrame.box('ramp-landing', -5, 0, -3, 3, 3.02, 1, 'grey'),
  rampFrame.ramp('high-port-ramp', 0, 3, 100, 55, -3, 3, 'grey'),
  { ...rampFrame.ramp('high-port-parapet', 0, 4, 100, 56, 3, 3.3, 'pale'), h: 1 },
];
const areas = [
  {
    place: 'saltpan',
    basis: saltFrame.basis,
    origin: shores.saltLand.centre,
    key: 'greybox.salt-land',
    pieces: [...saltPieces, ...bedPieces(shores.saltBed)],
    posts: [],
    reserves: [],
    extras: [],
  },
  {
    place: 'quay',
    basis: quay.basis,
    origin: stop,
    key: 'greybox.quay-lands',
    pieces: quayPieces,
    posts: [{ id: 'end-board', ...quay.at(24, 5.8), y: 3, facing: unit(17.6, -17.75), label: 'quay.wall' }],
    reserves: [quay.reserve('town', 33, 63, -67, -37, 3.02, 12)],
    extras: [{ id: 'yard-ring', prefab: 'roundhouse.yard-ring', pos: [109.91, 3.9, 914.79] }],
  },
];
export const levels = areas.map(({ place, key, extras, ...data }) =>
  defineLevel({
    place,
    placements: [],
    layout: layoutData({
      kind: 'leg2',
      area: place,
      data: { ...data, pads: [], marks: {}, extras: [{ id: 'lands', prefab: key, pos: [0, 0, 0] }, ...extras] },
    }),
  }),
);

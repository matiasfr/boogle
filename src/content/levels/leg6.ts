import { defineLevel } from '../../prefab/types.ts';
import { frame, unit, perp, layoutData } from '../../prefab/authoring.ts';

// Shelf slabs around the reef outline: centre, outward yaw and edge width.
const shelf = [
  [-1427.09, -977.11, 0.9235, 14.02],
  [-1447.04, -959.89, 0.5491, 20.87],
  [-1456.21, -953.09, 0.751, 18.24],
  [-1452.48, -962.95, 1.5918, 16.31],
  [-1451.26, -955.79, 1.854, 18.17],
  [-1449.31, -928.54, 1.3938, 13.81],
  [-1480.15, -897.0, 0.2478, 17.74],
  [-1506.12, -894.17, -0.0018, 23.85],
  [-1522.83, -893.14, 0.1328, 21.79],
  [-1524.94, -892.7, 0.6553, 18.67],
  [-1532.56, -885.47, 0.8617, 18.88],
  [-1551.76, -869.12, 0.5326, 16.34],
  [-1587.88, -864.03, -0.2399, 17.62],
  [-1611.24, -873.46, -0.5097, 20.94],
  [-1624.03, -879.43, -0.3606, 20.34],
  [-1629.37, -880.23, 0.0614, 20.4],
  [-1643.86, -878.27, 0.2026, 21.39],
  [-1667.27, -875.52, 0.0233, 19.15],
  [-1695.93, -881.21, -0.4316, 17.06],
  [-1715.27, -893.4, -0.6914, 17.37],
  [-1727.03, -902.97, -0.6751, 17.94],
  [-1736.54, -908.9, -0.4688, 21.01],
  [-1753.62, -917.49, -0.4625, 21.61],
  [-1776.15, -934.25, -0.8597, 15.53],
  [-1780.58, -979.89, -2.0718, 16.87],
  [-1763.02, -1001.39, -2.4002, 23.52],
  [-1751.03, -1013.36, -2.3047, 20.14],
  [-1750.62, -1012.34, -1.7982, 13.44],
  [-1750.48, -1012.86, -1.4593, 12.15],
  [-1751.11, -1027.02, -1.5933, 12.22],
  [-1749.14, -1043.46, -1.7767, 13.98],
  [-1745.2, -1058.31, -1.8819, 14.48],
  [-1733.72, -1079.05, -2.276, 13.91],
  [-1705.7, -1095.01, -2.9418, 16.81],
  [-1683.51, -1097.15, -3.134, 20.42],
  [-1673.85, -1098.37, -2.8761, 18.77],
  [-1677.41, -1096.07, -2.18, 19.75],
  [-1671.42, -1107.23, -1.9691, 22.42],
  [-1657.02, -1130.92, -2.2875, 18.47],
  [-1620.91, -1147.45, -3.1373, 18.41],
  [-1593.59, -1142.84, 2.8253, 22.32],
  [-1575.32, -1137.23, 2.8621, 22.12],
  [-1562.74, -1135.14, 3.0964, 21.68],
  [-1544.26, -1134.67, 3.136, 21.69],
  [-1519.58, -1131.88, 2.9066, 18.49],
  [-1492.16, -1116.9, 2.3633, 16.93],
  [-1477.49, -1096.39, 2.0265, 17.84],
  [-1470.24, -1079.36, 1.9159, 16.6],
  [-1465.53, -1059.57, 1.6776, 14.01],
  [-1465.17, -1042.68, 1.5046, 13.5],
  [-1465.25, -1043.25, 1.9009, 13.42],
  [-1467.88, -1048.3, 2.5583, 19.68],
  [-1454.62, -1041.0, 2.7013, 23.26],
  [-1432.55, -1026.99, 2.4099, 15.96],
] as const;
const rocks = shelf.map(([x, z, yaw, w], i) => ({
  id: 'shelf-' + i,
  x,
  z,
  yaw,
  w,
  d: 60,
  top: 6,
  rise: -7.5,
  h: 0.5,
  tone: 'grey',
}));

// Each inclined face runs from a toe buried in the reef to a crown buried in
// its pier. The box extends back into the limestone, closing both ends.
function batter(id: string, pos: number[], yaw: number, pitch: number, scale: number[]) {
  return {
    id: 'foot-' + id,
    prefab: 'greybox.box',
    pos,
    rot: [yaw, pitch, 0],
    scale,
    params: { colour: '#aca48e' },
  };
}

const feet = [
  batter('near-face', [-1609, 14, -971], 1.53, -0.21, [18, 21, 5]),
  batter('near-return', [-1620, 11.5, -981], 3.14, -0.18, [24, 16, 3.5]),
  batter('far-face', [-1609, 19.5, -1029], 1.63, -0.23, [19, 32, 8]),
  batter('far-return', [-1620, 16.5, -1019], 0, -0.25, [25, 26, 7]),
];

export const levels = (['notch', 'original'] as const).map((place) => {
  const notch = place === 'notch';
  const origin = notch ? { x: -1573.61, z: -961.97 } : { x: -6.19, z: -135.05 };
  const along = notch ? unit(-774, -634) : unit(309, 951);
  const halt = frame(origin, along, perp(along));
  const across = frame(origin, perp(along), along);
  const deck = notch ? 7.9 : 4.9;
  const pieces = [-1, 1].flatMap((side) => {
    const inner = side > 0 ? 3.8 : -7.8,
      outer = side > 0 ? 7.8 : -3.8;
    const platform = halt.box('platform-' + side, -20, 20, inner, outer, deck, 0.4, 'light');
    return [
      platform,
      ...(!notch
        ? [
            {
              ...halt.ramp(
                'nose-bevel-' + side,
                18.35,
                4.52,
                19.94,
                4.84,
                side > 0 ? 3.825 : -7.775,
                side > 0 ? 7.775 : -3.825,
                'light',
              ),
              h: 0.36,
            },
          ]
        : []),
      halt.ramp('landward-steps-' + side, 20, deck, notch ? 24 : 24.8, notch ? 6 : 2.3, inner, outer, 'grey'),
      ...(notch
        ? [across.ramp('side-steps-' + side, side * 7.8, deck, side * 11.8, 6, -2, 2, 'grey')]
        : [-18, -9, 0, 9, 17].map((n) =>
            halt.box(
              'pile-' + side + '-' + n,
              n - 0.25,
              n + 0.25,
              side * 5.8 - 0.25,
              side * 5.8 + 0.25,
              4.5,
              12.5,
              'dark',
            ),
          )),
    ];
  });
  const arch = [-972, -1028].map((z) => ({
    id: 'arch-' + Math.abs(z),
    x: -1620,
    z,
    yaw: 0,
    w: 26,
    d: 22,
    h: 58,
    top: 64,
    tone: 'grey',
    hidden: true,
  }));
  return defineLevel({
    place,
    placements: [],
    layout: layoutData({
      kind: 'leg2',
      area: place,
      data: {
        origin,
        basis: halt.basis,
        pieces: notch ? [...pieces, ...rocks, ...arch] : pieces,
        extras: notch ? [{ id: 'reef', prefab: 'greybox.notch-reef', pos: [0, 0, 0] }, ...feet] : [],
        pads: [],
        posts: [],
        reserves: [],
        marks: { out: halt.at(0, 5.8), home: halt.at(0, -5.8), ramp: halt.at(22, 5.8) },
      },
    }),
  });
});

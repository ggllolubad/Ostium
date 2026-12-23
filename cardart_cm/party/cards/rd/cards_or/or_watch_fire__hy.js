'use strict';
// Watch-Fire (OC, 2026-12-23). The roof of a beacon tower at night. The company sleeps round the warm stones; she alone is up and lays another log on the beacon -> and along the hills the other beacons answer, one after another, out to the edge of the world.
// Anchor: the beacon. Layers: sky, hills with their beacons -> battlement, leads -> the Bulwark, the Elementalist asleep -> beacon back, fire -> her, log -> beacon front -> the Duelist asleep in front.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), C6 = require('../parts_ve6'), Q = require('../parts_or4'), V = require('../parts_or5'), G = require('../parts_or6'), OF = require('../parts_orf'), { hy, f } = K, { body, line, rng, PL, S, SOFT, clip, lg, rg, path, INK, mix, L2 } = Q.T, { dir, add, mul, sub, frame } = G.T6;
module.exports = () => {
  const C = hy.card('or_watch_fire', { land: [560, 230] }), r = rng(5), lit = '#ffc078', B0 = [560, 508];
  path(C, 'M-10,-10H1130V420H-10Z', lg(C, [[0, '#0c1430'], [0.5, '#2c3c68'], [0.85, '#6c7ca4'], [1, '#a8a0b0']], 0, 0, 0, 330)); G.stars(C, [0, 0, 1120, 260], 190, { seed: 8 });
  for (const [x, y, w] of [[820, 90, 220], [180, 60, 200], [1010, 170, 170]]) C.raw(`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="9" fill="#8c98c0" opacity="0.35" ${SOFT}/>`);
  G.nightHills(C, [[[[-20, 268], [140, 236], [300, 250], [440, 228], [600, 244], [760, 222], [900, 240], [1010, 216], [1140, 232]], '#4c5c84', '#a8b4d0']]); G.farBeacon(C, [404, 234], 0.36, { seed: 3 }); G.farBeacon(C, [1034, 220], 0.36, { seed: 4 });
  G.nightHills(C, [[[[-20, 246], [90, 232], [220, 262], [340, 236], [470, 276], [640, 290], [780, 264], [900, 246], [1020, 282], [1140, 268]], '#34446c', '#8c9cc4']]); G.farBeacon(C, [346, 238], 0.56, { seed: 5 }); G.farBeacon(C, [896, 248], 0.5, { seed: 6 });
  G.nightHills(C, [[[[-20, 300], [80, 262], [180, 230], [290, 268], [420, 330], [640, 352], [860, 330], [1140, 296]], '#1c2a4c', '#6c7cac']]); G.farBeacon(C, [184, 232], 0.95, { seed: 7 });
  // the battlement and the leads
  const st = { col: '#6c6468', dark: '#16141c', lite: '#e0a878', w: 5, r: 10 }; for (let i = 0; i < 6; i++) { const x = -60 + i * 212; body(C, PL([[x, 312], [x + 118, 312], [x + 118, 400], [x, 400]]), { ...st, inside: () => G.masonry(C, (a, b) => [a, b], x - 4, x + 124, 400, 308, { h: 30, bw: 58, col: ['#746a6c', '#665e64', '#807476'], joint: '#1c1820', lite: '#f0b888', seed: i + 3, w: 3 }) }); body(C, PL([[x - 9, 300], [x + 127, 300], [x + 127, 316], [x - 9, 316]]), { ...st, col: '#847a7c', r: 4 }); }
  body(C, PL([[-20, 376], [1140, 376], [1140, 442], [-20, 442]]), { ...st, inside: () => G.masonry(C, (a, b) => [a, b], -20, 1140, 442, 372, { h: 34, bw: 84, col: ['#6c6266', '#5e565e', '#786c6e'], joint: '#1c1820', lite: '#e8b080', seed: 9, w: 3.4 }) });
  path(C, 'M-10,438H1130V640H-10Z', '#54484a'); for (let j = 0; j < 5; j++) { const y = 446 + j * j * 9 + j * 14; line(C, [[-10, y], [1130, y]], 3, '#1c1418', 0.8); } for (let i = -12; i < 13; i++) line(C, [[560 + i * 78, 440], [560 + i * 150, 640]], 3, '#1c1418', 0.7); path(C, 'M-10,436H1130V640H-10Z', rg(C, [[0, '#ffa850', 0.62], [0.4, '#c86c30', 0.32], [1, '#0c0810', 0.62]], [560, 500], 600)); path(C, 'M-10,428H1130V452H-10Z', '#0c0810', `opacity="0.5" ${SOFT}`);
  PV.halo(C, [560, 240], 330, 0.6, '#ff9a40');
  // asleep on this side and that
  C6.asleep(C, 'bulwark', [70, 444], 0.62, 1, { cover: false, col: '#5a5a3c', len0: 316, h: 100, neck: 240, cut: 12, seed: 5 }); OF.sleeper(C, [70, 444], 1, { len: 322, seed: 5, col: '#6a6a44', trim: '#c8c084', collar: { col: '#74787c', lite: '#fff0d0', pts: [[2, 24], [4, 78], [8, 108], [22, 98], [40, 70], [34, 22]], lines: [[[16, 100], [24, 66], [20, 30]]] }, bootCol: '#4c4e52', boots: [[322, 6, 8, 0.86], [334, -2, 24, 0.94]], top: [[-4, 12], [0, 40], [14, 62], [46, 68], [92, 60], [140, 48], [200, 41], [258, 37], [304, 38], [322, 34], [328, 10]], folds: [[[34, 60], [60, 34], [110, 20]], [[130, 34], [210, 26], [318, 24]], [[150, 46], [164, 24], [156, -4]], [[250, 36], [262, 16], [252, -8]]], arm: { T: { col: '#8c9094', dark: '#24262a', lite: '#fff0d0' }, plate: true, skin: '#6c7278', sh: [12, 46], el: [58, 16], wr: [88, 46], ang: 26, k: 0.9 } });
  // the beacon
  const seat = G.beaconStand(C, B0, 104, 96, 'back'); PV.halo(C, [560, 230], 230, 0.9, '#ffb050');
  C6.blaze(C, 474, 646, seat[1] + 14, 250, { n: 8, seed: 6, lean: 26, w: 1.1 });
  { const r2 = rng(7); for (let i = 0; i < 40; i++) { const t = r2(), x = 560 + (r2() - 0.4) * 190, y = 300 - t * 280; C.raw(`<circle cx="${f(x + t * 60)}" cy="${f(y)}" r="${f(1.2 + r2() * 2.6)}" fill="${i % 3 ? '#ffb850' : '#fff0b0'}" opacity="0.95"/>`); } }
  G.beaconStand(C, B0, 104, 96, 'front');
  // her, the log going in
  V.under(C, 842, 540, 110, 10, 0.6); const a = [812, 262], b = [608, 318], T = t => L2(a, b, t), R0 = Q.seer(C, { at: [850, 314], scale: 0.76, mirror: true, torso: 10, head: 2, lit: { dx: -6, dy: 3, rim: '#ffb468' } }, { n: { to: T(0.0), hand: 'cup', abs: 166 }, f: { to: T(0.46), hand: 'fist', a: 60, dir: [0.2, 1] } });
  R0.wrap(() => { R0.arm('f'); R0.body(); C6.barkLog(C, T(-0.12), T(1), 15); R0.over('f', ['index', 'middle', 'ring', 'little']); R0.arm('n'); });
  C6.blaze(C, 560, 624, 330, 70, { n: 4, seed: 9, lean: 10 });
  // asleep in front
  C6.asleep(C, 'duelist', [200, 548], 0.74, 1, { cover: false, col: '#7a3a2c', len0: 344, h: 78, neck: 230, seed: 8, cut: 14, lid: [32, -258, 11, '#94785f'] });
  OF.sleeper(C, [200, 548], 1, { len: 336, seed: 8, col: '#8c4030', trim: '#e0b070', collar: { col: '#4a3430', pts: [[4, 26], [8, 56], [12, 80], [24, 72], [40, 58], [34, 20]], lines: [[[14, 74], [22, 52], [18, 30]]] }, toe: [284, 0], boots: [[338, -2, 22, 1.02]], top: [[-4, 12], [0, 36], [14, 54], [46, 60], [90, 52], [136, 44], [172, 48], [196, 66], [212, 86], [226, 93], [242, 88], [256, 70], [270, 48], [292, 36], [330, 32], [338, 8]], folds: [[[34, 50], [60, 30], [110, 18]], [[216, 88], [196, 52], [160, 14]], [[230, 86], [240, 44], [238, -6]], [[268, 36], [300, 24], [334, 22]], [[90, 44], [102, 22], [96, -6]]] });
  OF.elbowUnder(C, [200, 548], 1, { col: '#3a2a2a', k: 1.05 });
  OF.sleeper(C, [1032, 556], -1, { len: 300, seed: 9, col: '#4c647c', trim: '#a8bccc', back: ['#4a4644', '#c8b098'], top: [[-2, 16], [2, 46], [14, 66], [40, 74], [70, 64], [104, 48], [138, 50], [170, 58], [200, 52], [232, 38], [268, 34], [294, 28], [304, 8]], folds: [[[40, 66], [66, 40], [112, 22]], [[60, 58], [96, 30], [100, -4]], [[168, 50], [140, 30], [112, 20]], [[176, 48], [190, 22], [186, -6]], [[210, 40], [240, 22], [298, 16]]] });
  return C.svg();
};

'use strict';
// Hanging Day (live repair 2026-12-22). A harbour quay at first light under a treadwheel crane. He slashes the hoist rope where it is made fast on the crane's post, far from everyone -> its cut end leaps up the post -> the netted load of building stone and casks,
// let go, comes down -> on three armed foes who look up too late. Nobody is marked, tied to anything or near a rope. Anchor: the load.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('du_hanging_day', { land: [740, 250] }), L = [860, 250], lit = '#ffdcae'; Y.quay(C, { sun: [900, 326] });
  Y.treadwheel(C, [70, 262], 190); Y.beam(C, [96, 640], [78, 262], 30); Y.beam(C, [352, 640], [352, -20], 40); Y.beam(C, [352, 214], [760, -90], 34); Y.beam(C, [352, 30], [560, 40], 16);
  // the sheave at the post's head: the hoist rope runs over it and away along the jib
  U.ropeLine(C, [[392, 8], [450, -4], [520, -30]], 10); for (const [q, c] of [[32, '#6a4c34'], [21, '#5a6068'], [7, '#1a1c20']]) C.raw(`<circle cx="376" cy="34" r="${q}" fill="${c}" stroke="${INK}" stroke-width="4.5"/>`); X.line(C, [[352, 18], [362, 8], [376, 4]], 3, '#ffe0b0', 0.9);
  C.raw(`<ellipse cx="820" cy="548" rx="330" ry="38" fill="#0c080a" opacity="0.62" filter="url(#soft)"/>`);
  const F = (s, k, fc, o) => Y.foe(C, s, k, fc, Object.assign({ L, lit, eyes: 'wide' }, o)), dn = (q, x, y) => q.map(([a, b]) => [a + x, b + y]);
  { const M = F(dn([[620, 578], [618, 520], [612, 462], [600, 412], [588, 384]], 8, -26), 0.56, 1, { head: -20, seed: 3 }); M.arm([642, 392], [680, 384], [688, 334], 'open'); M.axe([594, 398], [554, 446], [540, 496], 62, 78, 42, -1, 62); }
  { const M = F(dn([[1004, 582], [1008, 524], [1014, 466], [1028, 414], [1040, 388]], 2, -26), 0.56, -1, { head: -20, seed: 6 }); M.arm([990, 396], [956, 384], [964, 330], 'open', true); M.sword([1042, 402], [1078, 448], [1064, 498], 118, 104, 7); }
  { const M = F(dn([[806, 598], [806, 538], [808, 478], [808, 424], [806, 396]], 6, -14), 0.58, -1, { head: -24, seed: 5 }); M.arm([784, 420], [752, 402], [760, 350], 'open', true); M.cleaver([848, 424], [890, 416], [894, 366], -78, 1, 1.1); }
  // the falling load, just over their hands: streaks of its fall behind it
  for (const [x, y0, y1, w] of [[664, -10, 96, 12], [712, -10, 50, 9], [944, -10, 50, 9], [992, -10, 104, 12]]) C.raw(`<path d="M${x - 1},${y0}L${x + w},${y0}L${x + w * 0.5},${y1}Z" fill="#fff0d4" opacity="0.55" filter="url(#soft)"/>`);
  C.raw('<g transform="rotate(-9 828 150)">'); { const h = Y.craneHook(C, [828, -34], 0.66); Y.netLoad(C, [h[0], h[1] + 4], 384, 232); } C.raw('</g>'); for (const [x, y, w, h, t, s] of [[1070, 196, 58, 36, 24, 3], [612, 236, 40, 26, -32, 5], [1048, 104, 26, 18, -14, 7]]) { C.raw(`<path d="M${x - w * 0.4},${y - 100}L${x + w * 0.4},${y - 100}L${x + w * 0.3},${y - 10}L${x - w * 0.3},${y - 10}Z" fill="#fff0d4" opacity="0.3" filter="url(#soft)"/><g transform="rotate(${t} ${x} ${y})">`); X.body(C, `M${x - w / 2},${y - h / 2}L${x + w * 0.42},${y - h * 0.54}L${x + w / 2},${y + h * 0.4}L${x - w * 0.46},${y + h / 2}Z`, { col: '#a08c80', dark: '#2a2020', lite: '#fff0dc', w: 4.4, r: 6 }); C.raw('</g>'); }
  const g = [292, 262], o = { at: [168, 344], scale: 0.9, hide: ['rapier', 'dagger'] }; U.feetShadow(C, [84, 268], 590); const R = U.fit(C, 'duelist', { torso: 14, head: 0, cape: 12, sash: 18 }, o, { n: g, f: [82, 300], feet: { n: [258, 552], f: [66, 552] } }); K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: '#ffdcae' });
  // the rope: made fast on the cleat, its cut end flying up
  X.body(C, smooth([[328, 372], [378, 368], [380, 380], [360, 388], [344, 388], [326, 384]], true, 0.6), { col: '#5a5a5e', lite: '#fff0dc', w: 4, r: 4 }); for (let i = 0; i < 4; i++) U.ropeLine(C, [[336 + (i % 2) * 4, 366 + i * 7], [353, 372 + i * 6], [372 - (i % 2) * 4, 364 + i * 7]], 9); U.ropeLine(C, [[360, 366], [364, 340], [370, 318]], 11); U.frayed(C, [370, 316], -70, 28, 13, 4); U.ropeLine(C, [[346, 40], [344, 74], [352, 104], [366, 128]], 11); U.frayed(C, [367, 130], 50, 26, 11, 7);
  PV.arcStreak(C, [[214, 20], [330, 40], [428, 110], [478, 186], [494, 240]], 2, 15, { col: '#fff4dc', op: 0.75 }); U.rapier(C, g, -5, 206, { k: 1.1 }); R.top(['hand_n']);
  return C.svg();
};

'use strict';
// Hanging Day (live repair 2026-12-22). A harbour quay at first light under a treadwheel crane. He slashes the hoist rope where it is made fast on the crane's post, far from everyone -> its cut end leaps up the post -> the netted load of building stone and casks,
// let go, comes down -> on two armed foes who look up too late. Nobody is marked, tied to anything or near a rope. Anchor: the load.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), F5 = require('../parts_fix5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('du_hanging_day', { land: [740, 250] }), L = [860, 250], lit = '#ffdcae'; Y.quay(C, { sun: [900, 326] });
  Y.treadwheel(C, [54, 286], 176); Y.beam(C, [76, 640], [60, 286], 28); Y.beam(C, [328, 640], [328, -20], 38); Y.beam(C, [328, 196], [640, -40], 32); Y.beam(C, [328, 30], [500, 38], 16);
  // the sheave at the post's head: the hoist rope runs over it and away along the jib
  U.ropeLine(C, [[368, 8], [420, -4], [470, -30]], 10); for (const [q, c] of [[32, '#6a4c34'], [21, '#5a6068'], [7, '#1a1c20']]) C.raw(`<circle cx="352" cy="34" r="${q}" fill="${c}" stroke="${INK}" stroke-width="4.5"/>`); X.line(C, [[328, 18], [338, 8], [352, 4]], 3, '#ffe0b0', 0.9);
  C.raw(`<ellipse cx="800" cy="596" rx="340" ry="30" fill="#0c080a" opacity="0.62" filter="url(#soft)"/>`);
  // two foes on his own line of the quay, his own size, bent back and shielding
  const F = (s, k, fc, o) => Y.foe(C, s, k, fc, Object.assign({ L, lit, eyes: 'wide' }, o));
  { const M = F([[668, 598], [663, 528], [656, 458], [638, 398], [622, 366]], 0.72, 1, { head: -20, seed: 3 }); M.arm([710, 402], [764, 388], [752, 318], 'open'); M.axe([620, 404], [562, 452], [552, 510], 70, 74, 54, -1, 76); }
  { const M = F([[930, 598], [935, 528], [942, 458], [960, 398], [976, 366]], 0.72, -1, { head: -20, seed: 6 }); M.arm([908, 402], [854, 388], [866, 318], 'open', true); M.sword([978, 404], [1036, 446], [1042, 500], 78, 92, 8.5); }
  // the falling load, just over their hands: streaks of its fall beside it
  for (const [x, y0, y1, w] of [[566, -10, 92, 12], [1012, -10, 60, 10], [1044, -10, 110, 12]]) C.raw(`<path d="M${x - 1},${y0}L${x + w},${y0}L${x + w * 0.5},${y1}Z" fill="#fff0d4" opacity="0.55" filter="url(#soft)"/>`);
  C.raw('<g transform="rotate(-10 806 100)">'); Y.netLoad(C, [806, -44], 440, 256); C.raw('</g>'); for (const [x, y, w, h] of [[566, 176, 46, 28], [1072, 172, 54, 32], [1056, 62, 26, 16]]) { const t = { 566: -32, 1072: 24, 1056: -14 }[x]; C.raw(`<path d="M${x - w * 0.4},${y - 100}L${x + w * 0.4},${y - 100}L${x + w * 0.3},${y - 10}L${x - w * 0.3},${y - 10}Z" fill="#fff0d4" opacity="0.3" filter="url(#soft)"/><g transform="rotate(${t} ${x} ${y})">`); F5.tumbled(C, [x, y], w, h, 0); C.raw('</g>'); }
  const g = [266, 300], o = { at: [152, 372], scale: 0.82, hide: ['rapier', 'dagger'] }; U.feetShadow(C, [74, 244], 592); const R = U.fit(C, 'duelist', { torso: 14, head: 0, cape: 6, sash: 18 }, o, { n: g, f: [74, 332], feet: { n: [236, 558], f: [58, 558] } }); K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: '#ffdcae' });
  // the rope: made fast on the cleat, its cut end flying up
  C.raw('<g transform="translate(-24,34)">'); X.body(C, smooth([[328, 372], [378, 368], [380, 380], [360, 388], [344, 388], [326, 384]], true, 0.6), { col: '#5a5a5e', lite: '#fff0dc', w: 4, r: 4 }); for (let i = 0; i < 4; i++) U.ropeLine(C, [[336 + (i % 2) * 4, 366 + i * 7], [353, 372 + i * 6], [372 - (i % 2) * 4, 364 + i * 7]], 9); U.ropeLine(C, [[360, 366], [364, 340], [370, 318]], 11); U.frayed(C, [370, 316], -70, 28, 13, 4); C.raw('</g>');
  U.ropeLine(C, [[322, 40], [320, 84], [326, 130], [342, 168]], 11); U.frayed(C, [343, 170], 50, 26, 11, 7);
  PV.arcStreak(C, PV.curve([[186, 60], [300, 78], [396, 146], [446, 222], [464, 280]], 40), 2, 14, { col: '#fff4dc', op: 0.6 }); U.rapier(C, g, -5, 200, { k: 1.04 }); R.top(['hand_n']);
  return C.svg();
};

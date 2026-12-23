'use strict';
// Hanging Day (urgent2 2026-12-22). A harbour quay at first light under a treadwheel crane. He slashes the hoist rope where it is made fast on the crane's post -> its cut end leaps away up the post -> the netted load of building stone and casks,
// let go, comes down -> on three armed foes, each with his chalk cross on the breast, who look up too late. Nobody is tied to anything. Anchor: the load.
// Layers: harbour, quay -> wheel, post, jib -> load's shadow, foes -> load -> him, blade -> rope ends.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('du_hanging_day', { land: [740, 250] }), L = [860, 250], lit = '#ffdcae'; Y.quay(C, { sun: [900, 326] });
  Y.treadwheel(C, [92, 262], 196); Y.beam(C, [118, 640], [100, 262], 30); Y.beam(C, [404, 640], [404, -20], 40); Y.beam(C, [404, 236], [900, -120], 34); Y.beam(C, [404, 60], [640, 74], 18); { const p = [640, 68]; for (const [q, c] of [[34, '#6a4c34'], [22, '#5a6068'], [7, '#1a1c20']]) C.raw(`<circle cx="${p[0]}" cy="${p[1]}" r="${q}" fill="${c}" stroke="${INK}" stroke-width="4.5"/>`); C.raw(`<path d="M616,46A34,34 0 0 1 652,36" stroke="#ffe0b0" stroke-width="3" fill="none"/>`); U.ropeLine(C, [[470, -20], [560, 4], [622, 36]], 9); U.ropeLine(C, [[660, 40], [720, -4], [760, -30]], 9); }
  // the load's shadow on the stones and the three under it
  C.raw(`<ellipse cx="770" cy="566" rx="330" ry="40" fill="#0c080a" opacity="0.62" filter="url(#soft)"/>`);
  const F = (s, k, fc, o) => Y.foe(C, s, k, fc, Object.assign({ L, lit, eyes: 'wide' }, o));
  { const M = F([[620, 578], [618, 520], [612, 462], [600, 412], [588, 384]], 0.5, 1, { head: -20, seed: 3 }); Y.chalkX(C, [616, 448], 21, 4); M.arm([632, 418], [668, 408], [676, 362], 'open'); M.axe([586, 424], [548, 466], [536, 512], 62, 74, 40, -1, 60); }
  { const M = F([[1004, 582], [1008, 524], [1014, 466], [1028, 414], [1040, 388]], 0.5, -1, { head: -20, seed: 6 }); Y.chalkX(C, [1004, 450], 21, -6); M.arm([992, 420], [954, 400], [938, 350], 'open', true); M.sword([1038, 426], [1072, 470], [1062, 516], 118, 100, 7); }
  { const M = F([[806, 598], [806, 538], [808, 478], [808, 424], [806, 396]], 0.53, -1, { head: -24, seed: 5 }); Y.chalkX(C, [802, 468], 23, 2); M.arm([780, 432], [750, 414], [758, 366], 'open', true); M.cleaver([840, 434], [882, 424], [890, 376], -66, 1, 1.1); }
  { const h = Y.craneHook(C, [806, 14], 0.66); Y.netLoad(C, [h[0], h[1] + 4], 318, 210); } for (const [x, y0, y1] of [[676, -10, 90], [722, -10, 46], [892, -10, 46], [938, -10, 96], [974, 0, 150], [640, 10, 150]]) X.line(C, [[x, y0], [x + 1, y1]], 4, '#fff0d4', 0.55);
  // him
  const g = [344, 262], o = { at: [212, 336], scale: 0.95, hide: ['rapier', 'dagger'] }; U.feetShadow(C, [118, 316], 592); const R = U.fit(C, 'duelist', { torso: 14, head: 0, cape: 24, sash: 18 }, o, { n: g, f: [112, 300], feet: { n: [306, 554], f: [104, 554] } }); K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: '#ffdcae' });
  // the rope: made fast on the cleat, its cut end flying up
  X.body(C, smooth([[380, 372], [430, 368], [432, 380], [412, 388], [396, 388], [378, 384]], true, 0.6), { col: '#5a5a5e', lite: '#fff0dc', w: 4, r: 4 }); for (let i = 0; i < 4; i++) U.ropeLine(C, [[388 + (i % 2) * 4, 366 + i * 7], [405, 372 + i * 6], [424 - (i % 2) * 4, 364 + i * 7]], 9); U.ropeLine(C, [[412, 366], [416, 340], [424, 318]], 11); U.frayed(C, [424, 316], -70, 30, 13, 4); U.ropeLine(C, [[425, -20], [426, 30], [428, 84]], 11); U.frayed(C, [428, 86], 80, 26, 11, 7); for (const [x, a, b] of [[416, 122, 170], [428, 130, 196], [440, 118, 160]]) X.line(C, [[x, a], [x, b]], 3.4, '#fff0d4', 0.6);
  PV.arcStreak(C, [[262, 20], [380, 40], [480, 110], [530, 186], [546, 240]], 2, 15, { col: '#fff4dc', op: 0.75 }); U.rapier(C, g, -5, 206, { k: 1.1 }); R.top(['hand_n']);
  return C.svg();
};

'use strict';
// Bout (batch du-F, 2026-12-22). The end wall of a tilt-yard at noon, fresh limewash. A foe has its back to it -> the rapier has gone in all round it, touch after touch, so close that the holes draw its outline on the wall; others went through its cloak and the white shows in them -> he has the blade drawn back behind his shoulder for one more, and it knows.
// Anchor: the outline of holes. Layers: wall -> foe's shadow -> holes -> foe, light holes -> him -> blade.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du6'), W = require('../parts_bw'), { hy, f } = K;
module.exports = () => { const C = hy.card('du_hundred_touches', { land: [330, 300] }), L = [700, 40], lit = '#fff0c8', r = PV.rng11(8); T.tiltWall(C);
  const sp = [[330, 592], [330, 500], [330, 406], [326, 320], [324, 264]], k = 0.9, o0 = { L, lit, eyes: 'wide', seed: 5, head: -4, rimW: 4, glow: 0.12, shadow: false };
  const M = Y.foe(hy.card('du_hundred_touches', {}), sp, k, 1, o0);
  // its outline, arms left out: offset outward and pricked at uneven steps
  const hood = [[-46, 28], [-66, -18], [-74, -66], [-74, -112], [-66, -152], [-46, -178], [-22, -170], [10, -152], [42, -130], [62, -98], [69, -54], [60, -8], [38, 26]].map(e => M.H(...e)), b = []; for (let i = 2; i <= 24; i++) b.push(M.at(i, 1.1)); const h2 = []; for (let i = 24; i >= 2; i--) h2.push(M.at(i, -1.1));
  const path = [...b, ...hood.slice().reverse(), ...h2], cx = 328, q = []; let d = 0, last = null, next = 0; for (const p of path) { const m = p[1] < 280 ? [cx, 190] : [cx, p[1]], l = Math.hypot(p[0] - m[0], p[1] - m[1]) || 1, e = [p[0] + (p[0] - m[0]) / l * 30, p[1] + (p[1] - m[1]) / l * 30]; if (last) { const s = Math.hypot(e[0] - last[0], e[1] - last[1]), n = Math.ceil(s / 4); for (let i = 1; i <= n; i++) { d += s / n; if (d > next) { q.push([last[0] + (e[0] - last[0]) * i / n + (r() - 0.5) * 9, last[1] + (e[1] - last[1]) * i / n + (r() - 0.5) * 9]); next = d + 24 + r() * 13; } } } last = e; }
  C.raw(`<path d="M250,${560}L262,300L250,120L340,76L420,200L440,330L450,560Z" fill="#5c4420" opacity="0.45" transform="translate(-34,26)" filter="url(#soft)"/>`);
  q.forEach((p, i) => { if (p[1] < 560) T.prick(C, p, 5.4 + r() * 2, i); });
  const M1 = Y.foe(C, sp, k, 1, o0); M1.arm([372, 340], [430, 420], [402, 490], 'open'); M1.arm([284, 340], [218, 410], [226, 486], null); W.sword(C, [226, 486], [150, 584], { w: 10 }); M1.grip([226, 486], 126);
  for (const [x, y, R, a, bl] of [[296, 392, 7.5, 12, 0], [350, 374, 8.5, 14, 0], [322, 440, 8, 6, 64], [368, 452, 7, 8, 0], [284, 486, 7, 20, 0], [330, 520, 8.5, 10, 0], [292, 556, 7, 8, 0], [366, 560, 7.5, 16, 0], [312, 346, 6.5, 0, 40]]) T.lightHole(C, [x, y], R, a, x, bl);
  const o = { at: [836, 350], scale: 0.94, mirror: true, hide: ['rapier', 'dagger'] }, g = [926, 222], a = 173; U.feetShadow(C, [740, 922], 600, 1);
  const R = U.fit(C, 'duelist', { torso: -10, head: 6, cape: 26, sash: 18 }, o, { n: g, f: [716, 190], feet: { n: [742, 572], f: [928, 574] } });
  K.lit(C, () => R.draw(), { dx: -5, dy: 5, rim: lit }); T.steel(C, g, a, 400, { w: 10, k: 1.3 }); R.top(['hand_n']); return C.svg(); };

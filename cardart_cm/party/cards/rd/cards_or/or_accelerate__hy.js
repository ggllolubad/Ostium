'use strict';
// Whip (urgent2, second try 2026-12-22). The post road at evening, from the box of a wagon. Below us the backs of two dark horses in harness, ears forward, the reins running out to them -> her arm swings the long coach whip over from the right and it cracks in the empty air above the team -> ahead, the Bulwark and
// the Duelist break into a run down the road. It touches nothing. Anchor: the crack of the whip in the sky. Layers: road, evening -> the two running -> horses -> reins, front board -> whip -> her arm.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), W = require('../parts_bw'), U = require('../parts_du2'), O = require('../parts_or2'), X = require('../parts_x1'), Y = require('../parts_x2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_accelerate', { land: [470, 120] }), lit = '#ffd4a4'; Y.postRoad(C, { v: [470, 300] });
  // the two, ahead
  C.raw('<ellipse cx="640" cy="440" rx="170" ry="9" fill="#000" opacity="0.5" filter="url(#soft)"/>'); const him = W.him(C, { torso: 14, head: 0 }, { at: [582, 330], scale: 0.38, feet: { n: [620, 432], f: [530, 424] } }, { n: { to: [628, 302], grip: -64, mace: true }, f: { to: [624, 332], grip: 0 } }); him.draw();
  const D = U.fit(C, 'duelist', { torso: 24, head: -10, cape: 24, sash: 26 }, { at: [706, 336], scale: 0.38, hide: ['rapier', 'dagger'] }, { n: [762, 322], f: [670, 326], feet: { n: [752, 432], f: [652, 420] }, heel: { f: 30 } }); K.lit(C, () => D.draw(), { dx: -3, dy: 2, rim: lit }); U.rapier(C, [762, 322], -112, 60, { k: 0.5 }); D.top(['hand_n']);
  // the team, both looking off to the left
  const h1 = Y.teamHorse(C, [204, 500], 0.98, { col: '#6e4834', seed: 3 }), h2 = Y.teamHorse(C, [442, 508], 1.02, { col: '#54463e', seed: 7, lean: 14 });
  // front board of the box, the reins over it to the horses' bits
  C.raw(`<path d="M-10,572Q560,540 1130,572V640H-10Z" fill="#5a3e2a" stroke="${INK}" stroke-width="7"/><path d="M-10,574Q560,542 1130,574" stroke="#ffd8a8" stroke-width="4" fill="none" opacity="0.8" transform="translate(0,5)"/>`); for (let i = 0; i < 16; i++) X.line(C, [[i * 74, 592 + (i % 3) * 4], [i * 74 + 60, 591 + (i % 2) * 5]], 2.6, '#1c100a', 0.6);
  const rein = [[h1.bit, h1.ring(1)], [h2.bit, h2.ring(1)], [null, h1.ring(-1)], [null, h2.ring(-1)]].map(([a, b], i) => [...(a ? [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 12]] : []), b, [(b[0] + 836) / 2, (b[1] + 452) / 2 + 26 + i * 6], [836, 454]]);
  // her arm and the whip
  const o = { at: [1000, 560], scale: 1.3, mirror: true }, g = [806, 226], R = O.orac(C, 'oracle_chronomancer', { torso: 4, head: -6 }, o, { n: [836, 452], f: g }); R.draw(); for (const q of rein) for (const [k, w] of [[INK, 10], ['#7a4c30', 6], ['#ffd8a8', 1.6]]) X.line(C, q, w, k); R.hand('n'); const e = [716, 116]; A.tube(C, [[824, 250], [770, 180], e], 18, 13, { col: '#5a3420', dark: '#1a0c06', lite: '#e8b080', w: 4 }); for (const t of [0.5, 0.72, 0.92]) { const p = [824 - 108 * t, 250 - 134 * t]; X.line(C, [[p[0] - 8, p[1] + 6], [p[0] + 8, p[1] - 6]], 4, '#c8a064'); }
  Y.whipLash(C, [[716, 116], [650, 54], [560, 44], [470, 84], [400, 78], [352, 108]], 6.4, 1.6); { const p = [348, 110]; PV.halo(C, p, 90, 0.8, '#fff0d0'); for (let i = 0; i < 9; i++) { const t = i * 40 / 57.3; X.line(C, [[p[0] + Math.cos(t) * 15, p[1] + Math.sin(t) * 15], [p[0] + Math.cos(t) * (34 + (i % 3) * 14), p[1] + Math.sin(t) * (34 + (i % 3) * 14)]], 5.4, '#fff6dc', 0.95); } }
  R.topF();
  return C.svg();
};

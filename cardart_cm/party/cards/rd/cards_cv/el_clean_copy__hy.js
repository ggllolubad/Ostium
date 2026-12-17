'use strict';
// Clean Copy (Elementalist, clears Blotted Page). Chain: he holds a spoiled page up high by its corner in his far
// fist, over the foe -> he has wrung it: the lower half of the page is twisted round, the blot's mud running down the
// page into the twist -> out of the twist's point the ink runs off clean: a bright pour of clean blue -> it lands on the
// foe's hood and shoulder and runs down its cloak.
// Anchor: the page's held corner in his far fist (solved high); the page hangs from it; the foe placed from where the
// pour lands (EL.foeOn).
// Layers: the foe and the colour on it -> him -> the page and its blot -> his far hand over the corner -> the pour.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), CV = require('../parts_cv'), Kit = require('../kit'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('el_clean_copy', { land: [640, 150], course: 'water' }); P.inkDefs(C);
  const sc = 1.12, at = [270, 480], o = { hide: ['sign', 'book'], hand: 'hand_f' }, ink = 'water';
  let pose = { torso: 8, head: -8 };
  pose = EL.reachFine(C, pose, at, sc, o, '_f', R => R.grip(), [560, 100], { sh: [-170, 40], el: [0, 72] }).pose;
  pose = EL.reachFine(C, pose, at, sc, o, '_n', R => R.palm(), [380, 420], { sh: [-140, 40], el: [0, 140] }).pose;
  const R = EL.hero(C, pose, at, sc, o), g = R.grip();
  // the page: hanging from the corner in the fist, its centre line bending a little; wrung, so its lower part is
  // twisted round (its back showing) to a point
  const top = [g[0] + 4, g[1] + 4], len = 220, cl = []; for (let i = 0; i <= 16; i++) { const t = i / 16; cl.push([top[0] + 14 * Math.sin(t * 2.6) + t * 22, top[1] + len * t]); }
  const tw = 0.6, Wt = t => (t < 0.42 ? 64 : t < tw ? 64 - 52 * Math.pow((t - 0.42) / (tw - 0.42), 0.8) : 12 * (1 - (t - tw) / (1 - tw)) + 2), dirAt = i => CV.norm([cl[Math.min(16, i + 1)][0] - cl[Math.max(0, i - 1)][0], cl[Math.min(16, i + 1)][1] - cl[Math.max(0, i - 1)][1]]);
  const edge = (sg, i0, i1, flip) => { const o2 = []; for (let i = i0; i <= i1; i++) { const t = i / 16, d = dirAt(i), nn = [-d[1], d[0]], w = Wt(t) * sg * (flip && t > tw ? -1 : 1), sk = 0; o2.push([cl[i][0] + nn[0] * w, cl[i][1] + nn[1] * w - sk]); } return o2; };
  const iT = Math.round(tw * 16), front = edge(1, 0, iT).concat(edge(-1, 0, iT).reverse()), back = edge(1, iT, 16).concat(edge(-1, iT, 16).reverse());
  // where the pour leaves: the twist's point
  const mouth = cl[16], land = [mouth[0] + 120, mouth[1] + 70];
  const F = EL.foeOn(C, 'recoil', land, 0.25, { h: 470 });
  EL.inFoe(C, F, () => { EL.inkBlot(C, [land[0] + 16, land[1] + 20], 30, ink, { runs: 3 }); EL.glow(C, land, 80, ink, 0.5); });
  R.put();
  const ic = EL.INKC[ink];
  C.raw(`<path d="${CV.D(back, true)}" fill="#c8b890" stroke="#2a1e10" stroke-width="2.4" stroke-linejoin="round"/><path d="${CV.D(front, true)}" fill="#efe4c8" stroke="#2a1e10" stroke-width="2.6" stroke-linejoin="round"/>`);
  // the close working on the page: rows of small script
  const rr = Kit.rng(5);
  for (let i = 0; i < 6; i++) { const t = 0.06 + i * 0.06, d = dirAt(Math.round(t * 16)), nn = [-d[1], d[0]], c = cl[Math.round(t * 16)], w = Wt(t) * 0.78, q = []; for (let j = 0; j <= 14; j++) { const k = -1 + 2 * j / 14, sk = 0; q.push([c[0] + nn[0] * w * k + d[0] * Math.sin(j * 2 + i) * 1.6, c[1] + nn[1] * w * k - sk * 0.9 + d[1] * Math.sin(j * 2 + i) * 1.6]); }
    C.raw(`<path d="${K.smooth(q, false, 0.6)}" fill="none" stroke="#4a3a2a" stroke-width="1.5" opacity="0.8"/>`); }
  // the blot: a muddy spread of mixed ink across the lower page, its run going down into the twist
  const bp = cl[Math.round(0.3 * 16)];
  EL.inkBlot(C, bp, 22, 'void', { runs: 0, a: -30 });
  C.raw(`<path d="${CV.D([bp, cl[7], cl[iT], cl[iT + 2]])}" stroke="#2a1e30" stroke-width="8" fill="none" stroke-linecap="round" opacity="0.9"/>`);
  // the twist's turns: a few creases across the wrung part
  for (let i = iT + 1; i < 16; i += 2) { const d = dirAt(i), nn = [-d[1], d[0]], w = Wt(i / 16) + 1; C.raw(`<path d="M${f(cl[i][0] + nn[0] * w)},${f(cl[i][1] + nn[1] * w - 4)}L${f(cl[i][0] - nn[0] * w)},${f(cl[i][1] - nn[1] * w + 4)}" stroke="#2a1e10" stroke-width="1.6"/>`); }
  R.over(['hand_f']);
  // the pour: clean yellow leaving the twist's point and falling onto the foe
  EL.pour(C, mouth, land, 12, ink, { d0: CV.norm([0.5, 0.86]), splash: true, drops: 3, seed: 2 });
  CV.dbg(C, [g, mouth, land]);
  return C.svg();
};

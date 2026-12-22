'use strict';
// Augury (or_augury_of_birds). Chain: three foes at the far right ready their blows, cleavers raised -> from each raised
// cleaver crows start up (one for each blow they mean) -> the crows wheel up over the field and come round toward the
// Oracle, standing far back at the left (rank 4) -> she stands with her augur's crook planted, head lifted, reading
// their flight (Omen per damage they mean; next round she draws more).
// Anchor: the cleaver blades (hy.foe measured blade points): each flight path starts just above its foe's blade and
// runs as one smooth arc through a common apex to a point above her lifted face; the crows are set along those arcs at
// measured fractions, each heading along its arc's tangent (so the flock reads as one movement from the blows to her).
// Her near fist (O.reach) holds the crook: the shaft runs along that fist's grip axis, its foot on the floor line.
// Layers: sky -> floor shadows -> the three foes (the farthest drawn first) -> faint flight trails -> the crows -> the
// Oracle -> the crook's shaft -> her near fist again over it.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), HX = require('../parts_hx'), CK = require('../../card_kit'), { hy, f, smooth } = K;
module.exports = () => {
  const id = 'or_augury_of_birds';
  const C = hy.card(id, { land: [620, 150] }); P.inkDefs(C);
  const floor = 600;
  // ---- the foes at the far right, cleavers raised
  const foes = [[1030, floor - 14, 330], [800, floor - 8, 340], [915, floor - 4, 360]].map(([x, y, h]) => { P.ground(C, x, h * 0.32, y + 2, 0.45); return hy.foe(C, 'raise', { at: [x, y], h: Math.max(330, h), weapon: 'none', hand: 'grip' }); });
  // their cleavers in steel (the foes' own cleaver outline, parts_hx), so the raised blows read as blades
  foes.forEach(F => { const u = O.norm([F.hand[0] - F.elbow[0], F.hand[1] - F.elbow[1]]); const CL = HX.steelCleaver(C, F.hand, u, -1, F.s * 1.0); F.blade = CL.q(70, 10); });
  // ---- the flight: from above each blade, up through the apex, round to above her face
  const eye = [300, 170], apex = [600, 80];
  const apx = [[700, 50], [620, 120], [560, 205]], ends = [[330, 75], [470, 230], [300, 160]];
  const paths = foes.map((F, i) => { const b = [F.blade[0] - 6, F.blade[1] - 62], A = apx[i], E = ends[i], m = [(b[0] + A[0]) / 2 + 30, (b[1] + A[1]) / 2 - 20]; return CK.catmull([b, m, A, [(A[0] + E[0]) / 2, (A[1] + E[1]) / 2 - 10], E], 10); });
  const ptAt = (pp, t) => { const i = Math.min(pp.length - 2, Math.floor(t * (pp.length - 1))); return { p: pp[i], a: Math.atan2(pp[i + 1][1] - pp[i][1], pp[i + 1][0] - pp[i][0]) * 180 / Math.PI }; };
  for (const pp of paths) C.raw(`<path d="${O.D(pp)}" fill="none" stroke="${C.pal[3]}" stroke-width="1.4" stroke-dasharray="2 9" opacity="0.28"/>`);
  // the crows: one just off each blade, the rest along the arcs (more and larger as they come round toward her)
  const place = [[0, 0.07, 0.7, 0.9], [1, 0.07, 0.75, -0.4], [2, 0.07, 0.8, 0.7], [0, 0.42, 1.05, -0.6], [1, 0.45, 1.15, 0.8], [2, 0.48, 1.2, 0.2], [0, 0.8, 1.45, 0.9], [1, 0.82, 1.5, -0.7], [2, 0.86, 1.6, 0.6]];
  // each crow moved on along its own arc until it overlaps no other crow and keeps clear of where the crook's head will be
  const put = [[400, 130, 0.9]];
  for (const [j, t0, k, fl] of place) { let t = t0, q = ptAt(paths[j], t); while (t < 0.97 && put.some(([x, y, kk]) => Math.hypot(q.p[0] - x, q.p[1] - y) < 48 * (k + kk) * 1.3)) { t += 0.02; q = ptAt(paths[j], t); }
    put.push([q.p[0], q.p[1], k]); O.crow(C, q.p, q.a, k * 1.3, fl); }
  // ---- the Oracle far back at the left, head lifted to them, the crook planted by her near fist
  const o = { at: [205, 345], scale: 0.94, hide: ['hourglass', 'robe_front', 'upperarm_f', 'forearm_f', 'hand_f'], hand: 'hand_n' }, base = { torso: -6, head: -26, hand_n: 0, hand_f: 0 };
  const bn = O.reach(C, base, 'n', [306, 352], o, { ua: [-60, 60], fa: [-40, 88], score: R => 260 * (1 - Math.abs(R.gripAxis('n')[1])) });
  const R = O.hero(C, bn.pose, o), fN = R.fist('n'), ax = R.gripAxis('n');
  P.ground(C, 210, 160, floor + 4, 0.5);
  R.put();
  // the crook: a straight ash shaft along the grip axis, its foot on the floor, the top bent over in a spiral (lituus)
  const kF = (floor + 2 - fN[1]) / -ax[1], foot = [fN[0] - ax[0] * kF, floor + 2], top = [fN[0] + ax[0] * 190, fN[1] + ax[1] * 190];
  O.litG(C, () => { P.haft(C, foot, top, { r: 6, col: '#8a6238' });
    // spiral built from the shaft's top: it rises, bends forward and over, and winds in on itself
    const spi = []; const c0 = [top[0] + 30, top[1]]; for (let i = 0; i <= 44; i++) { const t = i / 44, th = Math.PI + t * Math.PI * 2.2, rr = 30 * (1 - 0.65 * t); spi.push([c0[0] + Math.cos(th) * rr, c0[1] + Math.sin(th) * rr * 1.05]); }
    const d = smooth(spi, false, 0.5);
    C.raw(`<path d="${d}" fill="none" stroke="#1a0e06" stroke-width="15" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#8a6238" stroke-width="10" stroke-linecap="round"/><path d="${smooth(spi.slice(0, 30).map(q => [q[0] - 1.5, q[1] - 2]), false, 0.5)}" fill="none" stroke="#d8b080" stroke-width="2.4" stroke-linecap="round" opacity="0.8"/>`); });
  R.over(['hand_n'], true);
  if (process.env.OR_DBG) console.error(JSON.stringify({ fN, ax, d: bn.d, head: R.bbox('head'), blades: foes.map(F => F.blade) }));
  C._R = R; return C.svg();
};

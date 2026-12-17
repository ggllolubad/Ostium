'use strict';
// Freeze. The foe large, frozen where it stands; the elementalist smaller at the left, one palm held out to it.
// Chain: the foe stood drenched, reaching for him: water running down its cloak and arm, a puddle round its feet ->
// the elementalist holds his palm out with frost's sign over it and his cold breath drifts across onto the foe -> the
// water has frozen as it ran: every run is a track of ice down its body (the blue of the water still showing at its
// edges), the drips under its sleeve and off its fingers are icicles, snow lies on its hood, and the puddle is a
// cracked sheet of ice that grips its feet (all Water on the target becomes Frost).
// Anchors: every run is laid on the foe's own measured body (a fixed part of the way across it at each height, so it
// follows the cloak) and clipped to it; the icicles hang from the measured lower edge of its arm and from its fist;
// the sheet's outline is drawn round its measured feet, and the foe stands IN it (sheet, then foe, then the ice heaved
// up round its hem); the breath runs from his measured sign to the foe's measured fist and breast.
// Layers: ice sheet; foe; runs and plates (in the foe); arm glaze, snow and icicles; hem ice; hero; breath.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), S = require('../surf'), { hy, f, poly, smooth } = K;
const CK = require('../../card_kit');
module.exports = () => {
  const id = 'el_deep_cold', C = hy.card(id, { land: [760, 300], course: 'frost' });
  P.inkDefs(C);
  const fo = { at: [800, 570], h: 528 }, Fm = hy.foe(C, 'reach', Object.assign({ measure: true }, fo));
  // the puddle, frozen: its outline is set round the foe's measured feet (wider toward the hero, where the water ran),
  // lobed like spilt water, never an ellipse
  const q0 = EL.onFoe(Fm, 0.03, 0), q1 = EL.onFoe(Fm, 0.03, 1), fx = (q0[0] + q1[0]) / 2, fw = Math.abs(q1[0] - q0[0]) / 2, fy = fo.at[1] - 4, sheet = [];
  for (let i = 0; i < 28; i++) { const t = i / 28 * Math.PI * 2, lobe = 1 + 0.1 * Math.sin(t * 3 + 0.6) + 0.07 * Math.sin(t * 5 + 2) + 0.05 * Math.sin(t * 8); sheet.push([fx - 26 + Math.cos(t) * (fw + 84) * lobe, fy + 4 + Math.sin(t) * 31 * lobe]); }
  S.iceFace(C, sheet, { cracks: 7 });
  const F = hy.foe(C, 'reach', fo);
  // ---- the water on it, frozen as it ran. ICE: the ribbon's colours for ice; under each track the water's own blue
  // shows as a wider rim
  const ICE = { body: '#b9d6e6', dark: '#3f5a6c', lit: '#ffffff' }, WAT = EL.INKC.water;
  const track = (v0, v1, u0, u1, w, seed) => { const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(EL.onFoe(F, v0 + (v1 - v0) * t, u0 + (u1 - u0) * t + 0.016 * Math.sin(t * 8 + seed * 2))); } return { pts, w, seed }; };
  // a run's width along its length: broad where it left the splash, wandering, a swelling where it slowed, and drawn
  // out to a point at its foot like an icicle lying on the cloak
  const runW = (r, k) => t => r.w * k * (0.16 + 0.84 * Math.pow(1 - t, 0.75)) * (1 + 0.22 * Math.sin(t * 11 + r.seed * 2) + 0.35 * Math.exp(-(((t - 0.45 - 0.12 * Math.sin(r.seed)) / 0.05) ** 2))) + (k > 1 ? 1.2 * (1 - t) : 0);
  // three splashes and the runs that left them, each its own length; the longest two reach the hem and the sheet
  const plates = [[0.76, 0.28, 23], [0.60, 0.64, 17], [0.50, 0.42, 20]].map(([v, u, r]) => ({ p: EL.onFoe(F, v, u), r }));
  const runs = [track(0.73, 0.36, 0.22, 0.17, 8, 1), track(0.72, 0.53, 0.37, 0.39, 5.5, 2), track(0.58, 0.07, 0.61, 0.66, 8.5, 3), track(0.47, 0.012, 0.40, 0.35, 9.5, 4), track(0.47, 0.26, 0.52, 0.54, 5.5, 5), track(0.66, 0.2, 0.05, 0.035, 6, 6)];
  EL.inFoe(C, F, () => {
    for (const r of runs) EL.ribbon(C, r.pts, runW(r, 1.45), WAT, { seed: r.seed, ends: 'none', streaks: 0, edge: 1.1 });
    for (const r of runs) EL.ribbon(C, r.pts, runW(r, 1), ICE, { seed: r.seed, ends: 'none', streaks: 3, edge: 1.2 });
    // the splashes that soaked in, now plates of cracked ice with the water's blue round them
    plates.forEach(({ p, r }, i) => { EL.inkBlot(C, [p[0] + 2, p[1] + 3], r + 3, 'water', { runs: 0, a: i * 50 }); S.iceFace(C, CK.blob(C.r, p, r, 12, 0.35, 0.9), { cracks: 4 }); });
  });
    // its reaching arm: glazed, snow lying along its upper side, icicles under the sleeve and off the fist (the arm's own
  // line shoulder -> elbow -> hand with its drawn half-widths)
  { const P3 = [F.shoulder, F.elbow, F.hand], rr = [28 * F.s, 23 * F.s, 18 * F.s], up = [], lo = [];
    P3.forEach((q, i) => { const a = P3[Math.max(0, i - 1)], b = P3[Math.min(2, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let n = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; if (n[1] > 0) n = [-n[0], -n[1]]; up.push([q[0] + n[0] * rr[i] * 0.9, q[1] + n[1] * rr[i] * 0.9]); lo.push([q[0] - n[0] * rr[i] * 0.92, q[1] - n[1] * rr[i] * 0.92]); });
    S.frostLine(C, P3, 36 * F.s, { op: 0.5 }); S.snowLedge(C, up.slice().sort((p, q) => p[0] - q[0]), 9);
    const under = lo.slice().sort((p, q) => p[0] - q[0]), tipx = F.hand[0] - 30 * F.s;
    S.iciclesOn(C, [[tipx, F.hand[1] + 12 * F.s], ...under], 46); }
  P.frostFoe(C, F, 13);
  // the ice heaved up round its hem where the sheet grips it: broken plates standing up in two heaps, one each side of its feet
  { const x0 = Math.min(q0[0], q1[0]), x1 = Math.max(q0[0], q1[0]), base = fo.at[1] - 2;
    [[0.2, 21, 0.3], [-0.07, 38, -0.55], [0.07, 26, -0.15], [0.52, 14, 0.2], [0.84, 19, -0.2], [1.08, 34, 0.6], [0.96, 24, 0.25]].forEach(([u, h, lean], i) => EL.iceShard(C, [x0 + (x1 - x0) * u, base + 5 * Math.sin(Math.max(0, Math.min(1, u)) * Math.PI) + (i % 2) * 2], h, lean)); }
  // the elementalist: standing, his near palm held out flat toward the foe, frost's sign over it; the book at his side
  const sc = 0.92, at = [176, 452], o = { key: 'elementalist_frost', hide: [] };
  let pose = { torso: 4, head: -4, thigh_n: -22, shin_n: 26, thigh_f: 12, shin_f: 4, upperarm_f: 22, forearm_f: 24 };
  pose = EL.reachPt(C, pose, at, sc, o, '_n', R0 => R0.palm(), [at[0] + 176, at[1] - 150], { sh: [-120, -20], el: [0, 80] }).pose;
  const R = EL.hero(C, pose, at, sc, o), sign = R.J('sign');
  EL.glow(C, sign, 64, 'frost', 0.9);
  P.ground(C, 190, 110, 600);
  R.put();
  // his cold breath: from the sign over his palm across to the foe's fist and on to its breast, thinning as it goes
  const hand = F.hand, br = EL.onFoe(F, 0.66, 0.1);
  P.puffs(C, [sign[0] + 14, sign[1] - 4], 60, { w: 24, n: 4, drift: 1.6, col: '#eef4f8', shade: '#7a8e9c', op: 0.5, curls: 0 });
  EL.coldDrift(C, [[sign[0] + 18, sign[1] + 2], [(sign[0] + hand[0]) / 2, sign[1] - 26], [hand[0] - 34, hand[1] - 8], [hand[0] + 40, hand[1] + 6], br], 19, { seed: 3, shards: 6, op: 0.85 });
  return C.svg();
};

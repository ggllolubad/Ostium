// Hero path variants, batch B: Alchemist, Oracle and Hexweaver, three paths each (bible/01_company.md "Paths:").
// Each builder is a copy of its base in dirAC2.js (same body, face, scale, stance family, badge and rubric strip) with
// the path's listed changes branched in. Base bones are always declared; new held objects get their own bones.
// Seeds 7200-7208. Heroes face right.
'use strict';
const K = require('../kit');
const { E, B, G, INK, base, ring, rubric, chain, ragLimb, bareLeg } = K;
const { add, sub, mul, lerp, rot, mix, limb, lp, plate, ell, frame, Fig } = E;
const { split, side } = require('../dirAC');

// dull metals: brass and copper stay greener and duller than gold (gold is for holy things only)
const BRASS = '#857446', BRASS_D = '#4a3e22', BRASS_L = '#b8a874', VERD = '#5a7a64', COPPER = '#74462a', COPPER_L = '#c08a5a';
const IRON = '#46484a', IRON_D = '#26282a';
const BLOOD = '#6e1410', BLOOD_F = '#8a1a12';
// pseudo-script: words of slanted minims, small loops, ascenders and descenders along a baseline (rubric writing).
// pts: baseline (any direction; "up" is to the left of travel), h: x-height
function script(f, pts, h, col, o = {}) {
  const w = o.w || 1.1, op = o.op || 0.9;
  for (let s = 0; s < pts.length - 1; s++) {
    const a = pts[s], b = pts[s + 1], L = E.len(sub(b, a)), d = E.norm(sub(b, a)), n = [d[1], -d[0]];
    const P = (u, x, y) => add(add(a, mul(d, u + x)), mul(n, y));
    let u = 1 + f.r() * 3;
    while (u < L - 4) {
      const letters = 2 + Math.floor(f.r() * 5);
      for (let k = 0; k < letters && u < L - 2; k++) {
        const r = f.r();
        if (r < 0.55) { f.line([P(u, 0, 0), P(u, h * 0.22, h)], w, col, { op, straight: true }); u += h * 0.45; }
        else if (r < 0.72) { const e = ell(P(u, h * 0.35, h * 0.5), h * 0.32, h * 0.45, Math.atan2(d[1], d[0]), 8); f.line(e.concat([e[0]]), w * 0.9, col, { op }); u += h * 0.8; }
        else if (r < 0.86) { f.line([P(u, 0, 0), P(u, h * 0.4, h * 1.9), P(u, h * 0.7, h * 1.7)], w, col, { op }); u += h * 0.5; }
        else { f.line([P(u, h * 0.2, h), P(u, 0, 0), P(u, -h * 0.2, -h * 0.8)], w, col, { op }); u += h * 0.5; }
      }
      u += h * (0.9 + f.r() * 0.8); // word gap
    }
  }
}
// an iron chain from a to b: touching oval links, alternately seen flat and edge-on
function chainLinks(f, a, b, w = 4, col = IRON) {
  const L = E.len(sub(b, a)), n = Math.max(2, Math.round(L / (w * 1.5))), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  for (let i = 0; i < n; i++) {
    const p = lerp(a, b, (i + 0.5) / n);
    if (i % 2) f.line([add(p, rot([-w * 0.95, 0], ang)), add(p, rot([w * 0.95, 0], ang))], w * 0.55, INK, { straight: true });
    else { const e = ell(p, w * 1.0, w * 0.62, ang, 10); f.line(e.concat([e[0]]), 2.2, INK); f.line(e.concat([e[0]]), 1.1, col); }
  }
}
// small straw poppet hanging from a cord at `top` (belt charms)
function smallPoppet(f, top, s, S, o = {}) {
  const c = add(top, [0, 18 * s]);
  f.line([top, add(c, [0, -10 * s])], 1.2, '#3a2a1a');
  f.part([add(c, [-6 * s, -6 * s]), add(c, [6 * s, -6 * s]), add(c, [7 * s, 0]), add(c, [15 * s, 4 * s]), add(c, [14 * s, 9 * s]), add(c, [6 * s, 6 * s]), add(c, [8 * s, 24 * s]), add(c, [2 * s, 25 * s]), add(c, [0, 12 * s]), add(c, [-2 * s, 25 * s]), add(c, [-8 * s, 24 * s]), add(c, [-6 * s, 6 * s]), add(c, [-14 * s, 9 * s]), add(c, [-15 * s, 4 * s]), add(c, [-7 * s, 0])], { fill: o.fill || '#a68e4e', tex: 'hatch' + S, texOp: 0.5, inkW: 1.2, cast: false });
  f.part(ell(add(c, [0, -10 * s]), 7 * s, 7.5 * s, 0, 10), { fill: '#d0c098', tex: 'weave' + S, inkW: 1.1, cast: false });
  f.line([add(c, [-7 * s, 2 * s]), add(c, [7 * s, 2 * s])], 1.6, '#6a5428', { straight: true });
  f.flat(ell(add(c, [-2.4 * s, -11 * s]), 1.3, 1.3, 0, 6), INK); f.flat(ell(add(c, [2.4 * s, -11 * s]), 1.3, 1.3, 0, 6), INK);
  if (o.blood) { f.flat([add(c, [-5 * s, -2 * s]), add(c, [4 * s, -4 * s]), add(c, [6 * s, 8 * s]), add(c, [1 * s, 14 * s]), add(c, [-4 * s, 9 * s])], BLOOD, { op: 0.75 }); f.flat([add(c, [1 * s, 14 * s]), add(c, [3 * s, 14 * s]), add(c, [2.4 * s, 22 * s]), add(c, [1.4 * s, 22 * s])], BLOOD, { op: 0.7 }); }
  if (o.pin) f.line([add(c, [-9 * s, -16 * s]), add(c, [4 * s, -4 * s])], 1.2, '#5e6266');
}

// ================================================================== ALCHEMIST
// moved to hero_alchemist.js (revision pass, Dec 2026): the base and the three paths are drawn by one builder there
const AL = () => require('./hero_alchemist');

// ================================================================== ORACLE
// The Oracle's paths were redesigned in the Dec 2026 revision pass (Cole picked from concepts): the figures are drawn in
// worlds/hero_oracle_X.js, which carries the PATH LOOKS header. Chronomancer = the keeper of a town clock, Augur = the
// crow-wife, Fatebinder = the notary of fate.
function oracle(path, seed) {
  return require('./hero_oracle_X').oracle({ chronomancer: 'keeper', augur: 'crow', fatebinder: 'notary' }[path], seed);
}

// ================================================================== HEXWEAVER
// path: 'pactbound' | 'doomsayer' | 'mirrorhex'. Redesigned in the revision pass (Dec 16 2026, Cole's picks: the
// cut-wife, the keener, the glass-witch); the builder lives in hero_hexweaver_X.js (required lazily: it imports from here).
function hexweaver(path, seed) { return require('./hero_hexweaver_X').hexweaver(path, seed); }

module.exports = { heroes: [], script, smallPoppet, BRASS, BRASS_D, BRASS_L, VERD, IRON, IRON_D, BLOOD, BLOOD_F };
module.exports.heroes.push(
  { key: 'alchemist_transmuter', name: 'Alchemist: Transmuter', tier: 'human', build: () => AL().alchemist(AL().PICK.transmuter, 7200) },
  { key: 'alchemist_plaguewright', name: 'Alchemist: Plaguewright', tier: 'human', build: () => AL().alchemist(AL().PICK.plaguewright, 7201) },
  { key: 'alchemist_apothecary', name: 'Alchemist: Apothecary', tier: 'human', build: () => AL().alchemist(AL().PICK.apothecary, 7202) },
  { key: 'oracle_chronomancer', name: 'Oracle: Chronomancer', tier: 'human', build: () => oracle('chronomancer', 7203) },
  { key: 'oracle_augur', name: 'Oracle: Augur', tier: 'human', build: () => oracle('augur', 7204) },
  { key: 'oracle_fatebinder', name: 'Oracle: Fatebinder', tier: 'human', build: () => oracle('fatebinder', 7205) },
  { key: 'hexweaver_pactbound', name: 'Hexweaver: Pactbound', tier: 'human', build: () => hexweaver('pactbound', 7206) },
  { key: 'hexweaver_doomsayer', name: 'Hexweaver: Doomsayer', tier: 'human', build: () => hexweaver('doomsayer', 7207) },
  { key: 'hexweaver_mirrorhex', name: 'Hexweaver: Mirrorhex', tier: 'human', build: () => hexweaver('mirrorhex', 7208) },
  // the Vessel's paths (Dec 16 2026, Cole's picks: the Mantle of Mercy, the Exsultet deacon, the Weigher), built on the
  // base battle rig in hero_vessel_X.js concept(); same seeds as the reviewed renders
  { key: 'vessel_hearth', name: 'Vessel: Hearth', tier: 'human', build: () => require('./hero_vessel_X').concept('hearth', 7100) },
  { key: 'vessel_mouth', name: 'Vessel: Mouth', tier: 'human', build: () => require('./hero_vessel_X').concept('mouth', 7101) },
  { key: 'vessel_whole', name: 'Vessel: Whole', tier: 'human', build: () => require('./hero_vessel_X').concept('whole', 7102) },
);

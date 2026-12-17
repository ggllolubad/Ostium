'use strict';
// Aqua Fortis. Chain: close in, the alchemist has the cork out of the tall bottle of aqua fortis and dashes it from his
// near fist at the foe's iron buckler -> the acid flies in one body onto the buckler's face -> it eats the iron: the
// face pitted, scabbed with rust and holed through where it runs, bubbling, the red-brown fumes of the work rising,
// the spent acid running off the rim (Strip Block and Ward; then Apply Water).
// Anchors: the near fist is solved first; the bottle is in it (a point of its body) with its mouth tipped forward; the
// foe is placed so its measured hand holds the buckler at a point level with the fist (hy.foeAt, feet on the floor);
// the dashed acid runs from the bottle's mapped mouth to the buckler's face; the eaten patch, holes and fumes start where the stream
// lands; the runs go from the patch down off the rim.
// Layers: foe -> buckler -> the eaten patch and holes (clipped to the buckler) -> runs -> eyes -> the alchemist ->
// bottle (cork drawn out: clipped below the neck) -> near fist over it -> the dashed acid -> fumes.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), CK = require('../../card_kit'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_aqua_fortis', { land: [700, 300] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r;
  // the alchemist close, head and shoulders at the left; his near fist out over the buckler
  const scale = 1.2, at = [176, 566], base = { torso: 8, head: 4 }, o = { at, scale, hide: ['flask'], hand: 'hand_n' };
  const bn = A.reach(C, base, 'n', [404, 340], Object.assign({ bend: [-165, 0] }, o), { ua: [-180, 60, 4], fa: [-170, 40, 4] });
  const bf = A.reach(C, bn.pose, 'f', [at[0] + 40, at[1] - 30], o, { ua: [-120, 150, 4], fa: [-150, 60, 4] });
  const R = A.hero(C, bf.pose, o), nf = R.fist('n');
  const id = 'al_aqua_fortis', gI = [232, 560], mI = [231, 66], H = A.hold(C, id, gI, mI, nf, -34, Math.hypot(gI[0] - mI[0], gI[1] - mI[1]) * 0.17, { skip: true }), mouth = H.at(mI);
  // the buckler under the mouth; the foe holding it out
  const BR = 88, bc = [760, 330], land = [bc[0] - BR * 0.3, bc[1] - BR * 0.25];
  const F = hy.foeAt(C, 'reach', 'hand', bc, { h: 500, fit: true, feet: 640 });
  const BK = A.buckler(C, bc, BR, { sq: 0.86 });
  // the eaten patch where the acid runs: scabbed rust round a raw bright bite, pitted, holed through, bubbling
  C.raw(`<g clip-path="url(#${BK.cid})">`);
  const pc = [land[0] + 4, land[1] + 16], scab = CK.blob(r, pc, 40, 14, 0.5, 0.85), bite = CK.blob(r, [pc[0] - 2, pc[1] + 2], 24, 11, 0.5, 0.8);
  C.raw(`<path d="${A.DL(CK.catmull(scab.concat([scab[0]]), 3), true)}" fill="#7a3e1a" stroke="#2a1208" stroke-width="1.6"/><path d="${A.DL(CK.catmull(bite.concat([bite[0]]), 3), true)}" fill="#c8cc9a" stroke="#4a3a18" stroke-width="1.2" opacity="0.9"/>`);
  for (let i = 0; i < 10; i++) { const a = r() * 6.283, d = 26 + r() * 22, q = [pc[0] + Math.cos(a) * d, pc[1] + Math.sin(a) * d * 0.9]; C.raw(`<path d="${A.DL(CK.blob(r, q, 2 + r() * 3, 6, 0.6, 0.8), true)}" fill="#5a2a10" stroke="#2a1208" stroke-width="0.8"/>`); }
  for (const [dx, dy, k] of [[-8, 6, 1], [10, -4, 0.7], [2, 18, 0.55]]) { const q = [pc[0] + dx, pc[1] + dy]; C.raw(`<path d="${A.DL(CK.blob(r, q, 7 * k, 8, 0.6, 0.8), true)}" fill="#0c0806" stroke="#e8a060" stroke-width="1.2"/>`); }
  for (let i = 0; i < 7; i++) { const q = [pc[0] + (r() - 0.5) * 50, pc[1] + (r() - 0.5) * 36], rr = 2 + r() * 4; C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(rr)}" fill="#e8f0d8" fill-opacity="0.35" stroke="#f4f8ec" stroke-width="1"/><circle cx="${f(q[0] - rr * 0.3)}" cy="${f(q[1] - rr * 0.3)}" r="${f(rr * 0.25)}" fill="#ffffff"/>`); }
  C.raw('</g>');
  // the spent acid running off the buckler's lower rim
  const ACID = { body: '#b8c890', core: '#f8fce8', shade: '#4a5a28' };
  for (const dx of [-14, 12]) A.run(C, [pc[0] + dx, pc[1] + 30], BR * 0.9 + r() * 30, 3.4, ACID);
  A.foeEyes(C, F);
  R.put();
  A.pinClip(C, id, [[0, 70], [462, 70], [462, 1071], [0, 1071]], H.ip, H.cp, H.a, H.s);
  R.over(['hand_n']);
  // the acid dashed from the mouth in one body, slapping onto the buckler's face, spattering
  A.slosh(C, [mouth, [mouth[0] + 70, mouth[1] - 40], [A.lerp2(mouth, land, 0.6)[0], A.lerp2(mouth, land, 0.6)[1] - 40], [land[0] - 20, land[1] - 6]], 50, { head: 0.7, fingers: 4, drops: 3, start: 0.12, fan: 1.6, flen: 0.9, sag: 0.4, tear: 1, endT: 0.86, col: ACID });
  // the red-brown fumes of the work going up off the bite
  S.smoke(C, [[pc[0], pc[1] - 6], [pc[0] + 20, pc[1] - 60], [pc[0] - 6, pc[1] - 130], [pc[0] + 40, pc[1] - 210]], 26, { col: '#a45a2a', shade: '#4a2010', op: 0.62 });
  require('fs').appendFileSync(dbg, `aqua bn ${bn.d.toFixed(1)} bf ${bf.d.toFixed(1)} nf ${nf.map(Math.round)} mouth ${mouth.map(Math.round)} bc ${bc.map(Math.round)} head ${R.bbox('head').map(Math.round)} foehead ${F.head.map(Math.round)}\n`);
  return C.svg();
};

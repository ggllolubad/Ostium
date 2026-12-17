'use strict';
// Fulminating Gold. Chain: close, from the waist, the alchemist holds a little book of fulminating gold leaf up before
// his face in his far fist and blows across it -> the gold goes off the page in a glittering drift of flakes toward the
// foe -> where it touches the foe it fulminates: a hard white flash on its chest and forks of lightning running over the
// cloak from it (Deal 2; Apply Volatile Lightning).
// Anchors: the book is in the measured far fist, its open pages up; the breath starts at the rig's measured mouth and
// crosses the book; the drift starts at the book's mapped top leaf and ends on the foe's measured chest; the flash is
// on that point and the bolts run from it to points of the foe's own outline.
// Layers: foe -> flash and bolts -> eyes -> the alchemist -> book -> far fist over its spine -> breath -> the drift.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), CK = require('../../card_kit'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_fulminating_gold', { land: [820, 300] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r;
  const F = hy.foe(C, 'recoil', { at: [900, 640], h: 500 }), hit = A.lerp2(F.chest, F.front, 0.35);
  // the gold fulminates on the foe: flash on its chest, forks of lightning over the cloak to its edges
  C.raw(A.FXR.strike(C.r, hit, 46));
  for (const q of [F.outline[1], F.outline[3], F.outline[13], F.top]) C.raw(A.FXR.bolt(C.r, hit, [q[0] + (q[0] < hit[0] ? 10 : -10), q[1] + (q === F.top ? 40 : 0)], { w: 4 }));
  A.foeEyes(C, F);
  // the alchemist from the waist, the book up before his face in his far fist
  const scale = 1.24, at = [236, 640], base = { torso: 2, head: 4 }, o = { at, scale, hide: ['flask'], hand: 'hand_f' };
  const R0 = A.hero(C, base, o), mouth = R0.mouth();
  const bf = A.reach(C, base, 'f', [mouth[0] + 92, mouth[1] + 40], o, { ua: [-120, 150, 4], fa: [-150, 60, 4] });
  const bn = A.reach(C, bf.pose, 'n', [at[0] + 70, at[1] - 70], Object.assign({ bend: [-165, 0] }, o), { ua: [-180, 60, 4], fa: [-170, 40, 4] });
  const R = A.hero(C, bn.pose, o), ff = R.fist('f'), mo = R.mouth();
  R.put();
  const bk = [ff[0] + 4, ff[1] - 22], ba = -8, bkK = 1.1; A.leafBook(C, bk, ba, bkK);
  R.over(['hand_f']);
  const leaf = [bk[0] + 30 * bkK, bk[1] - 26 * bkK];
  // his breath across the book: a few soft dry strokes from his lips over the page
  for (const [dy, w, op] of [[0, 5, 0.45], [10, 3.5, 0.35], [-8, 3, 0.3]]) P.dry(C, [[mo[0] + 14, mo[1] + dy * 0.3], [A.lerp2(mo, leaf, 0.5)[0], A.lerp2(mo, leaf, 0.5)[1] + dy - 6], [leaf[0] + 20, leaf[1] + dy - 8]], w, '#e8e0cc', { dry: 1, body: false, op, bristles: 3 });
  // the drift: flakes of gold of every size, tumbling, spreading as they go, a glitter on some; thickest near the book
  const path = [leaf, [leaf[0] + 110, leaf[1] - 50], [A.lerp2(leaf, hit, 0.65)[0], A.lerp2(leaf, hit, 0.65)[1] - 40], hit], PP = CK.catmull(path, 10), N = CK.normals(PP);
  C.raw(`<path d="${A.DL(PP)}" fill="none" stroke="#f4d070" stroke-width="40" stroke-linecap="round" opacity="0.12" filter="url(#soft)"/>`);
  for (let i = 0; i < 34; i++) { const t = Math.pow((i + 0.5) / 34, 0.9), j = Math.round(t * (PP.length - 1)), sp = (8 + 46 * t) * (r() - 0.5) * 2, q = [PP[j][0] + N[j][0] * sp, PP[j][1] + N[j][1] * sp]; A.goldFlake(C, q, r() * 360, 3 + r() * 5 * (1.1 - t * 0.5));
    if (r() < 0.2) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="5" fill="#fff4c0" opacity="0.45" filter="url(#soft)"/>`); }
  require('fs').appendFileSync(dbg, `fulgold bf ${bf.d.toFixed(1)} bn ${bn.d.toFixed(1)} ff ${ff.map(Math.round)} mouth ${mo.map(Math.round)} head ${R.bbox('head').map(Math.round)}\n`);
  return C.svg();
};

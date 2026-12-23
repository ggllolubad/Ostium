'use strict';
// Leeches (al_leech_jar), third attempt. Chain: the alchemist, elbow tucked at his hip, holds out the glass jar he has
// just emptied at the foe, tipped mouth-down toward it -> his leeches, gorged dark red with the sickness they drew off
// the party, are already fastened on the foe's front: three of them, each a flat, ringed, tapering body fastened by its
// head and its tail disc and arched off the cloak between the two; a thin trickle of blood runs from under the lowest
// one's head -> one last leech still slides out over the jar's lower lip, its tail inside, its body draped over the
// rim and hanging (Deal 3; Apply 3 Toxin; move every ailment from the hero with the most onto the target).
// No flying leeches (they read as drinking horns twice).
// Leeches (parts_al.leechR/leechArch): flat, ringed (each ring shaded from its own normal, a crease between rings),
// narrow at the head with a small sucker, broad at the tail with the round disc; dark red, wet gloss, a lit rim.
// Anchors: the foe is placed first; each fastened leech's head and tail are points of the foe's DRAWN front edge
// (A.frontAt on the smoothed outline hy.foe draws), it arches out along the mean outward normal of those two points;
// the trickle starts at the lowest leech's head sucker and runs down the cloak (clipped to the foe). The near fist is
// solved onto a point up and forward of the hip with the upper arm kept hanging; the jar's base is held in
// that fist, turned so its mouth points at the foe and a little down; the draped leech starts inside the mouth and
// crosses the computed lower lip of the mouth.
// Layers: the foe -> eyes -> the trickle (on the cloak) -> the fastened leeches -> the alchemist -> the jar (empty,
// a film of water) -> near fist over it -> the draped leech over the lip -> drops off the lip.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, poly, smooth, INK } = K;
const A2 = require('../parts_al2');
module.exports = () => {
  const C = hy.card('al_leech_jar', { land: [800, 300] });
  C.foe2 = true;   // the full hooded foe with arms (foe2.js, 2026-12-22)
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r;
  const F = hy.foe(C, 'recoil', { at: [880, 612], h: 556, near: [[-128, -388], [-192, -462]], far: [[118, -330], [126, -236]] });
  A.foeEyes(C, F);
  const BLOOD = { body: '#6a080c', core: '#e06060', shade: '#2a0204' }, GORGED = { col: '#2f2a1e', dark: '#0d0b07', lite: '#77704c', spec: '#efe9cc', creaseOp: 0.5 };
  // the fastened leeches: two in profile on the front edge (head y, tail y, arch height, width), arched off the cloak
  // between their suckers; two lying on the cloak's face (seen from above: a flat, tapering, ringed body), the lower
  // one bleeding from under its head
  const fastened = [[F.chest[1] - 136, F.chest[1] - 24, 34, 36], [F.chest[1] + 200, F.chest[1] + 84, 30, 38]];
  const placed = fastened.map(([ya, yb, h, w]) => { const A1 = A.frontAt(F, ya), B1 = A.frontAt(F, yb), n0 = A.lerp2(A1.n, B1.n), nl = Math.hypot(n0[0], n0[1]), n = [n0[0] / nl, n0[1] / nl];
    return { a: [A1.p[0] + n[0] * 2, A1.p[1] + n[1] * 2], b: [B1.p[0] + n[0] * 2, B1.p[1] + n[1] * 2], n, h, w }; });
  // the upper one hangs on the forearm it has thrown up, not on its face
  Object.assign(placed[0], { a: [768, 146], b: [790, 236], n: [-0.98, 0.2], h: 32 }); placed.length = 1;   // 2026-12-22: forearm, shoulder, upper breast, side of the neck; none lower
  for (const L of placed) A.leechArch(C, L.a, L.b, L.n, L.h, L.w, Object.assign({ rim: C.pal[3], lx: -1 }, GORGED));
  const on1 = A.frontAt(F, F.chest[1] + 30).p, lie = (q, w) => A.leechR(C, q, w, Object.assign({ rim: C.pal[3], lx: -1, disc: false }, GORGED));
  A.onFoe(C, F, () => { A.run(C, [on1[0] + 66, on1[1] + 6], 120, 5, BLOOD); A.run(C, [on1[0] + 82, on1[1] + 8], 60, 4, BLOOD); });
  lie([[on1[0] + 58, on1[1] - 2], [on1[0] + 84, on1[1] + 8], [on1[0] + 110, on1[1] + 2], [on1[0] + 138, on1[1] + 12], [on1[0] + 156, on1[1] + 28]], 36);
  lie([[812, 232], [834, 214], [860, 212], [886, 200], [906, 206]], 32); lie([[978, 282], [992, 258], [990, 232], [1004, 206], [1006, 184]], 32);
  // the alchemist from the knees up, standing square, elbow at his hip, forearm out: the jar held out at the foe
  const scale = 1.05, at = [290, 560], base = { torso: -4, head: 4 }, o = { at, scale, hide: ['flask'], hand: 'hand_n' };
  const R0 = A.hero(C, base, o), hip = R0.J('pelvis');
  const hang = (R2, s) => { const sh = R2.J('upperarm_' + s), e = R2.J('forearm_' + s); return Math.abs(Math.atan2(e[0] - sh[0], e[1] - sh[1]) * 180 / Math.PI - 12) * 0.8; };
  const bf = A.reach(C, base, 'f', [hip[0] + 34, hip[1] + 40], o, { ua: [-120, 150, 4], fa: [-150, 60, 4] });
  const bn = A.reach(C, bf.pose, 'n', [hip[0] + 168, hip[1] - 196], Object.assign({ bend: [-165, 0] }, o), { ua: [-180, 60, 4], fa: [-170, 40, 4], score: R2 => hang(R2, 'n') });
  const R = A.hero(C, bn.pose, o), nf = R.fist('n');
  R.put(); A2.elbowSleeve(C, R, 'n', { from: 0.25, to: 0.62 });
  // the jar, its heavy base in the fist, held out tipped so its mouth faces the foe and a little down: empty but for a film
  const ja = 112, JH = 132, JW = 92, ar = ja * Math.PI / 180, md = [Math.sin(ar), -Math.cos(ar)], xd = [Math.cos(ar), Math.sin(ar)];
  const mouth = [nf[0] + md[0] * (JH - 16), nf[1] + md[1] * (JH - 16)], lip = [mouth[0] + xd[0] * JW * 0.48, mouth[1] + xd[1] * JW * 0.48];
  A.jarGlass(C, mouth, ja, { W: JW, H: JH, fn: C2 => {
    // a film of jar water lying along the lowest wall, and a few drops clinging to the glass
    C2.raw(`<path d="M${f(JW * 0.5)},10L${f(JW * 0.5)},${f(JH)}L${f(JW * 0.3)},${f(JH)}L${f(JW * 0.36)},10Z" fill="#5a6a3a" opacity="0.6"/>`);
    for (const [x, y, rr] of [[-12, 40, 3], [8, 70, 2.4], [-24, 96, 2.8]]) C2.raw(`<circle cx="${x}" cy="${y}" r="${rr}" fill="#dfe8d0" opacity="0.6"/>`);
  } });
  R.over(['hand_n']);
  // the last leech, sliding out: its tail still inside the mouth, its body over the lower lip, its head hanging and
  // lifting again toward the foe
  { const inside = [mouth[0] - md[0] * 34 + xd[0] * 14, mouth[1] - md[1] * 34 + xd[1] * 14], over = [lip[0] + md[0] * 10, lip[1] + md[1] * 10 - 6];
    { const T = require('../parts_tu'), q = [inside, [lip[0] - xd[0] * 10, lip[1] - 12], [over[0] + 14, over[1] + 12], [over[0] + 22, over[1] + 46], [over[0] + 40, over[1] + 74], [over[0] + 66, over[1] + 84]]; T.taperLeech(C, q, 30, { rim: C.pal[3] }); }
    // jar water dripping from the lip
    A.bead(C, [lip[0] + 6, lip[1] + 40], 4, [0, 1], { body: '#6a7a46', core: '#dce8c0', shade: '#2a3418' }); }
  require('fs').appendFileSync(dbg, `leech bf ${bf.d.toFixed(1)} bn ${bn.d.toFixed(1)} nf ${nf.map(Math.round)} mouth ${mouth.map(Math.round)} lip ${lip.map(Math.round)} chest ${F.chest.map(Math.round)} head ${R.bbox('head').map(Math.round)}\n`);
  return C.svg();
};

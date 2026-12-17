'use strict';
// Triage (al_triage). The most wounded hero heals 8; every hero heals 2.
// Chain: two wounded heroes sit waiting: the bulwark on a cask at the back, nursing a cut forearm; the duelist slumped
// on a crate in front (both face the alchemist), a red wound in his side -> the alchemist has chosen the worse of the two: stooped low over the
// duelist he presses a wad of linen hard onto the wound, his other hand braced on his knee -> the bulwark waits his
// turn. One idea: the worst first.
// Stance STOOP (new): full figure bent low at the waist; near arm down and forward, the hand pressed on the duelist's
// wound; far hand braced on his own knee.
// Anchor: the floor line (598); the crate and cask stand on it and the two seated heroes sit on their measured tops
// (each figure's pelvis placed on its seat); the duelist's wound is a point on his measured torso; the alchemist's
// near fist is solved to it; the pad lies under the fist; the far fist is solved onto his own measured knee.
// Layers: the cask and the bulwark on it (further) -> the crate -> the duelist on it -> his wound and the blood ->
// the alchemist (nearest at left) -> the linen pad under his hand -> his near fist again over the pad 
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, f, INK, smooth, poly } = K;
module.exports = () => {
  const C = hy.card('al_triage', { land: [600, 330] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r, floorY = 598;
  const sit = { thigh_n: -84, shin_n: 86, thigh_f: -80, shin_f: 82 };
  // ---- the cask at the back right and the bulwark sitting on it, head bowed, his near forearm across his lap
  const caskC = [985, floorY - 4], caskH = 112;
  const Lk = A.lathe(C, caskC, [[0, 70], [70, 82], [caskH, 72]], { e: 0.22, col: '#6a4a30', dark: '#22140a', lite: '#b08860', lx: -1, top: 'flat' });
  for (const h of [22, 128]) C.raw(`<path d="${smooth(Lk.ring(h, -1, 1, 24), false, 0.6)}" fill="none" stroke="${INK}" stroke-width="9"/><path d="${smooth(Lk.ring(h, -1, 1, 24), false, 0.6)}" fill="none" stroke="#5a5650" stroke-width="5"/>`);
  const bsc = 0.74, bbase = Object.assign({ torso: 16, head: 26 }, sit), bh = ['door', 'mace', 'bedroll', 'upperarm_f', 'forearm_f', 'hand_f'];
  const B00 = A.hero(C, bbase, { cls: 'bulwark', at: [985, 400], scale: bsc, hide: bh, mirror: true }), bp = B00.J('pelvis');
  const ob = { cls: 'bulwark', at: [985 + 30, 400 + (caskC[1] - caskH) - bp[1] - 26 * bsc], scale: bsc, hide: bh, mirror: true };
  const Bq = A.hero(C, bbase, ob), bsh = Bq.J('upperarm_n');
  const bb = A.reach(C, bbase, 'n', [bsh[0] - 40, bsh[1] + 120], Object.assign({ bend: [-150, -50] }, ob), { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const B = A.hero(C, bb.pose, ob);
  // ---- the crate in front of centre and the duelist slumped on it
  const crTop = floorY - 104;
  const dsc = 0.9, dbase = Object.assign({ torso: -48, head: 44 }, sit), dh = ['rapier', 'dagger'];
  const D00 = A.hero(C, dbase, { cls: 'duelist', at: [600, 400], scale: dsc, hide: dh, mirror: true }), dp = D00.J('pelvis');
  const od = { cls: 'duelist', at: [600, 400 + crTop - dp[1] - 24 * dsc], scale: dsc, hide: dh, mirror: true };
  const D0 = A.hero(C, dbase, od), crX0 = D0.J('pelvis')[0] - 60, crX1 = D0.J('pelvis')[0] + 70;
  // his arms slack: the near hand hanging at the crate's edge, the far one at his side
  const dn = A.reach(C, dbase, 'n', [D0.J('pelvis')[0] - 10, D0.J('pelvis')[1] + 40], Object.assign({ bend: [-60, 0] }, od), { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const dfp = A.reach(C, dn.pose, 'f', [D0.J('pelvis')[0] - 30, D0.J('pelvis')[1] + 10], Object.assign({ bend: [-90, 0] }, od), { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const D = A.hero(C, dfp.pose, od);
  // the wound: on his near side below the ribs, a measured point inside his torso's drawn outline
  const th = A.hull(D.pts('torso')), tb = [Math.min(...th.map(q => q[0])), Math.min(...th.map(q => q[1])), Math.max(...th.map(q => q[0])), Math.max(...th.map(q => q[1]))];
  const wound = [tb[0] + (tb[2] - tb[0]) * 0.5, tb[1] + (tb[3] - tb[1]) * 0.42];
  // ---- the alchemist at the left, stooped low over him
  const asc = 0.92, abase = { torso: 52, head: 4, thigh_n: -26, shin_n: 18, thigh_f: -6, shin_f: 10 }, ao0 = { scale: asc, hide: ['flask', 'apron'] };
  const A00 = A.hero(C, abase, Object.assign({ at: [330, 400] }, ao0)), alow = Math.max(A00.J('foot_n')[1], A00.J('foot_f')[1]) + 8;
  let ao = Object.assign({ at: [330, 400 + floorY - alow] }, ao0);
  // stand him so his near shoulder is an arm's reach from the wound
  const ash0 = A.hero(C, abase, ao).J('upperarm_n'); ao = Object.assign({}, ao, { at: [ao.at[0] + (wound[0] - 150) - ash0[0], ao.at[1]] });
  let an = A.reach(C, abase, 'n', wound, Object.assign({ bend: [-120, 0] }, ao), { ua: [-180, 180, 4], fa: [-150, 150, 4] });
  if (an.d > 6) { ao = Object.assign({}, ao, { at: [ao.at[0] + wound[0] - an.q[0], ao.at[1]] }); an = A.reach(C, abase, 'n', wound, Object.assign({ bend: [-120, 0] }, ao), { ua: [-180, 180, 4], fa: [-150, 150, 4] }); }
  const ash = A.hero(C, an.pose, ao).J('upperarm_f');
  const kn = A.hero(C, an.pose, ao).J('shin_f'), af = A.reach(C, an.pose, 'f', [kn[0] + 6, kn[1] - 14], Object.assign({ bend: [-90, 0] }, ao), { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const R = A.hero(C, af.pose, ao), nf = R.fist('n'), ff = R.fist('f');
  require('fs').appendFileSync(dbg, `triage wound ${wound.map(Math.round)} nf ${nf.map(Math.round)} an ${an.d.toFixed(1)} ff ${ff.map(Math.round)} af ${af.d.toFixed(1)} bb ${bb.d.toFixed(1)} dn ${dn.d.toFixed(1)} dfp ${dfp.d.toFixed(1)}\n`);
  // ---- draw, back to front
  P.ground(C, caskC[0], 200, floorY + 2, 0.5);
  B.put();
  // his cut: a gash across the near forearm's plate, blood run down it
  { const fa = B.J('forearm_n'), wr = B.J('hand_n'), m = [(fa[0] + wr[0]) / 2, (fa[1] + wr[1]) / 2]; P.blood(C, m, 7, { runs: 1, run: 18, fleck: 1 }); }
  // the crate: rough boards, lit on its top and left face
  S.slab(C, crX0, crX1, crTop - 14, crTop + 10, { col: '#7a5a3a', inset: 10, bottom: floorY });
  for (const x of [crX0 + 50, crX0 + 104]) C.raw(`<path d="M${x},${crTop + 14}L${x},${floorY - 4}" stroke="#2a1a0c" stroke-width="2.4"/>`);
  P.ground(C, (crX0 + crX1) / 2, 220, floorY + 2, 0.55);
  D.put();
  P.ground(C, R.J('pelvis')[0] + 30, 220, floorY + 4, 0.55);
  R.put();
  // the linen pad under his hand, a red stain coming through it
  { const c0 = [nf[0] + 12, nf[1] + 18]; C.raw(`<path d="${smooth([[c0[0] - 30, c0[1] - 6], [c0[0] + 10, c0[1] - 24], [c0[0] + 44, c0[1] - 4], [c0[0] + 40, c0[1] + 34], [c0[0] + 4, c0[1] + 40], [c0[0] - 26, c0[1] + 24]], true, 0.7)}" fill="#4a0806" opacity="0.85" filter="${A.blurF(C, 3)}"/>`); }
  { const c = [nf[0] + 8, nf[1] + 10], pad = [[-30, -10], [-20, -22], [-4, -16], [10, -26], [26, -14], [34, 4], [22, 12], [28, 26], [8, 22], [-10, 30], [-20, 16], [-36, 12]].map(([x, y]) => [c[0] + x * 1.15, c[1] + y * 1.15]);
    const pd = smooth(pad, true, 0.5); A.vol(C, pd, '#efe8d6', '#9a8c74', { light: [0.3, 0.3], w: 2.6, hatch: 0.1 });
    const cid = 'pd' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${pd}"/></clipPath>`);
    C.raw(`<g clip-path="url(#${cid})"><path d="${smooth([[c[0] + 2, c[1] + 4], [c[0] + 30, c[1] + 2], [c[0] + 34, c[1] + 30], [c[0] + 8, c[1] + 34]], true, 0.8)}" fill="#8a1a14" opacity="0.85" filter="${A.blurF(C, 2)}"/></g>`);
    for (const [a0, b0] of [[[c[0] - 26, c[1] - 4], [c[0] + 4, c[1] - 14]], [[c[0] - 22, c[1] + 12], [c[0] + 20, c[1] + 2]]]) C.raw(`<path d="M${f(a0[0])},${f(a0[1])}Q${f((a0[0] + b0[0]) / 2)},${f((a0[1] + b0[1]) / 2 + 5)} ${f(b0[0])},${f(b0[1])}" stroke="#8a7c64" stroke-width="2" fill="none"/>`);
    A.run(C, [c[0] + 26, c[1] + 26], 40, 4, '#7a1410'); A.run(C, [c[0] + 8, c[1] + 32], 26, 3, '#7a1410'); }
  R.over(['hand_n']);
  return C.svg();
};

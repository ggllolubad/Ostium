'use strict';
// Triage (al_triage). The most wounded hero heals 8; every hero heals 2. Redo: the alchemist kept a clear gap from the
// duelist (and a light behind the gap) so the two never merge; the duelist's seat is a real plank crate, its front face
// and lit top showing under his thighs; both figures on their current rest (newRest).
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
  const dsc = 0.86, dbase = Object.assign({ newRest: true, torso: 26, head: 34 }, sit), dh = ['rapier', 'dagger', 'cape'];
  const D00 = A.hero(C, dbase, { cls: 'duelist', at: [640, 400], scale: dsc, hide: dh }), dp = D00.J('pelvis');
  const od = { cls: 'duelist', at: [640, 400 + crTop - dp[1] - 24 * dsc], scale: dsc, hide: dh };
  const D0 = A.hero(C, dbase, od); let crX0 = D0.J('pelvis')[0] - 80, crX1 = D0.J('pelvis')[0] + 96;
  // his arms slack: the near hand hanging at the crate's edge, the far one at his side
  const dn = A.reach(C, dbase, 'n', [D0.J('pelvis')[0] - 10, D0.J('pelvis')[1] + 40], Object.assign({ bend: [-60, 0] }, od), { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const dfp = A.reach(C, dn.pose, 'f', [D0.J('pelvis')[0] - 30, D0.J('pelvis')[1] + 10], Object.assign({ bend: [-90, 0] }, od), { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  let D = A.hero(C, dfp.pose, od);
  // the wound: on his near side below the ribs, a measured point inside his torso's drawn outline
  const th = A.hull(D.pts('torso')), tb = [Math.min(...th.map(q => q[0])), Math.min(...th.map(q => q[1])), Math.max(...th.map(q => q[0])), Math.max(...th.map(q => q[1]))];
  let wound = [tb[0] + (tb[2] - tb[0]) * 0.3, tb[1] + (tb[3] - tb[1]) * 0.5];
  // ---- the alchemist at the left, stooped low over him
  const asc = 0.92, abase = { newRest: true, torso: 52, head: 4, thigh_n: -26, shin_n: 18, thigh_f: -6, shin_f: 10 }, ao0 = { scale: asc, hide: ['flask', 'apron'] };
  const A00 = A.hero(C, abase, Object.assign({ at: [330, 400] }, ao0)), alow = Math.max(A00.J('foot_n')[1], A00.J('foot_f')[1]) + 8;
  let ao = Object.assign({ at: [330, 400 + floorY - alow] }, ao0);
  // stand him so his near shoulder is an arm's reach from the wound
  const ash0 = A.hero(C, abase, ao).J('upperarm_n'); ao = Object.assign({}, ao, { at: [ao.at[0] + (wound[0] - 190) - ash0[0], ao.at[1]] });
  let an = A.reach(C, abase, 'n', wound, Object.assign({ bend: [-120, 0] }, ao), { ua: [-180, 180, 4], fa: [-150, 150, 4] });
  // where the reach falls short, the duelist (and his crate) slide along the floor to the hand, so the pad lies on the
  // wound without the alchemist crowding in on him
  if (an.d > 8) { const dx = an.q[0] - wound[0]; od.at = [od.at[0] + dx, od.at[1]]; D = A.hero(C, dfp.pose, od); crX0 += dx; crX1 += dx; wound[0] += dx; }
  const ash = A.hero(C, an.pose, ao).J('upperarm_f');
  const kn = A.hero(C, an.pose, ao).J('shin_f'), af = A.reach(C, an.pose, 'f', [kn[0] + 6, kn[1] - 14], Object.assign({ bend: [-90, 0] }, ao), { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const R = A.hero(C, af.pose, ao), nf = R.fist('n'), ff = R.fist('f');
  require('fs').appendFileSync(dbg, `triage wound ${wound.map(Math.round)} nf ${nf.map(Math.round)} an ${an.d.toFixed(1)} ff ${ff.map(Math.round)} af ${af.d.toFixed(1)} bb ${bb.d.toFixed(1)} dn ${dn.d.toFixed(1)} dfp ${dfp.d.toFixed(1)}\n`);
  // ---- draw, back to front
  S.floorFade(C, floorY - 30, { col: '#4a3826', op: 0.7, band: 100 });
  P.ground(C, caskC[0], 200, floorY + 2, 0.5);
  B.put();
  // his cut: a gash across the near forearm's plate, blood run down it
  { const fa = B.J('forearm_n'), wr = B.J('hand_n'), m = [(fa[0] + wr[0]) / 2, (fa[1] + wr[1]) / 2]; P.blood(C, m, 7, { runs: 1, run: 18, fleck: 1 }); }
  // the crate: a box of planks seen a little from above and to the left: front face of three boards with corner
  // battens and nails, the lit top face receding, the shaded right side
  { const dv = [26, -16], cy0 = crTop, cy1 = floorY + 2, x0 = crX0, x1 = crX1, ph = (cy1 - cy0) / 3;
    C.cel(poly([[x1, cy0], [x1 + dv[0], cy0 + dv[1]], [x1 + dv[0], cy1 + dv[1]], [x1, cy1]]), '#3a2614', { w: 2.6, hatch: 0.3 });
    C.cel(poly([[x0, cy1], [x1, cy1], [x1, cy0], [x0, cy0]]), '#8a6440', { w: 2.8, hatch: 0.12 });
    for (let i = 0; i < 3; i++) { const y = cy0 + ph * i; C.raw(`<path d="M${x0},${y + ph}H${x1}" stroke="${INK}" stroke-width="2.2"/><path d="M${x0 + 4},${y + ph * 0.4}C${x0 + 60},${y + ph * 0.46} ${x0 + 120},${y + ph * 0.32} ${x1 - 6},${y + ph * 0.42}" stroke="#4a3018" stroke-width="1.2" fill="none" opacity="0.7"/><path d="M${x0},${y + 3}H${x1}" stroke="#b08a5e" stroke-width="2" opacity="0.7"/>`); }
    for (const x of [x0, x1 - 22]) { C.cel(poly([[x, cy0], [x + 22, cy0], [x + 22, cy1], [x, cy1]]), '#9a7048', { w: 2.2, hatch: 0, shadow: poly([[x + 14, cy0], [x + 22, cy0], [x + 22, cy1], [x + 14, cy1]]) });
      for (let i = 0; i < 3; i++) C.raw(`<circle cx="${x + 11}" cy="${cy0 + ph * (i + 0.5)}" r="2.4" fill="#2a2a2c"/>`); }
    C.cel(poly([[x0, cy0], [x1, cy0], [x1 + dv[0], cy0 + dv[1]], [x0 + dv[0], cy0 + dv[1]]]), '#b8946a', { w: 2.6, hatch: 0.08 }); }
  P.ground(C, (crX0 + crX1) / 2, 220, floorY + 2, 0.55);
  D.put();
  // a soft light between the two, so the stooped alchemist and the slumped duelist stand apart
  { const gid = 'tg' + C.id_(), mx = (R.bbox('torso')[2] + D.bbox('torso')[0]) / 2; C.def(`<radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="${mx}" cy="330" r="170"><stop offset="0" stop-color="#ffe2b0" stop-opacity="0.45"/><stop offset="1" stop-color="#ffe2b0" stop-opacity="0"/></radialGradient>`); C.raw(`<ellipse cx="${mx}" cy="330" rx="170" ry="200" fill="url(#${gid})"/>`); }
  P.ground(C, R.J('pelvis')[0] + 30, 220, floorY + 4, 0.55);
  R.put();
  // the linen pad under his hand, a red stain coming through it
  { const c0 = [nf[0] + 12, nf[1] + 18]; C.raw(`<path d="${smooth([[c0[0] - 30, c0[1] - 6], [c0[0] + 10, c0[1] - 24], [c0[0] + 44, c0[1] - 4], [c0[0] + 40, c0[1] + 34], [c0[0] + 4, c0[1] + 40], [c0[0] - 26, c0[1] + 24]], true, 0.7)}" fill="#4a0806" opacity="0.85" filter="${A.blurF(C, 3)}"/>`); }
  { const c = [nf[0] + 8, nf[1] + 10], pad = [[-30, -10], [-20, -22], [-4, -16], [10, -26], [26, -14], [34, 4], [22, 12], [28, 26], [8, 22], [-10, 30], [-20, 16], [-36, 12]].map(([x, y]) => [c[0] + x * 1.15, c[1] + y * 1.15]);
    const pd = smooth(pad, true, 0.5); A.vol(C, pd, '#efe8d6', '#9a8c74', { light: [0.3, 0.3], w: 2.6, hatch: 0.1 });
    const cid = 'pd' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${pd}"/></clipPath>`);
    C.raw(`<g clip-path="url(#${cid})"><path d="${smooth([[c[0] + 2, c[1] + 4], [c[0] + 30, c[1] + 2], [c[0] + 34, c[1] + 30], [c[0] + 8, c[1] + 34]], true, 0.8)}" fill="#8a1a14" opacity="0.85" filter="${A.blurF(C, 2)}"/></g>`);
    for (const [a0, b0] of [[[c[0] - 26, c[1] - 4], [c[0] + 4, c[1] - 14]], [[c[0] - 22, c[1] + 12], [c[0] + 20, c[1] + 2]]]) C.raw(`<path d="M${f(a0[0])},${f(a0[1])}Q${f((a0[0] + b0[0]) / 2)},${f((a0[1] + b0[1]) / 2 + 5)} ${f(b0[0])},${f(b0[1])}" stroke="#8a7c64" stroke-width="2" fill="none"/>`);
    const BL = { body: '#7a1410', core: '#d05040', shade: '#3a0606' }; A.run(C, [c[0] + 26, c[1] + 26], 40, 4, BL); A.run(C, [c[0] + 8, c[1] + 32], 26, 3, BL); }
  R.over(['hand_n']);
  return C.svg();
};

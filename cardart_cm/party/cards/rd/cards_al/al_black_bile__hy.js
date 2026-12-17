// Black Bile. Chain (wide): a foe has fallen and lies on its back at the alchemist's feet, its cloak spotted with green
// sores -> the alchemist stoops low over it (stance STOOP, 2nd and last), his far hand down and forward tipping a small
// vial of black bile, his near hand braced on his knee -> the bile falls in a few heavy drops onto the biggest sore ->
// where it has struck, the sores have turned black and thin black veins run out from them through the cloak
// (Deal 1, plus 2 per Toxin: the bile feeds on the sickness already there).
// Anchors: the floor line; the foe lies on it (its measured outline); the sores sit on its measured upper edge; the
// alchemist's far fist is solved to a point above the biggest sore; the vial hangs from the measured fist, mouth down;
// the drops fall straight down from its measured mouth to the sore.
// Layers: backdrop -> floor (faded) -> the foe -> sores, then the blackened sores and veins (clipped) -> its eyes again
// -> the alchemist -> the vial -> his far fist again over its neck -> the falling drops.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, poly, smooth, INK } = K;
const BILE = { body: '#1c1a14', core: '#6c7448', shade: '#050504', foam: '#3a3a28' };
module.exports = () => {
  const C = hy.card('al_black_bile', { land: [780, 300] });
  P.inkDefs(C);
  const FL = 562;
  S.floorFade(C, FL, { col: '#2e3022', op: 0.75, band: 100 });
  // the foe, fallen on its back on the floor in front of him
  const Fp = hy.foe(C, 'fallen', { at: [640, FL + 40], h: 380, measure: true }), xs = Fp.outline.map(q => q[0]), ys = Fp.outline.map(q => q[1]);
  const fx = 760 - (Math.min(...xs) + Math.max(...xs)) / 2, fy = FL + 30 - Math.max(...ys);
  P.ground(C, 760, 380, FL + 30, 0.55);
  C.raw(`<radialGradient id="bbg" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#b8c070" stop-opacity="0.4"/><stop offset="1" stop-color="#b8c070" stop-opacity="0"/></radialGradient><ellipse cx="760" cy="470" rx="300" ry="170" fill="url(#bbg)"/>`);
  const F = hy.foe(C, 'fallen', { at: [640 + fx, FL + 40 + fy], h: 380 });
  const E = A.edgePts(F.outline), upper = x => E.filter(q => Math.abs(q[0] - x) < 8).reduce((m, q) => (q[1] < m[1] ? q : m), [x, 9999]);
  const sc = upper(690), scP = [sc[0], sc[1] + 18];
  const sores = [[0, 0, 17, 0.6], [70, 6, 12, 0.4], [-60, 10, 12, 0.3], [130, 12, 13, 0.5], [30, 40, 11, 0.3]];
  for (const [dx, dy, r, ripe] of sores) { const q = upper(sc[0] + dx); A.bubo(C, [q[0], q[1] + 18 + dy], r, { ripe, lx: -1 }); }
  // the blackening: a feathered stain of rot spreading through the cloak round each struck sore (no lines: lines out of
  // a dark dot read as legs)
  A.onFoe(C, F, () => { for (const [dx, R0] of [[0, 46], [-60, 32]]) { const q = upper(sc[0] + dx), p = [q[0], q[1] + 22 + (dx ? 10 : 0)];
    C.raw(`<ellipse cx="${p[0]}" cy="${p[1]}" rx="${R0}" ry="${R0 * 0.6}" fill="#050403" opacity="0.75" filter="${'url(#soft)'}"/><ellipse cx="${p[0] + 4}" cy="${p[1] + 2}" rx="${R0 * 0.62}" ry="${R0 * 0.36}" fill="#2a3018" opacity="0.5" filter="url(#soft)"/>`); } });
  for (const [dx, r] of [[0, 21], [-60, 14]]) { const q = upper(sc[0] + dx), p = [q[0], q[1] + 18 + (dx ? 10 : 0)];
    C.raw(`<radialGradient id="bk${-dx}" cx="0.38" cy="0.32" r="0.7"><stop offset="0" stop-color="#5a5e44"/><stop offset="0.45" stop-color="#1a1812"/><stop offset="1" stop-color="#050404"/></radialGradient>`
      + `<path d="${smooth([[p[0] - r, p[1] + r * 0.3], [p[0] - r * 0.85, p[1] - r * 0.5], [p[0], p[1] - r * 0.92], [p[0] + r * 0.85, p[1] - r * 0.5], [p[0] + r, p[1] + r * 0.3], [p[0], p[1] + r * 0.6]], true, 0.6)}" fill="url(#bk${-dx})" stroke="${INK}" stroke-width="2"/>`
      + `<ellipse cx="${p[0] - r * 0.35}" cy="${p[1] - r * 0.45}" rx="${r * 0.22}" ry="${r * 0.12}" fill="#e8f0d0" opacity="0.9"/>`); }
  A.foeEyes(C, F);
  // the alchemist, stooped low at the left of the foe; far fist solved to a point above the biggest sore (the near hand
  // was meant for his knee; the rig leaves it hanging at his side)
  const asc = 0.86, abase = { newRest: true, torso: 48, head: 6, thigh_n: -26, shin_n: 18, thigh_f: -6, shin_f: 10 }, ao0 = { scale: asc, hide: ['flask', 'apron'] };
  const Rp = A.hero(C, abase, Object.assign({ at: [400, 400] }, ao0)), sole = Math.max(Rp.bbox('shin_n')[3], Rp.bbox('shin_f')[3]);
  let ao = Object.assign({ at: [330, 400 + FL + 36 - sole] }, ao0);
  const fT = [scP[0] - 6, scP[1] - 150];
  let af = A.reach(C, abase, 'f', fT, Object.assign({ bend: [-120, 0] }, ao), { ua: [-180, 180, 4], fa: [-150, 150, 4] });
  if (af.d > 6) { ao = Object.assign({}, ao, { at: [ao.at[0] + fT[0] - af.q[0], ao.at[1]] }); af = A.reach(C, abase, 'f', fT, Object.assign({ bend: [-120, 0] }, ao), { ua: [-180, 180, 4], fa: [-150, 150, 4] }); }
  const kn = A.hero(C, af.pose, ao).J('shin_n'), an = A.reach(C, af.pose, 'n', [kn[0] + 4, kn[1] - 16], Object.assign({ bend: [-90, 0] }, ao), { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const R = A.hero(C, an.pose, ao), ff = R.fist('f'), nf = R.fist('n');
  P.ground(C, R.J('pelvis')[0], 200, FL + 34, 0.5);
  R.put();
  // the vial: its neck in the fist, tipped mouth-down toward the sore, black bile in it
  const mouth = [ff[0] + 8, ff[1] + 26];
  A.inImg(C, [0, 0], ff, -22, 1, C2 => {
    C2.cel(smooth([[-6, 16], [-8, -6], [-22, -20], [-26, -46], [-12, -62], [12, -62], [26, -46], [22, -20], [8, -6], [6, 16]], true, 0.5), C.lin('#a8c4bc', '#4a6a62', 0), { w: 2.4, hatch: 0, rough: false });
    C2.raw(`<path d="${smooth([[-23, -36], [-24, -46], [-12, -60], [12, -60], [24, -46], [23, -36]], true, 0.5)}" fill="#16140e" opacity="0.9"/><path d="M-6,12L-5,-4" stroke="#16140e" stroke-width="5"/><ellipse cx="0" cy="16" rx="7" ry="3" fill="none" stroke="${INK}" stroke-width="2"/><path d="M-14,-52Q-19,-38 -13,-26" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>`);
  });
  R.over(['hand_f']);
  // the bile falling: a thread from the lip breaking into three heavy drops on the way down to the sore
  const lip = [ff[0] - Math.sin(-150 * Math.PI / 180) * 0 + 0, ff[1]], m2 = R.J('hand_f');
  const fall0 = [ff[0] + Math.sin(22 * Math.PI / 180) * 18, ff[1] + Math.cos(22 * Math.PI / 180) * 18 + 4];
  for (const [t, rr] of [[0.25, 5], [0.55, 7], [0.82, 9]]) A.bead(C, A.lerp2(fall0, [scP[0], scP[1] - 22], t), rr, [0, 1], BILE);
  A.liquidBody(C, [smooth([[scP[0] - 20, scP[1] - 14], [scP[0], scP[1] - 26], [scP[0] + 22, scP[1] - 14], [scP[0] + 14, scP[1] - 2], [scP[0] - 14, scP[1] - 2]], true, 0.6)], BILE, () => {}, { lw: 1.8 });
  require('fs').appendFileSync(process.env.AL_DBG || '/dev/null', `bile af ${af.d.toFixed(1)} an ${an.d.toFixed(1)} ff ${ff.map(Math.round)} nf ${nf.map(Math.round)} sc ${sc.map(Math.round)}\n`);
  return C.svg();
};

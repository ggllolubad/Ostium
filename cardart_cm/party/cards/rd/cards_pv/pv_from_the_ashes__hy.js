'use strict';
// From the Ashes. Reversed foreground crop. Chain: the Pursuivant big at the right (mirrored, cut off by the frame), the
// bow at his cheek, just loosed -> his bolt -> has passed through the smoke of a burnt-out card hanging in the air
// mid-card (a charred, curling parchment page, its edge eaten by an ember line, ash lifting off, a column of smoke rising
// from it) -> it flies on out of the smoke trailing ash and a few orange sparks toward a foe in the left distance.
// Anchors: the bow aimed (two passes) at the foe's chest; the page hangs on that line, a little below it, the smoke
// rising across the line; the bolt is drawn past the smoke on the line.
// Layers: floor (fades) -> foe -> smoke behind -> page -> smoke over the line -> bolt -> ash trail -> figure.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('pv_from_the_ashes', { land: [430, 250] });
  P.inkDefs(C);
  S.floorFade(C, 470, { col: '#3e3024', op: 0.85, band: 90 });
  const s = 1.2, o = { at: [985, 690], scale: s, mirror: true, bow: 'loosed' };
  const R0 = A.hero(C, {}, o), hj = R0.J('head'), cheek = [hj[0] - 22 * s, hj[1] - 40 * s];
  const Q = A.aim(C, {}, o, { butt: cheek, deg: 183, ua: [-180, 180, 4], fa: [-160, 40, 4], bend: [-150, 5], wrist: [-150, 150] });
  // the foe in the left distance, sized so its chest is on the bolt's line
  const yl = Q.B.boltTip[1] + Q.B.dir[1] * (200 - Q.B.boltTip[0]) / Q.B.dir[0], M = hy.foe(C, 'recoil', { at: [200, 612], h: 420, flip: true, back: true, measure: true });
  const F = hy.foe(C, 'recoil', { at: [200, 612], h: Math.min(540, 420 * (612 - yl) / (612 - M.chest[1])), flip: true, back: true }), tg = F.chest;
  const B = Q.B, u0 = [tg[0] - B.boltTip[0], tg[1] - B.boltTip[1]], ul = Math.hypot(...u0), u = [u0[0] / ul, u0[1] / ul];
  const L = (x) => [x, B.boltTip[1] + u[1] * (x - B.boltTip[0]) / u[0]];
  // the page, below the line at x 470, and its smoke rising up through the line
  const pc = [420, L(420)[1] + 128];
  const PG = A.burntPage(C, pc, 190, 230, -14, { burn: 0.5, seed: 2 }), bk = PG.T(190 * 0.36, -230 * 0.36);   // its burning corner
  S.smoke(C, [[bk[0], bk[1] - 6], [bk[0] - 10, bk[1] - 80], [bk[0] - 40, bk[1] - 160], [bk[0] - 20, bk[1] - 250]], 84, { op: 0.85 });
  A.fireO && 0;
  // the bolt past the smoke, trailing ash grey and sparks behind it back through the smoke
  const tip = L(255), Lb = 1.4 * 101.28 * 0.9;
  A.bolt(C, tip, u, Lb, { w: 10, halo: 3, vane: '#e2d4ae' });
  A.trailBack(C, [tip[0] - u[0] * (Lb + 10), tip[1] - u[1] * (Lb + 10)], u, 260, { n: 4, spread: 10, col: '#8a857c', op: 0.55 });
  let z = 9; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 12; i++) { const d = Lb + 20 + rnd() * 220, p = [tip[0] - u[0] * d + (rnd() - 0.5) * 6, tip[1] - u[1] * d + (rnd() - 0.5) * 22], ash = rnd() < 0.6;
    C.raw(ash ? `<path d="M${f(p[0] - 4)},${f(p[1])}L${f(p[0])},${f(p[1] - 3)}L${f(p[0] + 4)},${f(p[1] + 1)}Z" fill="#8a857c" opacity="${f(0.9 - d / 400)}"/>` : `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="2.2" fill="#ffb050"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="5" fill="#d87a22" opacity="0.4"/>`); }
  Q.R.put();
  A.log('pv_from_the_ashes', `d ${Q.d.toFixed(1)} df ${Q.df.toFixed(1)} tip ${B.boltTip.map(Math.round)} page ${pc.map(Math.round)} head ${Q.R.bbox('head').map(Math.round)}`);
  return C.svg();
};

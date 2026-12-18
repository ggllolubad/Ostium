'use strict';
// Long Shot. Wide and distant. Chain: the Pursuivant small at the far left, standing on a rise of rock at the very back
// of the company, the bow at his cheek aimed high -> his bolt's flight, a long shallow arc (a faint trail) -> over the
// heads of the company (the Bulwark, the Duelist and the Alchemist, the real rigs, small, standing in a row facing right)
// and over the foe line (two hooded foes) -> down onto a tiny hooded figure far behind the foe line, which flinches (its
// eyes wide, a mark where the bolt is about to land) (Deal 7 to rank 3-4; Vulnerable).
// Depth by scale and value: the far figure smaller and paler (haze). Anchors: the arc starts at the measured muzzle with
// the bolt's direction and ends on the far figure's chest; the bolt is drawn near the end of the arc.
// Layers: floor (fades) -> far figure -> haze -> foe line -> company -> rise -> him -> trail -> bolt.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_long_shot', { land: [1000, 260] });
  P.inkDefs(C);
  const floorY = 560; S.floorFade(C, 420, { col: '#3e3226', op: 0.85, band: 100 });
  // the far figure, small, beyond the foe line, and a haze over it
  // drawn at 330 and shrunk to 0.55 about its feet (hy.foe will not draw a foe that small), then hazed
  const ft = [1010, floorY - 120], ks = 0.55, mapP = p => [ft[0] + (p[0] - ft[0]) * ks, ft[1] + (p[1] - ft[1]) * ks];
  C.raw(`<g transform="translate(${f(ft[0] * (1 - ks))},${f(ft[1] * (1 - ks))}) scale(${ks})">`);
  const F0 = hy.foe(C, 'recoil', { at: ft, h: 330, back: true });
  C.raw('</g>');
  const Ffar = { chest: mapP(F0.chest), head: mapP(F0.head), top: mapP(F0.top), facing: F0.facing };
  C.glow(Ffar.chest[0], Ffar.chest[1], 110, '#c8a880', 0.25);
  require('../parts_al').foeEyes(C, Ffar, 0.9);
  // the foe line
  hy.foe(C, 'stand', { at: [820, floorY + 30], h: 360 }); hy.foe(C, 'stand', { at: [915, floorY + 24], h: 345 });
  // the company, small, in a row facing right
  const sc = 0.4;
  hy.heroProbe(C, 'alchemist', { newRest: true }, { at: [400, floorY + 40 - 260 * sc], scale: sc }).draw();
  hy.heroProbe(C, 'duelist', { newRest: true }, { at: [530, floorY + 40 - 260 * sc], scale: sc }).draw();
  hy.heroProbe(C, 'bulwark', {}, { at: [670, floorY + 40 - 260 * sc], scale: sc * 1.05 }).draw();
  // the rise of rock at the back, and him on it
  const s = 0.4, o = { at: [150, 300], scale: s, bow: 'loosed' };
  const R0 = A.hero(C, {}, o), lowF = Math.max(...R0.pts('shin_n').map(q => q[1]), ...R0.pts('shin_f').map(q => q[1]));
  const rise = lowF + 2;
  S.slab(C, 30, 300, rise - 6, rise + 18, { col: '#5e5a52', inset: 26, bottom: 640 });
  const hj = R0.J('head');
  const Q = A.aim(C, {}, o, { butt: [hj[0] + 22 * s, hj[1] - 40 * s], deg: -24, ua: [-180, 180, 4], fa: [-160, 40, 4], bend: [-150, 5], wrist: [-150, 150] });
  Q.R.put();
  // the flight: a parabola from the muzzle, leaving along the bolt's line, ending on the far figure's chest
  const m = Q.B.boltTip, e = Ffar.chest, d0 = Q.B.dir, X = e[0] - m[0];
  const b = d0[1] / d0[0], a = (e[1] - m[1] - b * X) / (X * X), y = x => m[1] + b * (x - m[0]) + a * (x - m[0]) * (x - m[0]);
  const tipX0 = e[0] - 14, pts = []; for (let i = 0; i <= 30; i++) { const x = m[0] + 20 + (tipX0 - 40 - m[0] - 20) * i / 30; pts.push([x, y(x)]); }
  P.dry(C, pts, 3, '#e8dcc4', { dry: 1, body: false, op: 0.45, bristles: 3 });
  const tipX = e[0] - 14, tip = [tipX, y(tipX)], slope = b + 2 * a * (tipX - m[0]), ul = Math.hypot(1, slope);
  A.bolt(C, tip, [1 / ul, slope / ul], 48, { w: 4, halo: 2, vane: '#e2d4ae' });
  A.log('pv_long_shot', `d ${Q.d.toFixed(1)} tip ${m.map(Math.round)} far ${e.map(Math.round)} apex ${Math.round(Math.min(...pts.map(p => p[1])))}`);
  return C.svg();
};

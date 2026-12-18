'use strict';
// Kill Shot. Stance FLIGHT (2/2: the bolt is the subject, him small). Reversed, wide, open dark.
// Chain: the Pursuivant, small at the far right, has loosed -> the bolt has gone clean through the big foe in front of
// him and is bursting out of its back: the cloak torn and flaring outward round the exit, blood thrown out in a spray,
// a flash of light from the wound lighting the foe's back -> the bolt flies on along the same line, out of the light,
// at the file of three foes beyond (smaller and darker: further off, standing on the same line), only now turning.
// 3D: the line runs level from his muzzle away to the left; the beyond-foes stand deeper (their feet higher), each
// sized so its chest sits on the line (cheat: h = h0 * (floor - yLine) / (floor - M.chest)).
// Anchors: aim() for him; the exit from crossings() of the big foe's outline; the beyond-foes sized onto the line.
// Layers: dark -> floor -> beyond-foes -> big foe -> exit light -> tear + spray -> bolt + trail -> him.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
hy.FOE_POSES.pv_ks_turn = { lean: -6, head: 10 };
module.exports = () => {
  const C = hy.card('pv_kill_shot', { land: [470, 330] });
  P.inkDefs(C);
  S.floorFade(C, 430, { col: '#2a221c', op: 0.88, band: 100 });
  const s = 0.42, o = { at: [1010, 446], scale: s, mirror: true, bow: 'loosed' };
  const R0 = A.hero(C, {}, o), hj = R0.J('head');
  const Q = A.aim(C, {}, o, { butt: [hj[0] - 22 * s, hj[1] - 40 * s], deg: 180, ua: [-180, 180, 6], fa: [-160, 40, 6], bend: [-150, 5], wrist: [-180, 180] });
  const m = Q.B.boltTip, y = m[1], u = [-1, 0];
  // the file beyond, deeper: feet higher, chests on the line, dark
  for (const [x, ft, h0] of [[80, 512, 330], [225, 520, 340], [370, 528, 350]]) { const M = hy.foe(C, 'stand', { at: [x, ft], h: h0, flip: true, back: true, measure: true }), h = Math.round(h0 * (ft - y) / (ft - M.chest[1]));
    hy.foe(C, x === 370 ? 'pv_ks_turn' : 'stand', { at: [x, ft], h, flip: true, back: true }); }
  C.raw(`<rect x="0" y="0" width="440" height="612" fill="url(#ksd)"/>`); C.def(`<linearGradient id="ksd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0.55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>`);
  // the big foe, its back to the left
  const F = hy.foe(C, 'recoil', { at: [690, 612], h: 540, flip: true });
  const ts = A.crossings(F.outline, m, u), en = [m[0] - ts[0], y], ex = [m[0] - ts[ts.length - 1], y];
  P.blood(C, [en[0] - 6, en[1] + 3], 9, { runs: 1, run: 40, fleck: 0 });
  // the flash at the exit, lighting the back of its cloak
  C.def(`<radialGradient id="ksf"><stop offset="0" stop-color="#fff4d8" stop-opacity="0.85"/><stop offset="0.35" stop-color="#ffd090" stop-opacity="0.35"/><stop offset="1" stop-color="#ffb060" stop-opacity="0"/></radialGradient>`);
  C.raw(`<ellipse cx="${f(ex[0] - 10)}" cy="${f(y)}" rx="120" ry="95" fill="url(#ksf)"/>`);
  // the cloak torn and flaring outward round the exit: big ragged flaps bent out along the bolt's line
  A.tear(C, ex, u, 84, { n: 8, seed: 4 }); A.tear(C, [ex[0] + 6, y - 10], u, 54, { n: 5, seed: 9, lit: '#d8b890' }); A.tear(C, [ex[0] + 4, y + 14], u, 46, { n: 4, seed: 13 });
  // blood thrown out in a widening spray, drops of many sizes, and shreds of cloth
  let z = 7; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 16; i++) { const a = (rnd() - 0.5) * 0.9, d = 30 + rnd() * 150, r = 2.4 + rnd() * 4.2 * (1 - d / 220); P.bloodDrop(C, [ex[0] - Math.cos(a) * d, y + Math.sin(a) * d * 0.8], Math.max(2.2, r)); }
  for (let i = 0; i < 4; i++) { const p = [ex[0] - 40 - rnd() * 110, y - 30 + rnd() * 60], a = rnd() * 3; C.raw(`<path d="M${f(p[0])},${f(p[1])}l${f(8 * Math.cos(a))},${f(8 * Math.sin(a))}l${f(-6)},${f(7)}l${f(-7 * Math.cos(a))},${f(-5)}Z" fill="#1e1714" stroke="#8a7660" stroke-width="1.2"/>`); }
  // the bolt, just clear of the back, flying on; its trail back into the wound and on from his bow to the entry
  const L = 1.9 * 101.28 * 0.62, tail = [ex[0] - 26, y], tip = [tail[0] - L, y];
  A.trailBack(C, tail, [-1, 0], 0.01, { n: 1, op: 0 });
  A.trailBack(C, [tail[0] + 30, y], u, 30, { n: 3, spread: 8, op: 0.5 });
  A.bolt(C, tip, u, L, { w: 12, halo: 3, vane: '#e2d4ae' });
  A.trailBack(C, [en[0] + 6, y], u, Math.max(40, m[0] - en[0] - 40), { n: 3, spread: 6, op: 0.4 });
  Q.R.put();
  A.log('pv_kill_shot', `d ${Q.d.toFixed(1)} y ${Math.round(y)} en ${Math.round(en[0])} ex ${Math.round(ex[0])} tip ${tip.map(Math.round)}`);
  return C.svg();
};

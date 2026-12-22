'use strict';
// Show Your Hand. Stance KICK (2/2): unmirrored, medium (break_the_circle was reversed, wide, over a floor circle).
// Chain: the Pursuivant drives his sole into the edge of the foe's ritual table -> it tips over away from him, pivoting
// on its far legs, its cloth sliding -> candles (wax, live orange flames) and charms (a string of small bones, a bronze
// bell, a pouch) fly off it -> behind it the foe recoils, and the hand it kept hidden is flung up: in its fist, a little
// bound straw poppet (shown up: its hand revealed).
// 3D: the table between them, side-on; his kicking sole on the top's near edge (contact: the edge dents the cloth);
// the foe a stride behind the table.
// Anchors: his kicking foot measured (front-most point of the far shin); the table placed so its near top corner sits on
// that point, turned 28 deg about its far foot; the foe's arm through its measured shoulder; the poppet in its fist.
// Layers: floor -> foe -> table (far legs, top, cloth, near legs) -> candles and charms -> foe's raised arm + poppet ->
// him (his boot over the table's edge).
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_show_your_hand', { land: [640, 260] });
  P.inkDefs(C);
  S.floorFade(C, 470, { col: '#3e3226', op: 0.85, band: 90 });
  const s = 0.78, o = { at: [262, 360], scale: s }, base = { thigh_f: -76, shin_f: 2, torso: -18 };
  const R = A.hero(C, base, o), sole = R.pts('shin_f').reduce((a, q) => q[0] > a[0] ? q : a);
  // the foe behind the table
  const F = hy.foe(C, 'recoil', { at: [900, 604], h: 470 });
  // ---- the table, in its own frame (upright: floor y 0, top at -150, x 0..260), turned 28 deg about its far foot
  // the tip angle is solved so the far foot stands on his measured floor while the near top corner sits on his sole
  const FLr = R.pts('shin_n').reduce((a, q) => Math.max(a, q[1]), 0) - 2, corner = [0, -150], piv = [244, 0], TS = 0.8;
  let th = 0; for (let t = 0; t <= 60; t += 0.5) { const r = t * Math.PI / 180, dy = TS * ((corner[0] - piv[0]) * Math.sin(r) + (corner[1] - piv[1]) * Math.cos(r)); if (Math.abs(sole[1] - dy - FLr) < Math.abs(sole[1] - TS * ((corner[0] - piv[0]) * Math.sin(th) + (corner[1] - piv[1]) * Math.cos(th)) - FLr)) th = r; }
  const rot = p => [p[0] * Math.cos(th) - p[1] * Math.sin(th), p[0] * Math.sin(th) + p[1] * Math.cos(th)];
  const d = rot([corner[0] - piv[0], corner[1] - piv[1]]).map(v => v * TS), pivC = [sole[0] + 6 - d[0], sole[1] - d[1]], thD = th * 180 / Math.PI;
  C.raw(`<ellipse cx="${f(pivC[0])}" cy="${f(pivC[1] + 4)}" rx="70" ry="8" fill="#000" opacity="0.45"/>`);
  C.raw(`<g transform="translate(${f(pivC[0])},${f(pivC[1])}) rotate(${f(thD)}) scale(${TS}) translate(${-piv[0]},${-piv[1]})">`);
  const wood = { base: '#5a3c26', dark: '#24140a', lite: '#8a6444', edge: '#b88a60' }, woodD = { base: '#3a2616', dark: '#140a04', lite: '#5a4030', edge: '#7a5a40' };
  A.fbar(C, [[34, -150], [40, 0]], 16, { pal: woodD, t: 4 }); A.fbar(C, [[256, -150], [262, 0]], 16, { pal: woodD, t: 4 });
  A.fbar(C, [[-6, -150], [266, -150]], 18, { pal: wood, t: 10, grain: 5, seed: 3 });
  // the cloth: dark red, over the top and hanging at both ends in soft folds, sliding toward the low end
  C.raw(`<path d="M-10,-162Q130,-170 270,-160L282,-104Q270,-96 262,-110Q256,-92 246,-108L250,-148Q130,-150 0,-150L-4,-130Q-12,-120 -18,-134Z" fill="#6a1a14" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M20,-164Q130,-172 250,-162" stroke="#c86048" stroke-width="2" fill="none" opacity="0.6"/><path d="M262,-150l6,40M272,-150l4,44" stroke="#2a0806" stroke-width="2"/>`);
  A.fbar(C, [[18, -142], [12, 0]], 18, { pal: wood, t: 5, grain: 2, seed: 4 }); A.fbar(C, [[240, -142], [246, 0]], 18, { pal: wood, t: 5, grain: 2, seed: 5 });
  A.fbar(C, [[16, -60], [244, -60]], 10, { pal: wood, t: 3 });   // stretcher
  // one candle still on the top, toppling, its flame bent back
  { const AL2 = AL; AL2.tube(C, [[200, -162], [206, -196]], 12, 11, { col: '#e8dcc0', dark: '#8a7a5a', lite: '#fff8e8', lx: 1, w: 2 }); P.at(C, [207, -200], -40, 0.55, C2 => AL2.fireO(C2, [0, 0], 14, 30)); }
  C.raw('</g>');
  // ---- candles and charms flying off the far side
  const fly = [[630, 200, -50], [720, 150, 30], [775, 240, 70]];
  for (const [x, y, a] of fly) { P.at(C, [x, y], a, 1.4, C2 => { AL.tube(C2, [[0, 18], [0, -18]], 12, 11, { col: '#e8dcc0', dark: '#8a7a5a', lite: '#fff8e8', lx: 1, w: 2 }); C2.raw(`<path d="M-6,-18q2,8 0,14" stroke="#f4ecd8" stroke-width="3" fill="none"/>`); });
    const fp = [x + Math.sin(a * Math.PI / 180) * 31, y - Math.cos(a * Math.PI / 180) * 31]; P.at(C, fp, a - 30, 0.7, C2 => AL.fireO(C2, [0, 0], 14, 30)); }
  // a string of small bones on a cord, a bronze bell, a pouch
  { const cd = [[560, 300], [596, 280], [632, 286], [664, 272]]; C.raw(`<path d="M${cd.map(p => p.join(',')).join('L')}" stroke="#3a2a18" stroke-width="2.4" fill="none"/>`);
    for (const [x, y] of cd) C.raw(`<path d="M${x - 9},${y - 3}Q${x},${y - 6} ${x + 9},${y - 3}L${x + 11},${y + 2}Q${x},${y + 3} ${x - 11},${y + 2}Z" fill="#e8e0c8" stroke="${INK}" stroke-width="1.6"/><circle cx="${x - 9}" cy="${y}" r="3.4" fill="#e8e0c8" stroke="${INK}" stroke-width="1.2"/><circle cx="${x + 9}" cy="${y}" r="3.4" fill="#e8e0c8" stroke="${INK}" stroke-width="1.2"/>`); }
  { const b = [700, 320]; C.raw(`<path d="M${b[0] - 12},${b[1] + 12}Q${b[0] - 12},${b[1] - 12} ${b[0]},${b[1] - 14}Q${b[0] + 12},${b[1] - 12} ${b[0] + 12},${b[1] + 12}Q${b[0]},${b[1] + 16} ${b[0] - 12},${b[1] + 12}Z" fill="#b08030" stroke="${INK}" stroke-width="2"/><path d="M${b[0] - 6},${b[1] - 8}q-2,10 0,18" stroke="#f0d080" stroke-width="2" fill="none"/><circle cx="${b[0]}" cy="${b[1] + 15}" r="3.6" fill="#5a4010"/><path d="M${b[0]},${b[1] - 14}v-6" stroke="${INK}" stroke-width="3"/>`); }
  C.raw(`<path d="M600,226q-14,4 -12,18q6,12 20,8q10,-8 4,-20z" fill="#6a4a2a" stroke="${INK}" stroke-width="2"/><path d="M596,224l8,-8" stroke="#3a2a18" stroke-width="2.4"/>`);
  // ---- the foe's hidden hand flung up, a straw poppet in its fist
  { const sh = F.shoulder, k = 470 / 600, wr = [sh[0] - 30, sh[1] - 150];
    const ar = A.foeArm(C, sh, [sh[0] - 56, sh[1] - 66], wr, k, { hand: 'fist' }), hc = ar.hand;
    // the poppet: a straw doll held up by its body: a round bound head, a cord at the neck and the waist, straw arms and
    // legs splayed with frayed ends, an iron pin driven through its chest; about the size of the foe's head
    P.at(C, [hc[0] - 2, hc[1] + 4], -6, 1.25, C2 => {
      const straw = '#d2b064', strawD = '#8a6a30', ink = INK, fray = (x, y, ang, n = 5) => Array.from({ length: n }, (_, i) => { const a = ang + (i - (n - 1) / 2) * 0.22, L = 9 + (i % 2) * 4; return `<path d="M${x},${y}l${f(Math.cos(a) * L)},${f(Math.sin(a) * L)}" stroke="${straw}" stroke-width="2" stroke-linecap="round"/><path d="M${x},${y}l${f(Math.cos(a) * L)},${f(Math.sin(a) * L)}" stroke="${strawD}" stroke-width="0.7" opacity="0.8"/>`; }).join('');
      let g = '';
      // legs: two bundles splaying down from the waist, frayed feet
      for (const sg of [-1, 1]) g += `<path d="M${sg * 3},0L${sg * 20},34L${sg * 13},38L${-sg * 1},2Z" fill="${straw}" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round"/>` + fray(sg * 17, 37, Math.PI / 2 + sg * 0.5, 4);
      // arms: one bundle across the shoulders, splayed ends
      g += `<path d="M-30,-24L30,-27L31,-19L-30,-16Z" fill="${straw}" stroke="${ink}" stroke-width="1.8"/>` + fray(-30, -20, Math.PI + 0.1) + fray(31, -23, -0.1);
      // the body: a bound bundle from neck to waist, strands down it
      g += `<path d="M-9,-30L9,-30L11,2L-11,2Z" fill="${straw}" stroke="${ink}" stroke-width="2"/>` + [-6, -2, 2, 6].map(x => `<path d="M${x},-28L${x * 1.1},0" stroke="${strawD}" stroke-width="1" opacity="0.8"/>`).join('');
      // head: a round knot of straw, strands curving over it
      g += `<circle cx="0" cy="-42" r="13" fill="${straw}" stroke="${ink}" stroke-width="2"/><path d="M-9,-50Q0,-58 9,-50M-12,-42Q0,-50 12,-42M-10,-34Q0,-40 10,-34" stroke="${strawD}" stroke-width="1" fill="none"/>`;
      // cords at the neck and the waist, red thread
      g += `<path d="M-10,-30L10,-30" stroke="#5a0e0a" stroke-width="3.4"/><path d="M-11,-2L11,-2" stroke="#5a0e0a" stroke-width="3.4"/><path d="M10,-30q6,4 4,10" stroke="#5a0e0a" stroke-width="1.8" fill="none"/>`;
      // the pin through its chest
      g += `<path d="M-20,-20L16,-8" stroke="#2a2d30" stroke-width="2.6"/><path d="M-20,-20L16,-8" stroke="#a8aeb4" stroke-width="1" opacity="0.8"/><circle cx="-21" cy="-20" r="3.4" fill="#3a3e42" stroke="${ink}" stroke-width="1.2"/>`;
      C2.raw(g); });
    { const w2 = [wr[0] + 6, wr[1] + 30]; A.foeArm(C, [w2[0] + 4, w2[1] + 30], w2, wr, k, { hand: 'fist' }); }   // its fist closed round the doll's waist, over it
  }
  R.put();
  A.log('pv_show_your_hand', `sole ${sole.map(Math.round)} piv ${pivC.map(Math.round)} th ${thD.toFixed(1)} FL ${FLr.toFixed(0)}`);
  return C.svg();
};

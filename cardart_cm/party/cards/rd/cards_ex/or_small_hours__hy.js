'use strict';
// Small Hours (exhaust set; Chronomancer; Wake: Delays two foes in file). Chain: the field is deep in ash from what has
// already burnt (Wake) -> two foes come at her across it in file, one behind the other, each lunging forward in its
// stride, kicking ash and grit up off the floor -> the Chronomancer takes hold of the hour hand of the clock on her
// chest and drags it back, from seven to four: the hand's earlier places still show faintly behind it, a smear of its
// sweep round the dial -> the two foes are held where they are, mid-step: the grit their feet threw up hangs in a low
// spray just over the floor and does not fall, a cold grey cast lies on their cloaks (Delay).
// Anchor: the floor line (the ash ground's own top polyline, built here, sampled at each foe's x): each foe's feet
// stand on it (hy.foe with its feet at the sampled y). The chest clock's face is measured from the rig's own torso
// polygons; the hour hand is redrawn on it and her near fist is solved onto the hand's tip.
// Layers: ash floor -> the far foe, its cast and its grit -> the near foe, its cast and its grit -> the Chronomancer
// (mirrored, facing them, waist up) -> the dial: the drag's sweep, the ghost hands, the hand itself -> her fist again.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), X = require('../parts_ex'), CK = require('../../card_kit'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const C = hy.card('or_small_hours', { land: [420, 280] }); P.inkDefs(C); const r = C.r;
  const cls = 'oracle_chronomancer', o = { at: [918, 520], scale: 1.42, mirror: true, hide: ['staff', 'hourglass', 'robe_front', 'upperarm_f', 'forearm_f', 'hand_f'] }, base = { torso: 2, head: -8, hand_n: 0 };
  // ---- the hour hand: dragged back to four o'clock (120 degrees on the card), from seven (210)
  const R0 = X.fig(C, cls, base, o), KC0 = X.chestClock(R0, cls), hA = 120, hL = 0.62, ha = (hA - 90) * Math.PI / 180;
  const hTip = [KC0.cc[0] + Math.cos(ha) * KC0.cr * hL, KC0.cc[1] + Math.sin(ha) * KC0.cr * hL], hd = [Math.cos(ha), Math.sin(ha)];
  const bn = X.reach2(cls, base, o, 'n', [hTip[0] + hd[0] * 22, hTip[1] + hd[1] * 22], { ua: [-60, 130], fa: [-150, 20] }), R = X.fig(C, cls, bn.pose, o);
  console.error('  small hours: clock', KC0.cc.map(Math.round), KC0.cr.toFixed(1), 'fist', R.fist('n').map(Math.round), 'err', bn.d.toFixed(1));
  // ---- the ash floor: a lumpy surface across the frame; its top polyline is the floor line the foes stand on
  const yF = 548, top = []; { const lm = S.lumps(r, 60, 3); for (let i = 0; i <= 56; i++) { const x = -20 + i * 21, dune = Math.sin(x / 150 + 0.6) * 8 + Math.sin(x / 61 + 2) * 3; top.push([x, yF + dune + (lm[i] - 0.5) * 8 + (x > 760 ? (x - 760) * 0.05 : 0)]); } }
  X.ashGround(C, top, { live: 3, shade: 26, ridges: 2, fleck: 70, liveIn: [0, 700] });
  const yAt = x => { for (let i = 1; i < top.length; i++) if (top[i][0] >= x) { const a = top[i - 1], b = top[i], t = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * t; } return yF; };
  // ---- the foes in file, both lunging forward in their stride (the 'pulled' pose: the front of the hem stepped out,
  // the body thrown forward), the far one smaller and a little higher on the floor; feet on the floor line
  const foes = [];
  for (const [x, h, back, dy] of [[300, 360, true, -10], [560, 420, false, 0]]) {
    const gy = yAt(x) + dy + 4;
    C.raw(`<ellipse cx="${f(x + 20)}" cy="${f(gy + 2)}" rx="${f(h * 0.3)}" ry="${f(h * 0.03)}" fill="#0c0806" opacity="0.6" filter="url(#soft)"/>`);
    const F = hy.foe(C, 'pulled', { at: [x, gy], h, flip: true, back }); foes.push(F);
    // held: a cold grey cast over the cloak, clipped to it (the eyes stay clear)
    const fid = 'sf' + C.id_(); C.def(`<clipPath id="${fid}"><path d="${smooth(F.outline, true, 0.75)}"/></clipPath>`);
    C.raw(`<g clip-path="url(#${fid})"><rect x="${f(x - h)}" y="${f(gy - h * 1.3)}" width="${f(h * 2)}" height="${f(h * 1.4)}" fill="#8a90a0" opacity="0.16"/></g>`);
    // the step's grit: thrown up off the floor from the back of the hem (the push-off) and ahead of its front edge, a
    // low spray of grains and clumps hanging just over the floor, stopped (no streaks), and a low flat haze of dust
    const xs = F.outline.filter(q => q[1] > gy - 40).map(q => q[0]), hx0 = Math.min(...xs), hx1 = Math.max(...xs), k = h / 420;
    C.raw(`<ellipse cx="${f((hx0 + hx1) / 2)}" cy="${f(gy - 6)}" rx="${f((hx1 - hx0) * 0.75)}" ry="${f(14 * k)}" fill="#9a9da2" opacity="0.3" filter="url(#soft)"/>`);
    for (const [sx, dir, n] of [[hx0 + 6, -1, 22], [hx1 - 4, 1, 14]]) for (let i = 0; i < n; i++) { const t = r(), q = [sx + dir * (6 + t * 110 * k) + (r() - 0.5) * 10, gy - 4 - (8 + 56 * k * Math.sin(Math.PI * Math.min(1, t * 1.1)) * (0.5 + r() * 0.6))], z = (r() < 0.3 ? 3.4 + r() * 3 : 1.6 + r() * 1.8) * k;
      C.raw(`<path d="${X.D(CK.blob(r, q, z, 6, 0.5, 0.8), true)}" fill="${r() < 0.4 ? '#3a342e' : '#a4a7ac'}" stroke="#1a1410" stroke-width="${z > 2.5 ? 1 : 0.6}"/>`); }
  }
  // ---- the Chronomancer, facing them, her fist on the clock's hour hand
  R.draw();
  const KC = X.chestClock(R, cls);
  // the drag: a faint smear along the hand's sweep round the dial, from seven back to four, under the hand
  const sweep = Array.from({ length: 12 }, (_, i) => { const a = ((210 - 90) - (90 * i / 11)) * Math.PI / 180; return [KC.cc[0] + Math.cos(a) * KC.cr * 0.5, KC.cc[1] + Math.sin(a) * KC.cr * 0.5]; });
  X.clockDial(C, KC, hA, 0, { ghosts: [[210, 0.38], [180, 0.52], [150, 0.68]] });
  P.dry(C, sweep, KC.cr * 0.32, '#5a4a3a', { dry: 0.7, body: false, op: 0.35, bristles: 3 });
  // and outside the rim, a curved stroke of the drag's motion along the same sweep (no arrowhead), thinning toward four
  const arcO = Array.from({ length: 10 }, (_, i) => { const a = ((214 - 90) - (84 * i / 9)) * Math.PI / 180; return [KC.cc[0] + Math.cos(a) * KC.cr * 1.42, KC.cc[1] + Math.sin(a) * KC.cr * 1.42]; });
  P.dry(C, arcO, 5, '#e0d6c0', { dry: 0.6, body: true, op: 0.75, bristles: 3, profile: t => 1 - 0.7 * t });
  R.over(['hand_n']);
  C._R = R; return C.svg();
};

'use strict';
// Razor Shield. Chain: a foe's cleaver comes down on the duelist -> he takes it crouched behind the heater shield (the
// card's own, its face repainted: a pale chevron on worn planks, dented), shoulder in -> the shield's ground edge is
// a razor: as he turns the blow (Spend Riposte) the foe's striking forearm comes down across its top rim, the cleaver
// carried on past over his head -> the rim bites: a cut opens across the under side of the forearm where it lies on
// the rim, and its blood runs down the shield's face (Bleed, more for each Riposte spent).
// Anchor: the shield on his fist; its top rim is read from the cut-out's own outline (edges.json 'top', carried
// through the shield's squashed, tilted placement). The foe is placed FROM the rim: the under edge of its forearm
// (hy.foe's measured arm) lies on the rim's bite point. Layers: hero, shield and its repainted face, the rim's ground
// edge, foe (its arm over the rim), the cut on the arm, the blood down the shield.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f } = K;
const EDG = require('/home/claude/cardart_cm/edges.json');
module.exports = () => {
  const C = hy.card('du_turn_the_parry', { land: [600, 260] });
  const pose = { torso: 24, head: 10, upperarm_n: -50, forearm_n: -60, hand_n: 0, upperarm_f: -100, forearm_f: 0, thigh_n: -70, shin_n: 90, thigh_f: 40, shin_f: 60, cape: -30 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [360, 500], scale: 1.04, hide: ['rapier', 'dagger', 'upperarm_f', 'forearm_f', 'hand_f'], hand: 'hand_n' });
  const hb = R.bbox('hand_n'), id = 'du_turn_the_parry', M = K.meta(id), sh = 290, s = sh / M.h, kx = 0.62, rot = -6, c = [(hb[0] + hb[2]) / 2 + 18, (hb[1] + hb[3]) / 2 + 22];
  const rr = rot * Math.PI / 180, toC = q => { const x = (q[0] - M.w / 2) * s * kx, y = (q[1] - M.h / 2) * s; return [c[0] + x * Math.cos(rr) - y * Math.sin(rr), c[1] + x * Math.sin(rr) + y * Math.cos(rr)]; };
  const Tf = `translate(${f(c[0])},${f(c[1])}) rotate(${rot}) scale(${(s * kx).toFixed(4)},${s.toFixed(4)}) translate(${-M.w / 2},${-M.h / 2})`;
  const rim = EDG[id].top.filter(q => q[0] > M.w * 0.08 && q[0] < M.w * 0.92).map(toC), bite = rim[Math.round(rim.length * 0.56)];
  P.ground(C, 370, 200);
  K.lit(C, () => { R.draw(); D.pin(C, id, [0, 0], [-9999, -9999], 0, 0.01); C.raw(`<g transform="${Tf}" filter="url(#fig)"><use href="#pin_${id}"/></g>`); });
  // the shield's own device painted over: weathered planks and a pale painted chevron, dents and nicks in its face
  K.lit(C, () => C.g(Tf, C2 => {
    C2.cel(K.poly([[70, 70], [830, 60], [810, 470], [690, 760], [470, 960], [250, 780], [100, 500]]), '#7a5232', { w: 0, hatch: 0.25, tone: 0.3, rough: false, shadow: K.poly([[600, 0], [900, 0], [900, 1000], [600, 1000]]) });
    for (const x of [190, 320, 450, 580, 710]) C2.line(`M${x},70L${x + 6},${x < 300 || x > 650 ? 700 : 920}`, { w: 5, col: '#2a180c', op: 0.6 });
    C2.cel(K.poly([[200, 640], [450, 360], [690, 640], [620, 700], [450, 500], [270, 700]]), '#d8c8a8', { w: 7, hatch: 0, tone: 0.3, shadow: K.poly([[450, 500], [690, 640], [620, 700]]) });
    for (const [x, y, a] of [[250, 220, 20], [640, 300, -30], [380, 820, 60], [560, 600, 10]]) C2.raw(`<path d="M${x - 30},${y}Q${x},${y - 22} ${x + 30},${y}" transform="rotate(${a} ${x} ${y})" fill="none" stroke="#1a0e06" stroke-width="9" opacity="0.7"/><path d="M${x - 26},${y + 8}Q${x},${y - 10} ${x + 26},${y + 8}" transform="rotate(${a} ${x} ${y})" fill="none" stroke="#c8a070" stroke-width="4" opacity="0.6"/>`); }));
  // the rim's ground edge: a bright line of bare steel along the traced top rim
  C.raw(`<path d="M${rim.map(q => `${f(q[0])},${f(q[1] + 2)}`).join('L')}" fill="none" stroke="#f0f4f8" stroke-width="3" stroke-linecap="round" opacity="0.9"/><path d="M${rim.map(q => `${f(q[0])},${f(q[1] + 5.5)}`).join('L')}" fill="none" stroke="#5a5e66" stroke-width="2.4" opacity="0.8"/>`);
  // the foe: its forearm comes down across the rim, wrist and cleaver carried on past over his head
  const Fo = { h: 560, F: [[-104, -486], [-198, -508]] }, m = hy.foe(C, 'chop', Object.assign({ at: [0, 0], measure: true }, Fo)), q0 = D.foeArm(m).bot(0.5, 0.9);
  const F = hy.foe(C, 'chop', Object.assign({ at: [bite[0] - q0[0], bite[1] - q0[1]] }, Fo)), A = D.foeArm(F);
  P.ground(C, F.outline[0][0] + 90, 150);
  // the cut: across the under side of the forearm where the rim met it; the blood runs down the shield's face
  const g0 = A.bot(0.34, 0.86), g1 = A.bot(0.66, 0.86), gm = A.bot(0.5, 0.7);
  D.gash(C, [g0, gm, g1], 8, { well: false });
  D.bloodRun(C, [[bite[0] - 4, bite[1] + 4], [bite[0] - 6, bite[1] + 40], [bite[0] - 3, bite[1] + 86]], 8, 5);
  D.bloodRun(C, [[bite[0] + 12, bite[1] + 5], [bite[0] + 13, bite[1] + 26], [bite[0] + 11, bite[1] + 48]], 6, 4);
  P.bloodDrop(C, [bite[0] - 3, bite[1] + 118], 4.6);
  return C.svg();
};

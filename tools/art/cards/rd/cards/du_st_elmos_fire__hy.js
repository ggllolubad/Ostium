'use strict';
// Saint Elmo's Fire (hybrid, legendary): blue fire crawls along the bladedancer's blade mid-turn and leaps in small arcs
// to each foe the blade has touched; the same light shows in the dancer's eyes. The blue light is the strongest source;
// it lights the face from below.
const hy = require('../hy');
const S = require('../scene2');
const { f } = require('../kit');
module.exports = () => {
  const C = hy.card('du_st_elmos_fire', { land: [520, 250] });
  const pose = { torso: -6, head: -8, upperarm_n: -48, forearm_n: 5, hand_n: -10, upperarm_f: 0, forearm_f: -30, thigh_n: -60, shin_n: 60, thigh_f: 34, shin_f: 8, cape: -70 };
  const R = hy.heroProbe(C, 'duelist_bladedancer', pose, { at: [300, 420], scale: 0.86, hide: ['dagger'], hand: 'hand_n' });
  const F = S.foes(C, [{ pose: 'recoil', x: 700, h: 400 }, { pose: 'stand', x: 860, h: 430 }, { pose: 'cower', x: 1010, h: 400 }]);
  const hand = R.J('hand_n'), tip = R.tip('rapier');
  S.glow(C, S.lerp(hand, tip, 0.6), 220, '#5aa8ff', 0.5);
  R.draw();
  // the blue fire crawling along the blade
  for (let i = 1; i <= 6; i++) { const p = S.lerp(hand, tip, 0.25 + i * 0.12); S.flame(C, p, 30 + (i % 3) * 8, ['#3a7ae8', '#d8f0ff', '#1a3080'], -6); }
  // the small arcs leaping from the blade to each foe it has touched
  const arc = (a, b, seed) => { const pts = [a]; for (let i = 1; i < 7; i++) { const t = i / 7, p = S.lerp(a, b, t), u = S.unit(a, b); pts.push([p[0] - u[1] * ((i + seed) % 2 ? 14 : -14), p[1] + u[0] * ((i + seed) % 2 ? 14 : -14)]); } pts.push(b); const d = 'M' + pts.map(p => f(p[0]) + ',' + f(p[1])).join('L');
    C.raw(`<path d="${d}" stroke="#5aa8ff" stroke-width="9" fill="none" opacity="0.35" filter="url(#soft)"/><path d="${d}" stroke="#1a3080" stroke-width="5" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="#e8f6ff" stroke-width="2.2" fill="none" stroke-linejoin="round"/>`); };
  F.forEach((q, i) => { const a = S.lerp(hand, tip, 0.55 + i * 0.15), b = [q.chest[0] - 10, q.chest[1] - 30 - i * 10]; arc(a, b, i); S.glow(C, b, 50, '#5aa8ff', 0.6); });
  // the same light in the eyes, and up from below on the face
  const hb = R.bbox('head'), eye = [hb[0] + (hb[2] - hb[0]) * 0.72, hb[1] + (hb[3] - hb[1]) * 0.42];
  S.glow(C, [eye[0], hb[3] - 10], 70, '#5aa8ff', 0.45);
  C.raw(`<circle cx="${f(eye[0])}" cy="${f(eye[1])}" r="9" fill="#5aa8ff" opacity="0.6" filter="url(#soft)"/><circle cx="${f(eye[0])}" cy="${f(eye[1])}" r="3.2" fill="#e8f6ff"/>`);
  return C.svg();
};

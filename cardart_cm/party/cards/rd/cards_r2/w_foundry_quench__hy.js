'use strict';
// Quench and Temper: the smith's tongs plunge the red-hot bar into the water bucket. Above the water it still glows;
// below, the iron has gone dark, seen through the surface. Steam boils up off the water and the surface seethes round
// the bar. Tongs and bar are the Foundry's own painted pair (Arc Weld), so the card sits in its world.
const K = require('../r2kit'), P = require('../r2parts'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('w_foundry_quench', { land: [480, 260] });
  const at = [400, 420], h = 340, M = K.meta('w_foundry_quench'), s = h / M.h;
  const toC = q => [at[0] + (q[0] - M.w / 2) * s, at[1] + (q[1] - M.h / 2) * s];
  const wc = toC([452, 284]), rx = 330 * s, ry = 92 * s, tilt = 8;             // the water surface in the bucket
  const plunge = [wc[0] + 30, wc[1] + 4], dir = [-0.82, 0.57], dep = 60;
  const tipC = [plunge[0] + dir[0] * dep, plunge[1] + dir[1] * dep], tipI = [1975, 40], sc = 0.29, ang = 162.7;
  C.raw(`<ellipse cx="${at[0]}" cy="${at[1] + h * 0.47}" rx="${h * 0.5}" ry="20" fill="#000" opacity="0.45" filter="url(#soft2)"/>`);
  // the steam behind the tongs: painted puffs climbing off the water and leaning away
  P.puffs(C, [plunge[0] - 40, plunge[1] - 16], 330, { w: 64, drift: -0.3, n: 8 });
  P.puffs(C, [plunge[0] + 20, plunge[1] - 10], 210, { w: 44, drift: 0.25, n: 6 });
  K.obj(C, 'w_foundry_quench', { at, h, rot: 0 });
  const cw = 'w' + C.id_(), ca = 'a' + C.id_(), tr = tilt * Math.PI / 180;
  C.def(`<clipPath id="${cw}"><ellipse cx="${f(wc[0])}" cy="${f(wc[1])}" rx="${f(rx)}" ry="${f(ry)}" transform="rotate(${tilt} ${f(wc[0])} ${f(wc[1])})"/></clipPath>`);
  const hp = 2000, a0 = [plunge[0] - Math.cos(tr) * hp, plunge[1] - Math.sin(tr) * hp], a1 = [plunge[0] + Math.cos(tr) * hp, plunge[1] + Math.sin(tr) * hp];
  C.def(`<clipPath id="${ca}"><path d="M${f(a0[0])},${f(a0[1])}L${f(a1[0])},${f(a1[1])}L${f(a1[0])},-3000L${f(a0[0])},-3000Z"/></clipPath>`);
  // under the water: the quenched iron, dark, seen through the surface
  const qid = 'q' + C.id_(); C.def(`<filter id="${qid}"><feColorMatrix type="matrix" values="0.25 0 0 0 0.02  0 0.25 0 0 0.03  0 0 0.25 0 0.03  0 0 0 0.8 0"/></filter>`);
  P.pin(C, 'w_foundry_arc_weld', tipI, tipC, ang, sc, { clip: cw, filter: `url(#${qid})`, op: 0.7 });
  // the heat off the bar at the waterline, then tongs and bar above the water
  C.glow(plunge[0] - dir[0] * 40, plunge[1] - dir[1] * 40, 110, '#ff8a3a', 0.5);
  P.pin(C, 'w_foundry_arc_weld', tipI, tipC, ang, sc, { clip: ca, filter: 'url(#fig)' });
  // the surface seething round the bar: rings, bubbles, a small puff where it went in
  for (const [k, op] of [[1, 0.8], [1.7, 0.5], [2.5, 0.3]]) C.raw(`<ellipse cx="${f(plunge[0])}" cy="${f(plunge[1])}" rx="${f(22 * k)}" ry="${f(6.5 * k)}" transform="rotate(${tilt} ${f(plunge[0])} ${f(plunge[1])})" fill="none" stroke="#efe8d6" stroke-width="${f(3.5 - k)}" opacity="${op}" clip-path="url(#${cw})"/>`);
  for (let i = 0; i < 14; i++) { const q = [plunge[0] + (C.r() - 0.5) * 76, plunge[1] + (C.r() - 0.5) * 16]; C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(2 + C.r() * 5)}" fill="#e8e2d0" stroke="#140a06" stroke-width="1.6" opacity="0.9" clip-path="url(#${cw})"/>`); }
  P.puffs(C, [plunge[0] - 6, plunge[1] - 6], 60, { w: 40, n: 3, op: 0.7 });
  return C.svg();
};

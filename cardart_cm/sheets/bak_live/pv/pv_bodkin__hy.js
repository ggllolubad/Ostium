'use strict';
// Bodkin (repair 2026-12-21). Close: a foe in mail has got its shield up in front of it -> the bolt has come from the right, and its
// long four-square needle has gone clean through the boards and stands a forearm's length out of the back of them -> and through the
// mail behind: links burst, blood. The needle is the brightest and nearest thing.
// 3D: we stand a little behind the shield, so we see its back; the shaft goes on out of the far side, to the right.
// Layers: moonlit nave -> shaft and vanes beyond the shield -> foe, its mail -> shield, arm -> splinters, needle -> links, blood.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_bodkin', { land: [520, 330] }), r = A.rng11(9), LT = [760, 60], lit = '#cfe0ea';
  A.nave(C, { win: [[470, 150], [930, 170]], moon: [905, 160], seed: 8, L: [820, 200], top: [[-20, 20], [160, 12], [330, 30], [520, 14], [660, 40], [760, 30], [900, 12], [1140, 30]] });
  const y0 = 384, u = [-0.994, 0.105], P1 = a => [668 + u[0] * a, y0 + u[1] * a];   // the bolt's line; a = 0 where it leaves the back of the shield
  A.streak(C, [1190, P1(-522)[1]], P1(-430), 20, { col: '#dfeaf2', op: 0.6 });
  C.raw('<g filter="url(#fig)">'); A.bolt(C, P1(420), u, 850, { w: 21, keep: [420, 860], vane: ['#efe8d4', '#b8ae96'] }); C.raw('</g>');
  const F = { spine: [[226, 740], [222, 600], [214, 470], [210, 350], [230, 262]], k: 1.18, face: 1, head: 8, L: LT, lit, eyes: 'wide', seed: 4, glow: 0.3, folds: 4 }, M = A.cloakAt(C, F), e = A.crossings(M.outline, P1(0), u)[0], hit = P1(e + 30);
  A.cloak(C, Object.assign({ pre: F1 => { // the cloak open down the front over a mail shirt
    const at = F1.at, d = K.smooth([at(23, 0.98), at(17, 1.0), at(12, 0.98), at(6, 0.95), at(1, 0.9), at(1, 0.05), at(8, 0.12), at(14, 0.2), at(23, 0.25)], true, 0.7); A.mail(C, d, [170, 300, 390, 640], { r: 9, L: [380, 330], R: 330 }); C.raw(`<path d="${d}" fill="none" stroke="#000" stroke-width="7"/><path d="${d}" fill="none" stroke="${lit}" stroke-width="2.4" opacity="0.6"/>`); } }, F));
  // the arm that holds the shield, its fist on the grip below the hole
  const sc = [662, 372];
  const Q = A.roundShield(C, sc, 92, 232, 3, { back: true, t: 17, lit, wood: '#5a4638', seed: 6 });
  A.fbar(C, [Q(-0.2, 0.34), Q(0.25, 0.62)], 15, { pal: { base: '#5a3a24', dark: '#1c0f08', lite: '#8a6244', edge: '#c89a70' }, t: 4 });
  A.sleeve(C, [276, 470], [446, 552], Q(-0.15, 0.5), 1.0, { col: '#0c0a0a', rim: lit, op: 0.75, drop: 18 });
  // the hole: boards split along the grain, splinters thrown back at the foe
  { const h = P1(6), n = [-u[1], u[0]]; C.raw(`<path d="M${f(h[0] - 4)},${f(h[1] - 96)}L${f(h[0] + 9)},${f(h[1] - 30)}L${f(h[0] + 20)},${f(h[1] - 12)}L${f(h[0] + 22)},${f(h[1] + 14)}L${f(h[0] + 8)},${f(h[1] + 34)}L${f(h[0] + 3)},${f(h[1] + 84)}L${f(h[0] - 6)},${f(h[1] + 30)}L${f(h[0] - 24)},${f(h[1] + 13)}L${f(h[0] - 22)},${f(h[1] - 15)}L${f(h[0] - 8)},${f(h[1] - 34)}Z" fill="#080403" stroke="#150a05" stroke-width="3" stroke-linejoin="round"/>`);
    for (const [o, l, w, k] of [[-30, 74, 11, -0.62], [-21, 100, 10, -0.34], [22, 92, 11, 0.36], [31, 66, 10, 0.66], [-38, 44, 8, -1.0], [39, 40, 8, 1.05]]) { const b = [h[0] + 4, h[1] + o], t = [b[0] - l, b[1] + k * l * 0.7], m = [b[0] - l * 0.45, b[1] + k * l * 0.2]; C.raw(`<path d="M${f(b[0])},${f(b[1] - w)}Q${f(m[0])},${f(m[1] - w * 0.8)} ${t.map(f)}Q${f(m[0])},${f(m[1] + w * 0.5)} ${f(b[0])},${f(b[1] + w * 0.8)}Z" fill="#a07a52" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${f(b[0] - 3)},${f(b[1] - w * 0.6)}Q${f(m[0])},${f(m[1] - w * 0.4)} ${f(t[0] + 6)},${f(t[1])}" stroke="#f0d8ac" stroke-width="2.4" fill="none"/>`); } }
  // the needle
  const tip = P1(e + 40); C.raw('<g filter="url(#fig)">'); A.bolt(C, P1(420), u, 850, { w: 21, keep: [330, 428] }); const nd = { c: null }; const id = 'kc' + C.id_(); C.def(`<clipPath id="${id}"><rect x="${f(hit[0])}" y="0" width="900" height="612"/></clipPath>`);
  C.raw('</g>');
  A.pierce(C, hit, u, 0.85, { runs: [[2, 190], [-10, 90], [12, 130]], lit: '#dfe8ee', seed: 5 });
  C.raw(`<g clip-path="url(#${id})">`); A.needle(C, P1(62), P1(e + 66), 19, { sw: 15, sock: 0.17 }); C.raw('</g>');
  { const g = P1(150); A.halo(C, P1(e - 90), 120, 0.35, '#e8f4ff'); }
  // links burst off the mail
  for (let i = 0; i < 13; i++) { const a = -1.5 + r() * 3.0, d = 34 + r() * 86, p = [hit[0] + 8 + Math.cos(a) * d, hit[1] + Math.sin(a) * d * 0.9], an = r() * 180, R = 7 + r() * 4; if (Math.abs(p[1] - P1(e - d)[1]) < 26 || p[1] < 316 || p[0] < hit[0] + 26) continue; C.raw(`<g transform="translate(${p.map(f)}) rotate(${f(an)})"><path d="M${f(-R)},0a${f(R)},${f(R * 0.7)} 0 1 1 ${f(R * 0.5)},${f(R * 0.6)}" stroke="#08090a" stroke-width="6" fill="none"/><path d="M${f(-R)},0a${f(R)},${f(R * 0.7)} 0 1 1 ${f(R * 0.5)},${f(R * 0.6)}" stroke="#cdd6dc" stroke-width="3" fill="none"/></g>`); }
  for (const [dx, dy, k] of [[34, 40, 5], [58, 66, 4], [26, 84, 4.4], [74, 30, 3.4]]) P.bloodDrop(C, [hit[0] + dx, hit[1] + dy], k);
  A.log('pv_bodkin', `hit ${hit.map(Math.round)} e ${Math.round(e)}`);
  return C.svg();
};

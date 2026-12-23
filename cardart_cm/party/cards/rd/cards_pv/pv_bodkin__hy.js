'use strict';
// Bodkin (repair 2026-12-21). Close: a foe in mail has got its shield up in front of it -> the bolt has come from the right, and its
// long four-square needle has gone clean through the boards and stands a forearm's length out of the back of them -> and through the
// mail behind: links burst, blood. The needle is the brightest and nearest thing.
// 3D: we stand a little behind the shield, so we see its back; the shaft goes on out of the far side, to the right.
// Layers: moonlit nave -> shaft and vanes beyond the shield -> foe, its mail -> shield, arm -> splinters, needle -> links, blood.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), G = require('../parts_pv4'), X1 = require('../parts_x1'), V = require('../parts_pv5'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_bodkin', { land: [520, 330] }), r = A.rng11(9), LT = [760, 60], lit = '#cfe0ea';
  A.nave(C, { win: [[470, 150], [930, 170]], moon: [905, 160], seed: 8, L: [820, 200], top: [[-20, 20], [160, 12], [330, 30], [520, 14], [660, 40], [760, 30], [900, 12], [1140, 30]] });
  const y0 = 446, u = [-0.994, 0.105], P1 = a => [572 + u[0] * a, y0 + u[1] * a], TL = 176;   // the bolt's line; a = 0 where it leaves the back of the shield; TL: what still stands out in front of it
  A.streak(C, [1190, P1(-680)[1]], P1(-TL - 24), 16, { col: '#dfeaf2', op: 0.6 });
  A.bolt(C, P1(0), u, TL, { w: 25, keep: [-6, TL + 14], vane: ['#efe8d4', '#b8ae96'] });
  const F = { spine: [[276, 940], [272, 740], [268, 570], [272, 440], [294, 346]], k: 1.4, face: 1, head: 8, L: LT, lit, eyes: 'wide', seed: 4, glow: 0.14, folds: 4, shadow: false }, M = A.cloakAt(C, F), e = A.crossings(M.outline, P1(0), u)[0], hit = P1(e + 34);
  A.halo(C, [96, 340], 190, 0.4, '#a8c0d0'); V.armed(C, [204, 446], [96, 384], [104, 236], 1.35, -96, { rim: '#a8b8c2', L: 128, side: 1, haft: 20, back: 52, col: '#060505' }); X1.line(C, [[137, 350], [139, 361], [158, 371], [186, 381]], 4, '#a8b8c2', 0.9);
  A.cloak(C, Object.assign({ pre: F1 => { // the cloak open down the front over a mail shirt
    const at = F1.at, d = K.smooth([at(23, 0.98), at(17, 1.0), at(12, 0.98), at(6, 0.95), at(1, 0.9), at(1, 0.05), at(8, 0.12), at(14, 0.2), at(23, 0.25)], true, 0.7); A.mail(C, d, [226, 410, 420, 640], { r: 12, L: [420, 440], R: 420, base: '#22282e', mid: '#7a868e' }); C.raw(`<path d="${d}" fill="none" stroke="#000" stroke-width="7"/><path d="${d}" fill="none" stroke="${lit}" stroke-width="2.4" opacity="0.6"/>`); } }, F));
  // the arm that holds the shield, its fist on the grip below the hole
  const sc = [568, 372];
  const Q = A.roundShield(C, sc, 96, 252, 3, { back: true, t: 19, lit, wood: '#5a4638', seed: 6 });
  // the grip: a leather strap standing off the boards, bolted above and below; his fist is round it, strap seen on both sides
  { const a = Q(-0.3, 0.42), b = Q(-0.32, 0.88), c = [(a[0] + b[0]) / 2 - 16, (a[1] + b[1]) / 2], q = [a, [c[0] + 3, a[1] + 26], c, [c[0] + 3, b[1] - 26], b]; X1.line(C, q.map(p => [p[0] + 10, p[1] + 6]), 22, '#000', 0.5); X1.line(C, q, 27, '#120a06'); X1.line(C, q, 20, '#7a5236'); X1.line(C, q.map(p => [p[0] - 5, p[1]]), 3, '#d8a878', 0.8); for (const p of [a, b]) A.rivet(C, p, 7, '#aab4ba'); A.sleeve(C, [262, 590], [396, 668], [c[0] - 14, c[1] + 11], 1.25, { col: '#0c0a0a', rim: lit, op: 0.8, drop: 10, hand: null }); A.gripFist(C, c, [0.06, -1], 1.3, { col: '#0c0a0a', rim: lit, op: 0.85 }); }
  // the hole: boards split along the grain, splinters thrown back at the foe
  { const h = P1(6), n = [-u[1], u[0]]; C.raw(`<path d="M${f(h[0] - 4)},${f(h[1] - 96)}L${f(h[0] + 9)},${f(h[1] - 30)}L${f(h[0] + 20)},${f(h[1] - 12)}L${f(h[0] + 22)},${f(h[1] + 14)}L${f(h[0] + 8)},${f(h[1] + 34)}L${f(h[0] + 3)},${f(h[1] + 84)}L${f(h[0] - 6)},${f(h[1] + 30)}L${f(h[0] - 24)},${f(h[1] + 13)}L${f(h[0] - 22)},${f(h[1] - 15)}L${f(h[0] - 8)},${f(h[1] - 34)}Z" fill="#080403" stroke="#150a05" stroke-width="3" stroke-linejoin="round"/>`);
    for (const [o, l, w, k] of [[-30, 74, 11, -0.62], [-21, 100, 10, -0.34], [22, 92, 11, 0.36], [31, 66, 10, 0.66], [-38, 44, 8, -1.0], [39, 40, 8, 1.05]]) { const b = [h[0] + 4, h[1] + o], t = [b[0] - l, b[1] + k * l * 0.7], m = [b[0] - l * 0.45, b[1] + k * l * 0.2]; C.raw(`<path d="M${f(b[0])},${f(b[1] - w)}Q${f(m[0])},${f(m[1] - w * 0.8)} ${t.map(f)}Q${f(m[0])},${f(m[1] + w * 0.5)} ${f(b[0])},${f(b[1] + w * 0.8)}Z" fill="#a07a52" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${f(b[0] - 3)},${f(b[1] - w * 0.6)}Q${f(m[0])},${f(m[1] - w * 0.4)} ${f(t[0] + 6)},${f(t[1])}" stroke="#f0d8ac" stroke-width="2.4" fill="none"/>`); } }
  // the needle: a long four-square head, clear of the shield, its point gone in through the links
  A.bolt(C, P1(e + 40), u, e + 330, { w: 25, keep: [e + 40 - 50, e + 44] }); { const id = 'kc' + C.id_(); C.def(`<clipPath id="${id}"><rect x="${f(hit[0])}" y="0" width="900" height="612"/></clipPath>`); C.raw(`<g clip-path="url(#${id})">`); A.needle(C, P1(36), P1(e + 62), 22, { sw: 17, sock: 0.2 }); C.raw('</g>'); } require('../parts_pvs').gore(C, hit, 1.15, { runs: [[2, 128, 3.8], [-9, 54, 2.8]], seed: 5 });
  // links burst off the mail
  for (let i = 0; i < 13; i++) { const a = -1.5 + r() * 3.0, d = 34 + r() * 86, p = [hit[0] + 8 + Math.cos(a) * d, hit[1] + Math.sin(a) * d * 0.9], an = r() * 180, R = 7 + r() * 4; if (Math.abs(p[1] - P1(e - d)[1]) < 26 || p[1] < 380 || p[0] < hit[0] + 26) continue; C.raw(`<g transform="translate(${p.map(f)}) rotate(${f(an)})"><path d="M${f(-R)},0a${f(R)},${f(R * 0.7)} 0 1 1 ${f(R * 0.5)},${f(R * 0.6)}" stroke="#08090a" stroke-width="6" fill="none"/><path d="M${f(-R)},0a${f(R)},${f(R * 0.7)} 0 1 1 ${f(R * 0.5)},${f(R * 0.6)}" stroke="#cdd6dc" stroke-width="3" fill="none"/></g>`); }
  for (const [dx, dy, k] of [[34, 40, 5], [58, 66, 4], [26, 84, 4.4], [74, 30, 3.4]]) require('../parts_pvs').drop(C, [hit[0] + dx, hit[1] + dy], k);
  return C.svg();
};

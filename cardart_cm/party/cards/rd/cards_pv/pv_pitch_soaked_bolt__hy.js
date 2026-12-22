'use strict';
// Pitch-Soaked Bolt. Layout IMPACT (new: a tight impact close-up, no figure). Close.
// Chain: a bolt clotted black with pitch (glossy, a pale rim highlight so it reads on the dark, strings and drips
// hanging from it) -> has punched into a foe's round shield at a slant, splinters lifted round the hole -> the pitch
// splashed round the hole bursts into flame on the impact: fire climbing the boards from the hole, burning drips
// falling -> behind the shield's right rim the foe's hood turns away from the heat, its gloved fist on the rim.
// 3D: the shield ~90 cm across, held upright, turned ~35 deg (its face an ellipse, its rim's thickness a crescent on the
// right), convex: boards across its face shade from a lit left to a dark right; iron rim band, a domed iron boss,
// nails round the rim. The bolt comes in from the upper right, its shaft foreshortened a little.
// Layers: background -> foe behind -> shield edge (thickness) -> face (boards, shading) -> rim, nails, boss -> pitch
// splash -> bolt (pitch-coated) + drips -> fire from the hole -> burning drips -> foe's fist on the rim.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_pitch_soaked_bolt', { land: [430, 250] });
  C.foe2 = true;   // the full hooded foe with arms (foe2.js, 2026-12-22)
  P.inkDefs(C);
  let z = 91; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const Dp = (pp, c = true) => 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (c ? 'Z' : '');
  const DK = require('../../dyn_kit'), FD = DK.mix(DK.mix(C.pal[1], C.pal[0], 0.3), '#000000', 0.45);
  // ---- the foe behind the shield (hood and shoulder at the right, turning away)
  const M = require('../parts_x2').foe(C, [[812, 650], [808, 560], [804, 470], [806, 386], [800, 336]], 0.86, -1, { L: [420, 250], lit: '#ffc890', eyes: 'wide', seed: 5, head: -6, glow: 0.16, rimW: 4, ak: 0.8 });
  M.arm([806, 416], [764, 462], [712, 428], null);   // his arm comes up behind the shield to its rim
  // ---- the shield: face ellipse, rim thickness crescent on the right
  const c = [470, 320], rx = 220, ry = 268, tilt = -6 * Math.PI / 180, E = (t, kx = 1, ky = 1, dx = 0) => [c[0] + dx + Math.cos(t) * rx * kx * Math.cos(tilt) - Math.sin(t) * ry * ky * Math.sin(tilt), c[1] + Math.cos(t) * rx * kx * Math.sin(tilt) + Math.sin(t) * ry * ky * Math.cos(tilt)];
  const face = Array.from({ length: 49 }, (_, i) => E(i / 48 * Math.PI * 2));
  const back = Array.from({ length: 49 }, (_, i) => E(i / 48 * Math.PI * 2, 1, 1, 26));
  C.raw(`<path d="${Dp(back)}" fill="#2a1a0e" stroke="${INK}" stroke-width="3"/>`);
  const gid = 'sh' + C.id_(); C.def(`<radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="${c[0] - 70}" cy="${c[1] - 60}" r="320"><stop offset="0" stop-color="#9a7048"/><stop offset="0.6" stop-color="#6a4a2c"/><stop offset="1" stop-color="#2e1e10"/></radialGradient>`);
  const cid = 'sc' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${Dp(face)}"/></clipPath>`);
  C.raw(`<path d="${Dp(face)}" fill="url(#${gid})" stroke="${INK}" stroke-width="3"/><g clip-path="url(#${cid})">`);
  // boards: seams running across the face (curving with its dome), grain, a few dents
  for (let i = -3; i <= 3; i++) { const t = i / 4, a = E(Math.PI - Math.asin(t), 1, 1), b = E(Math.asin(t), 1, 1), m = [(a[0] + b[0]) / 2 + 6, (a[1] + b[1]) / 2 - 10];
    C.raw(`<path d="M${f(a[0])},${f(a[1])}Q${f(m[0])},${f(m[1])} ${f(b[0])},${f(b[1])}" stroke="#1e1208" stroke-width="3" fill="none"/><path d="M${f(a[0])},${f(a[1] + 3)}Q${f(m[0])},${f(m[1] + 3)} ${f(b[0])},${f(b[1] + 3)}" stroke="#c89a62" stroke-width="1.2" fill="none" opacity="0.5"/>`); }
  for (let i = 0; i < 26; i++) { const y = c[1] - ry + rnd() * ry * 2, x = c[0] - rx + rnd() * rx * 2; C.raw(`<path d="M${f(x)},${f(y)}q${f(30 + rnd() * 30)},${f(-4 + rnd() * 8)} ${f(70 + rnd() * 40)},${f(-6 + rnd() * 12)}" stroke="#3a2614" stroke-width="1" fill="none" opacity="0.5"/>`); }
  C.raw(`<path d="${Dp(face)}" fill="none" stroke="#000" stroke-width="40" opacity="0.3" filter="url(#soft)"/></g>`);
  // the iron rim band (a flat band following the edge, lit on the upper left) and nails
  { const band = face.map((q, i) => q), inner = Array.from({ length: 49 }, (_, i) => E(i / 48 * Math.PI * 2, 0.93, 0.94));
    C.raw(`<path d="${Dp(band)} ${Dp(inner.slice().reverse())}" fill="#4a4e54" fill-rule="evenodd" stroke="${INK}" stroke-width="2.4"/>`);
    C.raw(`<path d="${Dp(face.slice(20, 36), false)}" stroke="#c8ced4" stroke-width="3" fill="none" opacity="0.8"/>`);
    for (let i = 0; i < 24; i++) A.rivet(C, E(i / 24 * Math.PI * 2, 0.965, 0.97), 4.5, '#5a5f64'); }
  // the boss: a domed iron cone, lit top-left
  { const bc = [c[0] + 18, c[1] + 10], bg = 'bs' + C.id_(); C.def(`<radialGradient id="${bg}" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#e0e4e8"/><stop offset="0.35" stop-color="#7a8088"/><stop offset="1" stop-color="#1a1c1e"/></radialGradient>`);
    C.raw(`<ellipse cx="${bc[0]}" cy="${bc[1]}" rx="58" ry="62" fill="#3a3e42" stroke="${INK}" stroke-width="3"/><ellipse cx="${bc[0] - 4}" cy="${bc[1] - 4}" rx="42" ry="46" fill="url(#${bg})" stroke="${INK}" stroke-width="2.4"/>`);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; A.rivet(C, [bc[0] + Math.cos(a) * 51, bc[1] + Math.sin(a) * 55], 4, '#5a5f64'); } }
  // ---- the hole and the pitch splashed round it (black, glossy, fingers out, runs down the boards)
  const hole = [372, 238], dir = (() => { const d = [-0.84, 0.54]; const l = Math.hypot(...d); return [d[0] / l, d[1] / l]; })();
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i / 8 - 0.5) * 3.6, L = 18 + rnd() * 30, q = [hole[0] + Math.cos(a) * 6, hole[1] + Math.sin(a) * 6], e = [hole[0] + Math.cos(a) * L, hole[1] + Math.sin(a) * L];
    C.raw(`<path d="M${f(q[0])},${f(q[1])}L${f(e[0])},${f(e[1])}" stroke="#0e0a08" stroke-width="${f(9 - L * 0.1)}" stroke-linecap="round"/>`); }
  C.raw(`<circle cx="${hole[0]}" cy="${hole[1]}" r="20" fill="#0e0a08"/>`);
  for (const [x, len] of [[-10, 60], [8, 90], [22, 44]]) { const p0 = [hole[0] + x, hole[1] + 12]; C.raw(`<path d="M${f(p0[0])},${f(p0[1])}q2,${f(len * 0.5)} ${f(-2)},${f(len)}" stroke="#0e0a08" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="${f(p0[0] - 2)}" cy="${f(p0[1] + len + 3)}" r="5" fill="#0e0a08"/><path d="M${f(p0[0] - 1)},${f(p0[1] + 6)}q1,${f(len * 0.4)} 0,${f(len * 0.8)}" stroke="#e8a45c" stroke-width="1.2" fill="none" opacity="0.7"/>`); }
  // the boards split along their grain where the bolt went in (2026-12-22)
  require('../parts_tu').splitBoards(C, hole, -5, [[-88, 14, 2], [118, 13, -4], [-62, 8, -30], [92, 10, 28], [-58, 8, 34]]);
  C.raw(`<circle cx="${hole[0]}" cy="${hole[1]}" r="19" fill="#0e0a08"/>`);
  // splinters lifted round the hole
  for (let i = 0; i < 6; i++) { const a = rnd() * Math.PI * 2, q = [hole[0] + Math.cos(a) * 22, hole[1] + Math.sin(a) * 22], e = [q[0] + Math.cos(a + 0.5) * 18, q[1] + Math.sin(a + 0.5) * 18]; C.raw(`<path d="M${f(q[0])},${f(q[1])}L${f(e[0])},${f(e[1])}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M${f(q[0])},${f(q[1])}L${f(e[0])},${f(e[1])}" stroke="#c8a070" stroke-width="2.6" stroke-linecap="round"/>`); }
  // ---- the bolt: ONE thick shaft (gallery bad_chopstick_bolt) sunk at a slant, clotted with lumpy glossy pitch, strings
  // of it hanging down; its two pale leather vanes at the outer end, seen side-on above and below the shaft
  const Lb = 300, T = d => [hole[0] - dir[0] * d, hole[1] - dir[1] * d], n = [-dir[1], dir[0]], tail = T(Lb);
  for (const sg of [1, -1]) { const v = [T(Lb - 16), [T(Lb - 8)[0] + n[0] * sg * 21, T(Lb - 8)[1] + n[1] * sg * 21], [T(Lb - 52)[0] + n[0] * sg * 21, T(Lb - 52)[1] + n[1] * sg * 21], T(Lb - 84)];   // two swept fins, one each side of the shaft
    C.raw(`<path d="M${v.map(q => f(q[0]) + ',' + f(q[1])).join('L')}Z" fill="#d8c49a" stroke="${INK}" stroke-width="2.4"/>`);
    const s0 = [T(Lb - 28)[0], T(Lb - 28)[1]], s1 = [T(Lb - 22)[0] + n[0] * sg * 21, T(Lb - 22)[1] + n[1] * sg * 21], s2 = [T(Lb - 32)[0] + n[0] * sg * 21, T(Lb - 32)[1] + n[1] * sg * 21], s3 = T(Lb - 40);
    C.raw(`<path d="M${[s0, s1, s2, s3].map(q => f(q[0]) + ',' + f(q[1])).join('L')}Z" fill="#8a2a1a" opacity="0.85"/>`); }
  A.fbar(C, [T(4), T(Lb * 0.5), tail], [17, 16, 15], { pal: { base: '#2a2016', dark: '#0a0806', lite: '#6a5a44', edge: '#a08a6a' }, t: 5, grain: 0, seed: 2 });
  C.raw(`<path d="M${f(tail[0] - n[0] * 6)},${f(tail[1] - n[1] * 6)}L${f(tail[0] - dir[0] * 8)},${f(tail[1] - dir[1] * 8)}L${f(tail[0] + n[0] * 6)},${f(tail[1] + n[1] * 6)}" stroke="${INK}" stroke-width="3" fill="#1a1410"/>`);   // the nock
  // the vanes: two long low leather vanes near the tail, one each side, swept back, pale with a dark edge
  // pitch clots: lumpy glossy black swellings along the forward two thirds, each with a hard white glint and a warm
  // fire-lit sheen on its lower side; strings and drips hanging from them
  for (const [d, r] of [[34, 15], [62, 12], [92, 17], [128, 11], [158, 14], [196, 10]]) { const c = T(d), pts = [];
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, rr = r * (0.8 + rnd() * 0.4); pts.push([c[0] + dir[0] * Math.cos(a) * rr * 1.5 + n[0] * Math.sin(a) * rr, c[1] + dir[1] * Math.cos(a) * rr * 1.5 + n[1] * Math.sin(a) * rr]); }
    C.raw(`<path d="${K.smooth(pts, true, 0.7)}" fill="#0e0a08" stroke="#000" stroke-width="1.6"/><path d="M${f(c[0] + n[0] * r * 0.85 - dir[0] * r * 0.5)},${f(c[1] + n[1] * r * 0.85 - dir[1] * r * 0.5)}Q${f(c[0] + n[0] * r * 1.0)},${f(c[1] + n[1] * r * 1.0)} ${f(c[0] + n[0] * r * 0.8 + dir[0] * r * 0.4)},${f(c[1] + n[1] * r * 0.8 + dir[1] * r * 0.4)}" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" fill="none" opacity="0.9"/><circle cx="${f(c[0] + n[0] * r * 0.4 + dir[0] * r * 0.2)}" cy="${f(c[1] + n[1] * r * 0.4 + dir[1] * r * 0.2)}" r="1.6" fill="#ffffff" opacity="0.8"/><path d="M${f(c[0] + n[0] * r * 0.6 - dir[0] * r)},${f(c[1] + n[1] * r * 0.6 - dir[1] * r)}L${f(c[0] + n[0] * r * 0.7 + dir[0] * r)},${f(c[1] + n[1] * r * 0.7 + dir[1] * r)}" stroke="#e8a45c" stroke-width="2" opacity="0.6" stroke-linecap="round"/>`);
    if (r > 11) { const st = [c[0] + n[0] * r * 0.7, c[1] + r * 0.6], L = 20 + rnd() * 40; C.raw(`<path d="M${f(st[0] - 3)},${f(st[1])}Q${f(st[0] - 1)},${f(st[1] + L * 0.6)} ${f(st[0])},${f(st[1] + L)}L${f(st[0] + 1)},${f(st[1] + L)}Q${f(st[0] + 2)},${f(st[1] + L * 0.5)} ${f(st[0] + 3)},${f(st[1])}Z" fill="#0e0a08"/><circle cx="${f(st[0] + 0.5)}" cy="${f(st[1] + L + 4)}" r="4.6" fill="#0e0a08"/><circle cx="${f(st[0] - 0.8)}" cy="${f(st[1] + L + 2.5)}" r="1.4" fill="#ffe0b0"/>`); } }
  // ---- the fire bursting from the hole and climbing the boards, burning drips
  C.raw(`<circle cx="${hole[0]}" cy="${hole[1] - 30}" r="140" fill="#ff9a40" opacity="0.32" filter="url(#soft2)"/>`);
  AL.fireO(C, [hole[0] - 10, hole[1] + 10], 70, 150, { n: 4, smoke: 1, embers: 3 });
  AL.fireO(C, [hole[0] + 30, hole[1] + 30], 40, 90, { n: 3, smoke: 0, embers: 1 });
  for (const [x, y] of [[352, 330], [396, 380], [330, 420]]) AL.fireDrop(C, [x, y], 5, [0, 1], 40);
  // ---- the foe's gloved fist on the shield's right rim
  M.grip(E(0.4, 1.03, 1.0, 14), 104, 1.05);
  return C.svg();
};

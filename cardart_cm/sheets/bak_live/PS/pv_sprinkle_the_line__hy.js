'use strict';
// Sprinkle the Line (pv-b2, 2026-12-22). A riverside ford by morning. Four armed foes are wading over in line -> from the bank above them, at the left, he walks along with them and swings the sprinkler flat, across his body -> a light arc of separate drops goes up over the river and comes down on all four -> each of them smokes where it lands.
// Seen from the bank, along the line; the sheet flies level, away from us (not the high arc of Aspergill). Layers: river, trees -> foes far to near -> bank -> him -> sprinkler -> sheet, burns.
const K = require('../r2kit'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_sprinkle_the_line', { land: [640, 300] }), lit = '#f4f8e4', L = [760, 40], G = Z.riverFord(C), F = [];
  const wade = (x, y, k, w, h, sd) => { C.raw(`<ellipse cx="${x}" cy="${y + 3}" rx="${120 * k}" ry="${20 * k}" fill="#0c2430" opacity="0.7" filter="url(#soft)"/>`); const wl = []; for (let i = 0; i <= 12; i++) { const t = i / 12; wl.push([x - 104 * k + 212 * k * t, y + Math.sin(t * Math.PI) * 14 * k - (i % 2 ? 9 : 0) * k]); } const cid = 'wd' + C.id_(); C.def(`<clipPath id="${cid}"><path d="M${x - 104 * k},-20L${wl.map(p => p.map(f).join(',')).join('L')}L${x + 108 * k},-20Z"/></clipPath>`); C.raw(`<g clip-path="url(#${cid})">`); const M = Y.foe(C, [[x + 10 * k, y + 70 * k], [x + 6 * k, y - 20 * k], [x, y - 110 * k], [x - 14 * k, y - 188 * k], [x - 26 * k, y - 230 * k]], k, -1, { L, lit, eyes: 'wide', seed: sd, head: h, rimW: 2.6 + k * 1.6, hem: false, shadow: false }); C.raw('</g>'); if (w === 'axe') M.axe([x + 14 * k, y - 172 * k], [x + 74 * k, y - 210 * k], [x + 72 * k, y - 300 * k], -76, 110 * k, 86 * k, 1, 80 * k); if (w === 'sword') M.sword([x + 14 * k, y - 172 * k], [x + 78 * k, y - 206 * k], [x + 70 * k, y - 300 * k], -112, 170 * k, 9 * k + 2); if (w === 'cleaver') M.cleaver([x + 14 * k, y - 172 * k], [x + 80 * k, y - 200 * k], [x + 84 * k, y - 286 * k], -70, 1); M.arm([x - 12 * k, y - 160 * k], [x - 74 * k, y - 124 * k], [x - 112 * k, y - 184 * k], 'open', true); F.push([M, k]);
    // the river round it
    const q = wl; X.line(C, q, 4.4 * k + 1.4, '#f0fff8', 0.95); X.line(C, q.map(p => [x + (p[0] - x) * 1.3, p[1] + 13 * k]), 3 * k + 1, '#d8f4ec', 0.6); };
  wade(596, 300, 0.4, 'cleaver', -6, 4); wade(724, 346, 0.52, 'sword', -12, 6); wade(866, 416, 0.68, 'axe', -4, 5); wade(1016, 520, 0.88, 'cleaver', -14, 8);
  G.bank(); const s = 0.98, g = [392, 262], R = Z.him(C, { torso: 10, head: 6 }, { at: [196, 420], scale: s }, { f: g, n: [262, 366], feet: { f: [306, 680], n: [120, 690] } }, { lit }); R.put();
  const b = Z.sprinkler(C, g, -14, 70, 30, { back: 40 }); R.over(['hand_f']);
  const face = p => F.some(([m, k]) => Math.hypot(p[0] - (m.eyesAt[0][0] + m.eyesAt[1][0]) / 2, p[1] - (m.eyesAt[0][1] + m.eyesAt[1][1]) / 2) < 82 * k + 10);
  PV.log('stl', JSON.stringify(b));
  Z.dropRain(C, [b[0] + 14, b[1] - 24], F.map(([m, k], i) => { const p = m.at(22, 0); return [p[0], p[1] + 30 * k, 90 * k + 12, 13 + i * 2]; }), { skip: face, yTop: 4, r0: 7 });
  for (const [[m, k], l] of F.map((e, i) => [e, [[-0.45, 23.4], [0.75, 24.6]]])) for (const [o, i] of l) { const p = m.at(i, o); X.burnSpot(C, p, 12 * k + 3, 22 * k + 8, Math.round(p[0])); }
  return C.svg();
};

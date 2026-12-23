'use strict';
// Hanging Day (live repair, round 2, 2026-12-22). A harbour quay at first light under a dock crane: its cabin and great wheel at the left, its laced arm reaching out over the quay to a big sheave. He has slashed the hoist rope where it left the capstan -> the cut rope whips up and away through the sheave
// -> the net drops, tips and tears, and dressed stone and casks pour out of it -> two armed foes, his own size, throw themselves aside too late. Nobody is near a rope. Anchor: the load.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), W = require('../parts_bw'), D5 = require('../parts_du5'), F5 = require('../parts_fix5'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('du_hanging_day', { land: [740, 250] }), L = [800, 250], lit = '#ffdcae'; F5.quay5(C, { ships: [[416, 0.62]], sun: [800, 330] });
  const S = F5.craneJib(C, [60, 118], [772, 34], { w: 62, R: 32 }); F5.craneHouse(C, 118, 150);
  C.raw(`<ellipse cx="800" cy="594" rx="330" ry="30" fill="#0c080a" opacity="0.62" filter="url(#soft)"/>`);
  // the rope: from the net up over the sheave, slack, its cut length lashing back in the air
  const ring = [806, 122]; U.ropeLine(C, [[S[0] + 28, S[1] + 6], [S[0] + 44, S[1] + 34], [S[0] + 22, S[1] + 52], [ring[0] + 2, ring[1] - 6]], 10);
  U.ropeLine(C, [[S[0] - 22, S[1] - 18], [S[0] - 60, S[1] + 40], [660, 128], [600, 96], [552, 158], [496, 138], [452, 186], [404, 178]], 10); U.frayed(C, [404, 178], 190, 24, 9, 4); C.raw(`<circle cx="${S[0]}" cy="${S[1]}" r="8" fill="#1a1c20" stroke="${INK}" stroke-width="4"/>`);
  const F = (s, k, fc, o) => Y.foe(C, s, k, fc, Object.assign({ L, lit, eyes: 'wide' }, o));
  { const M = F([[696, 598], [684, 524], [664, 454], [632, 398], [606, 368]], 0.74, 1, { head: 14, seed: 3 }); D5.limb5(C, M, [672, 420], [736, 392], [686, 326], 0.74, { hand: 'open' }); const w = [532, 482], u = [Math.cos(1.9), Math.sin(1.9)]; D5.limb5(C, M, [616, 412], [556, 430], w, 0.74); W.battleAxe(C, [w[0] - u[0] * 62, w[1] - u[1] * 62], [w[0] + u[0] * 92, w[1] + u[1] * 92], { sd: 1, W: 60 }); M.grip(w, 109); }
  { const M = F([[918, 598], [932, 524], [954, 454], [986, 398], [1010, 370]], 0.74, -1, { head: 14, seed: 6 }); D5.limb5(C, M, [942, 420], [878, 392], [934, 326], 0.74, { hand: 'open', flip: true }); const w = [1070, 486], a = 74, u = [Math.cos(1.29), Math.sin(1.29)]; D5.limb5(C, M, [1002, 414], [1066, 424], w, 0.74); W.sword(C, w, [w[0] + u[0] * 100, w[1] + u[1] * 100], { w: 9 }); M.grip(w, a); }
  // the net, tipped, its low side torn open
  const T = (x, y) => { const a = 17 / 57.3, dx = x - ring[0], dy = y - ring[1]; return [ring[0] + dx * Math.cos(a) - dy * Math.sin(a), ring[1] + dx * Math.sin(a) + dy * Math.cos(a)]; };
  C.raw(`<g transform="rotate(17 ${ring[0]} ${ring[1]})">`); Y.netLoad(C, ring, 300, 176); C.raw('</g>');
  { const q = [[-66, 140], [-48, 146], [-26, 138], [-4, 148], [24, 140], [48, 152], [40, 172], [4, 180], [-34, 180], [-62, 168]].map(([x, y]) => T(ring[0] + x, ring[1] + y)); C.raw(`<path d="${smooth(q, true, 0.4)}" fill="#1a1216" stroke="${INK}" stroke-width="4"/>`); for (const [i, a, l] of [[0, 150, 30], [1, 110, 26], [3, 80, 30], [5, 60, 28], [6, 40, 34], [9, 140, 34]]) { const p = q[i], c = Math.cos(a / 57.3), s = Math.sin(a / 57.3), e = [p[0] + c * l, p[1] + s * l]; X.line(C, [p, [p[0] + c * l * 0.5 + 5, p[1] + s * l * 0.5], e], 8, INK); X.line(C, [p, [p[0] + c * l * 0.5 + 5, p[1] + s * l * 0.5], e], 4.6, '#c0a070'); } }
  for (const [x, y, w, h, t] of [[716, 268, 58, 32, 26], [770, 304, 74, 40, -24], [836, 372, 66, 38, 32], [742, 398, 44, 30, 14], [800, 470, 58, 34, -38]]) { C.raw(`<path d="M${x - w * 0.36},${y - 84}L${x + w * 0.36},${y - 84}L${x + w * 0.3},${y - 10}L${x - w * 0.3},${y - 10}Z" fill="#fff0d4" opacity="0.28" filter="url(#soft)"/><g transform="rotate(${t} ${x} ${y})">`); F5.tumbled(C, [x, y], w, h, 0); C.raw('</g>'); }
  Y.cask(C, [822, 312], 23, 29, 40); Y.cask(C, [766, 436], 20, 26, -52);
  F5.capstan(C, [352, 592], 0.94); U.frayed(C, [376, 528], -50, 20, 8, 9);
  const g = [262, 330], o = { at: [150, 378], scale: 0.8, hide: ['rapier', 'dagger'] }; U.feetShadow(C, [78, 240], 594); const R = D5.fig5(C, { torso: 14, head: 0, cape: 16, sash: 18 }, o, { n: g, f: [28, 330], feet: { n: [232, 562], f: [62, 562] } }, { dx: 7, dy: 3, rim: '#ffdcae' });
  PV.arcStreak(C, PV.curve([[258, 128], [350, 150], [404, 214], [432, 280], [436, 346]], 40), 2, 14, { col: '#fff4dc', op: 0.6 }); U.rapier(C, g, 8, 176, { k: 1.0 }); R.top(['hand_n']);
  return C.svg();
};

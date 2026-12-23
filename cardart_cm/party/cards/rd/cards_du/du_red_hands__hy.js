'use strict';
// Gore (helper G, 2026-12-22). A farm's well yard at evening, nobody else in it. He bends over the stone trough to wash -> his arms are red to the elbow and run -> all the water has gone red, his own face hanging in it -> the blade lies across the trough, not yet clean.
// Anchor: the red forearms over the red water. Layers: yard, well -> him -> trough, water, his reflection -> his arms, dyed -> runs, drops, rings -> blade -> near wall.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), T = require('../parts_du7'), LV = require('../parts_lvd'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('du_red_hands', { land: [600, 440] }), rim = '#ffcf9a'; T.wellYard(C); T.wellHead(C, 196, 424, 0.98);
  const o = { at: [440, 560], scale: 1.42, hide: ['rapier', 'dagger'] }, n = [706, 384], ff = [748, 404], R = U.fit(C, 'duelist', { torso: 27, head: 14, cape: 4, sash: 0 }, o, { n, f: ff }); K.lit(C, () => R.draw(), { dx: 6, dy: 5, rim });
  const tr = T.stoneTrough(C, 262, 978, 196, 1046, 418, 536, 20); tr.back();
  const hb = R.bbox('head'), hx = (hb[0] + hb[2]) / 2, hy0 = (hb[1] + hb[3]) / 2;
  const lines = l => { for (const [u, v, w] of l) { const p = tr.W(u, v); X.line(C, [[p[0] - w, p[1]], [p[0], p[1] - 2.5], [p[0] + w, p[1]]], 3, '#ff8a6c', 0.55); } };
  tr.clip(() => { C.raw(`<ellipse cx="${f(hx)}" cy="486" rx="104" ry="44" fill="#3c0607" opacity="0.5" filter="url(#soft)"/><g opacity="0.64" transform="translate(${f(hx)},486) scale(1,-0.56) translate(${f(-hx)},${f(-hy0)})">`); R.top(['head']); C.raw('</g>'); C.raw(`<rect x="200" y="420" width="800" height="120" fill="#b01c12" opacity="0.28"/>`); lines([[0.16, 0.3, 40], [0.1, 0.8, 50], [0.34, 0.3, 50], [0.44, 0.52, 44], [0.36, 0.84, 56], [0.84, 0.3, 60], [0.9, 0.7, 40], [0.62, 0.9, 60]]);
    for (const [p, w] of [[[738, 492], 56], [[716, 470], 26]]) for (const z of [1, 0.55]) C.raw(`<ellipse cx="${p[0]}" cy="${p[1]}" rx="${w * z}" ry="${w * z * 0.2}" fill="none" stroke="#ff9a80" stroke-width="3" opacity="0.8"/>`); });
  tr.front();
  T.inside(C, T.PL([[628, 300], [900, 300], [900, 600], [650, 600], [647, 407], [639, 380], [629, 350]]), () => { R.top(['forearm_f', 'hand_f']); LV.bloodied(C, R, 'f', { t0: 0.42, seed: 9 }); }); { const s0 = R.J('upperarm_n'); T.inside(C, T.PL([[400, s0[1] + 62], [900, s0[1] + 62], [900, 612], [400, 612]]), () => R.top(['upperarm_n'])); } K.lit(C, () => R.top(['forearm_n', 'hand_n']), { dx: 0, dy: 0 }); LV.bloodied(C, R, 'n', { t0: 0.4, seed: 4 });
  // what runs off them
  const w0 = R.bbox('hand_n'), w1 = R.bbox('hand_f'); T.run(C, [[w0[0] + 26, w0[3] - 9], [w0[0] + 27, w0[3] + 12], [w0[0] + 25, w0[3] + 34]], 4.6); T.run(C, [[w0[0] + 46, w0[3] - 12], [w0[0] + 45, w0[3] + 6]], 4, 5); for (const [x, y, r] of [[w0[0] + 25, w0[3] + 56, 4.6], [w0[0] + 45, w0[3] + 30, 4]]) T.bead(C, [x, y], r, { long: 1.5 });
  // the blade across both rims
  { const g = [974, 540], a = U.ang(g, [774, 414]); C.raw(`<path d="M${g[0] - 40},${g[1] + 4}L786,434" stroke="#140406" stroke-width="13" opacity="0.5" filter="url(#soft)"/>`); const B = U.rapier(C, g, a, 262, { k: 1.8 }); T.smear(C, B.at, 0.2, 1, 1.8); }
  return C.svg();
};

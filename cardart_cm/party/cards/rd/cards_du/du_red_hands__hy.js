'use strict';
// Gore (helper G, 2026-12-22). A farm's well yard at evening, nobody else in it. He bends over the stone trough to wash -> his arms are red to the elbow and run -> all the water has gone red, his own face hanging in it -> the blade lies across the trough, not yet clean.
// Anchor: the red forearms over the red water. Layers: yard, well -> him -> trough, water, his reflection -> his arms, dyed -> runs, drops, rings -> blade -> near wall.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), D9 = require('../parts_du9'), X = require('../parts_x1'), T = require('../parts_du7'), LV = require('../parts_lvd'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('du_red_hands', { land: [600, 440] }), rim = '#ffcf9a'; T.wellYard(C); T.wellHead(C, 196, 424, 0.98);
  const o = { at: [436, 556], scale: 1.42, rot: 2, hide: ['rapier', 'dagger', 'hand_n'] }, n = [712, 372], ff = [716, 312], R = U.fit(C, 'duelist', { torso: 15, head: 20, cape: 4, sash: 0 }, o, { n, f: ff }); K.lit(C, () => R.draw(), { dx: 6, dy: 5, rim });
  const tr = T.stoneTrough(C, 262, 978, 196, 1046, 418, 536, 20); tr.back();
  const hb = R.bbox('head'), hx = (hb[0] + hb[2]) / 2, hy0 = (hb[1] + hb[3]) / 2;
  const lines = l => { for (const [u, v, w] of l) { const p = tr.W(u, v); X.line(C, [[p[0] - w, p[1]], [p[0], p[1] - 2.5], [p[0] + w, p[1]]], 3, '#ff8a6c', 0.55); } };
  tr.clip(() => { C.raw(`<ellipse cx="${f(hx)}" cy="486" rx="104" ry="44" fill="#3c0607" opacity="0.5" filter="url(#soft)"/><g opacity="0.64" transform="translate(${f(hx)},486) scale(1,-0.56) translate(${f(-hx)},${f(-hy0)})">`); R.top(['head']); C.raw('</g>'); C.raw(`<rect x="200" y="420" width="800" height="120" fill="#b01c12" opacity="0.28"/>`); lines([[0.16, 0.3, 40], [0.1, 0.8, 50], [0.34, 0.3, 50], [0.44, 0.52, 44], [0.36, 0.84, 56], [0.84, 0.3, 60], [0.9, 0.7, 40], [0.62, 0.9, 60]]);
    for (const [p, w] of [[[738, 492], 56], [[716, 470], 26]]) for (const z of [1, 0.55]) C.raw(`<ellipse cx="${p[0]}" cy="${p[1]}" rx="${w * z}" ry="${w * z * 0.2}" fill="none" stroke="#ff9a80" stroke-width="3" opacity="0.8"/>`); });
  tr.front();
  // two hands over the water: the far one a wet fist, the near one hanging open, the fingers spread, all of it running off the tips
  const red = '#a3221a', under = ['torso', 'head', 'upperarm_n', 'forearm_n'];
  D9.under(C, R, under, () => { K.lit(C, () => R.top(['upperarm_f', 'forearm_f', 'hand_f']), { dx: 3, dy: 3, rim }); LV.bloodied(C, R, 'f', { t0: 0.4, seed: 9 }); });
  const w = R.J('hand_n'), e = R.J('forearm_n'), an = Math.atan2(w[1] - e[1], w[0] - e[0]) / U.D2 + 36, u = [Math.cos(an * U.D2), Math.sin(an * U.D2)]; LV.openGlove(C, [w[0] - u[0] * 10, w[1] - u[1] * 10], an, 1.9, { skin: red, spread: 0.55, curl: 0.2, rim, dx: 3, dy: 3 });
  R.tipsLD = [[88, 40], [100, 12], [66, 46]].map(([x, y]) => [w[0] + u[0] * x - u[1] * y, w[1] + u[1] * x + u[0] * y]);
  K.lit(C, () => R.top(['upperarm_n', 'forearm_n']), { dx: 0, dy: 0 }); LV.bloodied(C, R, 'n', { t0: 0.45, seed: 4, bones: ['forearm_n'] }); U.LOG('red w ' + w.map(Math.round) + ' e ' + e.map(Math.round) + ' an ' + Math.round(an) + ' f ' + R.J('hand_f').map(Math.round));
  // the blade laid down along the near rim, flat, its hilt seen as flat as the stone it lies on
  C.raw('<path d="M690,536L1010,538" stroke="#140406" stroke-width="12" opacity="0.55" filter="url(#soft)"/><g transform="translate(0,526) scale(1,0.62) translate(0,-526)">'); { const B = U.rapier(C, [946, 526], 180.5, 262, { k: 1.7 }); T.smear(C, B.at, 0.2, 1, 1.7); } C.raw('</g>');
  // what runs off the fingertips, and off the fist beside them
  { const tips = R.tipsLD; for (const [i, l] of [[0, 30], [1, 52], [2, 22]]) { const q = tips[i]; LV.trickle(C, [q, [q[0] + 1, q[1] + l * 0.4], [q[0] - 0.5, q[1] + l * 0.7], [q[0], q[1] + l]], 3.4, { col: '#a01c12', lite: '#ff9a80' }); } const h = R.bbox('hand_f'); LV.trickle(C, [[h[0] + 30, h[3] - 8], [h[0] + 31, h[3] + 6], [h[0] + 30, h[3] + 20]], 3.2, { col: '#a01c12', lite: '#ff9a80' }); T.bead(C, [tips[1][0], tips[1][1] + 72], 4.4, { long: 1.5 }); T.bead(C, [tips[0][0], tips[0][1] + 48], 3.8, { long: 1.5 }); }
  return C.svg();
};

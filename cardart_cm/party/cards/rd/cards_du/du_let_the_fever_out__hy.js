'use strict';
// Let the Fever Out, "Purge" (repair 2026-12-21). A stable yard at first light. The duelist has poured an emetic into the Alchemist; one boot up on the trough, he holds
// him by the collar over it -> the man heaves up a black-green gush into the stone; the emptied cup hangs from the duelist's other hand. Anchor: the Alchemist's mouth.
// Layers: yard -> him -> trough back -> gush -> Alchemist -> trough front -> his fist on the collar, the sick man's hands on the rim -> cup.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('du_let_the_fever_out', { land: [560, 230] }), lit = '#ffecc4'; U.stableYard(C);
  const o2 = { at: [824, 412], scale: 1.1, mirror: true, hide: ['flask', 'apron', 'still', 'hose', 'pipe'] }, R = U.fit(C, 'alchemist', { torso: 54, head: 20 }, o2, { n: [700, 452], f: [628, 446], feet: { n: [806, 560], f: [948, 562] } }), m = R.mouth(), col = R.J('head');
  const o1 = { at: [476, 346], scale: 1, hide: ['rapier', 'dagger'] }, H = U.fit(C, 'duelist', { torso: 16, head: 14, cape: -4 }, o1, { n: [col[0] + 26, col[1] - 20], f: [372, 196], feet: { n: [588, 446], f: [386, 566] } });
  U.LOG('mouth ' + m.map(Math.round) + ' collar ' + col.map(Math.round));
  U.feetShadow(C, [404], 600); K.lit(C, () => H.draw(), { dx: 6, dy: 4, rim: lit });
  const T = U.trough(C, 366, 742, 470, 586, { fill: '#141a08' }); T.back(); U.feetShadow(C, [800, 950], 604);
  const b = { body: '#36421a', lite: '#b4c860', deep: '#0c1004' }, e = [m[0] - 44, 446]; K.lit(C, () => R.draw(), { dx: -6, dy: 4, rim: lit });
  const x0 = m[0] - 2, y0 = m[1] + 2, lx = x0 - 104, ly = 455; A.slopSheet(C, [[x0 + 2, y0], [x0 - 42, y0 + 2], [x0 - 84, y0 + 44], [lx, y0 + 104], [lx - 2, ly + 4]], [8, 17, 23, 20, 27, 36], [], Object.assign({ seed: 8, tongues: 5, len: 0.35 }, b));
  A.gobs(C, [[x0 - 74, y0 - 12, 6, 3.4, 1.6], [x0 - 104, y0 + 6, 9, 2.6, 1.5], [x0 - 132, y0 + 40, 6, 2.1, 1.4], [x0 - 146, y0 + 78, 8, 1.8, 1.5], [x0 - 120, y0 + 14, 3.6, 2.4], [x0 - 40, y0 + 62, 6, 1.7, 1.7], [x0 - 52, y0 + 104, 8, 1.6, 1.6], [x0 - 34, y0 + 128, 4, 1.6, 1.6], [lx - 62, ly - 26, 7, -2.3], [lx + 58, ly - 24, 7, -0.9], [lx - 86, ly - 8, 5, -2.7], [lx + 82, ly - 10, 4.4, -0.6]], b);
  C.raw(`<path d="${smooth([[lx - 74, ly + 6], [lx - 50, ly - 12], [lx - 36, ly - 2], [lx - 14, ly - 14], [lx + 6, ly - 3], [lx + 34, ly - 13], [lx + 48, ly - 2], [lx + 76, ly + 6], [lx + 30, ly + 13], [lx - 34, ly + 13]], true, 0.6)}" fill="${b.body}" stroke="${b.deep}" stroke-width="3"/><path d="M${lx - 50},${ly + 2}q20,-6 34,1M${lx + 14},${ly + 2}q16,-5 34,1" stroke="${b.lite}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.8"/>`); T.front();
  A.runTo(C, [[m[0] + 10, m[1] + 8], [m[0] + 12, m[1] + 34], [m[0] + 11, m[1] + 52]], 5, 3, { col: b.body, rim: b.deep, lite: b.lite }); U.runs(C, [[446, 474, 38, 6], [474, 474, 72, 7]], { col: b.body, rim: b.deep, lite: b.lite });
  R.top(['forearm_f', 'hand_f', 'forearm_n', 'hand_n']); H.top(['forearm_n', 'hand_n']);
  // the emptied cup: a pewter beaker hung mouth down from his fingers, its last drops falling
  const fs = H.fist('f'), c = [fs[0] - 30, fs[1] + 34]; A.lathe(C, [c[0], c[1] + 56], [[0, 32], [10, 30], [70, 24], [84, 25]], { e: 0.24, col: '#9aa09a', dark: '#24282a', lite: '#ffffff', w: 4, lx: 1 }); C.raw(`<ellipse cx="${c[0]}" cy="${c[1] + 56}" rx="27" ry="6" fill="#1c220c"/>`); A.gobs(C, [[c[0] + 4, c[1] + 78, 6, 1.57, 1.6], [c[0] + 1, c[1] + 108, 4.4, 1.57, 1.5], [c[0] + 5, c[1] + 142, 3, 1.57, 1.5]], b); H.top(['hand_f']);
  return C.svg();
};

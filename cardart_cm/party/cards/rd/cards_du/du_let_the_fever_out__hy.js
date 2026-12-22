'use strict';
// Let the Fever Out, "Purge" (repair 2, 2026-12-21). A stable yard at first light. The Alchemist hangs over a stone trough, both hands on its rim, and heaves up a
// black-green gush; the duelist stands behind him, a step off, one hand on his back, the emptied cup in the other. Daylight between the two. Anchor: the sick man's mouth.
// Layers: yard, light -> duelist -> trough back -> gush -> Alchemist -> trough front -> hands -> cup.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('du_let_the_fever_out', { land: [560, 230] }), lit = '#ffecc4'; U.stableYard(C); PV.halo(C, [780, 340], 200, 0.7, '#fff0cc');
  const o2 = { at: [640, 412], scale: 1.1, mirror: true, hide: ['flask', 'apron', 'still', 'hose', 'pipe'] }, R = U.fit(C, 'alchemist', { torso: 54, head: 20 }, o2, { n: [516, 452], f: [444, 446], feet: { n: [622, 560], f: [730, 562] } }), m = R.mouth(), b = { body: '#3a4a1c', lite: '#b4c860', deep: '#0c1004' };
  const o1 = { at: [858, 346], scale: 1, mirror: true, hide: ['rapier', 'dagger'] }, H = U.fit(C, 'duelist', { torso: 16, head: 8, cape: -8 }, o1, { n: [644, 272], f: [968, 254], feet: { n: [812, 566], f: [936, 568] } }); U.feetShadow(C, [800, 936], 602); K.lit(C, () => H.draw(), { dx: 6, dy: 4, rim: lit });
  const T = U.trough(C, 176, 560, 470, 586, { fill: '#141a08' }); T.back(); U.feetShadow(C, [616, 730], 604); K.lit(C, () => R.draw(), { dx: -6, dy: 4, rim: lit });
  const x0 = m[0] - 2, y0 = m[1] + 2, lx = x0 - 112, ly = 455; U.gush(C, [[x0 + 2, y0], [x0 - 34, y0 - 2], [x0 - 78, y0 + 30], [lx + 4, y0 + 96], [lx - 4, ly + 4]], [2.5, 6, 12, 17, 22, 26, 34], Object.assign({ seed: 6 }, b));
  C.raw(`<path d="${smooth([[lx - 82, ly + 7], [lx - 52, ly - 9], [lx - 34, ly - 1], [lx - 12, ly - 12], [lx + 8, ly - 2], [lx + 36, ly - 11], [lx + 52, ly - 1], [lx + 86, ly + 7], [lx + 34, ly + 14], [lx - 36, ly + 14]], true, 0.6)}" fill="${b.body}"/><path d="M${lx - 56},${ly + 3}q22,-6 38,1M${lx + 14},${ly + 2}q18,-5 38,1" stroke="${b.lite}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.8"/>`); { const r = PV.rng11(4); let d = ''; for (let i = 0; i < 26; i++) { const a = -Math.PI * r(), k = 30 + r() * 74, z = 1.6 + r() * 4.6; d += `<ellipse cx="${f(lx + Math.cos(a) * k * 1.2)}" cy="${f(ly - 6 + Math.sin(a) * k * 0.7)}" rx="${f(z)}" ry="${f(z * 1.3)}" fill="${r() < 0.25 ? b.lite : b.body}"/>`; } C.raw(d); }
  T.front(); U.runs(C, [[lx - 26, 474, 38, 5], [lx + 6, 474, 72, 6]], { col: b.body, rim: b.deep, lite: b.lite }); R.top(['forearm_f', 'hand_f', 'forearm_n', 'hand_n']); H.top(['forearm_n', 'hand_n']);
  const fs = H.fist('f'), c = [fs[0] + 24, fs[1] + 34]; A.lathe(C, [c[0], c[1] + 56], [[0, 32], [10, 30], [70, 24], [84, 25]], { e: 0.24, col: '#9aa09a', dark: '#24282a', lite: '#ffffff', w: 4, lx: 1 }); C.raw(`<ellipse cx="${c[0]}" cy="${c[1] + 56}" rx="27" ry="6" fill="#1c220c"/>`); A.gobs(C, [[c[0] + 4, c[1] + 78, 5, 1.57, 1.6], [c[0] + 1, c[1] + 108, 4, 1.57, 1.5]], b); H.top(['hand_f']);
  return C.svg();
};

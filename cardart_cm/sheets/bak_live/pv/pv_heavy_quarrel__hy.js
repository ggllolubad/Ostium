'use strict';
// Heavy Quarrel (repair 2026-12-21). In a ruined nave a foe has put a pillar between itself and him -> down on one knee behind
// a fallen block he has loosed a quarrel as thick as a wrist -> it has gone through the pillar as if it were a door: the drum
// burst on the far side, cracked from joint to joint, lumps of it in the air -> and its square iron head is in the foe.
// 3D: he is at the left, 8 m off; the pillar half way, 1 m through; the foe a pace behind it. Moonlight from the windows.
// Drawn facing right, then the whole card is flipped.
// Layers: sky, far wall, floor -> foe -> quarrel's head -> pillar, hole, cracks -> quarrel's tail -> lumps, dust -> him -> block.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_heavy_quarrel', { land: [420, 300] }), s = 0.86, r = A.rng11(31), D = (q, z = true) => 'M' + q.map(p => p.map(f).join(',')).join('L') + (z ? 'Z' : ''), lit = '#d4e0e4';
  A.nave(C, { win: [[130, 150], [400, 150], [1010, 150]], moon: [372, 176] });
  const o = { at: [190, 456], scale: s, rot: 0, free: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige] }, base = { torso: 4 }, R0 = A.hero(C, base, o), hj = R0.J('head'), Q = A.aim(C, base, o, { butt: [hj[0] + 14 * s, hj[1] - 20 * s], deg: 6, fa: [-160, 40, 6], bend: [-150, 5], wrist: [-150, 150] }), b3 = { s, state: 'loosed', cant: 42, span: 1.35 }, m0 = A.bow3(C, Q.B, b3).muzzle, u = Q.B.dir, n = [-u[1], u[0]], P1 = (a, b = 0) => [m0[0] + u[0] * a + n[0] * b, m0[1] + u[1] * a + n[1] * b];
  const cx = 716, cw = 78, hy0 = P1((cx - m0[0]) / u[0])[1], wB = 29, L = 312;
  // the foe behind the pillar, struck through it
  const F = { spine: [[888, 596], [880, 480], [900, 374], [954, 288], [948, 224]], k: 0.84, face: -1, head: 12, L: [560, 120], lit, col0: '#08090a', seed: 8, eyes: 'wide', glow: 0.34, wind: 0.1, far: { el: [870, 214], wr: [842, 130], hand: 'open', flip: true }, near: { el: [1010, 412], wr: [1052, 326], hand: 'open' } }, M = A.cloakAt(C, F), t = A.crossings(M.outline, m0, u)[0], tip = P1(t + 44), en = P1(t + 14);
  A.cloak(C, F); A.pierce(C, en, u, 1.35, { runs: [[3, 104], [-9, 48], [14, 62]], lit });
  A.bolt(C, tip, u, L, { w: wB, head: 'heavy', keep: [30, 200], vane: '#e8dcb8' });
  // the pillar: drums of stone, round, lit from the left, on a moulded base
  { const id = 'pl' + C.id_(); C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${cx - cw}" y1="0" x2="${cx + cw}" y2="0"><stop offset="0" stop-color="#5c6468"/><stop offset="0.22" stop-color="#a6b0b2"/><stop offset="0.55" stop-color="#5e666a"/><stop offset="1" stop-color="#1c2022"/></linearGradient>`);
    C.raw(`<ellipse cx="${cx + 40}" cy="586" rx="170" ry="16" fill="#000" opacity="0.6" filter="url(#soft)"/><path d="M${cx - cw},-20V548H${cx + cw}V-20Z" fill="url(#${id})" stroke="${INK}" stroke-width="6"/>`);
    for (const [y, e, h] of [[528, 14, 22], [550, 26, 34]]) C.raw(`<path d="M${cx - cw - e},${y}Q${cx},${y + 16} ${cx + cw + e},${y}V${y + h}Q${cx},${y + h + 16} ${cx - cw - e},${y + h}Z" fill="url(#${id})" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M${cx - cw - e + 4},${y + 3}Q${cx},${y + 19} ${cx + cw + e - 6},${y + 3}" stroke="${lit}" stroke-width="2.6" fill="none" opacity="0.6"/>`);
    for (const y of [62, 172, 404, 500]) C.raw(`<path d="M${cx - cw},${y}Q${cx},${y + 17} ${cx + cw},${y}" stroke="#0c0e10" stroke-width="5" fill="none"/><path d="M${cx - cw + 3},${y + 5}Q${cx},${y + 22} ${cx + 10},${y + 13}" stroke="${lit}" stroke-width="2" fill="none" opacity="0.45"/>`);
    for (let i = 0; i < 34; i++) { const x = cx - cw + 8 + r() * (2 * cw - 20), y = r() * 520; C.raw(`<path d="M${f(x)},${f(y)}l${f(3 + r() * 9)},${f(-2 + r() * 4)}l${f(r() * 5)},${f(3 + r() * 6)}" stroke="#15181a" stroke-width="2.2" fill="none" opacity="0.5"/>`); } }
  // the wound in it: a dished crater round the shaft on this side, and the whole far flank of the drum gone
  const H = [cx - 22, hy0], burst = [[cx + cw + 12, hy0 - 104], [cx + 58, hy0 - 86], [cx + 50, hy0 - 56], [cx + 22, hy0 - 44], [cx + 14, hy0 - 16], [cx + 24, hy0 + 14], [cx + 12, hy0 + 34], [cx + 36, hy0 + 52], [cx + 44, hy0 + 80], [cx + 64, hy0 + 92], [cx + cw + 12, hy0 + 112]];
  { const id = 'cb' + C.id_(); C.def(`<clipPath id="${id}"><path d="M${cx - cw + 3},0H${cx + cw + 3}V560H${cx - cw + 3}Z"/></clipPath>`); C.raw(`<g clip-path="url(#${id})"><path d="${D(burst)}" fill="#0a0b0d"/><path d="${D(burst.slice(0, 11), false)}" stroke="#c8d2d6" stroke-width="9" fill="none" stroke-linejoin="round" opacity="0.55" transform="translate(-5,0)"/><path d="${D(burst, false)}" stroke="${INK}" stroke-width="4" fill="none"/>`);
    const crk = (q, w) => C.raw(`<path d="${D(q, false)}" stroke="#08090a" stroke-width="${w}" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${D(q, false)}" stroke="${lit}" stroke-width="1.8" fill="none" opacity="0.5" transform="translate(-3,-1)"/>`);
    crk([H, [H[0] - 14, H[1] - 44], [H[0] + 6, H[1] - 74], [H[0] - 10, H[1] - 122], [H[0] - 2, H[1] - 168]], 6); crk([[H[0] + 6, H[1] - 74], [H[0] + 30, H[1] - 96], [H[0] + 44, H[1] - 140]], 3.6); crk([H, [H[0] - 26, H[1] + 40], [H[0] - 8, H[1] + 78], [H[0] - 26, H[1] + 124], [H[0] - 14, H[1] + 180]], 6); crk([[H[0] - 8, H[1] + 78], [H[0] + 26, H[1] + 106], [H[0] + 34, H[1] + 150]], 3.6); crk([H, [H[0] - 34, H[1] - 20], [H[0] - 60, H[1] - 14]], 3.4); crk([H, [H[0] - 36, H[1] + 22], [H[0] - 58, H[1] + 34]], 3.4);
    const cr = Array.from({ length: 13 }, (_, i) => { const a = i / 13 * 6.283, k = 0.8 + r() * 0.45; return [H[0] + Math.cos(a) * 30 * k, H[1] + Math.sin(a) * 40 * k]; }); C.raw(`<path d="${D(cr)}" fill="#8e989c" stroke="${INK}" stroke-width="3"/><path d="${D(cr.map(p => [H[0] + 3 + (p[0] - H[0]) * 0.72, H[1] + (p[1] - H[1]) * 0.66]))}" fill="#0a0b0d"/></g>`); }
  // the shaft again across the broken flank, then its tail standing out toward him
  const dT = (tip[0] - H[0]) / u[0], ex = (tip[0] - (cx + 16)) / u[0]; A.bolt(C, tip, u, L, { w: wB, head: 'heavy', keep: [(tip[0] - (cx + cw + 6)) / u[0], ex], vane: '#e8dcb8' }); A.bolt(C, tip, u, L, { w: wB, head: 'heavy', keep: [dT + 2, L + 14], vane: '#e8dcb8' });
  const tl = L - (t + 44); A.streak(C, P1(6), P1(t + 44 - L), 34, { lines: 5, col: '#eef2ea' });
  // lumps of the drum in the air, each a block with a lit face and a dark one, and stone dust
  for (let i = 0; i < 40; i++) { const a = r() * 6.283, d = Math.pow(r(), 0.6) * 100; C.raw(`<ellipse cx="${f(cx + 76 + Math.cos(a) * d * 0.9)}" cy="${f(hy0 + Math.sin(a) * d * 1.25)}" rx="${f(16 + r() * 22)}" ry="${f(12 + r() * 16)}" fill="#b8c2c4" opacity="0.055" filter="url(#soft)"/>`); }
  for (const [dx, dy, k, a] of [[100, -104, 17, 20], [96, -150, 12, 70], [104, 78, 23, 130], [136, 116, 16, 10], [84, 150, 18, 60], [70, -152, 12, 100], [150, 66, 9, 80], [-92, -62, 12, 30], [-104, 58, 13, 100], [-70, 92, 9, 0], [112, 172, 11, 45], [-128, -30, 7, 10]]) { const p = [cx + dx, hy0 + dy], c = Math.cos(a / 57.3), e = Math.sin(a / 57.3), q = z => z.map(([x, y]) => [p[0] + (x * c - y * e) * k, p[1] + (x * e + y * c) * k]); const j = () => (r() - 0.5) * 0.5, V = [[-1.2 + j(), -0.3], [-0.5, -0.7 + j()], [0.6 + j(), -0.8], [1.2, 0.1 + j()], [0.6 + j(), 0.75], [-0.4, 0.7 + j()], [-1.1, 0.4]]; C.cel(D(q(V)), '#6a7276', { w: 3, tone: 0.3, hatch: 0, rough: false }); C.raw(`<path d="${D(q([V[0], V[1], V[2], [0.35, -0.3], [-0.7, 0.05]]))}" fill="#c0cace" opacity="0.8"/><path d="${D(q([[0.35, -0.3], V[4]]), false)}" stroke="#14181a" stroke-width="1.6"/>`); }
  for (let i = 0; i < 60; i++) { const a = r() * 6.283, d = 30 + r() * 170; C.raw(`<circle cx="${f(cx + 40 + Math.cos(a) * d)}" cy="${f(hy0 + Math.sin(a) * d)}" r="${f(1 + r() * 3)}" fill="${r() < 0.6 ? '#d8e0e2' : '#4a5054'}" opacity="0.8"/>`); }
  A.bowman(C, Q, o, b3);
  // the fallen block he kneels behind
  A.slabWall(C, [[-20, 474], [366, 482]], 660, 9, { cope: 20, lip: 20, col: [96, 104, 108], lit, bh: 70 });
  A.log('pv_heavy_quarrel', `d ${Q.d.toFixed(1)} df ${Q.df.toFixed(1)} hy0 ${hy0.toFixed(0)} t ${t.toFixed(0)} m ${m0.map(Math.round)} tail ${P1(t + 44 - L).map(Math.round)}`);
  A.flipCard(C); return C.svg();
};

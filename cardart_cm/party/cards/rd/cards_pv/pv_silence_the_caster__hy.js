'use strict';
// Silence the Caster (pv-b, 2026-12-22). Under a vault, by the violet light of its own spell. The foe has the spell half made between its two hands -> he has walked straight up to it and slapped his sealed writ across its mouth -> with no word to feed it the ring breaks, drops in bits and goes up in smoke.
// He holds the paper, not the foe: no bridle, no lock. Anchor: the seal on its mouth. Layers: crypt -> him -> foe, arms -> writ -> arm, fist -> spell.
const K = require('../r2kit'), P9 = require('../parts_pvz'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_silence_the_caster', { land: [560, 420] }), sp = [652, 500], lit = '#d8b8ff';
  PV.crypt(C, { L: [600, 360], R: 760, far: [60, 330, 600, 870, 1140], lit: '#a07cd8', stone: '#2a2834', dark: '#08070c', fy: 520 }); PV.halo(C, [600, 400], 460, 0.85, '#9a78d0');
  const M = Y.foe(C, [[386, 750], [390, 620], [406, 516], [416, 416], [412, 366]], 1.12, 1, { L: sp, lit, eyes: 'wide', seed: 14, head: -6, glow: 0.14, rimW: 4.4, alw: 4 }), H = M.H;
  const g = H(82, -16), R = Z.him(C, { torso: 24, head: 0 }, { at: [862, 520], scale: 1.06, mirror: true }, { f: g, n: [850, 440] }, { lit, dx: -5 }); R.put(); PV.log('stc', JSON.stringify(g));
  M.arm([392, 480], [432, 640], [548, 586], 'open'); C.raw('<path d="M404,440L470,470L476,540L456,598L400,620ZM462,408L508,416L516,452L470,470Z" fill="#0b0908"/>'); X.line(C, [[510, 414], [516, 432], [517, 454]], 3.6, '#b894b4', 0.8); M.arm([424, 440], [462, 512], [554, 458], 'open', true);
  // the writ across its mouth
  { const q = [[-14, -44], [22, -48], [58, -46], [88, -38], [90, 0], [86, 34], [50, 44], [14, 42], [-14, 34], [-18, -6]].map(e => H(...e)); X.body(C, smooth(q, true, 0.3), { col: '#ecd8a8', dark: '#6a5028', lite: '#ffffff', w: 5.5, r: 9 }); Z.script(C, (u, v) => H(-10 + u * 92, -42 + v * 80), { rows: 5, u0: 0.04, u1: 0.96, v0: 0.04, v1: 0.98, h: 0.055, w: 2.2, step: 0.03, seed: 4 }); const c = H(30, 4), bl = Array.from({ length: 12 }, (_, i) => { const t = i / 12 * 6.283, w = 23 + (i * 7 % 5); return [c[0] + Math.cos(t) * w, c[1] + Math.sin(t) * w]; }); X.body(C, smooth(bl, true, 0.9), { col: '#b02c1c', dark: '#4a0a06', lite: '#ffb09a', w: 5, r: 7 }); C.raw(`<circle cx="${f(c[0])}" cy="${f(c[1])}" r="12" fill="none" stroke="#5a100a" stroke-width="4"/><circle cx="${f(c[0])}" cy="${f(c[1])}" r="4" fill="#5a100a"/>`); }
  P9.bare(C, () => R.over(['forearm_f', 'hand_f'])); Z.deadSpell(C, sp, 44, { up: 110 });
  return C.svg();
};

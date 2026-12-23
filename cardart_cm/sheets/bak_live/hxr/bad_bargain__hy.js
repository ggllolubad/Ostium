'use strict';
// Bad Bargain (hx-b1 2026-12-22). A crossroads inn at night. Leaning in over the table she brings the notched tally of their bargain down across the foe's hood two-handed -> it cracks through and flies in half, her own thumb-blood on it ->
// the foe drops over its cups -> and on the wall behind her the creditor's shadow already holds out a hand. Anchor: the crack. Layers: inn, shadow -> foe -> her -> table, cups -> tally halves -> fists -> splinters.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), H2 = require('../parts_hx2'), X = require('../parts_x1'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bad_bargain', { land: [420, 250] }), L = [760, 300], lit = '#ffcc90', br = [388, 226], fN = [700, 152], fF = [622, 174]; X.innRoom(C); X.payShade(C, [1096, 620], 0.98, { face: -1, op: 0.75 });
  const M = PV.cloak(C, { spine: [[220, 740], [226, 640], [244, 530], [282, 440], [332, 384]], k: 1.1, face: 1, head: 16, L, lit, eyes: 'shut', seed: 5, glow: 0.14 });
  const o = { at: [820, 492], scale: 1.24, mirror: true, hide: ['pin', 'poppet'] }, R = U.fit(C, 'hexweaver', { torso: 26, head: 4 }, o, { n: fN, f: fF, flip: 'n' }); K.lit(C, () => R.draw(), { dx: -6, dy: 3, rim: '#ffd8a0' });
  X.tableTop(C, 500, 600); PV.sleeve(C, [250, 470], [330, 560], [440, 528], 1.04, { col: M.col, rim: M.rim, op: 0.9, hand: 'open', drop: 4, lw: 3 });
  // a cup gone over, its wine across the boards; a purse
  C.raw(`<path d="${smooth([[586, 540], [640, 530], [720, 540], [748, 556], [690, 570], [620, 566], [560, 558]], true)}" fill="#6a1a18" stroke="#1c0505" stroke-width="3"/>`); X.line(C, [[610, 540], [660, 537], [706, 545]], 3, '#ff9a80', 0.7); C.g('translate(560,534) rotate(78)', C2 => A.lathe(C2, [0, 0], [[0, 22], [6, 20], [14, 8], [30, 8], [40, 22], [70, 27], [84, 26]], { e: 0.3, top: 'open', inside: '#1a0a08', col: '#8a9298', dark: '#1a1e22', lite: '#ffffff', w: 4 }));
  // the tally: long, deep-notched, breaking on the hood
  X.tallyStick(C, br, [752, 138], 38, { seed: 5, sd: -1, blood: 0.36 }); X.tallyStick(C, [360, 208], [176, 116], 38, { seed: 9, sd: 1 }); R.top(['forearm_f', 'hand_f']); R.top(['forearm_n', 'hand_n']);
  PV.halo(C, [br[0] - 10, br[1] - 8], 90, 0.5, '#ffe8b8'); const r = PV.rng11(6); for (let i = 0; i < 18; i++) { const a = (-170 + 160 * (i + r()) / 18) * U.D2, q = 30 + r() * 90, l = 12 + r() * 22, t = a + (r() - 0.5) * 0.9, x = br[0] - 12 + Math.cos(a) * q, y = br[1] - 10 + Math.sin(a) * q; C.raw(`<path d="M${f(x)},${f(y)}L${f(x + Math.cos(t) * l - Math.sin(t) * 3)},${f(y + Math.sin(t) * l + Math.cos(t) * 3)}L${f(x + Math.cos(t) * l * 0.6 + Math.sin(t) * 3)},${f(y + Math.sin(t) * l * 0.6 - Math.cos(t) * 3)}Z" fill="#fbe8b4" stroke="#1c0f08" stroke-width="1.8"/>`); }
  return C.svg();
};

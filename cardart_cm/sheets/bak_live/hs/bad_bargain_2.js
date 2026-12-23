'use strict';
// Bad Bargain (hx-b1 2026-12-22). A crossroads inn at night. Leaning in over the table she brings the notched tally of their bargain down across the foe's hood two-handed -> it cracks through and flies in half, her own thumb-blood on it ->
// the foe drops over its cups -> and behind her the other party to the bargain has already taken her purse. Anchor: the crack. Layers: inn, creditor -> foe -> her -> table, cups -> tally halves -> fists -> splinters.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), H2 = require('../parts_hx2'), X = require('../parts_x1'), HR = require('../parts_hxr'), HS = require('../parts_hxs'), H7 = require('../parts_hx7'), HU = require('../parts_hxu'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bad_bargain', { land: [420, 250] }), L = [760, 300], lit = '#ffcc90', br = [388, 226], fN = [736, 104], fF = [632, 168]; X.innRoom(C); const GO = 'translate(-104,0)'; 
  // the other party to the bargain, across the room by the far wall: her purse hangs by its string from his fist
  const P2 = PV.cloak(C, { spine: [[1046, 640], [1048, 540], [1044, 456], [1036, 392], [1022, 348]], k: 0.64, face: -1, head: 4, L, lit, eyes: 'open', seed: 9, glow: 0.2 }), s2 = { col: P2.col, rim: P2.rim, op: 0.9, drop: 0, lw: 3 }, pf = [908, 286]; 
  PV.sleeve(C, [1004, 402], [972, 392], [pf[0] + 11, pf[1] + 15], 0.64, { ...s2, hand: null }); H7.purse2(C, [pf[0] - 8, pf[1] + 50], 62, 4, { cut: [0.12, -0.72] }); PV.gripFist(C, pf, [0.1, -1], 0.62, { rim: '#ffcc90', op: 0.9 });
  C.raw(`<g transform="${GO}">`);
  const M = PV.cloak(C, { spine: [[220, 740], [226, 640], [244, 530], [282, 440], [332, 384]], k: 1.1, face: 1, head: 16, L, lit, eyes: 'shut', seed: 5, glow: 0.14 });
  const o = { at: [820, 492], scale: 1.24, mirror: true, hide: ['pin', 'poppet', 'hand_f'] }, R = U.fit(C, 'hexweaver', { torso: 26, head: 4 }, o, { n: fN, f: fF, flip: 'n' }); K.lit(C, () => R.draw(), { dx: -6, dy: 3, rim: '#ffd8a0', solid: 1 });
  C.raw('</g>'); X.tableTop(C, 500, 600); C.raw(`<g transform="${GO}">`); PV.sleeve(C, [250, 470], [330, 560], [440, 528], 1.04, { col: M.col, rim: M.rim, op: 0.9, hand: 'open', drop: 4, lw: 3 });
  // a cup gone over, its wine across the boards; a purse
  C.raw(`<path d="${smooth([[586, 540], [640, 530], [720, 540], [748, 556], [690, 570], [620, 566], [560, 558]], true)}" fill="#6a1a18" stroke="#1c0505" stroke-width="3"/>`); X.line(C, [[610, 540], [660, 537], [706, 545]], 3, '#ff9a80', 0.7); C.g('translate(560,534) rotate(78)', C2 => A.lathe(C2, [0, 0], [[0, 22], [6, 20], [14, 8], [30, 8], [40, 22], [70, 27], [84, 26]], { e: 0.3, top: 'open', inside: '#1a0a08', col: '#8a9298', dark: '#1a1e22', lite: '#ffffff', w: 4 }));
  // the tally: long, deep-notched, breaking on the hood
  HS.tally(C, [br[0] + 14, br[1] - 4], [800, 78], 34, [[62, 8], [92, 3.4], [106, 3.4], [121, 3.4], [184, 8], [206, 8], [294, 3.4], [309, 3.4]], { seed: 5, up: 1 }); HS.tally(C, [350, 200], [170, 96], 34, [[52, 3.4], [66, 3.4], [80, 3.4], [128, 8]], { seed: 9, up: -1 }); require('../parts_hxu').farFist(C, R, 1.24, { m: -1 }); HR.wraps(C, R.J('hand_f'), U.ang(R.J('forearm_f'), R.J('hand_f')), 17); R.top(['forearm_n', 'hand_n']);
  HR.wetWound(C, [br[0] - 2, br[1] + 26], 34, 9, { a: -14, runs: [[-0.55, 52, 5], [0.1, 84, 6.4], [0.62, 30, 4.4]], drops: 7, to: -100, seed: 6 });
  PV.halo(C, [br[0] - 10, br[1] - 8], 90, 0.5, '#ffe8b8'); const r = PV.rng11(6); for (let i = 0; i < 18; i++) { const a = (-170 + 160 * (i + r()) / 18) * U.D2, q = 30 + r() * 90, l = 12 + r() * 22, t = a + (r() - 0.5) * 0.9, x = br[0] - 12 + Math.cos(a) * q, y = br[1] - 10 + Math.sin(a) * q; C.raw(`<path d="M${f(x)},${f(y)}L${f(x + Math.cos(t) * l - Math.sin(t) * 3)},${f(y + Math.sin(t) * l + Math.cos(t) * 3)}L${f(x + Math.cos(t) * l * 0.6 + Math.sin(t) * 3)},${f(y + Math.sin(t) * l * 0.6 - Math.cos(t) * 3)}Z" fill="#fbe8b4" stroke="#1c0f08" stroke-width="1.8"/>`); }
  C.raw('</g>');
  return C.svg();
};

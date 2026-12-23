'use strict';
// Prima Materia, "Cauldron" (repair 2026-12-21). A cave, a great cauldron on its fire. From behind it he heaves a paddle-load of the thick
// grey-brown brew over the side -> it buries the foe to the eyes, slumping down it in folds, a few dull streaks of colour still turning in it. The
// foe, close to us at the left, sinks under the weight.
// Layers: cave -> him -> foe -> brew on it -> fire, cauldron -> paddle, falling brew -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M4 = require('../parts_al4'), Z = require('../parts_al6'), AR = require('../parts_alr'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_prima_materia', { land: [560, 420] }), L = [600, 500], r = PV.rng11(6), lit = '#ffc088';
  A.cave(C, { L: [600, 470], fy: 508 }); PV.halo(C, [600, 480], 420, 0.6, '#ff9a4a');
  const u = [-0.85, -0.527], h0 = [792, 318], P = t => [h0[0] + u[0] * t, h0[1] + u[1] * t], b = P(396), LD = Z.ladleSide(C, b, 50, 152, P(-74), { w: 17, liq: '#7e8c60' }), ll = Math.hypot(P(-74)[0] - LD.up[0], P(-74)[1] - LD.up[1]), R = M4.man(C, { torso: 14, head: 0, thigh_f: -20, thigh_n: 18 }, { at: [888, 396], scale: 1.02, mirror: true, fore: [1, 1.3], hide: ['flask', 'apron'], lit: { dx: 7, dy: -5, rim: '#ffb070' } }, { n: { to: LD.at(ll - 78), grip: -148 }, f: { to: LD.at(ll - 176), grip: -148, front: true } });
  R.put();
  // the foe, knees going, head up out of it
  const F = { spine: [[262, 756], [258, 646], [252, 536], [262, 446], [280, 400]], k: 1.2, face: 1, head: -14, L: [620, 420], lit, eyes: 'wide', seed: 8, glow: 0.3, far: { el: [424, 470], wr: [470, 384], hand: 'open', sh: [320, 486] }, near: { el: [130, 576], wr: [84, 650], hand: 'open', sh: [206, 496] } }; const M = PV.cloak(C, F);
  // the brew: from the hem of the heap up; the last lobes over the crown and down over the brow, the eyes left looking out
  // the pour comes down first, thick and plain, straight on to the crown; the heap it makes is laid over its foot
  const BW = { col: '#7e8c60', dark: '#1a2414', lite: '#e4ecb8', streaks: ['#5a7a86', '#9a5a48', '#a8a04a'] }; { const H = M.H, at = M.at; const lb = LD.lip, cr = H(-14, -170), fallq = [[lb[0] + 14, lb[1] - 12], [lb[0] - 4, lb[1] + 2], [lb[0] - 34, lb[1] + 14], [(lb[0] * 0.45 + cr[0] * 0.55), (lb[1] * 0.3 + cr[1] * 0.7) - 8], [cr[0], cr[1] + 14]], fall = [A.ribD(fallq, [9, 9, 12, 20, 44], 40, 0.14, 4), A.ribD([[lb[0] - 20, lb[1] + 8], [lb[0] - 28, lb[1] + 40], [lb[0] - 25, lb[1] + 74]], [7, 4, 7], 24, 0.1, 6)];
    // hood: from the peak down its back and over the brow, the hollow and one side of the hood left bare; then the shoulders, following the mantle
    A.coat(C, [...fall, smooth([H(-50, -188), H(-14, -192), H(24, -166), H(52, -138), H(62, -116), H(48, -110), H(26, -124), H(6, -114), H(-6, -84), H(-14, -64), H(-30, -72), H(-40, -46), H(-58, -54), H(-76, -64), H(-82, -110), H(-72, -156)], true, 0.95), A.ribD([H(-22, -90), [H(-22, -90)[0] - 2, H(-22, -90)[1] + 60], [H(-22, -90)[0] + 2, H(-22, -90)[1] + 104]], [20, 9, 5, 5, 8], 30, 0.1, 3), A.ribD([H(-58, -80), [H(-58, -80)[0] + 2, H(-58, -80)[1] + 50], [H(-58, -80)[0] - 2, H(-58, -80)[1] + 76]], [22, 12, 7, 9], 30, 0.1, 6)], [[[[lb[0] - 26, lb[1] + 4], [(lb[0] + cr[0]) / 2, (lb[1] * 0.35 + cr[1] * 0.65) - 16]], 7], [[H(-58, -140), H(-40, -168), H(-8, -172)], 9], [[H(8, -160), H(26, -148)], 6]], BW);
    const dn = (i, o, L, W, sd) => { const p = at(i, o); return A.ribD([p, [p[0] + 3, p[1] + L * 0.5], [p[0] - 2, p[1] + L]], W, 30, 0.1, sd); }; A.coat(C, [smooth([at(28.4, -0.7), at(26.4, -1.14), at(22, -1.2), at(18.6, -1.12), at(17.4, -0.94), at(18.6, -0.74), at(16.4, -0.52), at(15.8, -0.3), at(18, -0.06), at(19, 0.16), at(17, 0.42), at(17.6, 0.7), at(20, 0.86), at(20.4, 1.08), at(23, 1.18), at(26.4, 1.12), at(28.4, 0.7), at(27, 0.1)], true, 0.95), dn(20, -0.44, 210, [44, 26, 13, 8, 12], 3), dn(21, 0.5, 130, [38, 20, 10, 13], 5), dn(21, -1.0, 96, [24, 13, 8, 11], 8)], [[[at(24.6, -0.96), at(25.6, -0.5), at(25.4, -0.1)], 10], [[at(24.4, 0.5), at(24.8, 0.86)], 7]], BW); }
  // the cauldron: iron, three-legged, the brew heaped in it, fire under
  const cc = [598, 596]; C.raw(`<ellipse cx="${cc[0]}" cy="604" rx="220" ry="20" fill="#000" opacity="0.7" filter="url(#soft)"/>`); A.blazeAlong(C, [[470, 612], [540, 604], [600, 602], [670, 604], [730, 612]], 84, 50, { n: 26, seed: 8, lean: 0, stops: [[0, '#a8561a', '#e2872c', '#ffd27a', '#fff3cc'], [1, '#a8561a', '#e2872c', '#ffd27a', '#fff3cc']] });
  for (const x of [-116, 0, 118]) A.tube(C, [[cc[0] + x * 0.8, 540], [cc[0] + x, 584], [cc[0] + x * 1.08, 622]], 26, 18, { col: '#3a3634', dark: '#0a0808', lite: '#c09070', w: 3.4 });
  const v = A.lathe(C, [cc[0], 582], [[0, 70], [24, 132], [80, 168], [140, 164], [176, 142], [186, 160], [198, 158]], { e: 0.24, col: '#46413e', dark: '#0c0a0a', lite: '#c8b098', lx: 1, top: 'open', inside: '#2a2219', bounce: '#ff8a30', kb: 0.8, w: 5 }); A.seam(C, v, 150, { nr: 11, rr: 5, col: '#5a5450', lip: '#ffd0a0', groove: '#080606' });
  for (const s of [-1, 1]) C.raw(`<path d="M${cc[0] + s * 158},${582 - 120}q${s * 40},6 ${s * 34},44t${s * -30},24" stroke="${INK}" stroke-width="16" fill="none"/><path d="M${cc[0] + s * 158},${582 - 120}q${s * 40},6 ${s * 34},44t${s * -30},24" stroke="#5a5450" stroke-width="8" fill="none"/>`);
  { const q = v.top; AR.brewTop(C, [q.c[0], q.c[1] + 7], q.rx * 0.95, q.ry * 0.9, { brew: '#76855a', hi: '#dce6ac', rings: [[-0.1, 0.05, 0.42], [0.52, -0.2, 0.2], [-0.6, 0.3, 0.16]], seed: 9, n: 26, lx: 1 }); }
  PV.steamJet(C, [[620, 380], [650, 300], [610, 210], [650, 110]], 40, 70, { op: 0.34, seed: 5, col: '#d8ccb4', cool: '#8a7c68', hot: '#ffe8c8' });
  // the paddle, tipped over its load; what is on it and what has just left it
  LD.haft(); PV.halo(C, b, 120, 0.4, '#ffc890'); LD.bowl(); C.raw(`<path d="${A.ribD([[LD.lip[0] + 16, LD.lip[1] - 13], [LD.lip[0] - 2, LD.lip[1] - 2], [LD.lip[0] - 16, LD.lip[1] + 7]], [9, 12, 13], 20, 0.08, 3)}" fill="#76855a"/>`);
  R.put({ arms: true }); PV.flipCard(C);
  return C.svg();
};

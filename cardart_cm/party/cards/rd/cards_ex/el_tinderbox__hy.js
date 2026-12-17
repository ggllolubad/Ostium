'use strict';
// Tinderbox (exhaust set; Catalyst, Kindled). Chain: an open tinderbox stands on a stone ledge, its char cloth bared ->
// the Catalyst holds both hands up before his face, a flint in his far fist, the steel striker hooked over his near
// fingers, and rakes the steel down across the flint's edge -> sparks shower: most fall into the box, where the char
// cloth takes them (glowing spots), and some run back along his forearm, where the inked sigils catch and glow.
// Anchor: the strike point (the flint's top edge) above the box's open mouth; the far fist is solved to hold the flint
// there and the near hand's pinch is solved just above it; the box is drawn from its own corner points on the ledge.
// Layers: glow -> ledge -> box (back, lid, char cloth) -> him -> flint over the far fist -> steel on the near fingers ->
// near hand again -> sparks -> sigil glows -> box front lip.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), X = require('../parts_ex'), EL = require('../parts_el'), CK = require('../../card_kit'), { hy, f, poly } = K;
const D = X.D;
module.exports = () => {
  const C = hy.card('el_tinderbox', { land: [600, 380] }); P.inkDefs(C); const r = C.r;
  const at = [410, 612], sc = 1.38, o = { key: 'elementalist_catalyst' };
  const strike = [670, 300];
  let pose = { torso: 10, head: 18 };
  pose = EL.reachFine(C, pose, at, sc, o, '_f', R1 => R1.grip(), [strike[0] + 24, strike[1] + 52], { sh: [-140, 40], el: [0, 72] }).pose;
  pose = EL.reachFine(C, pose, at, sc, o, '_n', R1 => R1.pinch(), [strike[0] - 24, strike[1] - 44], { sh: [-170, 40], el: [0, 150] }).pose;
  const R = EL.hero(C, pose, at, sc, o), g = R.grip(), pn = R.pinch();
  // the ledge and the box on it
  C.glow(strike[0] + 40, strike[1] + 120, 300, '#ffb050', 0.45);
  S.slab(C, 300, 1180, 474, 556, { col: '#6e695f', bottom: 640 });
  const bx = 545, by = 552, BW = 270, BH = 66, dx = 84, dy = -78;   // front-bottom-left corner; depth vector up-right
  const FBL = [bx, by], FBR = [bx + BW, by - 8], FTL = [bx, by - BH], FTR = [bx + BW, by - 8 - BH], BTL = [FTL[0] + dx, FTL[1] + dy], BTR = [FTR[0] + dx, FTR[1] + dy], BBR = [FBR[0] + dx, FBR[1] + dy];
  // the lid, hinged on the back edge and thrown open past upright
  const lidUp = [-4, -96], LTL = [BTL[0] + lidUp[0], BTL[1] + lidUp[1]], LTR = [BTR[0] + lidUp[0], BTR[1] + lidUp[1]];
  const WOOD = C.lin('#9a6a3c', '#5a3a1e', 90), WOODD = C.lin('#6a4424', '#3a2414', 90);
  C.raw(`<path d="${D([BTL, BTR, LTR, LTL], true)}" fill="${WOODD}" stroke="#140c06" stroke-width="4" stroke-linejoin="round"/>`);
  C.raw(`<path d="${D([X.lerp(BTL, LTL, 0.1), X.lerp(BTR, LTR, 0.1), X.lerp(BTR, LTR, 0.9), X.lerp(BTL, LTL, 0.9)].map((q, i) => [q[0] + (i === 0 || i === 3 ? 12 : -12), q[1]]), true)}" fill="none" stroke="#2a1a0e" stroke-width="2.5" opacity="0.7"/>`);
  // the box's right side and its open mouth: inside, the back wall in shadow and the char cloth lying in the bottom
  C.raw(`<path d="${D([FBR, BBR, BTR, FTR], true)}" fill="${WOODD}" stroke="#140c06" stroke-width="4" stroke-linejoin="round"/>`);
  const mouth = [FTL, FTR, BTR, BTL];
  C.raw(`<path d="${D(mouth, true)}" fill="#2a1a10" stroke="#140c06" stroke-width="4" stroke-linejoin="round"/>`);
  const cloth = [X.lerp(FTL, BTL, 0.42), X.lerp(X.lerp(FTL, FTR, 0.55), X.lerp(BTL, BTR, 0.55), 0.3), X.lerp(FTR, BTR, 0.45), X.lerp(FTR, FTL, 0.08), X.lerp(FTL, FTR, 0.04)].map(q => [q[0], q[1] + 10]);
  C.raw(`<path d="${D(cloth, true)}" fill="#141012" stroke="#050304" stroke-width="2"/>`);
  for (const [u, v] of [[0.3, 0.5], [0.42, 0.62], [0.58, 0.48]]) { const q = X.lerp(X.lerp(FTL, FTR, u), X.lerp(BTL, BTR, u), v); q[1] += 8; C.glow(q[0], q[1], 26, '#ffb050', 0.8); S.ember(C, q, 4, { glow: false }); }
  // the flint and steel's old partners: a twist of tow lying in the box's other compartment
  const tw = X.lerp(X.lerp(FTL, FTR, 0.84), X.lerp(BTL, BTR, 0.84), 0.5); C.raw(`<path d="${D(CK.blob(r, [tw[0], tw[1] + 6], 22, 12, 0.5, 0.5), true)}" fill="#c8ae7a" stroke="#3a2a14" stroke-width="2"/>`);
  // him
  R.put();
  // the flint in the far fist: a dark knapped lump standing out of the fist's top, its struck edge pale
  const fl = [g[0] - 2, g[1] - 30], flP = [[fl[0] - 26, fl[1] + 16], [fl[0] - 22, fl[1] - 10], [fl[0] - 2, fl[1] - 26], [fl[0] + 22, fl[1] - 16], [fl[0] + 28, fl[1] + 10], [fl[0] + 6, fl[1] + 24]];
  const ft = flP[2];
  // the sparks: a burst off the strike point, most falling into the box, some thrown back up along his near forearm
  const sp = [ft[0] + 4, ft[1] + 2];
  C.glow(sp[0], sp[1], 90, '#ffd27a', 0.9); X.knock(C, sp, [0.3, 1], 44, { sp: 90, col: '#ffe0a0', fleck: '#ff9a3a' });
  const streak = (from, to, k, L) => { const d = X.norm([to[0] - from[0], to[1] - from[1]]), hd = X.lerp(from, to, k), tl = [hd[0] - d[0] * L, hd[1] - d[1] * L];
    C.raw(`<path d="M${f(tl[0])},${f(tl[1])}L${f(hd[0])},${f(hd[1])}" stroke="#ff9a3a" stroke-width="7" stroke-linecap="round" opacity="0.6" filter="url(#soft)"/><path d="M${f(X.lerp(tl, hd, 0.4)[0])},${f(X.lerp(tl, hd, 0.4)[1])}L${f(hd[0])},${f(hd[1])}" stroke="#ffc86a" stroke-width="3.4" stroke-linecap="round"/><circle cx="${f(hd[0])}" cy="${f(hd[1])}" r="3.2" fill="#fff0c0"/>`); };
  for (let i = 0; i < 22; i++) { const t = r(), land = X.lerp(X.lerp(FTL, FTR, 0.15 + t * 0.6), X.lerp(BTL, BTR, 0.15 + t * 0.6), 0.3 + r() * 0.4); streak(sp, land, 0.15 + r() * 0.8, 26 + r() * 30); }
  for (let i = 0; i < 7; i++) { const a = Math.PI * (-0.95 + r() * 0.6), to = [sp[0] + Math.cos(a) * 160, sp[1] + Math.sin(a) * 120]; streak(sp, to, 0.3 + r() * 0.6, 20 + r() * 20); }
  C.raw(`<path d="${D(flP, true)}" fill="#2e2a32" stroke="#0c0a0c" stroke-width="3.5" stroke-linejoin="round"/><path d="M${f(fl[0] - 16)},${f(fl[1] + 4)}q10,-14 26,-8q-4,14 -18,18z" fill="#5a5664"/><path d="M${f(flP[0][0])},${f(flP[0][1])}L${f(flP[5][0])},${f(flP[5][1])}L${f(flP[4][0])},${f(flP[4][1])}" fill="none" stroke="#c8bfa4" stroke-width="5" opacity="0.8"/><path d="M${f(flP[1][0])},${f(flP[1][1])}L${f(flP[2][0])},${f(flP[2][1])}L${f(flP[3][0])},${f(flP[3][1])}" fill="none" stroke="#d8d4de" stroke-width="2.5"/><path d="M${f(fl[0] - 8)},${f(fl[1] - 6)}q10,4 14,16" fill="none" stroke="#6a6670" stroke-width="2"/>`);
  R.over(['hand_f']);
  // the steel: a D-shaped striker, its flat striking bar down across the flint's top, the loop over his fingers
  const sb0 = [pn[0] - 8, pn[1] + 20], sb1 = [ft[0] + 26, ft[1] - 2], sd = X.norm([sb1[0] - sb0[0], sb1[1] - sb0[1]]), sn = [-sd[1], sd[0]];
  // the steel: a flat iron bar gripped across the fingers, its far end curled back into a loop, its edge raking the flint
  const curl = [sb0[0] - sd[0] * 10 + sn[0] * 22, sb0[1] - sd[1] * 10 + sn[1] * 22];
  const steelD = `M${f(sb1[0])},${f(sb1[1])}L${f(sb0[0])},${f(sb0[1])}Q${f(sb0[0] - sd[0] * 30)},${f(sb0[1] - sd[1] * 30)} ${f(curl[0])},${f(curl[1])}Q${f(curl[0] + sd[0] * 20)},${f(curl[1] + sd[1] * 20)} ${f(sb0[0] + sd[0] * 14 + sn[0] * 12)},${f(sb0[1] + sd[1] * 14 + sn[1] * 12)}`;
  C.raw(`<path d="${steelD}" fill="none" stroke="#0e0c10" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="${steelD}" fill="none" stroke="#5e626c" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M${f(sb1[0])},${f(sb1[1] - 2)}L${f(sb0[0])},${f(sb0[1] - 2)}" stroke="#d0d4dc" stroke-width="2.2"/>`);
  R.over(['hand_n']);
  const fa0 = R.J('forearm_n'), fa1 = R.J('hand_n');
  // the sigils on his forearm catching
  const KS = ['fire', 'lightning', 'toxin', 'frost', 'water'];
  for (let i = 0; i < 5; i++) { const q = X.lerp(fa0, fa1, 0.18 + i * 0.15); EL.glow(C, q, 30, KS[i], 0.75); }
  // the box's front, over the cloth's near edge
  C.raw(`<path d="${D([FBL, FBR, FTR, FTL], true)}" fill="${WOOD}" stroke="#140c06" stroke-width="4" stroke-linejoin="round"/>`);
  C.raw(`<path d="M${f(FTL[0] + 4)},${f(FTL[1] + 5)}L${f(FTR[0] - 4)},${f(FTR[1] + 5)}" stroke="#d8a868" stroke-width="2.5" opacity="0.7"/>`);
  for (const u of [0.15, 0.85]) { const q = X.lerp(X.lerp(FTL, FTR, u), X.lerp(FBL, FBR, u), 0.5); C.raw(`<rect x="${f(q[0] - 10)}" y="${f(q[1] - 20)}" width="20" height="40" fill="#3a3a40" stroke="#0c0a0c" stroke-width="2.5"/>`); }
  P.ground(C, bx + BW / 2 + 30, BW + 40, by + 4, 0.5);
  console.error('  tinderbox: grip', g.map(Math.round), 'pinch', pn.map(Math.round), JSON.stringify(pose));
  C._R = R; return C.svg();
};

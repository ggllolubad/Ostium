'use strict';
// Headsman's Block (2026-12-22, second staging). A scaffold over the roofs at first light. Near us, big, the block with the axe in it -> beyond it the duelist walks forward behind a level sword -> the foe gives way before the point, step by step,
// arms out for balance, and has just looked round over its shoulder and seen what it is backing into. Nobody touches anybody. Anchor: the block. Layers: town, rail, boards -> him, sword -> foe -> axe, block.
const K = require('../r2kit'), F9 = require('../parts_fix9'), F8 = require('../parts_fix8'), F5 = require('../parts_fix5'), PV = require('../parts_pv'), W = require('../parts_bw'), Y = require('../parts_x2'), U = require('../parts_du2'), X = require('../parts_x1'), F6 = require('../parts_fix6'), D9 = require('../parts_du9'), B4 = require('../parts_bm4'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_drag_to_the_block', { land: [560, 300] }), L = [620, 200], lit = '#ffdcb4', g = [836, 296]; { const n = C.body.length; D9.scaffoldClear(C); const at = q => C.body.findIndex((t, i) => i >= n && t.includes(q)), a = at('M560,500'), b = at('M130,500'), c = at('M700,500'), d = at('M1000,500'); C.body.splice(c, d - c); C.body.splice(a, b - a); }   // the two tents behind the sword are gone
  const o = { at: [964, 336], scale: 0.94, mirror: true, hide: ['rapier', 'dagger'] }; U.feetShadow(C, [868, 1050], 594); const R = U.fit(C, 'duelist', { torso: 10, head: 2, cape: 16, sash: 8 }, o, { n: g, f: [1010, 330], feet: { n: [872, 566], f: [1050, 558] } }); F6.him(C, R, { dx: 6, dy: 3, rim: '#ffdcb4' }); F6.rapierIn(C, R, g, 175, 232, { k: 1.1, kh: 0.98 });
  const M = Y.foe(C, [[584, 668], [568, 500], [540, 366], [508, 264], [482, 206]], 0.78, -1, { head: 12, L, lit, eyes: 'wide', seed: 5, glow: 0.14, rimW: 4 });
  F6.noGlow(C, () => M.cleaver([466, 312], [392, 356], [346, 292], -104, -1, 1.0)); M.arm([544, 326], [606, 432], [672, 412], 'open', true);
  // the block, near us, with the axe standing in it
  // no scoop in its rim (it read as a leaf): the block whole
  { const raw = C.raw; let off = false; C.raw = function (q) { if (/fill="url\(#ob\d*\w*s\)"/.test(String(q))) off = true; return off ? undefined : raw.call(C, q); }; F6.oakBlock(C, [226, 462], 176, 170, { e: 0.25 }); C.raw = raw; }
  // the axe has gone in with its whole edge: the steel ends in the wood, a kerf along it, a split running to both rims
  { const ax = [[34, 318], [236, 404]], s = W.battleAxe({ ...C, id_: C.id_, raw() {}, def() {} }, ax[0], ax[1], { sd: 1, W: 84 }), e = [s.P(0.56, 0.8), s.P(-0.46, 0.8), s.P(0.05, 0.84)], Q = [s.P(-6, -4), s.P(6, -4), s.P(6, 0.8), s.P(-6, 0.8)]; C.def(`<clipPath id="axc"><path d="M${Q.map(p => p.join(',')).join('L')}Z"/></clipPath>`); C.raw('<g clip-path="url(#axc)">'); W.battleAxe(C, ax[0], ax[1], { sd: 1, W: 84, lit: '#fff4e4' }); C.raw('</g>'); F6.edgeIn(C, e[0], e[1], e[2], 74, 52); F6.edgeIn(C, e[0], e[1], [e[2][0], e[2][1] + 2], 30, 24); }
  return C.svg();
};

'use strict';
// The Split (SC, 2026-12-23). An ice cave of the Sundered Rime, half of it blue and hung with icicles, half lit by the fire in a rent of its wall. What the place is has gone into the Bulwark: his breastplate has cracked from collar to belt -> on one side of the crack he is white with rime, plate, shoulder and arm; on the other the iron glows along the seam -> he looks down at it, one hand lifted, not daring to touch.
// Close. Anchor: the crack. Layers: cave -> him -> the rimed half (himself again, whitened, left of the crack) -> heat on the right half -> the crack with fire in it -> hoar, icicles.
const K = require('../r2kit'), W = require('../parts_bw'), X = require('../parts_sh3'), { H, G, G1, PV } = X, { hy } = K;
module.exports = () => { const C = hy.card('aff_rime', { land: [540, 420], course: 'frost' }), I = X.splitCave(C), s = 1.75, at = [486, 700];
  const R = W.him(C, { torso: -4, head: 14 }, { at, scale: s, lit: { dx: -6, dy: 4, rim: '#ffb060' } }, { n: { to: [214, 560], open: true, bend: 1, spread: 0.6 }, f: { to: [780, 462], open: true, bend: 1, spread: 0.7, wrist: -20 } }), cold = W.him(C, { torso: -4, head: 14 }, { at, scale: s, lit: { dx: 5, dy: 5, rim: '#ffffff' } }, { n: { to: [214, 560], open: true, bend: 1, spread: 0.6 } });
  X.halo(C, 0.2, () => R.draw());
  const cr = [[592, 384], [580, 403], [583, 417], [562, 441], [557, 463], [565, 476], [560, 502], [541, 520], [545, 534], [536, 562], [524, 590], [530, 640]];
  // his cold half
  const left = X.PL([...cr, [-20, 640], [-20, -20], [486, -20], [484, 150], [488, 210], [486, 300], [498, 344], [545, 366]]); X.clip(C, left, () => { X.halo(C, 0, () => W.whiten(C, () => cold.draw(), { k: 0.86 })); });
  // the iron on the other side takes the heat
  { const right = X.S([...cr.slice(0, 11), [536, 640], [640, 640], [640, 548], [652, 520], [654, 430], [640, 376], [610, 392]], true, 0.2), mid = X.S(cr, false); X.clip(C, right, () => { C.raw(`<g style="mix-blend-mode:multiply"><path d="${mid}" stroke="#ff7a34" stroke-width="120" fill="none" opacity="0.75" ${X.blur(C, 18)}/></g><g style="mix-blend-mode:screen"><path d="${mid}" stroke="#c83c04" stroke-width="52" fill="none" opacity="0.85" ${X.blur(C, 14)}/><path d="${mid}" stroke="#ff9a30" stroke-width="24" fill="none" opacity="0.8" ${X.blur(C, 7)}/></g>`); }); }
  I.fireCrack(C, cr, 27, 25, { branch: 0, seed: 4, m: 9, glow: 0.12, lip: '#eaf8ff' });
  // rime standing on every upper edge of the cold half
  I.hoarOn(C, [[196, 326], [262, 312], [334, 292]], 12, { seed: 3 }); I.hoarOn(C, [[338, 288], [380, 268], [430, 262], [474, 282]], 14, { seed: 5 }); I.hoarOn(C, [[122, 330], [150, 320], [184, 330]], 10, { seed: 6 }); I.hoarOn(C, [[343, 222], [353, 209], [376, 195], [412, 175], [440, 165], [476, 169]], 11, { seed: 8 });
  for (const [x, y, l, w] of [[222, 398, 44, 6], [262, 402, 30, 5], [312, 404, 58, 7], [352, 404, 34, 5], [150, 430, 26, 4], [392, 408, 40, 6], [436, 404, 26, 4]]) W.icicle(C, [x, y], l, w, { seed: x });
  return C.svg(); };

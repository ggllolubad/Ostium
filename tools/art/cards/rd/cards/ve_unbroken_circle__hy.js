'use strict';
// The Unbroken Circle (hybrid, legendary): the whole vessel, every ink on her at once, stands in a ring of six
// coloured lights that turn slowly about her; the company stand inside the ring with her, shielded. Each light colours
// the figures nearest it.
const hy = require('../hy');
const S = require('../scene2');
const E = require('../elem');
const { f } = require('../kit');
module.exports = () => {
  const C = hy.card('ve_unbroken_circle', { land: [560, 300] });
  const O = [560, 470], RX = 430, RY = 96, els = ['fire', 'frost', 'lightning', 'water', 'toxin', 'void'];
  const pos = els.map((el, i) => { const t = i / 6 * Math.PI * 2 + 0.5; return { el, p: [O[0] + Math.cos(t) * RX, O[1] + Math.sin(t) * RY - 120], front: Math.sin(t) > 0 }; });
  const light = q => { const c = E.col(q.el); S.glow(C, q.p, 130, c.mid, 0.55); C.raw(`<circle cx="${f(q.p[0])}" cy="${f(q.p[1])}" r="24" fill="${c.mid}" stroke="${c.ink}" stroke-width="4"/><circle cx="${f(q.p[0] - 6)}" cy="${f(q.p[1] - 6)}" r="9" fill="${c.hot}"/>`); };
  // the ring's path on the ground and the far lights first
  C.raw(`<ellipse cx="${O[0]}" cy="${O[1] + 20}" rx="${RX}" ry="${RY}" fill="none" stroke="${C.pal[3]}" stroke-width="3" opacity="0.6" stroke-dasharray="14 10"/>`);
  pos.filter(q => !q.front).forEach(light);
  // the company inside the ring with her
  hy.heroProbe(C, 'duelist', { torso: 0, head: 0, upperarm_n: 20, forearm_n: 0, thigh_n: -6, shin_n: 4, thigh_f: 8 }, { at: [330, 410], scale: 0.66, hide: ['dagger', 'rapier'] }).draw();
  hy.heroProbe(C, 'bulwark', { torso: 0, head: 0, thigh_n: -6, shin_n: 4, thigh_f: 8 }, { at: [780, 410], scale: 0.66, hide: ['mace'] }).draw();
  hy.heroProbe(C, 'hexweaver', { torso: 0, head: 0, thigh_n: -6, shin_n: 4, thigh_f: 8 }, { at: [900, 430], scale: 0.56, hide: ['handbell', 'staff', 'pin'] }).draw();
  const V = hy.heroProbe(C, 'vessel', { torso: 0, head: -8, upperarm_n: -60, forearm_n: 40, upperarm_f: -50, forearm_f: 30 }, { at: [560, 400], scale: 0.78 });
  V.draw();
  // every ink on her: bands of all six colours on her sleeves and robe
  const vb = V.bbox('torso'); els.forEach((el, i) => { const c = E.col(el), y = vb[1] + 30 + i * 22; C.raw(`<path d="M${vb[0] + 14},${y}q${(vb[2] - vb[0]) / 2 - 14},8 ${vb[2] - vb[0] - 28},0" stroke="${c.ink}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M${vb[0] + 14},${y}q${(vb[2] - vb[0]) / 2 - 14},8 ${vb[2] - vb[0] - 28},0" stroke="${c.outer}" stroke-width="5" fill="none" stroke-linecap="round"/>`); });
  pos.filter(q => q.front).forEach(light);
  // the shelter: a faint dome of light over them all
  C.raw(`<path d="M${O[0] - RX},${O[1] - 100}A${RX},${RX * 0.8} 0 0,1 ${O[0] + RX},${O[1] - 100}" stroke="${C.pal[3]}" stroke-width="4" fill="none" opacity="0.5"/>`);
  return C.svg();
};

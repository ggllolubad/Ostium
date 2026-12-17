'use strict';
// Sixth Ink. Lunging in, the near arm thrust out, thumb first; the far arm down at his side.
// Chain: the foe already wears five inks, brushed in a loose ring on its breast (fire, frost, lightning, water, toxin),
// each laid a different way, with one place left empty -> the elementalist reaches in and presses a void-black thumb
// into the empty place -> the print he leaves there closes the ring of six.
// Anchors: the foe is placed FROM his thumb's tip (it presses just inside the foe's front edge); the ring is centred one
// radius beyond the thumb and every mark is clipped to the cloak.
// Layers: foe; the five marks and the void print (in the foe); hero; the void ink on his thumb.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), { hy, f, poly, smooth } = K;
const CK = require('../../card_kit');
module.exports = () => {
  const id = 'el_sixth_ink', C = hy.card(id, { land: [660, 300], course: 'void' });
  P.inkDefs(C);
  const pose = { torso: 22, head: -12, upperarm_n: -62, forearm_n: 92, hand_n: 64, upperarm_f: 18, forearm_f: 30, thigh_n: -56, shin_n: 76, thigh_f: 40, shin_f: 10 };
  const R = EL.hero(C, pose, [250, 500], 1.08, { hide: ['sign', 'book'] });
  const tip = R.tipOf('thumb'), rr = 76, c = [tip[0] + rr + 6, tip[1] + 2];
  const F = EL.foeOn(C, 'stand', [tip[0] + 8, tip[1]], 0.06, { h: 560 });
  const at = (ang, k = 1) => { const a = ang * Math.PI / 180; return [c[0] + Math.cos(a) * rr * k, c[1] + Math.sin(a) * rr * 0.92 * k]; };
  EL.inFoe(C, F, () => {
    // five marks, each laid its own way: a long dragged stroke, a round blot, a short fat dab with a dry tail, a
    // hooked comma, a wiped zigzag; sizes and angles all different. The gap is at the ring's left, under his thumb.
    let q = at(-118); EL.glow(C, q, 44, 'fire', 0.45); EL.inkStroke(C, [[q[0] - 34, q[1] + 16], [q[0] - 6, q[1] - 4], [q[0] + 34, q[1] - 12]], 22, 'fire', { drips: 1 });
    q = at(-52); EL.glow(C, q, 40, 'frost', 0.45); EL.inkBlot(C, q, 21, 'frost', { runs: 1, a: 20 });
    q = at(8); EL.glow(C, q, 36, 'lightning', 0.45); EL.inkStroke(C, [[q[0] - 4, q[1] - 16], [q[0] + 2, q[1]], [q[0] - 2, q[1] + 18]], 30, 'lightning', { drips: 0, pool: true });
    q = at(66); EL.glow(C, q, 42, 'water', 0.45); EL.inkStroke(C, [[q[0] + 30, q[1] - 20], [q[0] + 16, q[1] + 8], [q[0] - 8, q[1] + 14], [q[0] - 26, q[1] - 2]], 17, 'water', { drips: 2 });
    q = at(126); EL.glow(C, q, 38, 'toxin', 0.45); EL.inkStroke(C, [[q[0] - 22, q[1] - 12], [q[0] - 4, q[1] + 8], [q[0] + 8, q[1] - 8], [q[0] + 26, q[1] + 10]], 13, 'toxin', { drips: 1, pool: false });
    // the sixth: the print of his thumb in void ink, an oval pressed into the gap, lit violet at its edge so it shows on
    // the dark cloak, the ridges of the print showing in it, ink squeezed out below
    const pc = [tip[0] + 16, tip[1] + 2];
    EL.glow(C, pc, 90, 'void', 1); C.glow(pc[0], pc[1], 40, '#e0c8ff', 0.7);
    C.raw(`<g transform="rotate(-24 ${f(pc[0])} ${f(pc[1])})"><ellipse cx="${f(pc[0])}" cy="${f(pc[1])}" rx="21" ry="27" fill="#b48ae8" opacity="0.85" filter="url(#kRag)"/><ellipse cx="${f(pc[0])}" cy="${f(pc[1])}" rx="17" ry="23" fill="${EL.INKC.void.body}" stroke="${EL.INKC.void.dark}" stroke-width="2"/>`
      + [6, 11, 16].map(r2 => `<ellipse cx="${f(pc[0])}" cy="${f(pc[1] + 3)}" rx="${r2 * 0.8}" ry="${r2}" fill="none" stroke="#06030a" stroke-width="1.6" opacity="0.75"/>`).join('') + `<path d="M${f(pc[0] - 9)},${f(pc[1] - 14)}q6,-7 15,-3" fill="none" stroke="#e0c8ff" stroke-width="2" stroke-linecap="round" opacity="0.8"/></g>`);
    EL.inkStroke(C, [[pc[0] + 2, pc[1] + 20], [pc[0] + 4, pc[1] + 34], [pc[0] + 3, pc[1] + 50]], 8, 'void', { drips: 1, tail: false, pool: false }); });
  P.ground(C, 300, 160, 602);
  R.put();
  // the void ink on his thumb
  C.raw(`<path d="${CK.pathD(CK.blob(C.r, [tip[0] - 3, tip[1] + 1], 9, 9, 0.3, 0.8), true)}" fill="${EL.INKC.void.dark}" stroke="#b48ae8" stroke-width="1.6"/>`);
  return C.svg();
};

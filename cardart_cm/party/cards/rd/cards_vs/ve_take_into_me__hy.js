'use strict';
// Communion (repair 2026-12-22). A small altar with two candles: the alchemist has knelt and given him a cup of what is poisoning them -> he drinks it off, and it runs
// green down his throat and into his breast -> his other hand lies on the kneeler's head, and there the light is gold. Anchor: the cup at his lips.
// Layers: apse, altar -> kneeler -> him -> hand on the head -> cup, near fist -> green veins.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), M = require('../parts_vs2'), U = require('../parts_du2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('ve_take_into_me', { land: [560, 260] }); M.altar(C, { x: 176 });
  C.raw(`<ellipse cx="480" cy="596" rx="150" ry="13" fill="#000" opacity="0.5" filter="url(#soft)"/>`);
  const kn = A.fig(C, { torso: 6, head: -14, apron: 0, thigh_n: 6, shin_n: 84, thigh_f: -76, shin_f: 74 }, { cls: 'alchemist', at: [456, 452], scale: 0.84, hide: ['flask', 'apron'] }, { n: [604, 330], f: [620, 306] }); K.lit(C, () => kn.draw());
  const hb = kn.bbox('head'), hd = [(hb[0] + hb[2]) / 2 + 4, hb[1] + 12]; PV.halo(C, hd, 130, 0.5, '#ffd87a');
  const sN = kn.J('upperarm_n'); U.LOG('shoulder ' + sN.map(Math.round) + ' ' + kn.bbox('upperarm_n').map(Math.round));
  const at = [772, 356], s = 0.94, mk = c => M.monk(c, { torso: 10, head: -12 }, { at, scale: s, mirror: true, legs: { n: { a: [842, 562] }, f: { a: [712, 566] } } }, c === C ? arms : {}); let arms; const m = mk(new (require('../kit').Card)('x', { back: false })).mouth(), cup = [m[0] - 22, m[1] - 4];
  arms = { n: { to: [cup[0] - 8, cup[1] + 36], grip: -70, bend: 1, len: 1.05 }, f: { to: [sN[0] + 26, sN[1] + 58], open: true, curl: 0.15, spread: 0.35, bend: 1, len: 1.5, wrist: 14 } };
  const R = mk(C); R.shadow(780, 598, 140); R.draw({ near: false }); R.top('f', ['hand']); R.veins('f', 'gold', 1);
  // the cup, tipped to his mouth
  C.g(`translate(${f(cup[0])},${f(cup[1])}) rotate(52)`, C2 => A.lathe(C2, [0, 78], [[0, 24], [5, 23], [12, 8], [34, 6], [42, 14], [54, 28], [76, 36], [84, 37]], { e: 0.28, col: '#c89a44', dark: '#2e1c08', lite: '#ffe8a8', lx: -1, top: 'open', inside: '#3a5a14', w: 4 }));
  { const mo = kn.mouth(), q = [[mo[0] + 4, mo[1]], [mo[0] + 40, mo[1] + 22], [cup[0] - 66, cup[1] + 40], [cup[0] - 40, cup[1] - 6], [cup[0] - 22, cup[1] - 18]]; PV.halo(C, mo, 34, 0.5, '#8ac030'); U.breath(C, [q[0], [mo[0] + 44, mo[1] + 4], [(mo[0] + cup[0]) / 2, (mo[1] + cup[1]) / 2 + 12], [cup[0] - 46, cup[1] - 12], [cup[0] - 14, cup[1] - 14]], 4, 9, { seed: 6, col: '#a8d850', shade: '#4a7a1c', op: 0.8 }); U.breath(C, [[mo[0] + 66, mo[1] - 4], [mo[0] + 96, mo[1] - 40], [mo[0] + 100, mo[1] - 78]], 6, 5, { seed: 8, col: '#a8d850', shade: '#4a7a1c', op: 0.5 }); const rr = PV.rng11(5), cv = PV.curve(q, 30); for (let i = 0; i < 16; i++) { const e = cv[Math.floor(rr() * 30)]; C.raw(`<circle cx="${f(e[0] + (rr() - 0.5) * 34)}" cy="${f(e[1] + (rr() - 0.5) * 30)}" r="${f(1.2 + rr() * 2)}" fill="#c8f070" opacity="${f(0.4 + rr() * 0.4)}"/>`); } }
  R.top('n');
  // what he has drunk: green under the skin of the throat and spreading in the breast
  const t0 = R.throat(), b = R.breast(); PV.halo(C, t0, 40, 0.5, '#8ac030'); PV.halo(C, b, 84, 0.5, '#7ab020'); for (const [q, w] of [[[R.H([330, 262]), t0, R.B([304, 316]), b], 5], [[t0, R.B([286, 330]), R.B([276, 370])], 3.6], [[R.B([304, 316]), R.B([330, 344]), R.B([336, 388])], 3.6], [[b, R.B([306, 384]), R.B([296, 420])], 3.4], [[R.B([286, 330]), R.B([264, 344])], 2.6]]) { const d = smooth(q, false); C.raw(`<path d="${d}" stroke="#5a9a18" stroke-width="${f(w * 2.4)}" fill="none" opacity="0.5" filter="url(#soft)"/><path d="${d}" stroke="#6ab020" stroke-width="${w}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#e0ff8a" stroke-width="${f(w * 0.4)}" fill="none" stroke-linecap="round"/>`); }
  return C.svg();
};

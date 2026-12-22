'use strict';
// Red Knot, "Tangle" (repair 2026-12-21). A tower room with a loom. The notary holds a snarl of red thread stretched between her two raised hands, a cat's cradle gone
// wrong -> strands run off it to the wrists of the duelist and the Bulwark, who have both pulled -> everything draws tight. Anchor: her two fists.
// Layers: room, loom -> companions -> strands to them -> her -> snarl -> her fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), O = require('../parts_or2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_red_knot', { land: [600, 220] }), L = [560, 150], lit = '#e4dcd0'; O.loomRoom(C, { L });
  const dw = [276, 250], bw = [884, 214], o1 = { at: [140, 392], scale: 0.98, hide: ['rapier', 'dagger'] }; U.feetShadow(C, [60, 210], 604); const Du = U.fit(C, 'duelist', { torso: -10, head: 0, cape: 6 }, o1, { n: dw, f: [92, 330], feet: { n: [214, 560], f: [40, 562] } }); K.lit(C, () => Du.draw(), { dx: -5, dy: 4, rim: '#e8e0f0' });
  const Bu = W.him(C, { torso: -8, head: -4 }, { at: [1006, 396], scale: 0.98, mirror: true, feet: { n: [940, 584], f: [1078, 582] } }, { n: { to: bw, grip: -100, bend: 1, len: 1.35 }, f: { to: [1080, 390], grip: 60 } }); Bu.shadow(606); Bu.draw(); Bu.top('n');
  const hn = [604, 290], hf = [792, 286], o = { at: [468, 474], scale: 1.34, hide: ['quill'] }, R = O.orac(C, 'oracle_fatebinder', { torso: 4, head: 4 }, o, { n: hn, f: hf, off: [92, 0] }); 
  O.redThread(C, [[hf[0] + 4, hf[1]], [850, 236], bw], 6); O.redThread(C, [[hf[0], hf[1] + 14], [850, 262], [bw[0] - 2, bw[1] + 12]], 5); for (const [p, a] of [[[dw[0] - 34, dw[1] - 2], 8], [[bw[0] + 10, bw[1] + 34], 66]]) O.wound(C, p, 22, a);
  R.draw(); O.redThread(C, [[hn[0], hn[1] - 4], [450, 268], [dw[0] - 26, dw[1] - 6]], 6); O.redThread(C, [[hn[0] + 6, hn[1] + 14], [440, 312], [dw[0] - 26, dw[1] + 8]], 5); O.snarl(C, hn, hf); R.hand('n'); K.lit(C, () => R.F.top(['hand_n'])); O.wound(C, [hn[0] - 4, hn[1] + 16], 24, 90, 3); O.wound(C, [hf[0] - 2, hf[1] + 18], 24, 86, 3);
  return C.svg();
};

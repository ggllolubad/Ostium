'use strict';
// Hook (bm, 2026-12-22). No one here: the head of the bill, laid on a trestle by a lantern after the day's work. Forged, oiled, its edge nicked -> on the hook, a strip torn from a black cloak still hangs: what it takes hold of comes along.
// Anchor: the crook with the cloth over it. Light: the lantern, left. Layers: tent-dark wall -> board -> lantern -> bill and its shadow -> cloth through the crook -> whetstone, rag.
const K = require('../r2kit'), BM = require('../parts_bm'), { hy } = K;
module.exports = () => { const C = hy.card('bm_hook', { land: [250, 200] }); BM.trestle(C, { lamp: [214, 236] });
  const o = { side: 1, k: 2.7, hk: 1.2, shine: true, lift: 1.2, ash: '#a87c4c', deco: BM.worn }, b = BM.bill(C, [-900, 590], [1074, 212], o);
  C.raw('<g transform="translate(16,34)" opacity="0.6" filter="url(#soft)">'); const n0 = C.body.length; b.put(); C.body[n0] = C.body[n0].replace(/<g filter="url\(#bl[^"]*\)">/, '<g style="filter:brightness(0)">'); C.raw('</g>');
  b.put(); BM.strip(C, b); return C.svg(); };

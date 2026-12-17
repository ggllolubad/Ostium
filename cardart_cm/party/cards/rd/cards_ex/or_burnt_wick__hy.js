'use strict';
// Burnt Wick (exhaust set; Chronomancer). Chain: the Chronomancer holds up her hour candle (a candle clock: painted
// rings mark the hours down its length; it has burnt down past several) -> she has just pinched the flame out with her
// far fist, lifting it off the wick -> the wick is left black and curled, a last orange spark at its tip -> a thread of
// smoke rises from it past her fingers (free, and the hour it marks is spent: Exhaust).
// Anchor: the candle's own wick (traced top face, trace/ex__corpse_candle.json). The candle stands on its dish, whose
// brass handle runs into her near fist (solved); her far fist is solved to hang just above the wick; the smoke starts on
// the wick. The hour rings are the traced top face's near half carried down the traced sides, so they wrap the candle.
// Layers: the Chronomancer (far arm raised, robe front hidden) -> the dish's handle -> the candle (flame cut away) ->
// hour rings, melt pool, wick -> her near fist over the handle -> smoke -> her far fist again over the smoke's root.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), X = require('../parts_ex'), CK = require('../../card_kit'), { hy, f, poly } = K;
module.exports = () => {
  const C = hy.card('or_burnt_wick', { land: [660, 210] }); P.inkDefs(C); const r = C.r;
  const cls = 'oracle_chronomancer', o = { at: [318, 668], scale: 2.0, hide: ['staff', 'hourglass', 'robe_front'] }, base = { torso: 4, head: 14, hand_n: 0, hand_f: 0 };
  // the candle: its dish's left rim sits just right of the near fist; its wick is where everything else is measured from
  const id = 'corpse_candle', TR = X.TRX(id), s = 0.36;
  const bn = X.reach2(cls, base, o, 'n', [560, 512], { ua: [-150, 60], fa: [-40, 88] });
  const Rn = X.fig(C, cls, bn.pose, o), fn = Rn.fist('n');
  const rimL = [16, 812], pl = X.at(rimL, [fn[0] + 52, fn[1] + 6], 0, s), BD = 150, wick = pl([TR.points.wick[0], TR.points.wick[1] + BD]);   // BD: how far it has burnt down (image px)
  // the far fist: lifted just clear of the wick, a little to her side of it
  const bf = X.reach2(cls, bn.pose, o, 'f', [wick[0] + 14, wick[1] - 88], { ua: [-170, 30], fa: [-150, 150] });
  const R = X.fig(C, cls, bf.pose, o), ff = R.fist('f');
  C.glow(wick[0], wick[1] - 30, 160, '#ffb050', 0.3);
  R.draw();
  // the dish's handle: a flat brass loop from the dish's rim into her fist
  const hA = pl([30, 806]), hB = pl([30, 836]), grip = [fn[0] + 4, fn[1] + 2];
  C.raw(`<path d="M${f(hA[0])},${f(hA[1])}C${f(hA[0] - 20)},${f(hA[1] - 8)} ${f(grip[0] + 10)},${f(grip[1] - 14)} ${f(grip[0])},${f(grip[1] - 6)}L${f(grip[0])},${f(grip[1] + 8)}C${f(grip[0] + 12)},${f(grip[1] + 2)} ${f(hB[0] - 18)},${f(hB[1] + 4)} ${f(hB[0])},${f(hB[1])}" fill="none" stroke="#140a06" stroke-width="9" stroke-linejoin="round"/><path d="M${f(hA[0])},${f(hA[1])}C${f(hA[0] - 20)},${f(hA[1] - 8)} ${f(grip[0] + 10)},${f(grip[1] - 14)} ${f(grip[0])},${f(grip[1] - 6)}L${f(grip[0])},${f(grip[1] + 8)}C${f(grip[0] + 12)},${f(grip[1] + 2)} ${f(hB[0] - 18)},${f(hB[1] + 4)} ${f(hB[0])},${f(hB[1])}" fill="none" stroke="#b08a4a" stroke-width="5" stroke-linejoin="round"/><path d="M${f(hA[0] - 4)},${f(hA[1] - 2)}C${f(hA[0] - 20)},${f(hA[1] - 8)} ${f(grip[0] + 12)},${f(grip[1] - 13)} ${f(grip[0] + 4)},${f(grip[1] - 7)}" fill="none" stroke="#f0d8a0" stroke-width="1.6" opacity="0.8"/>`);
  // the candle on its dish, burnt down: the cut-out is cut off at the traced top face carried BD lower, and a new top
  // face is drawn there (wax with its ink rim, a dull melt pool, one run of wax over the front lip)
  const T0 = TR.regions.top, cyT = T0.reduce((a, q) => a + q[1], 0) / T0.length, nT = T0.map(q => [q[0], q[1] + BD]), farT = nT.filter(q => q[1] <= cyT + BD + 0.5);
  X.pinPart(C, id, rimL, [fn[0] + 52, fn[1] + 6], 0, s, [[0, 1007], [0, cyT + BD], ...farT.sort((a, b) => a[0] - b[0]).map(q => [q[0], q[1] - 1]), [696, cyT + BD], [696, 1007]]);
  const topC = nT.map(pl); C.raw(`<path d="${X.D(topC, true)}" fill="#ece0bf" stroke="#140a06" stroke-width="2.2"/>`);
  const run = [pl([300, cyT + BD + 10]), pl([296, cyT + BD + 40]), pl([302, cyT + BD + 70])]; C.raw(`<path d="M${f(run[0][0] - 5)},${f(run[0][1] - 2)}Q${f(run[1][0] - 6)},${f(run[1][1])} ${f(run[2][0] - 3)},${f(run[2][1])}A4,4 0 0,0 ${f(run[2][0] + 5)},${f(run[2][1])}Q${f(run[1][0] + 5)},${f(run[1][1] - 6)} ${f(run[0][0] + 6)},${f(run[0][1] - 2)}Z" fill="#ece0bf" stroke="#140a06" stroke-width="1.6"/>`);
  // the hour rings: the top face's near half, carried down the candle every hour, wrapping its sides; each a painted line
  // with a cut notch at the front (the hour's mark); the uppermost rings are already burnt away
  const near = T0.filter(q => q[1] >= cyT - 0.5).sort((a, b) => a[0] - b[0]);
  for (let k = 3; k <= 9; k++) { const dy = 66 * k - 40, ring = near.map(q => pl([q[0] + (q[0] < 348 ? 3 : -3), q[1] + dy])), heavy = k % 2 === 1;
    C.raw(`<path d="${X.D(CK.catmull(ring, 3))}" fill="none" stroke="#4a2a18" stroke-width="${heavy ? 2.6 : 1.4}" stroke-linecap="round" opacity="${heavy ? 0.85 : 0.6}"/>`);
    if (heavy) { const m = pl([348, cyT + 11 + dy]); C.raw(`<path d="M${f(m[0] - 3)},${f(m[1] - 1)}L${f(m[0])},${f(m[1] + 5)}L${f(m[0] + 3)},${f(m[1] - 1)}Z" fill="#2a160c" opacity="0.85"/>`); } }
  // the melt pool round the wick, gone dull and setting, and the wick: black, curled over, an orange spark at its tip
  const pool = TR.regions.pool.map(q => pl([q[0], q[1] + BD])); C.raw(`<path d="${X.D(pool, true)}" fill="#cbbf9e" stroke="#6a5a40" stroke-width="1" opacity="0.9"/>`);
  const w0 = wick, w1 = [w0[0] - 1, w0[1] - 16], w2 = [w0[0] + 9, w0[1] - 24];
  C.raw(`<path d="M${f(w0[0])},${f(w0[1] + 2)}Q${f(w1[0] - 3)},${f(w1[1])} ${f(w2[0])},${f(w2[1])}" fill="none" stroke="#0c0806" stroke-width="5.4" stroke-linecap="round"/><path d="M${f(w0[0] - 1)},${f(w0[1] - 4)}Q${f(w1[0] - 3)},${f(w1[1] + 1)} ${f(w2[0] - 3)},${f(w2[1] + 1)}" fill="none" stroke="#4a3a32" stroke-width="1.3" stroke-linecap="round"/>`);
  // the last heat of the wick lights the air round it (and the underside of her sleeve), so the black wick stands out
  C.raw(`<circle cx="${f(w2[0] - 2)}" cy="${f(w2[1] + 4)}" r="30" fill="${X.EMBER_HOT}" opacity="0.32" filter="url(#soft)"/>`); C.glow(w2[0], w2[1], 46, '#ffb050', 0.55);
  C.raw(`<path d="M${f(w0[0])},${f(w0[1] + 2)}Q${f(w1[0] - 3)},${f(w1[1])} ${f(w2[0])},${f(w2[1])}" fill="none" stroke="#0c0806" stroke-width="5.4" stroke-linecap="round"/>`);
  C.raw(`<circle cx="${f(w2[0])}" cy="${f(w2[1])}" r="9" fill="${X.EMBER_HOT}" opacity="0.55" filter="url(#soft)"/><circle cx="${f(w2[0])}" cy="${f(w2[1])}" r="3.4" fill="${X.EMBER}" stroke="#140a06" stroke-width="1"/><circle cx="${f(w2[0] - 0.8)}" cy="${f(w2[1] - 0.8)}" r="1.5" fill="${X.EMBER_HOT}"/>`);
  R.over(['hand_n']);
  // the smoke: one thin thread off the spark, straight at first, then curling up past her fingers and spreading
  const sm = [w2, [w2[0] + 2, w2[1] - 20], [w2[0] - 4, w2[1] - 44], [w2[0] + 2, w2[1] - 70], [w2[0] - 10, w2[1] - 104], [w2[0] + 8, w2[1] - 150], [w2[0] - 4, w2[1] - 200], [w2[0] + 24, w2[1] - 250]];
  P.dry(C, sm.slice(0, 5), 4.4, '#e4ded2', { dry: 0.5, body: false, op: 0.9, bristles: 3 });
  S.smoke(C, X.even(sm.slice(1), 12), 16, { col: '#a8a39a', op: 0.6 });
  console.error('  burnt wick: fists', fn.map(Math.round), ff.map(Math.round), 'wick', wick.map(Math.round), 'err', bn.d.toFixed(1), bf.d.toFixed(1));
  C._R = R; return C.svg();
};

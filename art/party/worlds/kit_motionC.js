// Repairs of the White Silence, the Spire and the Plague Road (2026-12-23, evening). New functions only.
//   lips      what an open mouth is made of, laid on kit_rime2's head(): lit lips, upper teeth, tongue, a dark red throat going to black.
//             Without it an open mouth in profile is one black slug and reads as a moustache
'use strict';
const { Q, E, INK } = require('./kit_silenceB');
const { mix } = E;
// HF the head's frame, tn its five skin tones, o the same open / wide / nose that head() was given; o.dark: how far the throat is lost (0..1)
function lips(f, HF, tn, o = {}) {
  const J = Q.FACE(o).J, k = E.len(E.sub(HF([[1, 0]])[0], HF([[0, 0]])[0])) / 96, fl = (q, c, op = 1) => f.flat(HF(q), c, { op }), st = (q, w, c, op = 1) => f.stroke(HF(q), w * k, c, { op }), jq = q => q.map(p => J(p));
  const red = o.red || '#8f4a4a', lip = mix(tn[2], red, 0.5), lit = mix(tn[0], '#d99a92', 0.45), low = mix(tn[3], red, 0.35), T = o.tooth || ['#efe8d2', '#a89c80', '#5a5040'];
  // the throat: red near the lips, black behind
  const up = [[0.392, 0.246], [0.33, 0.233], [0.26, 0.23], [0.19, 0.24], [0.142, 0.272]], dn = jq([[0.135, 0.285], [0.2, 0.3], [0.3, 0.286], [0.385, 0.272]]);
  fl([...up, ...dn], '#4a1f22'); fl([[0.3, 0.232], [0.2, 0.236], [0.142, 0.272], ...jq([[0.135, 0.285], [0.2, 0.3], [0.27, 0.292]])], '#090507', 0.6 + 0.4 * (o.dark ?? 0.5));
  // tongue, lying behind the lower teeth
  const tg = jq([[0.17, 0.294], [0.2, 0.262], [0.265, 0.236], [0.325, 0.236], [0.365, 0.262], [0.36, 0.285], [0.29, 0.296]]); fl(tg, '#8a4348'); st(jq([[0.21, 0.264], [0.27, 0.246], [0.33, 0.248]]), 3, '#c07a78', 0.9); st(jq([[0.2, 0.275], [0.27, 0.262], [0.34, 0.266]]), 1.2, '#4a1f22', 0.8);
  // teeth, upper and lower, each a little its own
  const row = (a, b, h, n, lo) => { for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 0.86) / n, P = (t, d) => { const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t + d; return lo ? J([x, y]) : [x, y]; }, hh = h * (0.82 + 0.28 * f.r()); if (o.gap === i && !lo) continue; fl([P(t0, 0), P(t1, 0), P(t1 - 0.02, hh), P((t0 + t1) / 2, hh * 1.1), P(t0 + 0.02, hh)], i / n < 0.3 ? T[1] : T[0]); st([P(t1 + 0.03, 0), P(t1 + 0.02, hh)], 0.9, INK, 0.7); } };
  row([0.225, 0.236], [0.392, 0.25], 0.036, 5, false); row([0.25, 0.292], [0.372, 0.278], -0.024, 4, true);
  // lips: the upper in shade with a lit edge, the lower full and wet
  fl([[0.41, 0.216], [0.418, 0.24], [0.4, 0.258], [0.33, 0.243], [0.26, 0.24], [0.19, 0.25], [0.138, 0.28], [0.15, 0.248], [0.2, 0.218], [0.27, 0.205], [0.34, 0.206]], lip); st([[0.405, 0.219], [0.33, 0.21], [0.25, 0.212], [0.18, 0.236]], 1.8, lit, 0.9); st([[0.402, 0.254], [0.33, 0.242], [0.26, 0.24], [0.19, 0.25], [0.142, 0.278]], 1.7, INK, 0.9);
  fl([...jq([[0.4, 0.266], [0.41, 0.286], [0.394, 0.312], [0.33, 0.326], [0.25, 0.334], [0.17, 0.316], [0.135, 0.288], [0.2, 0.3], [0.3, 0.285]])], mix(lip, low, 0.25)); st(jq([[0.392, 0.292], [0.33, 0.304], [0.26, 0.31], [0.2, 0.308]]), 3, lit, 0.95); st(jq([[0.39, 0.272], [0.3, 0.287], [0.2, 0.302], [0.138, 0.288]]), 1.4, INK, 0.85); st(jq([[0.385, 0.318], [0.32, 0.335], [0.24, 0.34]]), 1.5, INK, 0.5);
}
module.exports = { lips };
// still(f, G): an object of drawing functions that know their figure already (kit_silenceB's person().G, kit_spireB's make()), each given random numbers of
// its own as kit_motionB's steady() does for a kit: the light passes then all draw the same thing
const still = (f, G) => Object.fromEntries(Object.entries(G).map(([n, v]) => [n, typeof v !== 'function' ? v : function (...a) { const r = f.r; f.r = E.rng(1 + Math.floor(r() * 2e9)); try { return v.apply(this, a); } finally { f.r = r; } }]));
module.exports.still = still;

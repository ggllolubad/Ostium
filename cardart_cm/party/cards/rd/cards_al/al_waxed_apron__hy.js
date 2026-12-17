'use strict';
// Waxed Apron (redo). Chain (close two-shot): a foe lunges in at right and rakes its claws down at the alchemist -> he
// turns his shoulder into it, hunched, chin tucked -> the claws land on his long waxed leather apron and skid: three
// bright scratches down the wax that do not cut it, and the talons glance off its edge in a flick of wax (Gain Block).
// Stance: GUARD (new): close crop from the cap to the shins, hunched forward into the blow, chin tucked down behind the
// near shoulder, near arm hanging at his side, far arm hidden behind him.
// 3D: the alchemist faces right; his near (left) side toward us. The apron is a separate garment over the coat: a bib
// from the breastbone, hung by a strap over the shoulder and round the neck, tied round the waist (the tie passes round
// his side), its skirt falling to the shin; seen from the side it is the front of the figure, and it stands a little
// proud of the coat. The foe stands close at right facing left; its near arm reaches across, elbow down, to the apron.
// Anchors: the apron's front edge = the rig torso drawing's front edge at each height (measured); its inner edge a set
// share of the body's depth back from it; the claw tips on the apron's surface just inside its front edge at the thigh;
// the scratches run up from each tip along the drag; the foe's hand is set so its claws reach the tips, its elbow below
// the line of the arm (a bend).
// Layers: backdrop -> the foe -> the alchemist -> the apron over his coat -> its sheen -> the scratches -> the foe's
// forearm, hand and claws over the apron -> the glance-off flick -> the foe's eyes again.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, poly, smooth, INK } = K;
const g = v => (+v).toFixed(2);
module.exports = () => {
  const C = hy.card('al_waxed_apron', { land: [620, 330] });
  P.inkDefs(C);
  const scale = 1.4, base = { newRest: true, torso: 12, head: 20 }, o = { scale, hide: ['flask', 'upperarm_f', 'forearm_f', 'hand_f'], at: [300, 520] };
  const R = A.hero(C, base, o);
  const tp = R.pts('torso'), ush = R.J('upperarm_n');
  const edgeAt = (y, back = false) => { let best = back ? Infinity : -Infinity; for (const q of tp) if (Math.abs(q[1] - y) < 12) best = back ? Math.min(best, q[0]) : Math.max(best, q[0]); return best; };
  // ---- the apron's outline: front edge proud of the coat, inner edge 0.5 of the depth back, bib from the breastbone
  const y0 = ush[1] + 40, raw = [];
  for (let y = y0; y <= 640; y += 10) { let f = -Infinity; for (const q of tp) if (Math.abs(q[1] - Math.min(y, 600)) < 26) f = Math.max(f, q[0]); if (isFinite(f)) raw.push([f, y]); }
  // smooth the measured front edge (a running mean) so the bandolier's flasks do not dent it
  // fit a gentle curve (x = a + b y + c y^2, least squares) through the measured front edge, so the flasks of the
  // bandolier do not dent it; the apron hangs a little proud of the coat and flares toward the hem
  const fit = (() => { const n = raw.length; let S = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], V = [0, 0, 0];
    for (const [x, y] of raw) { const t = (y - y0) / 300, b = [1, t, t * t]; for (let i = 0; i < 3; i++) { V[i] += b[i] * x; for (let j = 0; j < 3; j++) S[i][j] += b[i] * b[j]; } }
    const det = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
    const D = det(S), co = [0, 1, 2].map(k => det(S.map((row, i) => row.map((v, j) => j === k ? V[i] : v))) / D);
    return y => { const t = (y - y0) / 300; return co[0] + co[1] * t + co[2] * t * t; }; })();
  const front = raw.map(q => [fit(q[1]) + 6 + (q[1] - y0) * 0.04, q[1]]);
  const inner = front.map(q => { const t = (q[1] - y0) / (640 - y0); return [q[0] - (62 + 56 * Math.min(1, t * 1.6)), q[1]]; });
  // ---- the foe, close at right: its near arm bent, elbow low, hand on the apron
  const yC = 430, fx = front.reduce((b, q) => Math.abs(q[1] - yC) < Math.abs(b[1] - yC) ? q : b, front[0]);
  const tips = [0, 1, 2].map(k => [fx[0] - 14 - k * 16, yC + 6 + k * 14]);
  const fat = [870, 650], h = 580, sF = h / 600, toF = p => [(p[0] - fat[0]) / sF, (p[1] - fat[1]) / sF];
  const handC = [tips[0][0] + 74, tips[0][1] - 46], elbowC = [handC[0] + 120, handC[1] + 40];
  const F = hy.foe(C, 'reach', { at: fat, h, F: [toF(elbowC), toF(handC)] });
  // ---- the alchemist, then the apron over his coat
  R.put();
  const ad = smooth([...front, ...inner.slice().reverse()], true, 0.4), cid = 'ap' + C.id_();
  C.def(`<clipPath id="${cid}"><path d="${ad}"/></clipPath>`);
  K.lit(C, () => {
    C.raw(`<path d="${ad}" fill="${C.lin('#9a5a2a', '#3a1c0c', 0)}"/>`);
    C.raw(`<g clip-path="url(#${cid})">`);
    // the leather's folds: soft vertical swells down the skirt, shade between
    for (const u of [0.3, 0.65]) C.raw(`<path d="${smooth(front.map((q, i) => [q[0] + (inner[i][0] - q[0]) * u, q[1]]), false, 0.5)}" stroke="#2a1206" stroke-width="7" fill="none" opacity="0.35"/>`);
    // the wax: a long hard highlight down the front, broken; a softer sheen beside it
    const hl = front.map((q, i) => [q[0] - 10 - 3 * Math.sin(i * 0.6), q[1]]), nH = hl.length;
    for (const [a0, a1] of [[0.06, 0.3], [0.36, 0.5], [0.58, 0.86]]) C.raw(`<path d="${smooth(hl.slice(Math.floor(nH * a0), Math.floor(nH * a1)), false, 0.5)}" stroke="#fff6e0" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.85"/>`);
    C.raw(`<path d="${smooth(front.slice(1, -1).map(q => [q[0] - 22, q[1]]), false, 0.5)}" stroke="#f0c890" stroke-width="12" fill="none" opacity="0.25"/>`);
    C.raw('</g>');
    C.raw(`<path d="${ad}" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>`);
    // the bib's top hem and the neck strap over the shoulder; the waist tie round his side
    const bt = [front[0], inner[0]], neck = R.J('head');
    C.raw(`<path d="M${g(bt[1][0] + 6)},${g(bt[1][1] + 2)}Q${g(neck[0] + 10)},${g(neck[1] + 70)} ${g(neck[0] - 6)},${g(neck[1] + 34)}" stroke="${INK}" stroke-width="9" fill="none"/><path d="M${g(bt[1][0] + 6)},${g(bt[1][1] + 2)}Q${g(neck[0] + 10)},${g(neck[1] + 70)} ${g(neck[0] - 6)},${g(neck[1] + 34)}" stroke="#7a4220" stroke-width="5" fill="none"/>`);
    const wy = R.J('pelvis')[1] - 30, wi = inner.reduce((b, q) => Math.abs(q[1] - wy) < Math.abs(b[1] - wy) ? q : b, inner[0]);
    C.raw(`<path d="M${g(wi[0] + 4)},${g(wi[1])}Q${g(wi[0] - 60)},${g(wi[1] + 8)} ${g(edgeAt(wy, true) + 20)},${g(wi[1] + 2)}" stroke="${INK}" stroke-width="8" fill="none"/><path d="M${g(wi[0] + 4)},${g(wi[1])}Q${g(wi[0] - 60)},${g(wi[1] + 8)} ${g(edgeAt(wy, true) + 20)},${g(wi[1] + 2)}" stroke="#7a4220" stroke-width="4" fill="none"/>`);
  });
  // ---- the scratches: bright skid marks up the wax from each tip (the leather is not cut: no dark gash)
  C.raw(`<g clip-path="url(#${cid})">`);
  tips.forEach((t, k) => { const a = [t[0] + 16, t[1] - 120 + k * 10], m = [t[0] + 2, (a[1] + t[1]) / 2];
    const sg = 'sc' + C.id_(); C.def(`<linearGradient id="${sg}" gradientUnits="userSpaceOnUse" x1="0" y1="${g(a[1])}" x2="0" y2="${g(t[1])}"><stop offset="0" stop-color="#fff2d0" stop-opacity="0"/><stop offset="0.5" stop-color="#fff2d0" stop-opacity="0.7"/><stop offset="1" stop-color="#ffffff" stop-opacity="1"/></linearGradient>`);
    C.raw(`<path d="M${g(a[0])},${g(a[1])}Q${g(m[0])},${g(m[1])} ${g(t[0])},${g(t[1])}" stroke="url(#${sg})" stroke-width="${6 - k}" fill="none" stroke-linecap="round"/>`); });
  C.raw('</g>');
  // ---- the claws: three hooked talons from the foe's hand, their points on the apron
  const hd = F.hand, fu = [hd[0] - F.elbow[0], hd[1] - F.elbow[1]], fl = Math.hypot(fu[0], fu[1]), fn = [fu[0] / fl, fu[1] / fl];
  const claw = (root, tp2, w) => { const m = [(root[0] + tp2[0]) / 2 - 18, (root[1] + tp2[1]) / 2 - 16], n = [tp2[1] - root[1], root[0] - tp2[0]], l = Math.hypot(n[0], n[1]), u = [n[0] / l * w, n[1] / l * w];
    const d = `M${g(root[0] + u[0])},${g(root[1] + u[1])}Q${g(m[0] + u[0] * 0.6)},${g(m[1] + u[1] * 0.6)} ${g(tp2[0])},${g(tp2[1])}Q${g(m[0] - u[0] * 0.6)},${g(m[1] - u[1] * 0.6)} ${g(root[0] - u[0])},${g(root[1] - u[1])}Z`;
    C.raw(`<path d="${d}" fill="${C.lin('#f0e6d0', '#8a7e68', 0)}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`); };
  for (let k = 0; k < 3; k++) claw([hd[0] + fn[0] * 8 + (k - 1) * 12, hd[1] + fn[1] * 8 + (k - 1) * 10], tips[k], 11 - k * 1.5);
  // the glance-off: the lowest talon has slid off the apron's front edge: a flick of wax shavings and a bright spark
  const t2 = tips[2], fe = front.reduce((b, q) => Math.abs(q[1] - t2[1] - 26) < Math.abs(b[1] - t2[1] - 26) ? q : b, front[0]);
  const sp = [fe[0] + 8, fe[1] + 4];
  C.raw(`<circle cx="${g(sp[0])}" cy="${g(sp[1])}" r="22" fill="${C.rad('rgba(255,240,200,0.8)', 'rgba(255,240,200,0)', 0.5, 0.5, 0.5)}"/>`);
  for (const [an, L] of [[-70, 22], [-25, 30], [15, 24], [55, 18], [100, 14]]) { const a = an * Math.PI / 180; C.raw(`<path d="M${g(sp[0] + Math.cos(a) * 5)},${g(sp[1] + Math.sin(a) * 5)}L${g(sp[0] + Math.cos(a) * L)},${g(sp[1] + Math.sin(a) * L)}" stroke="#fffbe8" stroke-width="2.6" stroke-linecap="round"/>`); }
  // two curls of wax scraped off and flicked away
  for (const [dx, dy, a] of [[34, -22, -20], [40, 14, 30]]) C.raw(`<path d="M${g(sp[0] + dx)},${g(sp[1] + dy)}c6,-8 14,-4 10,3c-3,4 -8,2 -6,-2" transform="rotate(${a} ${g(sp[0] + dx)} ${g(sp[1] + dy)})" fill="none" stroke="#f4dca8" stroke-width="3" stroke-linecap="round"/>`);
  A.foeEyes(C, F);
  require('fs').appendFileSync(process.env.AL_DBG || '/dev/null', `apron tips ${JSON.stringify(tips.map(t => t.map(Math.round)))} hand ${F.hand.map(Math.round)} elbow ${F.elbow.map(Math.round)} front0 ${front[0].map(Math.round)}\n`);
  return C.svg();
};

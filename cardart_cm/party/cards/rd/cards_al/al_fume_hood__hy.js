'use strict';
// Fume Hood (repair 2026-12-21). A timbered mine tunnel filling with yellow-green gas. He has gone down on his hunkers under a heavy hood of
// waxed leather, a riveted frame with a thick glass plate before his face, one fist hauling its skirt shut -> the gas rolls up the tunnel at him,
// meets the leather and parts, over his back and along the floor, and none of it gets in. (Ward and Block for himself.)
// Layers: tunnel -> gas behind -> him -> hood, plate -> fist -> gas in front.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_fume_hood', { land: [300, 240] }), L = [330, 210], r = PV.rng11(4), lit = '#e8d890';
  A.tunnel(C, { L });
  PV.steamJet(C, [[-40, 300], [160, 270], [330, 250], [470, 190], [640, 100], [860, 60]], 120, 80, { op: 0.42, seed: 4, col: '#d8d468', cool: '#8a8a38', hot: '#f8f4a0' });
  // him, down on one knee, head bowed into it
  const o = { at: [734, 462], scale: 1.18, mirror: true, hide: ['flask', 'apron', 'still'] }, R = A.fig(C, { torso: 26, head: 6, thigh_f: -86, shin_f: 92, thigh_n: -8, shin_n: 92 }, o, { n: [596, 450], f: [630, 500] });
  C.raw('<ellipse cx="720" cy="596" rx="270" ry="22" fill="#000" opacity="0.65" filter="url(#soft)"/>'); K.lit(C, () => R.draw());
  const h = R.bbox('head'), hc = [(h[0] + h[2]) / 2, (h[1] + h[3]) / 2]; PV.log('al_fume_hood', `head ${h.map(Math.round)}`);
  // the hood: peaked over the helmet, falling in heavy folds past the shoulders to the knee, its skirt dragged together in front by his fist
  const X = (x, y) => [hc[0] + x, hc[1] + y], hood = [X(-70, -84), X(-20, -122), X(40, -128), X(104, -92), X(160, -20), X(226, 80), X(290, 200), X(318, 300), X(270, 326), X(210, 312), X(150, 330), X(90, 312), X(30, 326), X(-20, 300), X(-52, 262), [604, 462], [582, 450], X(-96, 130), X(-104, 60), X(-106, -10), X(-100, -54)], hd = smooth(hood, true, 0.75), id = 'hd' + C.id_();
  const pl = [X(-104, -46), X(-46, -58), X(-20, -30), X(-16, 28), X(-44, 58), X(-100, 50)], pd = smooth(pl, true, 0.35);   // the plate, seen three-quarters on
  C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(hc[0] - 120)}" y1="${f(hc[1] - 60)}" x2="${f(hc[0] + 300)}" y2="${f(hc[1] + 160)}"><stop offset="0" stop-color="#8a6a42"/><stop offset="0.3" stop-color="#5e452b"/><stop offset="0.7" stop-color="#34261a"/><stop offset="1" stop-color="#1a130d"/></linearGradient><clipPath id="${id}c"><path d="${hd}"/></clipPath>`);
  PV.halo(C, [hc[0] - 20, hc[1] + 60], 300, 0.35, '#f0e090'); C.raw(`<path fill-rule="evenodd" d="${hd}${pd}" fill="url(#${id})" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="${smooth([...hood.slice(17), ...hood.slice(0, 6)], false, 0.75)}" stroke="${lit}" stroke-width="4" fill="none" opacity="0.8" transform="translate(3,4)"/><g clip-path="url(#${id}c)">`);
  for (const [q, w] of [[[X(20, -110), X(44, -40), X(60, 60), X(56, 180), X(80, 320)], 13], [[X(84, -84), X(120, 0), X(150, 120), X(160, 320)], 14], [[X(140, -10), X(186, 90), X(226, 200), X(236, 320)], 12], [[X(-6, 70), X(4, 140), X(-10, 210), X(20, 320)], 12], [[[610, 454], X(-20, 150), X(20, 100), X(40, 70)], 11], [[[614, 462], X(10, 200), X(70, 170), X(120, 160)], 12], [[[612, 470], X(-6, 246), X(30, 260), X(60, 320)], 11]]) { const d = smooth(q, false); C.raw(`<path d="${d}" stroke="#0c0805" stroke-width="${w * 1.8}" fill="none" opacity="0.45" filter="url(#soft)" stroke-linecap="round"/><path d="${d}" stroke="#0c0805" stroke-width="${w * 0.45}" fill="none" stroke-linecap="round" opacity="0.8"/><path d="${d}" stroke="#d8b884" stroke-width="3" fill="none" opacity="0.42" stroke-linecap="round" transform="translate(-7,1)"/>`); }
  for (let i = 0; i < 60; i++) { const p = X(-90 + r() * 380, -110 + r() * 420); C.raw(`<path d="M${p.map(f)}q${f(r() * 10)},${f(-4 + r() * 8)} ${f(8 + r() * 12)},${f(-3 + r() * 6)}" stroke="${r() < 0.5 ? '#0c0805' : '#c8a470'}" stroke-width="1.6" fill="none" opacity="0.4"/>`); } C.raw('</g>');
  // a stitched seam over the crown
  { const q = PV.curve([X(-40, -100), X(20, -92), X(80, -60), X(130, 10), X(180, 100)], 40); C.raw(`<path d="${smooth(q, false)}" stroke="#1a1009" stroke-width="3" fill="none"/>`); for (let i = 1; i < 40; i += 2) C.raw(`<path d="M${f(q[i][0] - 5)},${f(q[i][1] + 5)}l9,-9" stroke="#d8c090" stroke-width="2.4" opacity="0.8"/>`); }
  // plate: brass frame with rivets, thick glass over his face, the gas shining in it
  C.raw(`<path d="${pd}" fill="#a8b878" opacity="0.2"/><path d="M${X(-92, -30).map(f)}L${X(-56, -42).map(f)}M${X(-94, -6).map(f)}L${X(-34, -34).map(f)}M${X(-60, 44).map(f)}L${X(-28, 20).map(f)}" stroke="#fdffe0" stroke-width="6" stroke-linecap="round" opacity="0.6"/><path d="${pd}" fill="none" stroke="${INK}" stroke-width="22" stroke-linejoin="round"/><path d="${pd}" fill="none" stroke="#a8803c" stroke-width="15" stroke-linejoin="round"/><path d="${pd}" fill="none" stroke="#f0d898" stroke-width="3" stroke-linejoin="round" transform="translate(-3,-4)" opacity="0.8"/>`);
  { const c = PV.curve([...pl, pl[0]], 60); for (let i = 0; i < 60; i += 5) C.raw(`<circle cx="${f(c[i][0])}" cy="${f(c[i][1])}" r="4.4" fill="#6a4a1c" stroke="${INK}" stroke-width="1.8"/><circle cx="${f(c[i][0] - 1.4)}" cy="${f(c[i][1] - 1.6)}" r="1.5" fill="#fff0c0"/>`); }
  R.top(['hand_n']);
  // the gas: comes in one roll, breaks on the hood, goes over it and under it
  A.gasRoll(C, [[-80, 330], [80, 316], [220, 306], [330, 262], [400, 170], [470, 78], [580, 20], [760, 14]], 104, 24, { seed: 5, n: 40, fade: [[480, 150], [800, 0]] }); A.gasRoll(C, [[-80, 450], [120, 456], [280, 486], [420, 540], [560, 580], [760, 596]], 96, 22, { seed: 8, n: 36, fade: [[430, 520], [820, 600]] });
  return C.svg();
};

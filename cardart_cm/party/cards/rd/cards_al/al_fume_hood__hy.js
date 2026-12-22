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
  const pl = [X(-116, -62), X(-40, -78), X(4, -44), X(10, 36), X(-26, 76), X(-110, 66)], pd = smooth(pl, true, 0.35);   // the plate, seen three-quarters on
  C.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(hc[0] - 120)}" y1="${f(hc[1] - 60)}" x2="${f(hc[0] + 300)}" y2="${f(hc[1] + 160)}"><stop offset="0" stop-color="#8a6a42"/><stop offset="0.3" stop-color="#5e452b"/><stop offset="0.7" stop-color="#34261a"/><stop offset="1" stop-color="#1a130d"/></linearGradient><clipPath id="${id}c"><path d="${hd}"/></clipPath>`);
  PV.halo(C, [hc[0] - 20, hc[1] + 60], 300, 0.35, '#f0e090'); C.raw(`<path fill-rule="evenodd" d="${hd}${pd}" fill="url(#${id})" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="${smooth([...hood.slice(17), ...hood.slice(0, 6)], false, 0.75)}" stroke="${lit}" stroke-width="4" fill="none" opacity="0.8" transform="translate(3,4)"/><g clip-path="url(#${id}c)">`);
  for (const [q, w] of [[[X(84, -84), X(120, 0), X(150, 120), X(160, 320)], 14], [[X(140, -10), X(186, 90), X(226, 200), X(236, 320)], 12], [[[604, 452], X(24, 220), X(-8, 160), X(-18, 104)], 9], [[[608, 450], X(50, 214), X(44, 140), X(30, 78)], 11], [[[614, 454], X(76, 224), X(92, 160), X(88, 90)], 10], [[[618, 460], X(88, 262), X(116, 228), X(128, 190)], 8], [[[612, 474], X(66, 306), X(74, 320), X(78, 330)], 8]]) { const d = smooth(q, false); C.raw(`<path d="${d}" stroke="#0c0805" stroke-width="${w * 1.8}" fill="none" opacity="0.45" filter="url(#soft)" stroke-linecap="round"/><path d="${d}" stroke="#0c0805" stroke-width="${w * 0.45}" fill="none" stroke-linecap="round" opacity="0.8"/><path d="${d}" stroke="#d8b884" stroke-width="3" fill="none" opacity="0.42" stroke-linecap="round" transform="translate(-7,1)"/>`); }
  for (let i = 0; i < 60; i++) { const p = X(-90 + r() * 380, -110 + r() * 420); C.raw(`<path d="M${p.map(f)}q${f(r() * 10)},${f(-4 + r() * 8)} ${f(8 + r() * 12)},${f(-3 + r() * 6)}" stroke="${r() < 0.5 ? '#0c0805' : '#c8a470'}" stroke-width="1.6" fill="none" opacity="0.4"/>`); } C.raw('</g>');
  // a stitched seam over the crown
  { const q = PV.curve([X(-40, -100), X(20, -92), X(80, -60), X(130, 10), X(180, 100)], 40); C.raw(`<path d="${smooth(q, false)}" stroke="#1a1009" stroke-width="3" fill="none"/>`); for (let i = 1; i < 40; i += 2) C.raw(`<path d="M${f(q[i][0] - 5)},${f(q[i][1] + 5)}l9,-9" stroke="#d8c090" stroke-width="2.4" opacity="0.8"/>`); }
  // plate: brass frame with rivets, thick glass over his face, the gas shining in it
  C.def(`<clipPath id="${id}p"><path d="${pd}"/></clipPath><filter id="${id}l"><feColorMatrix type="matrix" values="1.75 0 0 0 0.06 0 1.68 0 0 0.05 0 0 1.35 0 0.02 0 0 0 1 0"/></filter>`); C.raw(`<g clip-path="url(#${id}p)"><rect x="300" y="0" width="500" height="400" fill="#4a4630"/><g filter="url(#${id}l)">`); R.top(['torso', 'head']); C.raw('</g></g>');
  C.raw(`<path d="${pd}" fill="#a8b878" opacity="0.1"/><path d="M${X(-92, -30).map(f)}L${X(-56, -42).map(f)}M${X(-94, -6).map(f)}L${X(-34, -34).map(f)}M${X(-34, 58).map(f)}L${X(-6, 30).map(f)}" stroke="#fdffe0" stroke-width="5" stroke-linecap="round" opacity="0.32"/><path d="${pd}" fill="none" stroke="${INK}" stroke-width="22" stroke-linejoin="round"/><path d="${pd}" fill="none" stroke="#a8803c" stroke-width="15" stroke-linejoin="round"/><path d="${pd}" fill="none" stroke="#f0d898" stroke-width="3" stroke-linejoin="round" transform="translate(-3,-4)" opacity="0.8"/>`);
  { const c = PV.curve([...pl, pl[0]], 60); for (let i = 0; i < 60; i += 5) C.raw(`<circle cx="${f(c[i][0])}" cy="${f(c[i][1])}" r="4.4" fill="#6a4a1c" stroke="${INK}" stroke-width="1.8"/><circle cx="${f(c[i][0] - 1.4)}" cy="${f(c[i][1] - 1.6)}" r="1.5" fill="#fff0c0"/>`); }
  R.top(['hand_n']);
  // the gas: comes in one roll, breaks on the hood, goes over it and under it
  const GG = { body: '#b2aa4a', shade: '#5e5a22', lite: '#f6f0a4' }; A.softGas(C, [[-80, 330], [80, 318], [210, 304], [310, 256], [376, 160], [440, 66], [560, 14], [760, 6]], 104, 30, Object.assign({ seed: 5, n: 26, curls: 8, wisps: 7, fade: [[470, 130], [820, 0]] }, GG)); A.softGas(C, [[-80, 450], [120, 456], [280, 486], [420, 540], [560, 584], [760, 600]], 96, 26, Object.assign({ seed: 8, n: 24, curls: 7, wisps: 6, fade: [[430, 520], [820, 600]] }, GG));
  return C.svg();
};

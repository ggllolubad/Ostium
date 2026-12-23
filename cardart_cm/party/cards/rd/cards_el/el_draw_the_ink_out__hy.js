'use strict';
// Siphon (EA, 2026-12-22). A camp surgeon's tent at dusk. The bulwark sits on a chest, a dark sickness in his shoulder plate. The elementalist holds a bent glass siphon in both fists, its short leg in the plate -> the sickness goes up through
// the glass and over the bend -> and runs out of the long leg on to the foe that is leaping at them. Layers: tent -> door, chest -> foe -> bulwark -> him -> siphon -> fists -> what runs out -> hit.
const { K, A, PV, M, W, E5, E6, V3, hy, f, smooth, G, foe7, him7, iceRush, gush, solid, shadow, surgeonTent, darkVein, mix } = require('../parts_el7');
module.exports = (course = 'fire') => {
  const C = hy.card('el_draw_the_ink_out', { land: [700, 340], course }), cl = M.CC[course][3], c = surgeonTent(C), gy = 640;
  W.doorAt(C, [78, 470], -8, 0.62);
  // the chest he sits on
  const bs = 0.84, hp = [236, 500]; shadow(C, 214, gy - 8, 130, 16, 0.6); c.box(-1.62, -0.92, 0, 0.42, 2.0, 2.35, '#7a5638'); { const a = c.P(-1.62, 0.42, 2.0), b = c.P(-0.92, 0.42, 2.0), d = c.P(-0.92, 0, 2.0); for (const t of [0.14, 0.86]) C.raw(`<path d="M${G(a[0] + (b[0] - a[0]) * t - 7)},${G(a[1])}h14V${G(d[1])}h-14Z" fill="#5c5854" stroke="#0c0a08" stroke-width="3"/>`); }
  // the foe, leaping in from the flap
  const F = foe7(C, null, [], { p: [922, 664], k: 1.03, L: [640, 330], lit: cl, glow: 0.36, bend: [44, 38, 20, -14, -38], dy: [0, 0, 4, 10, 14], face: -1, head: 8, eyes: 'slit', seed: 5, near: { sh: [-8, -282], el: [-84, -262], wr: [-142, -318], hand: 'open' } });
  F.axe([30, -286], [88, -334], [66, -414], -84, 104, 62, -1, 66);
  const klit = { solid: 1, dx: -3, dy: 2.4 }, R = W.him(C, { torso: 2, head: -8 }, { lit: klit, at: hp, scale: bs, feet: { n: [hp[0] + 150, gy - 36], f: [hp[0] + 116, gy - 44] } }, { n: { to: [hp[0] + 104, hp[1] - 24], grip: 20, bend: 1, len: 1.3 }, f: { to: [hp[0] + 132, hp[1] - 34], grip: 20, bend: 1, len: 1.3 } });
  R.draw();
  // his near thigh in plate, out from under the mail to the knee, the knee cop over the top of the shin; his fists on it
  { const kn = R.J('shin_n'), hp2 = R.J('thigh_n'), a = [hp2[0] + (kn[0] - hp2[0]) * 0.16, hp2[1] + (kn[1] - hp2[1]) * 0.16 + 6], ST = { col: '#5a5b5f', dark: '#17171a', lite: '#85837e', w: 4.4, lx: -1 }; K.lit(C, () => { A.tube(C, [a, [(a[0] + kn[0]) / 2, (a[1] + kn[1]) / 2 - 3], [kn[0] - 4, kn[1]]], 52, 42, ST); for (const t of [0.8]) { const p = [a[0] + (kn[0] - a[0]) * t, a[1] + (kn[1] - a[1]) * t]; C.raw(`<path d="M${G(p[0] - 4)},${G(p[1] - 24)}q9,24 0,47" stroke="#17171a" stroke-width="3" fill="none"/>`); } C.raw(`<path d="${smooth([[kn[0] - 20, kn[1] - 22], [kn[0] + 6, kn[1] - 27], [kn[0] + 25, kn[1] - 10], [kn[0] + 25, kn[1] + 14], [kn[0] + 8, kn[1] + 29], [kn[0] - 14, kn[1] + 22]])}" fill="#6c6e73" stroke="#17171a" stroke-width="4.4"/><path d="M${G(kn[0] - 8)},${G(kn[1] - 18)}q22,4 24,28" stroke="#c4c0b6" stroke-width="3" fill="none" opacity="0.6"/>`); }, { solid: 1, dx: -3, dy: 2.4 });
    // the skirt of his mail lies over the thigh and runs on into the rest of it below
    const T = (t, y) => [a[0] + (kn[0] - a[0]) * t, a[1] + (kn[1] - a[1]) * t + y], fl = [T(-0.2, -24), T(0.2, -30), T(0.56, -29), T(0.66, -12), T(0.68, 14), T(0.66, 40), T(0.6, 62), T(-0.2, 66)], id = 'ml' + C.id_(), dd = 'M' + fl.map(p => p.map(G).join(',')).join('L') + 'Z'; C.def(`<clipPath id="${id}"><path d="${dd}"/></clipPath><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0.45" stop-color="#fff"/><stop offset="0.9" stop-color="#000"/></linearGradient><mask id="${id}m"><path d="${dd}" fill="url(#${id}g)"/></mask>`); let s = ''; for (let j = 0; j < 24; j++) for (let i = -1; i < 34; i++) s += `M${G(fl[0][0] - 8 + i * 5.4 + (j % 2) * 2.7)},${G(fl[1][1] - 6 + j * 4.6)}q2.7,4.4 5.4,0`; C.raw(`<g mask="url(#${id}m)"><path d="${dd}" fill="#4e4b48"/><g clip-path="url(#${id})"><path d="${s}" stroke="#231f1d" stroke-width="1.2" fill="none"/><path d="M${T(-0.1, -22).map(G)}L${T(0.6, -20).map(G)}" stroke="#8a867e" stroke-width="7" opacity="0.35" filter="url(#soft)"/></g></g><path d="${smooth([T(0.5, -30), T(0.62, -20), T(0.68, 10), T(0.67, 34), T(0.62, 54)], false)}" fill="none" stroke="#17120f" stroke-width="4" stroke-linecap="round"/>`); Object.assign(klit, { dx: -2.4, dy: 1.8 }); R.top('f', ['hand']); R.top('n', ['fore', 'hand']); }
  const sp = [R.sh_n[0] + 4, R.sh_n[1] + 52];
  const m = him7(C, null, [], { torso: 6, head: 2 }, { p: [500, 664], k: 0.87, course, bag: false }, () => ({ n: { to: [562, 277], grip: 14, bend: 1 }, f: { to: [662, 304], grip: 20, bend: 1, len: 1.1 } }));
  m.draw();
  darkVein(C, course, sp, 36);
  const w = 11.5, q = [sp, [sp[0] - 26, sp[1] - 44], [sp[0] - 34, sp[1] - 110], [sp[0] - 6, sp[1] - 164], [sp[0] + 66, sp[1] - 176], [424, 232], [540, 271], [640, 296], [694, 318], [716, 352]]; E6.glassPipe(C, q, w, course, { seed: 5 });
  // what comes out of the long leg: on to the foe's front
  const e = [717, 356], h = F.at(16, 0.78); M.light(C, course, e, 60, 0.7);
  if (course === 'toxin') V3.slimeFlow(C, M, [[e[0], e[1] - 6], [752, 380], [800, 384], [h[0] + 6, h[1]]], 26, { seed: 5, w0: 0.42, hang: [[0.3, 40, 8], [0.5, 70, 11], [0.76, 44, 9]] }); else { if (course === 'void') gush(C, course, [e[0], e[1] - 4], 40, 11, [h[0], h[1]], { w: 58, back: 26, seed: 7 }); else if (course === 'frost') iceRush(C, [e[0] - 2, e[1] - 6], h, 7, 34, 44); else M.cast(C, course, [e[0] - 8, e[1] - 18], [h[0] + 4, h[1]], { w: { fire: 66, water: 50, lightning: 80 }[course], sag: 14, seed: course === 'fire' ? 9 : 5 }); }
  solid(C, F, () => { if (course === 'water' || course === 'toxin') V3.soaked(C, M, course, F, [h[0] + 22, h[1] + 34], 50, { seed: 5 }); else { E6.take6(C, course, F, { c: [h[0] + 20, h[1] + 74], r: 50 }, { seed: 5 }); E6.hit6(C, course, h, 52, { dir: [1, 0], seed: 4, avoid: F.keep(40) }); } });
  F.eyes(); m.top('f', ['hand']); m.top('n', ['hand']); m.eye(); m.veins('n');
  return C.svg();
};
module.exports.courses = true;

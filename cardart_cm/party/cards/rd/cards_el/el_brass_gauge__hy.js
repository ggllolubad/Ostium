'use strict';
// Brass Gauge (el-p1, 2026-12-22; repaired by EG 2026-12-23; EK, 23 Dec: knock lines on the brass only). A boiler cellar. A great riveted boiler stands there with a round brass gauge as wide as his chest bolted to it. One hand flat on the plate, he leans in
// and raps the bezel with his knuckles -> the needle has swung right over to its end, and the course is alive behind the glass.
// Layers: cellar -> boiler -> pipe -> gauge -> him, far hand on the plate -> near fist.
const X = require('../parts_el19'), { K, A, PV, M, E4, E5, hy, f, him7 } = X;
const N30 = require('../parts_el30'); // VF, 23 Dec: the old frost stamp out, pointed crystals out of one bank of rime
module.exports = (course = 'fire') => N30.frost30(() => {
  const C = hy.card('el_brass_gauge', { land: [740, 270], course }), cl = M.CC[course][3], B = E5.boilerCellar(C, { bx: 800, by: 570 }), c = [742, 258], R = 134, BR = { col: '#a4782c', dark: '#2c1c06', lite: '#f4dc98', w: 4 };
  // its pipe: down from the gauge, bent over and into the boiler's side through a bolted flange
  A.tube(C, [[c[0] + 18, c[1] + 150], [c[0] + 20, 446], [c[0] + 44, 484], [c[0] + 104, 490]], 28, 28, BR); { const p = [c[0] + 116, 490]; C.raw(`<ellipse cx="${p[0] + 5}" cy="${p[1] + 4}" rx="22" ry="36" fill="#000" opacity="0.5" filter="url(#soft)"/><ellipse cx="${p[0]}" cy="${p[1]}" rx="19" ry="33" fill="#a4782c" stroke="#120a04" stroke-width="5"/><ellipse cx="${p[0] - 5}" cy="${p[1]}" rx="15" ry="28" fill="#c8963a" stroke="#120a04" stroke-width="2.6"/>`); A.tube(C, [[p[0] - 40, p[1]], [p[0] - 22, p[1]], [p[0] - 6, p[1]]], 28, 28, BR); for (const [x, y] of [[-3, -23], [6, -12], [6, 12], [-3, 23]]) C.raw(`<circle cx="${p[0] + x}" cy="${p[1] + y}" r="4.4" fill="#6a4a16" stroke="#120a04" stroke-width="2"/>`); }
  X.gauge19(C, c, R, course); M.light(C, course, c, 460, 0.4);
  const s = 1.2, hit = [c[0] - R * 1.22, c[1] + 58], m = him7(C, null, [], { torso: 20, head: -4 }, { p: [316, 812], k: s, course, hipY: 296, lit: { rim: cl } }, { n: { to: [hit[0] - 14, hit[1]], grip: 96, bend: 1, len: 1.24 }, f: { to: [586, 446], open: true, spread: 0.6, curl: 0.1, wrist: -40, bend: 1, len: 1.24 } });
  const dr = () => m.draw({ near: false }); dr(); X.glowOn(C, dr, c, 520, cl, [-20, -4], 0.95); m.top('f', ['hand']); m.eye(); m.top('n'); m.veins('n');
  // the rap
  for (const [a, l, w] of [[-98, 20, 4.4], [-72, 27, 5], [72, 27, 5], [98, 20, 4.4]]) { const t = a / 57.3, p = [hit[0] + 8 + Math.cos(t) * 38, hit[1] + Math.sin(t) * 38]; C.raw(`<path d="M${p.map(f)}L${f(p[0] + Math.cos(t) * l)},${f(p[1] + Math.sin(t) * l)}" stroke="#1a0e04" stroke-width="${w + 4}" stroke-linecap="round" opacity="0.7"/><path d="M${p.map(f)}L${f(p[0] + Math.cos(t) * l)},${f(p[1] + Math.sin(t) * l)}" stroke="#fffbe8" stroke-width="${w}" stroke-linecap="round"/>`); }
  return C.svg();
});
module.exports.courses = true;

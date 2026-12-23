'use strict';
// Glass Globe (el-p1, 2026-12-22; place and foes redrawn by EG 2026-12-23; EK, 23 Dec: his face clear of the glass, the far fingers seen through it). A stone quay at dusk, a cog moored alongside with her sail furled, a light burning out on the mole. He heaves up a great clouded glass globe in both hands -> the course turns round
// in it -> in its clear heart three foes stand, far off, each in its own colour of light.
// Drawn with him at the left and turned over at the end. Layers: harbour -> him -> far hand -> globe -> near hand.
const X = require('../parts_el19'), { K, A, PV, M, E, E4, E5, hy, f, foe10, him7 } = X;
module.exports = (course = 'fire') => {
  const C = hy.card('el_clouded_sight', { land: [720, 260], course }), cl = M.CC[course][3], c = [690, 236], R = 184; { const i0 = C.body.length, H = X.harbour13(C); H.bollard(1.12, 2.7); }
  const m = him7(C, null, [], { torso: 8, head: -4 }, { p: [300, 824], k: 1.18, course, hipY: 296, lit: { rim: cl } }, { n: { to: [c[0] - 104, c[1] + 172], open: true, spread: 0.7, curl: 0.5, wrist: -30, bend: 1, len: 1.36, hand: 36 }, f: { to: [c[0] + 12, c[1] + 172], open: true, spread: 0.9, curl: 0.25, wrist: -52, bend: 1, len: 1.6, hand: 36 } });
  const dr = () => m.draw({ near: false }); dr(); X.glowOn(C, dr, c, 520, cl, [-20, -4], 0.9);
  const oth = M.COURSES.filter(x => x !== course), pick = [oth[0], oth[2], oth[4]]; E5.seeGlobe(C, c, R, course, { inside: () => { C.raw(`<path d="M${c[0] - R},${c[1] + 66}H${c[0] + R}V${c[1] + R}H${c[0] - R}Z" fill="#10181a" opacity="0.6" filter="url(#soft)"/>`);
    for (const [i, [x, y, k, o]] of [[-96, 66, 0.28, { bend: [0, 0, 4, 8, 12], face: 1, head: -6, near: { sh: [8, -232], el: [66, -182], wr: [84, -108], hand: 'open' }, back: { arm: [[-46, -232], [-108, -254], [-112, -346]], axe: [-74, 82, 62, 1, 54] } }], [96, 68, 0.28, { bend: [0, 4, 8, 14, 20], face: -1, head: 8, near: { sh: [-28, -232], el: [-92, -188], wr: [-112, -112], hand: 'open' }, far: { sh: [40, -232], el: [98, -180], wr: [106, -100], hand: 'open' } }], [-2, 98, 0.37, { bend: [0, 0, 2, 0, -4], face: -1, head: -4, near: { sh: [-34, -232], el: [-96, -186], wr: [-104, -104], hand: 'open' }, back: { arm: [[44, -232], [104, -250], [108, -340]], axe: [-104, 82, 62, -1, 54] } }]].entries()) { const p = [c[0] + x, c[1] + y], cs = pick[i], col = M.CC[cs][cs === 'void' ? 0 : 3]; C.raw(`<path d="M${p[0] - 24},${c[1] - R}H${p[0] + 24}L${p[0] + 58},${p[1] + 8}H${p[0] - 58}Z" fill="${col}" opacity="0.62" filter="url(#soft)"/>`); PV.halo(C, [p[0], p[1] - 80], 92, 0.9, col); const F = foe10(C, null, [], Object.assign({ p, k, L: [p[0], p[1] - 220], lit: M.CC[cs][3], eyes: 'wide', seed: 5 + i, glow: 0.2, rimW: 2.6 }, o)); F.eyes(); } } });
  // the far hand holds it from behind: its spread fingers are seen through the glass
  { const id = 'gh' + C.id_(); C.def(`<clipPath id="${id}"><circle cx="${c[0]}" cy="${c[1]}" r="${R - 9}"/></clipPath>`); C.raw(`<g clip-path="url(#${id})" opacity="0.62">`); m.top('f', ['hand']); C.raw('</g>'); C.raw(`<path d="M${c[0] - R * 0.5},${f(c[1] + R * 0.82)}Q${c[0]},${f(c[1] + R * 1.04)} ${c[0] + R * 0.62},${f(c[1] + R * 0.74)}" stroke="#f4ffff" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.45"/>`); }
  m.eye(); m.top('n'); m.veins('n');
  PV.flipCard(C); return C.svg();
};
module.exports.courses = true;

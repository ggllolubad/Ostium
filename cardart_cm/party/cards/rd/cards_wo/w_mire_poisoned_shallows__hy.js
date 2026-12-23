'use strict';
// Poisoned Shallows (WB, 2026-12-23). A green-skinned pool among drowned birches, seen low over the water. The Alchemist has put his boot through the skin -> a ring runs out from it, turning yellow as it goes -> where it reaches the wading foe the water boils.
// Layers: sky, birches -> pool skin -> ring -> boil behind, foe, boil in front -> bank, him. Anchor: boot and boil, joined by the ring.
const K = require('../r2kit'), PV = require('../parts_pv'), M4 = require('../parts_al4'), A3 = require('../parts_al3'), H = require('../parts_wo2'), G = require('../parts_wo1'), { hy, smooth } = K;
module.exports = () => { const C = hy.card('w_mire_poisoned_shallows', { land: [800, 500] }), lit = '#f0e060';
  const hz = 336; H.fenSky(C, hz, { sun: [560, 168, 30], seed: 4 });
  for (const [x, y, h, w, l, sd] of [[70, 352, 330, 15, 0.02, 3], [470, 348, 260, 13, -0.03, 4], [612, 350, 300, 14, 0.03, 9], [968, 352, 300, 14, -0.02, 6], [700, 346, 200, 10, 0.05, 12]]) H.drownedBirch(C, [x, y], h, w, { lean: l, seed: sd, far: 0.75 });
  const bt = [374, 540], fx = 850, wy = 512, rx = 420, e = 0.17, ins = (x, y) => Math.hypot((x - bt[0]) / rx, (y - bt[1]) / (rx * e)) < 1;
  H.scum(C, hz + 14, 622, { skip: ins });
  C.raw(`<rect x="-10" y="${hz - 34}" width="1140" height="96" fill="${H.lin(C, [0, hz - 34], [0, hz + 62], [[0, '#c8bc78', 0], [0.5, '#c8bc78', 0.85], [1, '#c8bc78', 0]])}"/>`);
  for (const [x, y, h, w, l, sd] of [[188, 402, 420, 30, 0.03, 5], [1096, 420, 460, 34, 0.02, 8], [566, 392, 250, 24, 0.08, 7]]) { H.drownedBirch(C, [x, y], h, w, { lean: l, seed: sd, far: 0.12 }); H.rings(C, [x, y], w * 0.9, 0.24, 2, { col: '#d0d47c', w: 2.4, seed: sd }); }
  H.skinBreak(C, bt, rx, e, { to: -4, cols: ['#14180c', '#a8b44c', '#dcf024'] });
  PV.halo(C, [fx, wy], 240, 0.6, '#e8d440'); H.boil(C, [fx, wy], 156, 0.24, { seed: 6, n: 46, z: 15 });
  C.def(`<clipPath id="wfp"><path d="M-10,-10H1130V${wy + 8}H-10Z"/></clipPath>`); C.raw('<g clip-path="url(#wfp)">');
  H.armed(C, { rim: lit }, [fx + 26, wy - 250], [fx + 128, wy - 244], [fx + 172, wy - 330], 0.8, -62, { kind: 'axe', L: 112, side: -1, W: 62 });
  H.foe(C, [fx + 6, wy + 96], 540, { k: 0.8, face: -1, bend: [0, 4, 6, 18, 30], head: -16, L: [700, 560], lit, eyes: 'wide', mark: 'moss', sd: -1, shadow: false, low: false, armN: [[fx - 116, wy - 196], [fx - 140, wy - 286], { hand: 'open', flip: true }] }); C.raw('</g>');
  H.boil(C, [fx, wy + 6], 172, 0.24, { seed: 9, n: 70, z: 17, front: true });
  A3.gasMass(C, [[[fx - 170, wy - 10], [fx - 190, wy - 90], [fx - 140, wy - 170], [fx - 96, wy - 90], [fx - 110, wy - 6]], [[fx + 100, wy - 6], [fx + 130, wy - 90], [fx + 190, wy - 200], [fx + 220, wy - 110], [fx + 180, wy - 4]]].map(q => smooth(q, true, 0.9)), { body: '#d4d848', shade: '#646c18', lite: '#fff8b0', tear: 40, thin: 0.5, op: 0.8, seed: 8 });
  H.bank(C, [[-20, 548], [70, 552], [160, 556], [226, 574], [262, 600], [280, 640]], 640); H.sedge(C, [40, 556], 70, 130, { seed: 4 }); H.sedge(C, [236, 596], 40, 66, { seed: 8 });
  const s = 0.76, R = M4.man(C, { torso: 10, head: 6, thigh_f: -34, shin_f: 14, foot_f: 6, thigh_n: 16, shin_n: 10, foot_n: -6 }, { at: [246, 368], scale: s, fore: [1, 1.3], hide: ['flask'], lit: { dx: 5, dy: 4, rim: '#f0e89c' } }, { n: { to: [164, 392], hand: 'open' }, f: { to: [396, 322], hand: 'open' } });
  H.footIn(C, [bt[0] - 4, bt[1] - 14], 62, 'back', { seed: 5 }); R.put();
  H.footIn(C, [bt[0] - 4, bt[1] - 14], 62, 'front', { seed: 5 });
  return C.svg(); };

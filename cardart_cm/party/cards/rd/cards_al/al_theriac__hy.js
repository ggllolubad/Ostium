'use strict';
// Theriac (AB, 2026-12-23). An apothecary's shop by day, its wall all drawers. The great blue and white jar stands open for the company, a gilt serpent for its lid's knob -> the Vessel's cup is under its tap, the Oracle's waits its turn ->
// the Duelist has drunk already and straightens with his fist clenched. The Alchemist, behind the counter, keeps a hand on his jar. Layers: drawers, window -> three companions -> jar -> him -> counter.
const K = require('../r2kit'), A = require('../parts_al'), A3 = require('../parts_al3'), PV = require('../parts_pv'), U = require('../parts_du2'), Q = require('../parts_or4'), M = require('../parts_ve4'), VA = require('../parts_ve4a'), V5 = require('../parts_ve5'), Z = require('../parts_al6'), W = require('../parts_al7'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_theriac', { land: [560, 300] }), lit = '#ffe6b0', L = [200, 90];
  W.drawers(C, -46, 1166, 118, 508, 12, 6, { L, R: 1000 });
  // the shelf over them: a cornice, and small jars of the same white ware
  C.raw(`<rect x="-10" y="-10" width="1140" height="120" fill="${Z.rad(C, L, 900, [[0, '#8a7454'], [0.5, '#4a3a28'], [1, '#17100a']])}"/>`);
  [30, 104, 178, 330, 404, 760, 836, 912, 988, 1064].forEach((x, i) => { const s = i % 3 === 1 ? 0.86 : 1, o = { col: '#c4c0b0', dark: '#26282e', lite: '#fffdf0', e: 0.12, w: 3.4 }, l = A.lathe(C, [x, 100], [[0, 19], [6, 22], [30 * s, 18], [58 * s, 23], [66 * s, 17], [72 * s, 19]], o); C.raw(`<g clip-path="${l.clip}">`); for (const h of [12, 58 * s]) C.raw(`<path d="${smooth(l.ring(h, -0.98, 0.98, 12), false)}" stroke="#2c5494" stroke-width="4" fill="none"/>`); C.raw(`<path d="${Z.PL([l.at(24, -0.8), l.at(24, 0), l.at(24, 0.8), l.at(44 * s, 0.8), l.at(44 * s, 0), l.at(44 * s, -0.8)])}" fill="#2c5494" opacity="0.8"/></g>`); });
  C.raw(`<rect x="-10" y="98" width="1140" height="18" fill="${Z.rad(C, L, 900, [[0, '#c89a64'], [0.5, '#7a5636'], [1, '#22140c']])}" stroke="${INK}" stroke-width="4"/>`);
  // window light, slanting in from the upper left
  C.raw(`<path d="M60,-10L330,-10L760,640L330,640Z" fill="${Z.lin(C, [180, 0], [560, 620], [[0, '#fff0c4', 0.42], [0.7, '#fff0c4', 0.1], [1, '#fff0c4', 0]])}" ${Z.blur(C, 12)}/>`);
  const jp = [692, 412], jk = 0.8;
  // the Duelist: drunk, straight again, his fist shut; the emptied cup in his other hand
  const halo = PV.halo; halo(C, [96, 230], 210, 0.5, '#ffd070');
  const D = U.fit(C, 'duelist', { torso: -6, head: -8 }, { at: [74, 470], scale: 0.94, rot: 2, hide: ['rapier', 'dagger'] }, { n: [134, 358], f: [196, 286], feet: { n: [70, 700], f: [110, 700] } }); D.draw(); const hb = D.bbox('hand_f'), hc = [(hb[0] + hb[2]) / 2, (hb[1] + hb[3]) / 2];
  V5.goblet(C, [hc[0] - 6, hc[1] - 17], -24, 0.78, 'silver', { sh: false }); D.top(['hand_f']);
  // the Oracle, cup held ready
  const O = Q.seer(C, { at: [256, 520], scale: 0.94, torso: 4, head: 2, cls: 'oracle' }, { n: { to: [352, 392], hand: 'fist', a: 34 }, f: { to: [290, 560], hand: 'fist' } }); O.draw({ mid: () => V5.goblet(C, [353, 372], 0, 0.8, 'silver', { sh: false, inside: '#2a1a10' }) });
  // the Vessel, cup under the tap
  const cup = [506, 0], X0 = new (require('../kit').Card)('x', { back: false }), T = W.drugJar(X0, jp, jk); cup[1] = T.tap[1] + 62; cup[0] = T.tap[0];
  const mo = { at: [474, 474], scale: 0.92, legs: null }, R = M.monk(C, { torso: 5, head: 8 }, mo, { n: { to: [cup[0] - 2, cup[1] + 16], grip: -90, bend: 1 }, f: { to: [490, 470], grip: -90, bend: 1 } });
  A.lathe(C, [jp[0], 512], [[0, 90], [10, 92], [18, 80], [50, 76], [84, 80], [92, 90], [100, 90]], { col: '#8a5a34', dark: '#22120a', lite: '#f0b878', e: 0.16, w: 5 }); W.drugJar(C, jp, jk);
  VA.bright(C, 1.14, () => R.draw(), [1.02, 1, 0.94]);
  // what runs from the tap
  Z.line(C, [[T.tap[0], T.tap[1] - 4], [T.tap[0] + 1, T.tap[1] + 14], [T.tap[0], cup[1] - 34]], 11, '#1c0c04'); Z.line(C, [[T.tap[0], T.tap[1] - 4], [T.tap[0] + 1, T.tap[1] + 14], [T.tap[0], cup[1] - 34]], 6.4, '#a8581c'); Z.line(C, [[T.tap[0] - 1, T.tap[1]], [T.tap[0] - 1, cup[1] - 38]], 2, '#ffd890');
  V5.goblet(C, cup, 0, 0.84, 'silver', { sh: false, inside: '#8a4216' }); R.top('n', ['hand']);
  // him: near hand laid on the jar's shoulder
  const H = Z.al(C, { torso: 6, head: 8 }, { at: [926, 466], scale: 0.94, mirror: true, ground: false, lit: { dx: 6, dy: 4, rim: lit } }, { f: { to: [784, 314], hand: 'open', front: true, turn: 0 }, n: { hand: 'fist' } }); H.put();
  W.counter(C, 506, 536, { L: [260, 460] });
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);

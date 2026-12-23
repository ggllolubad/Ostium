'use strict';
// Cordial, al_snatch_from_the_door (B+ pass 2026-12-22). The door itself: black stone, grey light behind it, mist over the sill. The duelist is half through, his boots still across the threshold. He has gone down on one
// knee this side of it, one arm round the duelist's back, behind head and shoulders, and holds the weight up -> with the other he tips the warm cordial to the duelist's lips. Layers: hall, door -> mist -> duelist -> him -> arm -> flask.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), U = require('../parts_du2'), M4 = require('../parts_al4'), D6 = require('../parts_du6'), Y = require('../parts_fxf'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_snatch_from_the_door', { land: [640, 400] }), c = A3.deathDoor(C), cold = '#e0e6ee', warm = '#ffd080';
  const od = { at: [470, 536], scale: 1.0, rot: 46, mirror: true, hide: ['rapier', 'dagger', 'head', 'hair_queue', 'upperarm_n', 'forearm_n'] }, D = U.fit(C, 'duelist', { torso: 0, head: -26, cape: 0 }, od, { n: [500, 580], f: [440, 560], feet: { n: [226, 556], f: [186, 532] } }), S = D.J('upperarm_n');
  // his head in clear profile, laid back in the crook of the glove: nose up, lips open at the bottle's mouth
  const tl = 64, np = [622, 394], hq = (x, y) => { const c = Math.cos(tl / 57.3), s = Math.sin(tl / 57.3); return [np[0] + x * c - y * s, np[1] + x * s + y * c]; }, LP = hq(-45, -40), k = 0.86, fa = 126, FL = [LP[0] - Math.sin(fa / 57.3) * 92 * k, LP[1] + Math.cos(fa / 57.3) * 92 * k], NK = [694, 424], R = M4.man(C, { torso: 14, head: 8, thigh_n: 4, shin_n: 86, thigh_f: -84, shin_f: 84 }, { at: [872, 412], scale: 1.04, mirror: true, hide: ['flask', 'apron'], fore: [1, 1.3], lit: { dx: -7, dy: 3, rim: cold } }, { f: { to: NK, hand: 'under', front: true, turn: 0 }, n: { to: [FL[0] + 10, FL[1] + 2], hand: 'clasp', span: 1.5 } }); A2.shadow(C, 880, 596, 220, 15); R.put();
  A2.shadow(C, 430, 594, 280, 16); K.lit(C, () => D.draw(), { dx: -6, dy: -3, rim: cold });
  PV.halo(C, FL, 150, 0.4, warm); R.put({ arms: 'f' });
  { const raw = C.raw; let n = 0; C.raw = x => raw.call(C, n++ < 4 ? '' : x); D6.profileHead(C, np, 1.02, tl, { lit: '#ffd8a0' }); C.raw = raw; }   // (his tied hair lies under the glove)
  Y.clip(C, A2.PL([hq(-46, 0), hq(-20, 4), hq(8, 5), hq(36, -4), hq(40, 60), hq(-46, 60)]), () => D.top(['torso'])); Y.line(C, [hq(-22, 2), hq(-4, 7), hq(14, 6), hq(28, 0)], 4, INK);
  Y.duArm(C, [[634, 396], [614, 422], [584, 462], [554, 494], [528, 536]], [18, 31, 27, 26, 20], { k: 1, fade: [0.03, 0.24], seam: 0.15, cuts: [0.3, 0.54], lit: cold }); D.top(['hand_n']);
  // his nose, standing clear of brow and lip
  { const nz = [[-33, -84], [-41, -76], [-53, -66], [-68, -57], [-70, -51], [-62, -47], [-50, -48], [-42, -50], [-36, -58], [-30, -70]].map(e => hq(...e)), d = smooth(nz, true, 0.7); C.raw(`<path d="${d}" fill="${Y.lin(C, hq(-34, -84), hq(-52, -46), [[0, '#d2966c'], [0.55, '#e0a87c'], [1, '#9a5c3c']])}"/><path d="${smooth(nz.slice(0, 8), false, 0.7)}" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/>`); Y.line(C, [hq(-40, -73), hq(-52, -62), hq(-63, -55)], 3, '#ffdcae', 0.8); Y.line(C, [hq(-56, -50), hq(-51, -53)], 2.6, '#4a2010'); }
  { const m = [[-49, -44], [-40, -46], [-29, -41], [-34, -35], [-46, -35]].map(e => hq(...e)); C.raw(`<path d="${smooth(m, true, 0.7)}" fill="#2a0a06" stroke="#6a2e1c" stroke-width="2.6"/>`); Y.line(C, [hq(-49, -34), hq(-41, -33.5), hq(-34, -34)], 3.4, '#a85c40'); Y.line(C, [LP, hq(-37, -40), hq(-31, -39)], 6, '#f0a030'); Y.line(C, [LP, hq(-37, -40.5)], 2, '#fff4c8'); }
  A2.bigFlask(C, FL, fa, k, '#f0a030', { shape: 2, level: 0.8, cork: null }); R.put({ arms: 'n' });
  return C.svg();
};

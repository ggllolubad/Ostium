'use strict';
// Talisman (el-p2, 2026-12-22; repaired by EI, 2026-12-23). A stone bridge at dusk, its little chapel lit. He has just thrown a chain with a great flat stone on it over the duelist's head: it lands on the duelist's breast, the ward sign cut in it wakes with the course
// -> a clear shell of that light stands round the duelist, burning on the side the blow comes from -> the foe's sword glances off it.
// Drawn with him at the left, turned over at the end. Anchor: the stone on the breast. Layers: bridge -> foe -> him -> duelist -> chain (its ends go round under the hair and beard), stone -> shell -> foe's sword arm, sparks.
const Z = require('../parts_el21'), { E9, K, A, PV, M, W, E4, E6, hy, f, G, foe7, him7 } = Z, U = require('../parts_du2');
const N22 = require('../parts_el22');
const N25 = require('../parts_el25'); // EV2, 23 Dec: the courses' effects in single versions
const N30 = require('../parts_el30'); // VF, 23 Dec: the old frost stamp out, pointed crystals out of one bank of rime
module.exports = (course = 'fire') => N30.frost30(() => {
  const C = hy.card('el_warding_sigil', { land: [600, 300], course }), cl = M.CC[course][3], c = E6.chapelBridge(C);
  const sd = 0.94, du = U.fit(C, 'duelist', { torso: -6, head: 2, cape: 14 }, { at: [556, 316], scale: sd, hide: ['dagger'] }, { n: [488, 318], f: [634, 262], feet: { n: [508, 562], f: [612, 556] }, aimN: 128 }), br = [586, 212];
  U.feetShadow(C, [528, 634], 586);
  const fp = [976, 596], k = 1.12, hit = [716, 122]; Z.contact(C, fp, 1.05);
  const F = foe7(C, null, [], { p: fp, k, bend: [14, 8, 2, 0, 4], face: -1, head: 2, L: [700, 260], lit: cl, eyes: 'open', seed: 6, glow: 0.34, far: { sh: [44, -268], el: [106, -196], wr: [86, -116], hand: 'fist' } });
  const m = him7(C, null, [], { torso: 16, head: 0 }, { p: [176, 594], k: 0.94, course, legs: { n: -88, f: 84 }, hipY: 284 }, { n: { to: [322, 268], open: true, spread: 0.7, curl: 0.2, wrist: -6, bend: 1, len: 1.1 }, f: { to: [330, 356], open: true, bend: 1, len: 1.16 } });
  m.shadow(176, 598, 160); const dr = () => m.draw({ near: false, far: false }); dr(); E4.onFig(C, dr, () => PV.halo(C, br, 440, 1, cl), { op: 0.7, edge: [-14, -4] }); m.eye();
  const bub = [566, 322]; Z.dome15(C, course, bub, 192, 314, 584, 0, 0, { part: 'back' }); K.lit(C, () => du.draw(), { dx: 6, dy: 3, rim: '#ffd8a0' }); E4.onFig(C, () => du.draw(), () => PV.halo(C, [br[0] + 30, br[1]], 200, 1, cl), { op: 0.7 });
  // a light chain (no rope at any neck: FAULTS 12): round behind the neck under his hair, over the collar on both sides, down to the stone; the head is drawn again over its ends
  const R = 52, st = [br[0] - 18, br[1] + 40], top = [st[0], st[1] - R * 0.9], nk = du.J('head'); for (const q of [[[nk[0] + 3, nk[1] - 2], [nk[0] + 3 + (top[0] - nk[0] - 3) * 0.5 - 5, (nk[1] + top[1]) / 2], top], [[nk[0] + 22, nk[1] - 6], [nk[0] + 22 + (top[0] - nk[0] - 22) * 0.5, (nk[1] - 6 + top[1]) / 2], top]]) PV.chainLinks(C, q, { lk: 9, w: 2.4, col: '#b9b4a6' }); K.lit(C, () => du.top(['head']), { dx: 6, dy: 3, rim: '#ffd8a0' });
  E6.talismanStone(C, st, R, course); if (['toxin', 'water', 'frost'].includes(course)) { Z.noLive21(() => Z.dome15(C, course, bub, 192, 314, 584, -30, course === 'frost' ? -29.9 : 40, { seed: 5 })); N25[{ toxin: 'slimeShell25', water: 'waveShell25', frost: 'rimeShell25' }[course]](C, bub, 192, 314, { seed: 5 }); } else if (course !== 'fire') Z.dome15(C, course, bub, 192, 314, 584, -84, 40, { seed: course === 'lightning' ? 8 : 5 }); else { Z.noLive21(() => Z.dome15(C, 'fire', bub, 192, 314, 584, -84, 40, { seed: 5 })); Z.edgeFire21(C, Array.from({ length: 121 }, (_, i) => { const t = (-72 + i * 1.08) * Math.PI / 180; return [bub[0] + Math.cos(t) * 192, bub[1] + Math.sin(t) * 314]; }), 1, { seed: 6 }); }
  // his two hands, spread flat on the outside of the shell
  { const wr = m.wr_n, ha = -14, hk = 0.4, H = E6.hand6(C, wr, ha, hk, { course, side: 1, spread: 1.25 }), S = E6.sleeve6(C, m.el_n, wr, ha, 34 * hk, {}); { const w2 = m.wr_f, a2 = -4, k2 = 0.36, H2 = E6.hand6(C, w2, a2, k2, { course, side: 1, spread: 1.25 }), S2 = E6.sleeve6(C, m.el_f, w2, a2, 34 * k2, {}); m.top('f', ['mouth', 'fore', 'sleeve'], true); E9.graded(C, () => { S2.back(); H2.draw(); S2.front(); }); m.top('f', ['sleeve']); } m.top('n', ['mouth', 'fore', 'sleeve'], true); E9.graded(C, () => { S.back(); H.draw(); S.front(); }); m.top('n', ['sleeve']); }
  // the sword, turned aside at the shell's edge; sparks where it struck
  F.sword([-28, -270], [-92, -252], [-112, -336], Math.atan2(hit[1] - (fp[1] - 336 * k), hit[0] - (fp[0] - 112 * k)) * 57.3, 150, 11); { const h = [hit[0] + 8, hit[1] + 2]; PV.halo(C, h, 60, 0.9, '#ffffff'); for (let i = 0; i < 9; i++) { const t = (-170 + i * 27) / 57.3, l0 = 26, l1 = 40 + (i * 37 % 40); C.raw(`<path d="${M.taper([[h[0] + Math.cos(t) * l0, h[1] + Math.sin(t) * l0], [h[0] + Math.cos(t) * l1, h[1] + Math.sin(t) * l1]], 5, 0.6)}" fill="#fff8e4"/>`); } } F.eyes(); PV.flipCard(C); return C.svg();
}, { out: [566, 322] });
module.exports.courses = true;

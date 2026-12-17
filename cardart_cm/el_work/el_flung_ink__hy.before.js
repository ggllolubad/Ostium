'use strict';
// Spatter. Wide, the figure small, both arms flung up. Chain: the elementalist flicks his brass reservoir pen high over
// his head -> one long tapered stroke of bright lightning ink leaves its nib and flies out in an arc over the line of foes -> it falls on all of them -> each blot
// crackles and flashes where it lands (1 Volatile of the attuned course on every foe).
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), FX = require('../../element_fx'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_flung_ink', C = hy.card(id, { land: [800, 300], course: 'lightning' });
  P.inkDefs(C);
  const Fs = [hy.foe(C, 'stand', { at: [1040, 600], h: 360, back: true }), hy.foe(C, 'stand', { at: [885, 604], h: 330, back: true }), hy.foe(C, 'cower', { at: [730, 608], h: 360 })];
  const o = { hide: ['sign', 'book'], hand: 'hand_f' }, pose = EL.aimFar(C, { torso: -12, head: -16, upperarm_f: -140, forearm_f: 10, upperarm_n: -128, forearm_n: -10, hand_n: -10, thigh_n: -8, shin_n: 12, thigh_f: 32, shin_f: 8 }, [190, 432], 0.7, -50, o);
  const R = EL.hero(C, pose, [190, 432], 0.7, o), ax = R.gripAxis(0), g = R.grip();
  const gI = [360, 380], nI = [40, 874], s = 0.3 * 0.7, a = Math.atan2(ax[1], ax[0]) * 180 / Math.PI - Math.atan2(nI[1] - gI[1], nI[0] - gI[0]) * 180 / Math.PI, T = q => P.pinAt(gI, g, a, s, q);
  P.ground(C, 230, 100, 604);
  // the flick: a swept stroke behind the pen's swing
  const nib = T(nI);
  P.dry(C, [[nib[0] - 90, nib[1] + 60], [nib[0] - 46, nib[1] + 12], [nib[0] - 8, nib[1] - 4]], 9, C.pal[3], { dry: 1, op: 0.45, bristles: 4, body: false });
  R.put();
  EL.pin(C, id, gI, g, a, s, { filter: 'url(#fig)' });
  R.over(['hand_f']);
  // the spatter: one long tapered stroke of lightning ink flung through the air off the nib, arcing over the line
  const hits = Fs.map(F => [F.chest[0] + 26, F.chest[1] - 6]).reverse(), last = hits[hits.length - 1];
  const apex = [(nib[0] + last[0]) / 2, Math.min(nib[1], last[1]) - 150];
  const B = t => [(1 - t) * (1 - t) * nib[0] + 2 * t * (1 - t) * apex[0] + t * t * last[0], (1 - t) * (1 - t) * nib[1] + 2 * t * (1 - t) * apex[1] + t * t * last[1]];
  const arc = Array.from({ length: 14 }, (_, i) => B(i / 13));
  EL.glow(C, B(0.5), 160, 'lightning', 0.4);
  P.dry(C, arc, 30, EL.INKC.lightning.dark, { dry: 0.6, op: 0.9, bristles: 8, profile: t => 0.12 + 0.88 * Math.sin(Math.PI * Math.min(1, t * 1.1)) });
  P.dry(C, arc, 22, EL.INKC.lightning.body, { dry: 0.6, op: 1, bristles: 7, profile: t => 0.12 + 0.88 * Math.sin(Math.PI * Math.min(1, t * 1.1)) });
  P.dry(C, arc.map(q => [q[0], q[1] - 4]), 6, '#fffbe0', { dry: 0.9, op: 0.85, body: false, bristles: 2 });
  // heavy drops falling off the stroke onto the nearer foes, and on each foe a wet blot that crackles
  hits.forEach((h, i) => { if (i < hits.length - 1) { const q = B([0.58, 0.8][i]); for (const [k, r] of [[0.3, 7], [0.62, 5.5]]) { const d = [q[0] + (h[0] - q[0]) * k, q[1] + (h[1] - q[1]) * k]; C.raw(`<path d="M${f(d[0])},${f(d[1] - r * 2.4)}C${f(d[0] + r)},${f(d[1] - r)} ${f(d[0] + r)},${f(d[1] + r)} ${f(d[0])},${f(d[1] + r)}C${f(d[0] - r)},${f(d[1] + r)} ${f(d[0] - r)},${f(d[1] - r)} ${f(d[0])},${f(d[1] - r * 2.4)}Z" fill="${EL.INKC.lightning.body}" stroke="${EL.INKC.lightning.dark}" stroke-width="1.6"/>`); } }
    EL.glow(C, h, 60, 'lightning', 0.9);
    EL.inkBlot(C, h, 15, 'lightning', { runs: 1 });
    for (let k = 0; k < 4; k++) { const an = C.r() * 6.28, L = 26 + C.r() * 22; C.raw(FX.bolt(C.r, [[h[0], h[1]], [h[0] + Math.cos(an) * L * 0.5 + 6, h[1] + Math.sin(an) * L * 0.5], [h[0] + Math.cos(an) * L, h[1] + Math.sin(an) * L]], 3, FX.COL.lightning)); } });
  return C.svg();
};

'use strict';
// Hanging Day. Chain: the marked foe stands on a stool under the gallows (the card's own), its neck in the noose ->
// the duelist kicks the stool out from under it, his leg still high from the kick, all his gathered speed in it
// (Finisher) -> the stool flies away tumbling (its path streaked) -> the foe drops and hangs in the noose, its feet off
// the floor (Execute every Marked foe).
// Anchor: the gallows beam (a point of the pinned cut-out): the rope drops from it; the foe hangs under it; the noose
// is fitted to the foe's own neck (its outline's span). Layers: gallows, foe, rope, knot, loop, stool, hero.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f, poly, INK } = K;
module.exports = () => {
  const C = hy.card('du_hanging_day', { land: [760, 300] });
  const id = 'du_hanging_day', M = K.meta(id), gh = 590, s = gh / M.h, gat = [700, 612 - gh / 2 + 4], ip = [M.w / 2, M.h / 2], toC = q => P.pinAt(ip, gat, 0, s, q, true);
  P.ground(C, 700, 200);
  // the gallows without its own hanging rope (clipped out below the beam): a shorter drop is drawn to the foe's neck
  const cid = 'gl' + C.id_(); C.def(`<clipPath id="${cid}"><path d="M${[[0, 0], [669, 0], [669, 150], [520, 150], [520, 1100], [0, 1100]].map(q => toC(q).map(f).join(',')).join('L')}Z"/></clipPath>`);
  K.lit(C, () => D.pin(C, id, ip, gat, 0, s, { clip: cid, flip: true, filter: 'url(#fig)' }));
  const top = toC([560, 118]);
  // the foe hanging, feet clear of the floor
  const F = hy.foe(C, 'stand', { at: [top[0] - 14, 560], h: 430 });
  // the loop is fitted to the foe's own neck: the outline's span at collar height
  const ny = F.collar[1] - 2, sp = D.spanAt(D.foePoly(F), ny), nk = [(sp[0] + sp[1]) / 2, ny], rx = (sp[1] - sp[0]) / 2 + 5, ry = 14;
  D.rope(C, [top, [top[0] + 1, (top[1] + nk[1]) / 2], [nk[0] + rx - 8, nk[1] - 60]], 7);
  P.at(C, [nk[0] + rx - 8, nk[1] - 33], 0, 1, C2 => { for (let i = 0; i < 6; i++) { const y = -27 + i * 9; C2.cel(`M-12,${y - 4}C-12,${y - 8} 12,${y - 8} 12,${y - 4}L12,${y + 4}C12,${y + 8} -12,${y + 8} -12,${y + 4}Z`, '#b08a52', { w: 3, hatch: 0, tone: 0.2 }); } });
  { const tr = -6 * Math.PI / 180, arc = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * (1 - i / 8), x = rx * Math.cos(a), y = ry * 1.25 * Math.sin(a); arc.push([nk[0] + x * Math.cos(tr) - y * Math.sin(tr), nk[1] + x * Math.sin(tr) + y * Math.cos(tr)]); } D.rope(C, arc, 7); }
  // the duelist, his leg high from the kick, and the stool flying from under the foe
  const pose = { torso: -16, head: 6, thigh_n: -74, shin_n: 10, thigh_f: 10, shin_f: 10, upperarm_n: 20, forearm_n: -10, upperarm_f: -60, forearm_f: -30, cape: 10 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [300, 450], scale: 1.0, hide: ['rapier', 'dagger', 'upperarm_f', 'forearm_f', 'hand_f'], hand: 'hand_n' });
  const st = [F.outline[0][0] + 230, 420];
  C.streaks({ from: [st[0] - 70, st[1] + 30], dir: [-1, 0.6], n: 5, len: 140, spread: 60, col: C.pal[3], op: 0.5 });
  P.at(C, st, 40, 0.9, C2 => { C2.cel(poly([[-56, -12], [56, -12], [56, 6], [-56, 6]]), '#7a5434', { w: 4, light: poly([[-54, -10], [54, -10], [54, -5], [-54, -5]]), hatch: 0.2 });
    for (const [x0, x1] of [[-44, -58], [44, 58], [-14, -20]]) C2.cel(poly([[x0 - 6, 6], [x0 + 6, 6], [x1 + 6, 70], [x1 - 6, 70]]), '#5e3e24', { w: 3.5, hatch: 0.3 }); });
  P.ground(C, 330, 190);
  K.lit(C, () => R.draw());
  return C.svg();
};

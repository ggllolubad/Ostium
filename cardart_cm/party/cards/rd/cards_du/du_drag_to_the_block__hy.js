'use strict';
// Headsman's Block. Chain: the duelist leans back and hauls on a rope -> the rope runs taut to a noose round a foe's
// neck -> the foe is dragged stumbling forward (Pull 1), bent over, its neck going toward the notch of the headsman's
// block on the floor between them -> the block waits with the headsman's axe bitten into it and old blood in the notch:
// the foe is marked for it (Mark). The block is drawn as a real block (the cut-out is a flat board); the axe is the
// Long Blade's painted axe.
// Anchor: the foe's neck (its outline's span at collar height): the loop is fitted to it, the knot sits on its front
// end, the taut rope runs from the knot to his fist (rig). Layers: foe, block, axe, hero, slack rope, taut rope, loop, knot.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const C = hy.card('du_drag_to_the_block', { land: [600, 330] });
  const pose = { torso: -24, head: 14, upperarm_n: -14, forearm_n: -4, hand_n: 0, upperarm_f: 150, forearm_f: 10, thigh_n: -36, shin_n: 6, thigh_f: 10, shin_f: 36, cape: -6 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [250, 452], scale: 0.98, hide: ['rapier', 'dagger'], hand: 'hand_n' });
  const fist = R.J('rapier');
  // the foe, dragged forward and stumbling, its collar where the rope pulls it
  const F = hy.foe(C, 'pulled', { at: [905, 612], h: 470 });
  // the noose is fitted to the foe's own neck: the near half of a loop as wide as its outline at collar height, tilted
  // with its lean; the knot sits on the loop's front end, and the taut rope runs to that knot
  const ny = F.collar[1] + 2, sp = D.spanAt(D.foePoly(F), ny), ncx = (sp[0] + sp[1]) / 2, nrx = (sp[1] - sp[0]) / 2 + 3, ntr = -7 * Math.PI / 180, loop = [];
  for (let i = 0; i <= 8; i++) { const a = Math.PI * (1 - i / 8), x = nrx * Math.cos(a), y = 17 * Math.sin(a); loop.push([ncx + x * Math.cos(ntr) - y * Math.sin(ntr), ny + x * Math.sin(ntr) + y * Math.cos(ntr)]); }
  const neck = [loop[0][0] - 8, loop[0][1] - 2];
  P.ground(C, 250, 180); P.ground(C, 880, 150);
  // ---- the block: a squat block of elm lying on the floor, seen a little from above, the neck notch scooped across its
  // top; grain along its length, growth rings on its cut end
  const bx = 590, by = 600, W = 260, Hh = 112, dp = 44, dx = 30, nr = 40;      // front face bottom centre, size, depth
  const x0 = bx - W / 2, x1 = bx + W / 2, yt = by - Hh;
  const notch = (y, ox = 0) => { const pts = []; for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10; pts.push([bx - nr * Math.cos(a) + ox, y + Math.sin(a) * nr * 0.75]); } return pts; };
  const front = poly([[x0, by], [x1, by], [x1, yt], ...notch(yt).reverse(), [x0, yt]]);
  const topL = poly([[x0, yt], [bx - nr, yt], [bx - nr + dx, yt - dp], [x0 + dx, yt - dp]]), topR = poly([[bx + nr, yt], [x1, yt], [x1 + dx, yt - dp], [bx + nr + dx, yt - dp]]);
  const hollow = poly([...notch(yt), ...notch(yt - dp, dx).reverse()]);
  const side = poly([[x1, by], [x1 + dx, by - dp], [x1 + dx, yt - dp], [x1, yt]]);
  C.cel(side, '#6a4a2e', { w: 5, hatch: 0.1, tone: 0.1 });
  P.at(C, [x1 + dx / 2, (by + yt) / 2 - dp / 2], 0, 1, C2 => { for (const r of [8, 18, 30, 44]) C2.raw(`<ellipse cx="0" cy="2" rx="${f(r * 0.28)}" ry="${f(r)}" fill="none" stroke="#2a180c" stroke-width="1.6" opacity="0.6"/>`); C2.line('M-1,-2L2,44', { w: 2.4, col: '#1a0e06', op: 0.7 }); });
  C.cel(front, '#5a3a20', { w: 5, shadow: poly([[x0, by - 30], [x1, by - 30], [x1, by], [x0, by]]), light: poly([[x0, yt], [bx - nr, yt], [bx - nr, yt + 14], [x0, yt + 14]]), hatch: 0.3 });
  for (const [y0, k] of [[yt + 30, 0.3], [yt + 52, 0.6], [yt + 74, 0.2], [yt + 92, 0.5]]) C.line(`M${f(x0 + 8)},${f(y0)}C${f(x0 + W * 0.3)},${f(y0 + 4)} ${f(x0 + W * 0.6)},${f(y0 - 5)} ${f(x1 - 6)},${f(y0 + 2)}`, { w: 1.8, col: '#24140a', op: 0.55 });
  C.cel(topL, '#86603c', { w: 4.5, hatch: 0, tone: 0.15 }); C.cel(topR, '#86603c', { w: 4.5, hatch: 0, tone: 0.15 });
  C.cel(hollow, '#3e2614', { w: 4, shadow: poly([[bx - nr, yt - dp - 10], [bx - nr * 0.2 + dx, yt - dp - 10], [bx - nr * 0.2, yt + nr], [bx - nr, yt + nr]]), hatch: 0.25 });
  for (const [xa, l] of [[x0 + 30, 0.6], [x0 + 64, 0.8], [x1 - 40, 0.7]]) C.line(`M${f(xa)},${f(yt - 3)}l${f(dx * l)},${f(-dp * l)}`, { w: 1.8, col: '#2a1a0c', op: 0.6 });   // old chops in the top
  // blood pooled on the lip of the notch, running down the front
  P.blood(C, [bx + 2, yt + nr * 0.72], 8, { runs: 2, run: 34, fleck: 0 });
  // ---- the axe, bitten into the top left of the block, its haft standing up and back toward the duelist
  const bite = [x0 + 52 + dx * 0.5, yt - dp * 0.5 + 17], cid = 'ax' + C.id_();
  C.def(`<clipPath id="${cid}"><path d="M-100,-100L1300,-100L1300,${f(yt + 4)}L${f(x0 + 110)},${f(yt + 4)}L${f(x0 + 110)},${f(yt - dp * 0.5 + 4)}L-100,${f(yt - dp * 0.5 + 4)}Z"/></clipPath>`);
  K.lit(C, () => D.pinAlong(C, 'du_deep_cut', [705, 290], [20, 950], bite, -112, 210, { clip: cid }));
  P.chip(C, [bite[0] - 34, bite[1] - 4], 20, 0.45, '#b89060'); P.chip(C, [bite[0] + 30, bite[1] - 8], -30, 0.4, '#b89060');
  // ---- the rope: taut from his fist over the block to the noose at the foe's neck; the slack hangs from his fist
  K.lit(C, () => R.draw());
  D.rope(C, [[fist[0] - 6, fist[1] + 16], [fist[0] - 30, fist[1] + 100], [fist[0] - 16, 520], [fist[0] + 20, 592], [fist[0] - 30, 604]], 9);
  D.rope(C, [[fist[0] + 8, fist[1] + 1], [(fist[0] + neck[0]) / 2, (fist[1] + neck[1]) / 2 + 3], neck], 10);
  // the noose: the near half of a loop round the foe's neck, the knot at its front where the rope pulls
  D.rope(C, loop, 9);
  P.at(C, [loop[0][0] - 4, loop[0][1] - 2], -20, 1, C2 => { C2.cel(poly([[-11, -13], [9, -15], [13, 11], [-9, 13]]), '#a8854e', { w: 3.5, hatch: 0, light: poly([[-9, -11], [7, -13], [8, -6], [-8, -4]]) }); for (const y of [-7, 0, 7]) C2.line(`M-9,${y}L11,${y - 1}`, { w: 1.6, col: '#140a06', op: 0.7 }); });
  return C.svg();
};

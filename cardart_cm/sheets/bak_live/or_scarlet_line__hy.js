'use strict';
// Scarlet Line (or_scarlet_line, Fatebinder). Chain: the Fatebinder, crouched low in the foreground, has drawn a red line
// across the floor with a long pen, its nib still on the floor at the line's near end -> the foe has been dragged onto it
// (two scrape furrows behind its feet, it staggers) -> where it stands on her line, the line runs on up its body as a
// red cut (Deal 2, plus more for every Prime spent).
// Anchor: the line on the floor: from the pen's nib (her near fist is solved (O.reach) to a point above the nib, and the
// pen runs from the fist along the fist's grip axis down to the floor) across the floor to the foe's feet. The foe is
// placed with its feet on the line's far end; the cut starts at its feet and follows its own drawn front edge (onFoe)
// up to the chest.
// Layers: floor -> the furrows -> the foe's shadow -> the line on the floor (far thin, near broad, pooled at the nib) ->
// the foe -> the cut up its front -> the Fatebinder (near arm left for later) -> the pen -> her near arm, the fist.
const K = require('../r2kit'), P = require('../r2parts'), O = require('../parts_or'), { hy, f } = K;
module.exports = () => {
  const id = 'or_scarlet_line', C = hy.card(id, { land: [700, 300] }); P.inkDefs(C);
  O.flags(C, 360, { vp: [560, -300], lp: [640, 540], lr: 620, col: '#5e5652', lop: 0.5 });
  // ---- the Fatebinder crouched in the left foreground, hips under the frame's foot, bent over the floor
  const o = { cls: 'oracle_fatebinder', at: [210, 660], scale: 1.4, hide: ['hourglass', 'robe_front', 'quill', 'upperarm_f', 'forearm_f', 'hand_f'] }, base = { torso: 18, head: 24 };
  const R0 = O.hero(C, base, o), sh = R0.J('upperarm_n'), tN = [sh[0] + 190, 548];
  const rn = O.reach(C, base, 'n', tN, o), pose = Object.assign({}, base, rn.pose), R = O.hero(C, pose, o), q = R.fist('n');
  // the pen: along the fist's grip axis, its nib end on the floor (y 586), its top end 70 px past the fist
  const ga = R.gripAxis('n'), dn = ga[1] > 0 ? ga : [-ga[0], -ga[1]], k = (586 - q[1]) / dn[1], nib = [q[0] + dn[0] * k, q[1] + dn[1] * k], top = [q[0] - dn[0] * 46, q[1] - dn[1] * 46];
  // ---- the foe, dragged in from the right onto the line's far end, staggering
  const feet = [820, 470];
  P.ground(C, feet[0], 90, feet[1] + 2, 0.5);
  // the scrape furrows: from its feet back to the frame's right edge, two pale gouges in the floor with a lip of dust
  for (const dy of [-6, 6]) { const a = [feet[0] + 22, feet[1] + dy], b = [feet[0] + 230, feet[1] + dy * 2 + 26];
    C.raw(`<path d="M${f(a[0])},${f(a[1])} L${f(b[0])},${f(b[1])}" stroke="#1e1614" stroke-width="${f(5 + Math.abs(dy) * 0.3)}" opacity="0.7"/><path d="M${f(a[0])},${f(a[1] - 3)} L${f(b[0])},${f(b[1] - 4)}" stroke="#a89c8c" stroke-width="2" opacity="0.6"/>`); }
  // ---- the line: from the foe's feet across the floor to the nib, thin far off and broad near, ink pooled at the nib
  const lineP = [[feet[0] - 4, feet[1] + 2], O.lerp([feet[0] - 4, feet[1] + 2], nib, 0.35).map((v, j) => v + (j ? 6 : 0)), O.lerp([feet[0] - 4, feet[1] + 2], nib, 0.7).map((v, j) => v + (j ? 8 : 0)), nib];
  O.inkStroke(C, lineP, 20, { col: '#b0161a', dark: '#4e0608', lite: '#f2a8a0', pool: true });
  // ---- the foe over its own line, then the cut: the line runs on up its front edge to its chest
  const F = hy.foe(C, 'pulled', { at: feet, h: 330, weapon: 'none' });
  { const pg = O.foePoly(F), ys = []; for (let y = feet[1] - 8; y > feet[1] - 200; y -= 16) ys.push(y);
    const cut = ys.map((y, i) => { const p = O.onFoe(F, y, 0.22); return p ? [p[0] + (i % 2 ? 2 : -2), y] : null; }).filter(Boolean);
    if (cut.length > 2) O.inkStroke(C, cut, 7, { col: '#c0181a', dark: '#4e0608', lite: '#ffb0a0', pool: false });
    P.blood(C, cut[cut.length - 1], 8, { runs: 1, run: 26, fleck: 2 }); }
  // ---- the Fatebinder, then the pen, then her arm over it
  O.hero(C, pose, Object.assign({}, o, { hide: [...o.hide, 'upperarm_n', 'forearm_n', 'hand_n'] })).put();
  O.litG(C, () => { O.rod(C, top, nib, 8, { col: '#a8823a', dark: '#5a3e14', lite: '#f6e0a0' });
    const u = O.norm([nib[0] - top[0], nib[1] - top[1]]), n = [-u[1], u[0]], b = [nib[0] - u[0] * 26, nib[1] - u[1] * 26];
    C.raw(`<path d="M${f(b[0] + n[0] * 6)},${f(b[1] + n[1] * 6)} L${f(nib[0])},${f(nib[1])} L${f(b[0] - n[0] * 6)},${f(b[1] - n[1] * 6)} Z" fill="#2a2a30" stroke="#08080a" stroke-width="2"/><path d="M${f(b[0])},${f(b[1])} L${f(nib[0])},${f(nib[1])}" stroke="#b0161a" stroke-width="2"/>`); });
  R.over(['upperarm_n', 'forearm_n', 'hand_n'], true);
  if (process.env.OR_DBG) console.error(JSON.stringify({ q, nib, tN, d: rn.d, ga }));
  return C.svg();
};

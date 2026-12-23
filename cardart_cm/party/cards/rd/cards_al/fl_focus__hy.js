'use strict';
// Eyebright. Chain: seen close, the alchemist tips his head back and holds the vial of eyebright wash (the little white
// flower steeped in cold water) over his eye in his far fist -> the wash runs from its lip in a thread -> into the open
// eye, spilling over at its corner and down his temple -> the eye is washed clear and catches the light (gains Focus);
// in his other hand, low, the sprig of eyebright it was steeped from.
// Anchors: the vial's lip is placed from the rig's own eye point, the fist solved onto the vial's body; the thread starts
// at the lip and ends in the eye; the wash in the vial lies level in the card.
// Layers: the alchemist -> the sprig -> his near fist -> the vial -> his far fist over it -> the thread, the eye's
// glint, the run down his temple.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), M4 = require('../parts_al4'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('fl_focus', { land: [560, 220] });
  P.inkDefs(C);
  // the high pasture where it grows, at sunrise; more of the little white flowers in the grass by him
  M4.lay(C, () => { require('../parts_alb').dawnPasture(C); }, { wash: ['#20301c', 0.14], pool: [760, 190, 460, '#f8f0c0', 0.3], dim: 0.4 });
  { const r2 = require('../parts_pv').rng11(7); for (let i = 0; i < 34; i++) { const x = 470 + r2() * 640, y = 430 + r2() * 176, k = 0.5 + (y - 430) / 176 * 0.9; C.raw(`<path d="M${f(x)},${f(y)}q${f(2 * k)},${f(-12 * k)} ${f(-1 * k)},${f(-24 * k)}" stroke="#3e5a26" stroke-width="${f(2.6 * k)}" fill="none"/>`); for (const [dx, dy] of [[0, -26], [-7, -20], [7, -19]]) C.raw(`<ellipse cx="${f(x + dx * k)}" cy="${f(y + dy * k)}" rx="${f(5.4 * k)}" ry="${f(4.4 * k)}" fill="#f0ece2" stroke="#2a3018" stroke-width="1.6"/><circle cx="${f(x + dx * k)}" cy="${f(y + dy * k + 1)}" r="${f(1.5 * k)}" fill="#e0b428"/>`); } }

  const at = [430, 836], scale = 1.86, base = { head: -34, torso: -8 }, o = { at, scale, hide: ['flask'], hand: 'hand_f' };
  const R0 = A.hero(C, base, o), eye = R0.eye();
  // the vial tipped mouth down over the eye, its lip a thumb's length above it; the fist round its body
  const va = -152, vk = 1.65, lip = [eye[0] + 12, eye[1] - 50], vr = va * Math.PI / 180, V = q => [lip[0] + (q[0] * Math.cos(vr) - q[1] * Math.sin(vr)) * vk, lip[1] + (q[0] * Math.sin(vr) + q[1] * Math.cos(vr)) * vk];
  const ff = [at[0] + 196, at[1] - 292], tl = va - 90;
  const R = M4.man(C, base, { at, scale, rot: 2 }, { f: { to: V([0, 84]), grip: tl, maxBend: 70, front: true, top: true, held: C2 => vial(C2) }, n: { to: ff, grip: -70, maxBend: 70, held: C2 => sprig(C2) } });
  // the sprig of eyebright in the near fist, low: thin stems, small toothed leaves, white flowers veined purple, yellow throats
  const sprig = C => A.inImg(C, [0, 0], ff, -70, 1.15, C2 => {
    C2.raw(`<path d="M-34,-5L4,-3M-30,4L4,2M-36,0L4,0" stroke="#2c4418" stroke-width="3.4" fill="none" stroke-linecap="round"/>`);   // the cut ends below the fist
    for (const [len, bend] of [[150, 14], [130, -18], [118, 26]]) { const tip = [len, bend];
      C2.raw(`<path d="M0,0Q${len * 0.5},${bend * 0.2} ${tip[0]},${tip[1]}" stroke="#3a5a24" stroke-width="4" fill="none"/>`);
      for (const t of [0.35, 0.55, 0.75]) { const q = [len * t, bend * t * t], sg = t * 10 % 2 > 1 ? 1 : -1; C2.cel(smooth([[q[0], q[1]], [q[0] + 8, q[1] + sg * 6], [q[0] + 16, q[1] + sg * 12], [q[0] + 6, q[1] + sg * 13], [q[0] - 2, q[1] + sg * 6]], true, 0.7), '#4e7a30', { w: 2, tone: 0.1, hatch: 0 }); }
      for (const [dx, dy, r] of [[0, 0, 11], [-12, -9, 9], [-10, 10, 8]]) { const c = [tip[0] + dx, tip[1] + dy]; C2.raw(`<path d="M${f(len * 0.8)},${f(bend * 0.62)}Q${f(len * 0.9)},${f(bend * 0.8)} ${f(c[0])},${f(c[1])}" stroke="#3a5a24" stroke-width="3" fill="none"/>`);
        const fl = smooth([[c[0] - r, c[1]], [c[0] - r * 0.4, c[1] - r * 1.1], [c[0] + r * 0.6, c[1] - r * 0.9], [c[0] + r, c[1] - r * 0.1], [c[0] + r * 0.5, c[1] + r * 0.9], [c[0] - r * 0.6, c[1] + r * 0.8]], true, 0.8);
        C2.cel(fl, '#f2eee8', { w: 2.2, tone: 0.1, hatch: 0 });
        for (const a of [-0.8, 0, 0.8]) C2.raw(`<path d="M${f(c[0])},${f(c[1])}l${f(Math.cos(a + 3.4) * r * 0.8)},${f(Math.sin(a + 3.4) * r * 0.8)}" stroke="#7a4a9a" stroke-width="1.4"/>`);
        C2.raw(`<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(r * 0.28)}" fill="#e8c030" stroke="#5a4010" stroke-width="1"/>`); } }
  });

  // the vial, the wash lying level in it and reaching its lip, one small flower floating in it
  const fl0 = [8, 46];
  const vial = C => A.phial(C, lip, va, vk, { liq: '#a9cbbf', level: lip[1] - 30, fn: C2 => C2.raw(`<circle cx="${fl0[0]}" cy="${fl0[1]}" r="6" fill="#f4f0ea" stroke="#5a6a52" stroke-width="1.2"/><circle cx="${fl0[0]}" cy="${fl0[1]}" r="2" fill="#e8c030"/>`) });
  R.put();
  // the thread of wash from the lip into the eye, and where it spills from the eye's corner down his temple
  const e = R.P('head', [324, 218]);
  A.stream(C, [[lip[0] - 2, lip[1] + 1], [lip[0] - 5, lip[1] + 16], [e[0] + 2, e[1] - 12], [e[0], e[1] - 1]], 6.5, 4, { twists: 2, lw: 1.6 });
  A.runTo(C, [[e[0] - 9, e[1] + 5], [e[0] - 20, e[1] + 14], [e[0] - 32, e[1] + 30]], 3.6, 2, { col: '#a9cfdc', rim: '#24404e', lite: '#ffffff', bead: 1.7, lw: 1.6 });
  A.bead(C, [e[0] + 16, e[1] - 4], 2.4, [1, -0.5]); A.bead(C, [e[0] - 20, e[1] - 8], 1.9, [-1, -0.6]);
  // the eye, washed clear: a cold hard catch-light in it and a soft brightness round it
  C.glow(e[0], e[1], 38, '#e8f4ff', 0.9);
  C.raw(`<ellipse cx="${f(e[0] + 1)}" cy="${f(e[1] - 1)}" rx="4.6" ry="3" fill="#ffffff"/><circle cx="${f(e[0] + 3)}" cy="${f(e[1] - 2)}" r="1.4" fill="#ffffff"/>`);
  return C.svg();
};

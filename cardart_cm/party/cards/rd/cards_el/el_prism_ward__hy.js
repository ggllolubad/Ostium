'use strict';
// Prism Ward. Holding the prism up to the light, the spare arm hanging; two heroes. Chain: the foes beyond are painted
// in their colours -> the elementalist holds his prism up between them and the bulwark -> their light passes through it
// and breaks -> one band of split colour crosses to the bulwark's door and wraps it as a ward (Block, and
// Ward for each course).
// Anchors: the prism stands on his far fist (its lower corner in the grip); its facets are drawn on the cut-out's own
// vertices; the band leaves its own rainbow edge and wraps the bulwark's door, whose box is measured from his rig.
// Layers: bulwark; elementalist; foes and their one colour each; the beam; prism and its glass; his fist; the band.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_prism_ward', C = hy.card(id, { land: [700, 260], course: 'water' });
  P.inkDefs(C);
  // the bulwark at the left, the elementalist before him holding the prism up toward the foes on the right
  const B = P.bulwark(C, { torso: 2, head: -4 }, [190, 450], 0.8, {});
  const o = { hide: ['sign', 'book'], hand: 'hand_f' }, base = Object.assign({ torso: 4, head: -8, upperarm_f: -98, forearm_f: 6, hand_f: 10, thigh_n: -14, shin_n: 16, thigh_f: 12 }, EL.HANG);
  const R = EL.hero(C, base, [440, 490], 0.95, o), g = R.grip();
  const Fs = [hy.foe(C, 'stand', { at: [1016, 600], h: 370, back: true }), hy.foe(C, 'stand', { at: [884, 604], h: 410, back: true })];
  const cols = ['fire', 'lightning', 'toxin', 'water', 'void', 'frost'];
  // the light's source: the foes beyond, one colour on each (on its measured breast)
  Fs.forEach((F, j) => EL.inFoe(C, F, () => EL.inkBlot(C, EL.onFoe(F, 0.6, 0.42), 15, ['fire', 'water'][j], { runs: 1 })));
  // the prism: its lower corner in his fist, its rainbow edge toward the bulwark
  const s = 0.16, ip = [250, 6], Pq = q => P.pinAt(ip, g, 180, s, q);
  B.put();
  R.put();
  // the foes' light into the prism's plain side: a soft beam from them to its face
  const inP = Pq([40, 400]);
  C.raw(`<path d="M${f(Fs[1].chest[0] - 30)},${f(Fs[1].chest[1] - 40)}L${f(inP[0] + 4)},${f(inP[1] - 24)}L${f(inP[0] + 4)},${f(inP[1] + 24)}L${f(Fs[1].chest[0] - 30)},${f(Fs[1].chest[1] + 50)}Z" fill="#fff4d8" opacity="0.26" filter="url(#soft)"/>`);
  EL.pin(C, id, ip, g, 180, s, { filter: 'url(#fig)' });
  // real glass: its facets (the cut-out's own vertices, read off its pixels, drawn in its own frame) each a different
  // value, the edge that faces the light bright, one caught highlight
  EL.inImg(C, ip, g, 180, s, C2 => { const cen = [435, 430], V = [[250, 12], [560, 192], [808, 252], [826, 636], [698, 902], [412, 806], [192, 688], [30, 488], [14, 204]].map(q => [cen[0] + (q[0] - cen[0]) * 0.95, cen[1] + (q[1] - cen[1]) * 0.95]);
    const val = ['rgba(255,255,255,0.34)', 'rgba(18,36,66,0.30)', 'rgba(255,255,255,0.10)', 'rgba(18,36,66,0.46)', 'rgba(110,160,205,0.30)', 'rgba(255,255,255,0.26)', 'rgba(18,36,66,0.22)', 'rgba(255,255,255,0.44)', 'rgba(18,36,66,0.36)'];
    V.forEach((q, i) => { const q2 = V[(i + 1) % V.length]; C2.raw(`<path d="M${cen[0]},${cen[1]}L${f(q[0])},${f(q[1])}L${f(q2[0])},${f(q2[1])}Z" fill="${val[i]}"/>`); });
    C2.raw(`<path d="M${f(V[6][0])},${f(V[6][1])}L${f(V[7][0])},${f(V[7][1])}L${f(V[8][0])},${f(V[8][1])}L${f(V[0][0])},${f(V[0][1])}" fill="none" stroke="#ffffff" stroke-width="16" stroke-linejoin="round" stroke-linecap="round" opacity="0.9"/>`);
    C2.raw(`<ellipse cx="150" cy="330" rx="70" ry="16" transform="rotate(-62 150 330)" fill="#ffffff" opacity="0.85"/><ellipse cx="250" cy="560" rx="34" ry="9" transform="rotate(-50 250 560)" fill="#ffffff" opacity="0.6"/>`); });
  R.over(['hand_f']);
  // ONE band of split colour leaves the prism's rainbow edge (its own image points), crosses to the bulwark's door
  // (measured from his rig) and wraps it twice as a ward: six thin stripes lying side by side
  const db = B.bbox('door'), DW = db[2] - db[0], DH = db[3] - db[1], e = Pq([790, 440]);
  const passes = [[e, [(e[0] + db[2]) / 2, (e[1] + db[1] + DH * 0.2) / 2 - 16], [db[2] + 2, db[1] + DH * 0.24], [db[0] + DW * 0.5, db[1] + DH * 0.31], [db[0] - 3, db[1] + DH * 0.4]], [[db[2] + 3, db[1] + DH * 0.56], [db[0] + DW * 0.5, db[1] + DH * 0.64], [db[0] - 3, db[1] + DH * 0.74]]];
  for (const pth of passes) { EL.glow(C, pth[pth.length - 2], 70, 'water', 0.35);
    cols.forEach((cs, i) => { const o2 = (i - 2.5) * 3.4, L = pth.map((q, k) => { const a = pth[Math.max(0, k - 1)], b = pth[Math.min(pth.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] - (b[1] - a[1]) / l * o2, q[1] + (b[0] - a[0]) / l * o2]; });
      P.dry(C, L, 3.8, EL.INKC[cs].glow, { dry: 0.5, op: 0.95, bristles: 2, body: true }); }); }
  return C.svg();
};

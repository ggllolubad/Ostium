'use strict';
// Through and Through. Stance LOW (2/2: the rig's own low ready, mirrored, just after the loose). Reversed, wide.
// Chain: the Pursuivant (mirrored, right, in the arched mouth of a passage) has just loosed -> one bolt along a level
// line at chest height -> through four hooded foes in single file down the narrow vaulted passage (an entry hole with
// blood on each one's right side, cloth torn out on its left, each jolted a different way; the second has turned to
// run and is hit from behind) -> the bolt leaving the last one and burying its head in the end wall (stone chips).
// 3D: side-on cutaway; the back wall of coursed stone close behind them, a barrel vault just over their hoods (its
// courses crowd together toward the crown; a transverse rib between each pair of foes), the floor fades.
// Anchors: the line is level at the foes' mean measured chest height; entries/exits from crossings() of each outline.
// Layers: vault -> back wall + ribs -> floor -> end wall -> foes (each with its holes) -> trails between -> bolt -> him
// -> the mouth's jamb.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), { hy, f, INK } = K;
Object.assign(hy.FOE_POSES, { pv_tt_jolt: { lean: -12, head: -18, squash: 0.95 }, pv_tt_fold: { lean: 18, head: 30, squash: 0.9 }, pv_tt_back: { lean: -22, head: -30 }, pv_tt_run: { lean: 14, head: -8 } });
module.exports = () => {
  const C = hy.card('pv_through_and_through', { land: [1010, 230] });
  P.inkDefs(C);
  let z = 17; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const VB = 186, FL = 548;   // the vault springs at VB; the floor meets the back wall at FL
  // ---- the vault: seen from below as it curves up and toward us: its courses grow toward the frame's top, it lies in
  // shadow (darker upward), and the transverse ribs spring from corbels on the string course and flare outward as they
  // come nearer
  C.raw(`<rect x="0" y="0" width="1120" height="${VB}" fill="#221b16"/>`);
  { let y = VB, h = 22; while (y > 0) { const y0 = y - h; let x = -rnd() * 80; while (x < 1120) { const w = 120 + rnd() * 60 + h * 2, t = rnd();
        C.raw(`<rect x="${f(x + 2)}" y="${f(y0 + 1.5)}" width="${f(w - 4)}" height="${f(h - 3)}" fill="${['#3a3028', '#342b24', '#40352c'][Math.floor(t * 3)]}" stroke="#16110d" stroke-width="2.2"/><path d="M${f(x + 4)},${f(y0 + 3)}L${f(x + w - 6)},${f(y0 + 3)}" stroke="#8a7460" stroke-width="1.6" opacity="0.35"/>`); x += w; }
      y = y0; h *= 1.3; } }
  C.def(`<linearGradient id="vsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0.82"/><stop offset="1" stop-color="#000" stop-opacity="0.25"/></linearGradient>`);
  C.raw(`<rect x="0" y="0" width="1120" height="${VB}" fill="url(#vsh)"/>`);
  for (const x of [268, 462, 652]) { const dx = (x - 560) * 0.5, w0 = 30, w1 = 62;
    C.raw(`<path d="M${x - w0 / 2},${VB}Q${x - w0 / 2 + dx * 0.15},${VB * 0.45} ${x - w1 / 2 + dx},-4L${x + w1 / 2 + dx},-4Q${x + w0 / 2 + dx * 0.15},${VB * 0.45} ${x + w0 / 2},${VB}Z" fill="#3e332a" stroke="#120d0a" stroke-width="2.6"/><path d="M${x + w0 / 2 - 3},${VB - 2}Q${x + w0 / 2 + dx * 0.15 - 3},${VB * 0.45} ${x + w1 / 2 + dx - 4},-4" stroke="#8a7460" stroke-width="2" fill="none" opacity="0.5"/>`);
    for (let i = 1; i < 6; i++) { const t = i / 6, yy = VB * (1 - t), xc = x + dx * t * t, ww = (w0 + (w1 - w0) * t) / 2; C.raw(`<path d="M${f(xc - ww)},${f(yy)}L${f(xc + ww)},${f(yy)}" stroke="#120d0a" stroke-width="2"/>`); }
    C.raw(`<path d="M${x - 22},${VB + 14}L${x + 22},${VB + 14}L${x + 14},${VB + 34}L${x - 14},${VB + 34}Z" fill="#54463a" stroke="#120d0a" stroke-width="2.4"/><path d="M${x - 20},${VB + 16}L${x + 20},${VB + 16}" stroke="#b8a084" stroke-width="2" opacity="0.6"/>`); }
  C.raw(`<rect x="0" y="${VB - 30}" width="1120" height="30" fill="url(#vsh)" opacity="0"/>`);
  // ---- the back wall: coursed blocks, each with a lit top edge and a shaded foot, darker toward the left (away from the mouth)
  { let y = VB + 14, row = 0; while (y < FL + 10) { const h = 44 + rnd() * 6; let x = (row % 2) * -60 - rnd() * 30; while (x < 1120) { const w = 100 + rnd() * 60, tn = 0.85 + rnd() * 0.3;
        const col = `rgb(${Math.round(78 * tn)},${Math.round(64 * tn)},${Math.round(52 * tn)})`;
        C.raw(`<path d="M${f(x + 3)},${f(y + 2)}L${f(x + w - 3)},${f(y + 1)}L${f(x + w - 2)},${f(y + h - 3)}L${f(x + 2)},${f(y + h - 2)}Z" fill="${col}" stroke="#1a140f" stroke-width="2.4" stroke-linejoin="round"/><path d="M${f(x + 5)},${f(y + 4)}L${f(x + w - 6)},${f(y + 3)}" stroke="#a08a70" stroke-width="2" opacity="0.5"/><path d="M${f(x + 4)},${f(y + h - 5)}L${f(x + w - 5)},${f(y + h - 6)}" stroke="#1e1712" stroke-width="3" opacity="0.5"/>`);
        if (rnd() < 0.3) C.raw(`<path d="M${f(x + w * 0.3)},${f(y + h * 0.3)}l${f(8 + rnd() * 10)},${f(6 + rnd() * 6)}l${f(4)},${f(8)}" stroke="#2a2018" stroke-width="1.4" fill="none" opacity="0.7"/>`);
        x += w; } y += h; row++; } }
  // the string course the vault springs from: a moulded ledge, lit top, shadow under
  C.raw(`<rect x="0" y="${VB}" width="1120" height="14" fill="#5e4e40" stroke="#16110d" stroke-width="2.4"/><path d="M0,${VB + 2}L1120,${VB + 2}" stroke="#b8a084" stroke-width="2.4" opacity="0.6"/><rect x="0" y="${VB + 14}" width="1120" height="10" fill="#000" opacity="0.35"/>`);
  // the wall darkens away from the mouth's light (toward the left) and up toward the vault
  C.def(`<linearGradient id="wsh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0.55"/><stop offset="0.7" stop-color="#000" stop-opacity="0.15"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>`);
  C.raw(`<rect x="0" y="${VB}" width="1120" height="${FL - VB + 10}" fill="url(#wsh)"/>`);
  // the floor: flags in perspective under a fade, a soft shadow in the corner
  { const mid = S.floorFade(C, FL - 14, { col: '#3a2e24', op: 0.92, band: 40 });
    C.raw(`<g mask="url(#${mid})">` + [0, 1, 2, 3].map(i => `<path d="M0,${FL + 12 + i * i * 9 + i * 10}L1120,${FL + 12 + i * i * 9 + i * 10}" stroke="#1e1610" stroke-width="2" opacity="0.6"/>`).join('') + '</g>');
    C.raw(`<rect x="0" y="${FL - 4}" width="1120" height="16" fill="#000" opacity="0.25" filter="url(#fig)"/>`); }
  // the end wall at the left: the passage stops at a wall of the same stone
  C.raw(`<rect x="0" y="0" width="40" height="612" fill="#2e251e" stroke="#120d0a" stroke-width="3"/>`);
  for (let y = 10; y < 612; y += 46) C.raw(`<path d="M0,${y}L40,${y}" stroke="#120d0a" stroke-width="2.2"/><path d="M38,${y + 4}L38,${y + 40}" stroke="#8a7460" stroke-width="2" opacity="0.5"/>`);
  // ---- the foes in file, facing him (the second has turned to run); the line at their mean chest height
  const spec = [[250, 300, 'pv_tt_back', true], [424, 318, 'pv_tt_run', false], [596, 286, 'pv_tt_fold', true], [782, 312, 'pv_tt_jolt', true]];
  const Ms = spec.map(([x, h, p, fl]) => hy.foe(C, p, { at: [x, 566], h, flip: fl, measure: true }));
  const y = Math.round(Ms.reduce((a, M) => a + M.chest[1], 0) / Ms.length), p0 = [900, y], u = [-1, 0];
  const holes = [];
  spec.forEach(([x, h, p, fl], i) => { const F = hy.foe(C, p, { at: [x, 566], h, flip: fl });
    const ts = A.crossings(F.outline, p0, u), en = [p0[0] - ts[0], y], ex = [p0[0] - ts[ts.length - 1], y]; holes.push([en, ex]);
    P.blood(C, [en[0] - 6, en[1] + 2], 8, { runs: 1, run: 30 + i * 6, fleck: 0 });
    C.raw(`<ellipse cx="${f(en[0] - 3)}" cy="${f(en[1])}" rx="4" ry="7" fill="#0c0606" stroke="#5a2018" stroke-width="2"/>`);
    A.tear(C, ex, u, 24, { n: 4, seed: 3 + i }); });
  // the bolt's passage: soft trails across each gap (it has gone through them all)
  for (let i = holes.length - 1; i > 0; i--) { const a = holes[i][1], b = holes[i - 1][0]; if (a[0] - b[0] > 30) A.trailBack(C, [b[0] + 6, y], u, a[0] - b[0] - 14, { n: 3, spread: 5, op: 0.55 }); }
  for (let i = 0; i < holes.length; i++) for (const [d, dy, r] of [[18, -6, 3.4], [36, 5, 2.6]]) P.bloodDrop(C, [holes[i][1][0] - d, y + dy], r);
  // the bolt itself: its head buried in the end wall, chips of stone flying off round it
  const tip = [52, y], L = 1.9 * 101.28 * 0.55;
  A.bolt(C, tip, u, L, { w: 8, keep: [14, L + 5], halo: 2, vane: '#e2d4ae' });
  A.trailBack(C, [tip[0] + L - 8, y], u, Math.max(20, holes[0][1][0] - tip[0] - L - 10), { n: 3, spread: 6, op: 0.45 });
  for (const [dx, dy, a] of [[18, -22, 30], [30, 14, -40], [12, 30, 70], [40, -8, 10], [26, -36, -20]]) P.chip(C, [tip[0] + dx * 0.8, y + dy * 0.8], a, 0.55, '#8a7866');
  C.raw(`<path d="M${tip[0] - 12},${y - 16}l-6,-12M${tip[0] - 12},${y + 14}l-8,10M${tip[0] - 14},${y}l-12,2" stroke="#120d0a" stroke-width="2.4"/>`);
  // ---- him: the rig's low ready, mirrored, just loosed, at the passage mouth
  const s = 0.55, o = { at: [1005, 398], scale: s, mirror: true, bow: 'loosed' };
  const R = A.hero(C, { head: 2 }, o); R.put();
  // the mouth's jamb and the springing of its arch, cut by the frame's right edge (him standing just inside it)
  C.raw(`<path d="M1120,0L1086,0Q1074,90 1080,${VB}L1080,612L1120,612Z" fill="#3a3028" stroke="#120d0a" stroke-width="3"/><path d="M1084,${VB + 20}L1084,612" stroke="#a89078" stroke-width="2.4" opacity="0.6"/>`);
  for (let yy = VB + 40; yy < 612; yy += 46) C.raw(`<path d="M1080,${yy}L1120,${yy}" stroke="#120d0a" stroke-width="2"/>`);
  A.log('pv_through_and_through', `y ${y} holes ${holes.map(h => h.map(p => Math.round(p[0])).join('/')).join(' ')} head ${R.bbox('head').map(Math.round)}`);
  return C.svg();
};

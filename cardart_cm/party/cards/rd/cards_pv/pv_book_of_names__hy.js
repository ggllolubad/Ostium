'use strict';
// Book of Names. OBJECT layout (new: an open book floating upright toward us, in 3/4). Legendary, Rite.
// Chain: a thick ledger hangs open in the dark, turned a little so its page blocks, spine and boards show -> both
// pages packed with columns of names, most struck through in red -> at the foot of the right page the newest name, its
// ink still wet: glossy black with a catch-light, one drop running down off the page's edge and hanging -> a quill hovers
// at the line's end -> faint pale threads of ward-light drawn in out of the dark from both sides into its gutter (the
// Rite: the wards foes gain go into the book). Two cloth ribbons hang from its foot; its soft shadow on the floor far
// below shows it floats.
// 3D: the book ~1.5 m off the floor, open ~150 deg, spine vertical, turned ~20 deg (left page foreshortened); light from
// the upper right (land), cold threads from the sides.
// Anchors: every mark on the pages placed through bookOpen's page map P(side, u, v); the drop from the wet line's end.
// Layers: floor + shadow -> threads (far parts) -> boards, page blocks, pages (bookOpen) -> names, strikes -> wet entry,
// drip -> quill -> threads (near ends) -> ribbons.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_book_of_names', { land: [760, 150] });
  P.inkDefs(C);
  S.floorFade(C, 470, { col: '#3e3226', op: 0.85, band: 100 });
  let z = 61; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const Dp = (pp, c = true) => 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L') + (c ? 'Z' : '');
  const sp = [560, 290];
  C.raw(`<ellipse cx="${sp[0] + 20}" cy="586" rx="210" ry="20" fill="#000" opacity="0.45" filter="url(#soft)"/>`);
  // the book
  // turned ~20 deg: the whole book (and every mark on it) in one frame, squashed across and sheared about the spine
  C.raw(`<g transform="translate(${sp[0]},${sp[1]}) matrix(0.84,-0.1,0.04,1,0,0) translate(${-sp[0]},${-sp[1]})">`);
  // the spine's rounded back showing under the gutter (leather, raised bands)
  C.raw(`<path d="M${sp[0] - 30},${sp[1] + 168}Q${sp[0]},${sp[1] + 200} ${sp[0] + 30},${sp[1] + 168}L${sp[0] + 26},${sp[1] + 150}Q${sp[0]},${sp[1] + 170} ${sp[0] - 26},${sp[1] + 150}Z" fill="#3a2214" stroke="${INK}" stroke-width="2.4"/>`);
  const B = A.bookOpen(C, sp, 230, 300, { lift: 46, tilt: 0.14, seed: 4 });
  // board thickness along the boards' outer and lower edges, brass corners
  for (const sd of [-1, 1]) { const x = sp[0] + sd * 241, y0 = sp[1] - 136, y1 = sp[1] + 170; C.raw(`<path d="M${x},${y0}L${x + sd * 8},${y0 + 6}L${x + sd * 8},${y1 + 4}L${x},${y1}Z" fill="#2a160c" stroke="${INK}" stroke-width="2"/>`);
    for (const y of [y0 + 4, y1 - 4]) C.raw(`<path d="M${x - sd * 2},${y - 14}L${x + sd * 7},${y - 8}L${x + sd * 7},${y + 8}L${x - sd * 16},${y + 6}Z" fill="#a8843a" stroke="${INK}" stroke-width="1.8"/>`); }
  // names: short ink strokes in two columns per page, most struck through in red (over bookOpen's own rows)
  for (const sd of [-1, 1]) for (let r = 0; r < 11; r++) { const v = 0.14 + r * 0.066; if (sd > 0 && r > 8) continue;
    for (const u0 of [0.16, 0.52]) { const a = B.P(sd, u0, v + 0.02), b = B.P(sd, u0 + 0.28, v + 0.02);
      if (rnd() < 0.82) C.raw(`<path d="M${f(a[0] - sd * 2)},${f(a[1] - 3)}L${f(b[0] + sd * 2)},${f(b[1] - 3)}" stroke="#a01e14" stroke-width="2.2" opacity="0.9" stroke-linecap="round"/>`); } }
  // the newest entry at the foot of the right page: wet, glossy black, thicker, a catch-light along it
  { const a = B.P(1, 0.16, 0.8), b = B.P(1, 0.7, 0.8), m = B.P(1, 0.43, 0.8);
    const d = `M${f(a[0])},${f(a[1])}C${f(a[0] + 30)},${f(a[1] - 10)} ${f(m[0] - 10)},${f(m[1] + 8)} ${f(m[0])},${f(m[1] - 2)}S${f(b[0] - 20)},${f(b[1] + 6)} ${f(b[0])},${f(b[1] - 2)}`;
    C.raw(`<path d="${d}" stroke="#08080a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#ffffff" stroke-width="1.3" fill="none" opacity="0.7" transform="translate(1,-1.6)"/>`);
    for (const t of [0.3, 0.55]) { const q = B.P(1, 0.16 + 0.54 * t, 0.8); C.raw(`<path d="M${f(q[0])},${f(q[1] - 12)}l2,14" stroke="#08080a" stroke-width="3.6" stroke-linecap="round"/>`); }
    // the drop: from the line's end a wet run down the page to its lower edge, a bead hanging there
    const e = B.P(1, 0.72, 0.8), lo = B.P(1, 0.74, 1);
    C.raw(`<path d="M${f(e[0])},${f(e[1])}Q${f(e[0] + 3)},${f((e[1] + lo[1]) / 2)} ${f(lo[0])},${f(lo[1] + 2)}" stroke="#08080a" stroke-width="3.4" fill="none" stroke-linecap="round"/>`);
    C.raw(`<path d="M${f(lo[0] - 5)},${f(lo[1] + 18)}Q${f(lo[0] - 5)},${f(lo[1] + 6)} ${f(lo[0])},${f(lo[1] + 2)}Q${f(lo[0] + 5)},${f(lo[1] + 6)} ${f(lo[0] + 5)},${f(lo[1] + 18)}A5,5 0 0 1 ${f(lo[0] - 5)},${f(lo[1] + 18)}Z" fill="#08080a"/><ellipse cx="${f(lo[0] + 1.6)}" cy="${f(lo[1] + 15)}" rx="1.6" ry="2.6" fill="#fff" opacity="0.8"/>`);
    // the quill hovering at the line's end, nib down to the wet ink
    const nib = [b[0] + 8, b[1] - 6], qt = [nib[0] + 70, nib[1] - 150], u = [(qt[0] - nib[0]) / 165, (qt[1] - nib[1]) / 165], n = [-u[1], u[0]];
    const vane = []; for (let i = 0; i <= 10; i++) { const t = 0.25 + 0.75 * i / 10, w = Math.sin(Math.PI * (i / 10)) * 16 + 2; vane.push([nib[0] + (qt[0] - nib[0]) * t + n[0] * w, nib[1] + (qt[1] - nib[1]) * t + n[1] * w]); }
    for (let i = 10; i >= 0; i--) { const t = 0.25 + 0.75 * i / 10, w = Math.sin(Math.PI * (i / 10)) * 9 + 1; vane.push([nib[0] + (qt[0] - nib[0]) * t - n[0] * w, nib[1] + (qt[1] - nib[1]) * t - n[1] * w]); }
    C.raw(`<path d="${K.smooth(vane, true, 0.4)}" fill="#e8e0d0" stroke="${INK}" stroke-width="2"/>`);
    for (let i = 1; i < 9; i++) { const t = 0.3 + 0.08 * i, q = [nib[0] + (qt[0] - nib[0]) * t, nib[1] + (qt[1] - nib[1]) * t]; C.raw(`<path d="M${f(q[0])},${f(q[1])}l${f(n[0] * 14 + u[0] * 6)},${f(n[1] * 14 + u[1] * 6)}" stroke="#a89a88" stroke-width="1" opacity="0.8"/>`); }
    C.raw(`<path d="M${f(nib[0])},${f(nib[1])}L${f(qt[0] + u[0] * 6)},${f(qt[1] + u[1] * 6)}" stroke="${INK}" stroke-width="3.4"/><path d="M${f(nib[0])},${f(nib[1])}L${f(qt[0])},${f(qt[1])}" stroke="#f4ecdc" stroke-width="1.6"/><path d="M${f(nib[0])},${f(nib[1])}l${f(u[0] * 22)},${f(u[1] * 22)}" stroke="#1a1a1e" stroke-width="4" stroke-linecap="round"/>`); }
  const thread = (pts, w) => { const c = A.curve(pts, 40), d = 'M' + c.map(p => f(p[0]) + ',' + f(p[1])).join('L');
    const gid = 'th' + C.id_(), a0 = c[0], a1 = c[c.length - 1];
    C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(a0[0])}" y1="${f(a0[1])}" x2="${f(a1[0])}" y2="${f(a1[1])}"><stop offset="0" stop-color="#eef4fc" stop-opacity="0"/><stop offset="0.6" stop-color="#eef4fc" stop-opacity="0.35"/><stop offset="1" stop-color="#ffffff" stop-opacity="0.9"/></linearGradient>`);
    C.raw(`<path d="${d}" stroke="url(#${gid})" stroke-width="${w * 5}" fill="none" filter="url(#soft)"/><path d="${d}" stroke="url(#${gid})" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-dasharray="${w * 9} ${w * 4}"/>`);
    for (let i = 4; i < 36; i += 7) { const q = c[i]; C.raw(`<circle cx="${f(q[0] + (rnd() - 0.5) * 8)}" cy="${f(q[1] + (rnd() - 0.5) * 8)}" r="${f(1.5 + rnd() * 1.5)}" fill="#ffffff" opacity="0.6"/>`); } };
  thread([[-10, 120], [160, 90], [340, 60], [480, 70], [sp[0] - 10, 110], [sp[0], sp[1] - 150]], 2.4);
  thread([[-10, 300], [140, 220], [300, 110], [440, 40], [sp[0] - 4, 80], [sp[0], sp[1] - 148]], 1.6);
  thread([[1130, 80], [940, 60], [760, 50], [640, 80], [sp[0] + 8, 110], [sp[0], sp[1] - 150]], 2.2);
  thread([[1130, 250], [1000, 160], [820, 90], [680, 40], [sp[0] + 6, 80], [sp[0], sp[1] - 148]], 1.6);
  C.raw(`<ellipse cx="${sp[0]}" cy="${sp[1] - 146}" rx="14" ry="8" fill="#ffffff" opacity="0.6" filter="url(#soft)"/>`);
  C.raw('</g>');
  // ribbons hanging from the foot of the spine, swaying
  for (const [dx, col, L] of [[-6, '#8a1a14', 96], [8, '#1a3a6a', 78]]) { const a = [sp[0] + dx * 0.84 + 7, sp[1] + 172 - dx * 0.1], pts = A.curve([a, [a[0] + 6, a[1] + L * 0.4], [a[0] - 4 + dx, a[1] + L * 0.75], [a[0] + 4 + dx, a[1] + L]], 14);
    C.raw(`<path d="M${pts.map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="${INK}" stroke-width="10" fill="none"/><path d="M${pts.map(p => f(p[0]) + ',' + f(p[1])).join('L')}" stroke="${col}" stroke-width="7" fill="none"/>`);
    const e = pts[pts.length - 1]; C.raw(`<path d="M${f(e[0] - 4)},${f(e[1] - 2)}L${f(e[0])},${f(e[1] + 8)}L${f(e[0] + 4)},${f(e[1] - 2)}" fill="${col}" stroke="${INK}" stroke-width="1.5"/>`); }
  return C.svg();
};

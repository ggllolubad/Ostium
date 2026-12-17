'use strict';
// Brass Gauge. A still life: no figure.
// Chain: the brass gauge hangs by its chain from an iron hook in a timber post -> its needle has swung up the dial
// (the sweep it came by ghosted behind it) -> at each mark it has passed a dab of his ink is laid on the glass's rim:
// the count kept, round after round (Focus; Bank; a Rite that pays every round).
// Anchors: the gauge hangs FROM the hook by its own top link (image point); the needle, its sweep and the ink dabs are
// set from the dial's own centre and radius (image points); its shadow falls on the post behind it.
// Layers: post; hook's shank; the gauge's shadow on the post; gauge; needle sweep, needle and dabs on the dial; the
// glass's light; the hook's lip over the link.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), { hy, f, poly, smooth } = K;
const CK = require('../../card_kit');
module.exports = () => {
  const id = 'el_brass_gauge', C = hy.card(id, { land: [560, 360], course: 'water' });
  P.inkDefs(C);
  // the post: a squared timber running out of the frame top and bottom, lit on its left face, grain and a check in it
  C.cel(poly([[400, -20], [716, -20], [724, 640], [392, 640]]), '#5c4028', { w: 5, light: poly([[400, -20], [426, -20], [420, 640], [392, 640]]), hatch: 0, tone: 0.3 });
  C.cel(poly([[716, -20], [748, -20], [756, 640], [724, 640]]), '#3a2616', { w: 4, tone: 0.1, hatch: 0 });   // its side face, turned from the light
  for (const [x, y0, y1] of [[452, 0, 250], [500, 120, 612], [556, 0, 180], [640, 60, 420], [676, 300, 612], [590, 430, 612]]) C.line(`M${x},${y0}C${x + 6},${(y0 + y1) / 2 - 40} ${x - 5},${(y0 + y1) / 2 + 40} ${x + 3},${y1}`, { w: 1.5, col: '#2a180c', op: 0.5 });
  C.line('M470,330L478,372L466,420', { w: 3, col: '#1a0e06', op: 0.7 });
  // the hook: an iron shank driven into the post, turned up at its end
  const hk = [556, 64];
  C.cel(smooth([[hk[0] - 44, hk[1] - 12], [hk[0] - 8, hk[1] - 8], [hk[0] + 8, hk[1] + 6], [hk[0] + 6, hk[1] + 22], [hk[0] - 6, hk[1] + 22], [hk[0] - 8, hk[1] + 8], [hk[0] - 44, hk[1] + 2]], true, 0.6), '#4a4c52', { w: 3.5, tone: 0.3, hatch: 0.2 });
  C.raw(`<ellipse cx="${hk[0] - 44}" cy="${hk[1] - 5}" rx="9" ry="10" fill="#2a2c30" stroke="#140a06" stroke-width="2.5"/><circle cx="${hk[0] - 46}" cy="${hk[1] - 8}" r="2.4" fill="#c8ccd0"/>`);
  // the gauge, hung from the hook by its top link
  const M = K.meta(id), gh = 520, s = gh / M.h, lI = [240, 22], G = q => P.pinAt(lI, [hk[0], hk[1] + 12], 0, s, q), dc = G([240, 790]), dr = 196 * s;
  C.raw(`<ellipse cx="${f(dc[0] + 22)}" cy="${f(dc[1] + 16)}" rx="${f(238 * s)}" ry="${f(238 * s)}" fill="#000" opacity="0.45" filter="url(#soft)"/><path d="M${f(hk[0] + 16)},${f(hk[1] + 30)}L${f(dc[0] + 20)},${f(dc[1] - 230 * s)}" stroke="#000" stroke-width="9" opacity="0.3" filter="url(#soft)"/>`);
  EL.pin(C, id, lI, [hk[0], hk[1] + 12], 0, s, { filter: 'url(#fig)' });
  // on the dial: the needle's sweep (three fading ghosts of it), then the needle itself at the mark it has reached
  const ndl = (ang, op, w) => { const a = ang * Math.PI / 180, tip = [dc[0] + Math.cos(a) * dr * 0.82, dc[1] + Math.sin(a) * dr * 0.82], n = [-Math.sin(a), Math.cos(a)]; C.raw(`<path d="M${f(dc[0] + n[0] * w)},${f(dc[1] + n[1] * w)}L${f(tip[0])},${f(tip[1])}L${f(dc[0] - n[0] * w)},${f(dc[1] - n[1] * w)}L${f(dc[0] - Math.cos(a) * dr * 0.16)},${f(dc[1] - Math.sin(a) * dr * 0.16)}Z" fill="#1c2a44" stroke="#0a0e18" stroke-width="1.2" opacity="${op}"/>`); };
  C.raw(`<circle cx="${f(dc[0])}" cy="${f(dc[1])}" r="${f(dr * 0.9)}" fill="#efe6d0" opacity="0.92"/>`);   // the dial's face cleared of the cut-out's hands
  for (let k = 0; k < 60; k++) { const a = k * 6 * Math.PI / 180, r0 = dr * (k % 5 ? 0.82 : 0.76); C.raw(`<path d="M${f(dc[0] + Math.cos(a) * r0)},${f(dc[1] + Math.sin(a) * r0)}L${f(dc[0] + Math.cos(a) * dr * 0.88)},${f(dc[1] + Math.sin(a) * dr * 0.88)}" stroke="#1a1410" stroke-width="${k % 5 ? 1.2 : 2.6}" opacity="0.85"/>`); }
  for (const [ang, op] of [[150, 0.12], [176, 0.2], [204, 0.3]]) ndl(ang, op, 5);
  { const pts = []; for (let i = 0; i <= 10; i++) { const a = (140 + i * 9) * Math.PI / 180; pts.push([dc[0] + Math.cos(a) * dr * 0.6, dc[1] + Math.sin(a) * dr * 0.6]); } P.dry(C, pts, 5, '#1c2a44', { dry: 1, op: 0.35, bristles: 3, body: false, profile: t => 0.2 + 0.8 * t }); }
  ndl(232, 1, 6.5); C.raw(`<circle cx="${f(dc[0])}" cy="${f(dc[1])}" r="${f(9 * s / 0.5)}" fill="#b08a3a" stroke="#140a06" stroke-width="2"/>`);
  // the dabs of ink laid at the marks it has passed, each a wet touch on the dial's edge, none alike
  [[150, 9, 1], [180, 11, 0], [210, 8, 1]].forEach(([ang, r, run], i) => { const a = ang * Math.PI / 180, q = [dc[0] + Math.cos(a) * dr * 0.98, dc[1] + Math.sin(a) * dr * 0.98]; EL.glow(C, q, 26, 'water', 0.6); EL.inkBlot(C, q, r, 'water', { runs: run, a: i * 50 }); });
  // the glass: a curved light across its upper left, a small caught light low on the right
  C.raw(`<path d="M${f(dc[0] - dr * 0.62)},${f(dc[1] - dr * 0.3)}A${f(dr * 0.72)},${f(dr * 0.72)} 0 0,1 ${f(dc[0] - dr * 0.1)},${f(dc[1] - dr * 0.7)}" fill="none" stroke="#ffffff" stroke-width="${f(dr * 0.09)}" stroke-linecap="round" opacity="0.6"/><ellipse cx="${f(dc[0] + dr * 0.45)}" cy="${f(dc[1] + dr * 0.5)}" rx="${f(dr * 0.12)}" ry="${f(dr * 0.04)}" transform="rotate(-40 ${f(dc[0] + dr * 0.45)} ${f(dc[1] + dr * 0.5)})" fill="#ffffff" opacity="0.5"/>`);
  // the hook's upturned lip, over the link it carries
  C.cel(smooth([[hk[0] + 2, hk[1] + 4], [hk[0] + 10, hk[1] + 8], [hk[0] + 9, hk[1] + 24], [hk[0] - 2, hk[1] + 24]], true, 0.6), '#5a5c62', { w: 3, tone: 0.2 });
  return C.svg();
};

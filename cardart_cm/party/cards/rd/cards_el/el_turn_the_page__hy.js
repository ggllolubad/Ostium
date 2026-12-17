'use strict';
// Open Book. Chain: the elementalist's green book lies open on the floor, every page of it a different colour (the six
// inks along its page edges) -> a page is turning, bound along the spine, its lower half lying over onto the left page and
// its free corner lifting in an S curl -> the page it leaves
// behind was water's, its sigil faded blue -> the page it uncovers is fire's, and that course wells up off it as its
// sigil kindles and flames lick up from the paper (Attune to a course you choose).
// Anchor: the stone flag the book lies on. Layers: flag; the book's shadow on it; cover; page blocks; runes; the burning
// edge; the turning leaf.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), S = require('../surf'), FX = require('../../element_fx'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_turn_the_page', C = hy.card(id, { land: [700, 260], course: 'fire' });
  P.inkDefs(C);
  const cx = 560;
  // the flag it lies on: a lit top face, its front face going off the frame; the book's own shadow lying on it
  S.slab(C, 30, 1090, 292, 574, { col: '#6e6a62', inset: 70 });
  C.raw(`<path d="M150,548L560,580L972,548L1000,566L560,604L130,566Z" fill="#000" opacity="0.5" filter="url(#soft)"/>`);
  // the green cover under the spread, its board edge and leather turn-ins, brass corners from the cut-out's book
  const cov = [[214, 352], [cx, 372], [906, 352], [968, 540], [cx, 568], [152, 540]];
  C.cel(smooth(cov, true, 0.15), '#2e4a2c', { w: 5, shadow: poly([[cx, 340], [990, 340], [990, 560], [cx, 560]]), hatch: 0.3, tone: 0.3 });
  C.cel(poly([[152, 540], [cx, 568], [968, 540], [968, 556], [cx, 586], [152, 556]]), '#1e321c', { w: 4, tone: 0 });
  for (const q of [[170, 528], [948, 528]]) C.cel(poly([[q[0] - 18, q[1] - 4], [q[0] + 18, q[1] - 4], [q[0], q[1] + 16]]), '#b08a3a', { w: 3, tone: 0.1 });
  // the page blocks: the leaves of each half, their fore-edges striped with the six inks
  const LB = [[232, 340], [cx - 6, 358], [cx - 6, 536], [176, 514]], RB = [[cx + 6, 358], [888, 340], [944, 514], [cx + 6, 536]];
  const inks = ['fire', 'frost', 'lightning', 'water', 'toxin', 'void'];
  for (const [B, sg] of [[LB, -1], [RB, 1]]) {
    // the edge of the block below the top leaf
    const e0 = sg < 0 ? B[3] : B[2], e1 = sg < 0 ? B[2] : B[3];
    C.cel(poly([B[3], B[2], [B[2][0], B[2][1] + 22], [B[3][0], B[3][1] + 22]]), '#d8ccae', { w: 3, tone: 0 });
    C.cel(smooth([B[0], [(B[0][0] + B[1][0]) / 2, (B[0][1] + B[1][1]) / 2 - 10], B[1], B[2], [(B[2][0] + B[3][0]) / 2, (B[2][1] + B[3][1]) / 2 + 4], B[3]], true, 0.2), '#e6dcc2', { w: 4, tone: 0.2 });
    { const gx = sg < 0 ? B[1][0] : B[0][0], gid2 = 'gt' + C.id_(); C.def(`<linearGradient id="${gid2}" gradientUnits="userSpaceOnUse" x1="${gx}" y1="0" x2="${gx + sg * 74}" y2="0"><stop offset="0" stop-color="#3a2814" stop-opacity="0.55"/><stop offset="1" stop-color="#3a2814" stop-opacity="0"/></linearGradient>`);
      C.raw(`<path d="${poly(sg < 0 ? [[gx, 359], [gx - 74, 355], [gx - 74, 532], [gx, 535]] : [[gx, 359], [gx + 74, 355], [gx + 74, 532], [gx, 535]])}" fill="url(#${gid2})"/>`); }
    inks.forEach((cs, i) => { const t = (i + 0.5) / 6; C.line(`M${f(B[3][0] + 4)},${f(B[3][1] + 4 + t * 16)}L${f(B[2][0])},${f(B[2][1] + 6 + t * 16)}`, { w: 2.6, col: EL.INKC[cs].body, op: 0.95 }); });
  }
  const CK = require('../../card_kit');
  // the left page: water's rune, brushed on earlier, dried and gone dull
  EL.runePaint(C, 'water', [380, 446], 120, { a: 4, sy: 0.9, w: 13 });
  C.raw(`<path d="${poly(LB)}" fill="#e6dcc2" opacity="0.35"/>`);
  // the right page: fire's rune freshly brushed, and its outer corner catching: a charred edge eating in from the corner,
  // dark brown curling to black, a line of embers along it, flames standing up off the burning edge
  const rp = [756, 462];
  EL.glow(C, rp, 150, 'fire', 0.75);
  EL.runePaint(C, 'fire', rp, 104, { a: -4, sy: 0.9, w: 13 });
  const ch = [[784, 342], [806, 380], [842, 404], [880, 430], [912, 470], [934, 508]];
  C.raw(`<path d="${poly([[784, 336], [892, 334], [950, 512], ...ch.slice().reverse()])}" fill="#2a140a"/>`); C.raw(`<path d="${poly([[820, 338], [892, 334], [950, 512], [930, 470], [880, 420], [836, 380]])}" fill="#0e0604" opacity="0.9"/>`);
  P.dry(C, ch, 28, '#3a1a0a', { dry: 0.5, op: 0.95, bristles: 6 });
  P.dry(C, ch.map(q => [q[0] - 9, q[1] + 6]), 9, '#7a4a24', { dry: 0.7, op: 0.8, bristles: 4 });
  P.dry(C, ch.map(q => [q[0] + 3, q[1] - 2]), 5, '#ffb040', { dry: 0.8, op: 0.95, bristles: 3, body: false });
  C.glow(880, 410, 90, '#ff8a3a', 0.6);
  for (const [i, R] of [[1, 34], [3, 44], [5, 30]]) C.raw(FX.impact(C.r, 'fire', [ch[i][0] + 4, ch[i][1] - R * 0.9], R, { dir: [0.3, -1] }));
  // the turning page: bound along the whole spine; its lower part already lying over onto the left page, curling up in
  // an S to its free upper corner, which lifts; we see its back, shaded, the fire rune of its front faint through it
  const sp0 = [cx, 360], sp1 = [cx, 536];
  const lowE = [[cx, 536], [cx - 70, 534], [cx - 150, 528], [cx - 210, 520]];            // the bottom edge lying on the left page
  const outE = [[cx - 210, 520], [cx - 190, 440], [cx - 130, 370], [cx - 100, 300], [cx - 120, 236]];   // the fore-edge curling up in an S
  const topE = [[cx - 120, 236], [cx - 60, 250], [cx - 20, 300], [cx, 360]];             // the top edge falling back to the spine
  const leaf = [...lowE, ...outE.slice(1), ...topE.slice(1)];
  const gid = 'tp' + C.id_(); C.def(`<linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${cx - 200}" y1="520" x2="${cx - 40}" y2="260"><stop offset="0" stop-color="#e8dcc0"/><stop offset="0.45" stop-color="#cbbd9c"/><stop offset="0.8" stop-color="#9a8a6a"/><stop offset="1" stop-color="#6e5e44"/></linearGradient>`);
  C.raw(`<path d="${smooth(leaf, true, 0.35)}" fill="#000" opacity="0.25" transform="translate(-10,8)" filter="url(#soft)"/>`);
  C.raw(`<path d="${smooth(leaf, true, 0.35)}" fill="url(#${gid})" stroke="#140a06" stroke-width="4" stroke-linejoin="round"/>`);
  // the curl's soft fold, a light along the turned-over lip, and the back's faint show-through of the front's rune
  C.raw(`<path d="M${cx - 180},${470}C${cx - 140},${400} ${cx - 100},${340} ${cx - 104},${266}" fill="none" stroke="#fff6e0" stroke-width="9" opacity="0.25" stroke-linecap="round"/>`);
  C.raw(`<path d="M${cx - 205},${516}C${cx - 190},${452} ${cx - 140},${380} ${cx - 106},${300}" fill="none" stroke="#5a4a30" stroke-width="6" opacity="0.3"/>`);
  EL.runePaint(C, 'fire', [cx - 90, 420], 80, { a: 10, sx: -0.8, w: 9 });
  C.raw(`<path d="${smooth(leaf, true, 0.35)}" fill="url(#${gid})" opacity="0.72"/>`);
  return C.svg();
};

'use strict';
// Brine Flask. Chain (wide-medium): the alchemist's green bottle, in flight at the eelkin -> it holds the Drowned
// Kingdom's own sea, and the sea remembers: a storm in the bottle, a wave breaking against the glass, a frond of kelp
// and a crab tumbling in it -> water already spitting from round the cork -> the eelkin ahead, about to be soaked
// (Apply 4 Water). The spin: a bottle of the sea, not of water.
// Stance: none (still life in flight). The flasks of this batch differ: Fire is a close crop of the bottle breaking on
// the hood, the oil alight on the crown; Brine is the bottle whole and big in flight, the sea raging inside it; Acid is
// low on the floor; Blast has the alchemist in cover.
// 3D: the bottle is near the camera, flying right toward the foe, tumbling (neck up and forward); the water inside is
// thrown against the far (right, forward) wall by the flight and heaped into a breaking wave there.
// Anchors: the bottle's lathe outline is the clip for everything inside it; the wave's surface is laid across the
// bottle's own width at the fill height; kelp and crab stand on the bottle's measured inner floor; the spit of water
// leaves from the cork's rim.
// Layers: backdrop -> floor (faded) -> the foe -> trail behind the bottle -> the bottle's inside (dark far wall) ->
// the water (clipped) -> kelp, crab, bubbles, the wave's foam (clipped) -> the glass over it (tint, rings, catch-lights)
// -> ink -> lip and cork -> the spit of water from the cork.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, poly, smooth, INK } = K;
const KK = require('../../card_kit');
const SEA = { body: '#4c8c84', core: '#e4f6f0', shade: '#16423e', foam: '#d2ece4' };
const g = v => (+v).toFixed(2);
// a blade of kelp along pts: a long olive-brown ribbon, w wide, its two edges ruffled (fine waves), a darker midrib,
// lit along the side facing the light, inked
function kelp(C, pts, w, { lx = -1 } = {}) {
  const Pp = KK.catmull(pts, 6), n = Pp.length, L = [], R = [], mid = [], N = Pp.map((q, i) => { const a = Pp[Math.max(0, i - 1)], b = Pp[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
  for (let i = 0; i < n; i++) { const t = i / (n - 1), hw = w * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.08))) * 0.5, rf = 2.2 * Math.sin(i * 2.1);
    L.push([Pp[i][0] + N[i][0] * (hw + rf), Pp[i][1] + N[i][1] * (hw + rf)]); R.push([Pp[i][0] - N[i][0] * (hw - rf), Pp[i][1] - N[i][1] * (hw - rf)]); mid.push(Pp[i]); }
  const d = smooth([...L, ...R.reverse()], true, 0.5);
  C.raw(`<path d="${d}" fill="#5e5a22"/>`);
  C.raw(`<path d="${smooth(L, false, 0.5)}" stroke="#a8a24c" stroke-width="${g(w * 0.22)}" fill="none" opacity="0.8"/>`);
  C.raw(`<path d="${smooth(mid, false, 0.5)}" stroke="#2e2c0e" stroke-width="${g(Math.max(1.5, w * 0.12))}" fill="none" opacity="0.8"/>`);
  C.raw(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="2"/>`);
  // the wet sheen: a broken bright streak along the lit side
  const sh = L.slice(Math.floor(n * 0.2), Math.floor(n * 0.45)).map(q => q);
  if (sh.length > 2) C.raw(`<path d="${smooth(sh, false, 0.5)}" stroke="#eef6d8" stroke-width="1.8" fill="none" opacity="0.75" stroke-linecap="round"/>`);
}
// a small shore crab seen from above-front, legs splayed as it falls: a rounded shell, two claws, eight legs
function crab(C, p, a, k) {
  C.g(`translate(${g(p[0])},${g(p[1])}) rotate(${g(a)}) scale(${g(k)})`, C2 => {
    for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { const y0 = -4 + i * 5, x0 = sd * 14; C2.raw(`<path d="M${x0},${y0}L${sd * (24 + i * 2)},${y0 - 6 + i * 4}L${sd * (30 + i)},${y0 + 4 + i * 4}" stroke="${INK}" stroke-width="4.2" fill="none" stroke-linejoin="round"/><path d="M${x0},${y0}L${sd * (24 + i * 2)},${y0 - 6 + i * 4}L${sd * (30 + i)},${y0 + 4 + i * 4}" stroke="#c0582a" stroke-width="2.2" fill="none" stroke-linejoin="round"/>`); }
    for (const sd of [-1, 1]) { C2.raw(`<path d="M${sd * 10},-10L${sd * 20},-24" stroke="${INK}" stroke-width="5"/><path d="M${sd * 10},-10L${sd * 20},-24" stroke="#c0582a" stroke-width="3"/>`);
      C2.cel(`M${sd * 14},-22C${sd * 30},-34 ${sd * 30},-20 ${sd * 22},-16C${sd * 26},-26 ${sd * 18},-26 ${sd * 20},-20Z`, '#c8602c', { w: 1.8, hatch: 0, tone: 0.2 }); }
    C2.cel('M-18,0C-18,-14 18,-14 18,0C18,10 -18,10 -18,0Z', C2.rad('#e88a4a', '#7a2a10', 0.4, 0.3, 0.8), { w: 2, hatch: 0, tone: 0.1 });
    C2.raw(`<path d="M-9,-6Q0,-10 9,-6" stroke="#ffd0a8" stroke-width="2" fill="none" opacity="0.8"/><circle cx="-5" cy="-11" r="1.8" fill="${INK}"/><circle cx="5" cy="-11" r="1.8" fill="${INK}"/>`);
  });
}
module.exports = () => {
  const C = hy.card('fl_brine', { land: [560, 220] });
  P.inkDefs(C);
  const FL = 540;
  S.floorFade(C, FL, { col: '#22302f', op: 0.8, band: 100 });
  C.raw(`<ellipse cx="860" cy="260" rx="220" ry="220" fill="${C.rad('rgba(190,230,220,0.2)', 'rgba(0,0,0,0)', 0.5, 0.5, 0.5)}"/>`);
  const F = hy.foe(C, 'stand', { at: [890, FL + 30], h: 400 });
  P.ground(C, 890, 180, FL + 30, 0.5);
  // ---- the bottle, in its own frame: base at the origin, neck up (-y); turned rot and placed at bp
  const bp = [420, 470], rot = 32, k = 1.18;
  const prof = [[0, 62], [8, 76], [50, 86], [120, 84], [168, 64], [196, 30], [210, 21], [252, 19], [262, 23]].map(([h, r]) => [h * k, r * k]);
  A.trail(C, [bp[0] - 70, bp[1] - 140], [1, -0.18], { n: 3, len: 150, spread: 120, w: 4, op: 0.28 });
  C.g(`translate(${g(bp[0])},${g(bp[1])}) rotate(${rot})`, C2 => {
    const L = A.lathe(C2, [0, 0], prof, { draw: false, e: 0.2 });
    // the far wall seen through the glass: dark bottle-green
    C2.raw(`<path d="${L.d}" fill="#0e2a22"/>`);
    C2.raw(`<g clip-path="${L.clip}">`);
    // the sea: thrown against the forward wall (the bottle flies right; in this frame the water heaps to +x),
    // its surface a breaking wave across the body
    const lv = -150 * k, surf = [];
    for (let x = -110; x <= 50; x += 10) { const t = (x + 110) / 160; surf.push([x * k, -95 * k - 28 * k * Math.pow(1 - t, 1.4) - 62 * k * Math.pow(t, 3) + 3 * Math.sin(x * 0.25)]); }
    const cr = surf[surf.length - 1];
    // the curl: the crest thrown back over itself toward the bottle's rear, a hollow under it
    const lip = [cr, [cr[0] + 8 * k, cr[1] - 24 * k], [cr[0] - 22 * k, cr[1] - 36 * k], [cr[0] - 52 * k, cr[1] - 22 * k], [cr[0] - 62 * k, cr[1] + 2 * k]];
    const wd = smooth([[-140 * k, 40], ...surf, [cr[0] + 12 * k, cr[1] - 20 * k], [140 * k, cr[1] - 30 * k], [140 * k, 40]], true, 0.5);
    const wg = 'bw' + C.id_(); C2.def(`<linearGradient id="${wg}" gradientUnits="userSpaceOnUse" x1="0" y1="${g(lv - 80 * k)}" x2="0" y2="0"><stop offset="0" stop-color="#8ad0c0"/><stop offset="0.35" stop-color="#3c8a80"/><stop offset="1" stop-color="#103a36"/></linearGradient>`);
    C2.raw(`<path d="${wd}" fill="url(#${wg})"/>`);
    // the hollow under the curl, then the curl of foam
    C2.raw(`<path d="${smooth([lip[4], lip[3], [cr[0] - 20 * k, cr[1] - 10 * k], cr], false, 0.6)}" stroke="#0c2e2a" stroke-width="${g(14 * k)}" fill="none" opacity="0.55" stroke-linecap="round"/>`);
    C2.raw(`<path d="${smooth([...lip, [cr[0] - 50 * k, cr[1] - 8 * k], [cr[0] - 20 * k, cr[1] - 22 * k], [cr[0] - 2 * k, cr[1] - 8 * k]], true, 0.6)}" fill="#eaf8f2" stroke="${INK}" stroke-width="2.2"/>`);
    C2.raw(`<path d="${smooth(surf.slice(0, -2), false, 0.5)}" stroke="#eaf8f2" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.9"/>`);
    // spray flung off the lip inside the bottle
    for (const [dx, dy, r] of [[-70, -20, 4], [-84, -4, 3], [-60, -44, 3.5], [-96, -30, 2.5]]) C2.raw(`<circle cx="${g(cr[0] + dx * k)}" cy="${g(cr[1] + dy * k)}" r="${r}" fill="#eaf8f2" stroke="${INK}" stroke-width="1.2"/>`);
    // foam streaks down the wave's face
    for (const i0 of [5, 10, 14]) { const q = surf[i0]; C2.raw(`<path d="M${g(q[0])},${g(q[1] + 8)}q6,16 1,30" stroke="#d8f0ea" stroke-width="3" fill="none" opacity="0.55" stroke-linecap="round"/>`); }
    // kelp rooted on the floor of the bottle, streaming with the water; a crab tumbling; bubbles
    kelp(C2, [[-30 * k, -8], [-40 * k, -50 * k], [-20 * k, -95 * k], [8 * k, -128 * k], [36 * k, -150 * k]], 18);
    kelp(C2, [[10 * k, -6], [26 * k, -44 * k], [50 * k, -78 * k], [62 * k, -112 * k]], 13);
    crab(C2, [-42 * k, -40 * k], -40, 0.85);
    for (const [x, y, r] of [[30, -40, 5], [44, -70, 3.5], [-10, -110, 4], [60, -100, 3], [0, -60, 2.5], [-60, -90, 3]]) C2.raw(`<circle cx="${g(x * k)}" cy="${g(y * k)}" r="${r}" fill="none" stroke="#dff4ee" stroke-width="1.6" opacity="0.8"/>`);
    // sand heaped on the bottom against the forward wall
    C2.raw(`<path d="M-110,4C-60,-6 30,-14 110,-26L110,20L-110,20Z" fill="#8a7a52"/><path d="M-110,4C-60,-6 30,-14 110,-26" stroke="#c8b888" stroke-width="2.5" fill="none"/>`);
    // the glass over it all: a green tint, darker where the wall turns away (the rim of the outline), light bands
    C2.raw(`<path d="${L.d}" fill="#3e8a5a" opacity="0.18"/><path d="${L.d}" fill="none" stroke="#0e3a22" stroke-width="22" opacity="0.5"/>`);
    C2.raw(`</g>`);
    // catch-lights down the lit side (light from the left), and the ink
    C2.raw(`<path d="${smooth([[-70 * k, -30 * k], [-82 * k, -80 * k], [-74 * k, -130 * k]], false, 0.6)}" stroke="#f4fff0" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.85"/>`);
    C2.raw(`<path d="M${g(-12 * k)},${g(-206 * k)}L${g(-12 * k)},${g(-246 * k)}" stroke="#f4fff0" stroke-width="4" stroke-linecap="round" opacity="0.8"/>`);
    C2.raw(`<path d="${L.d}" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`);
    // base ring, lip and cork
    C2.raw(`<path d="${smooth(L.ring(4, -1, 1, 16), false, 0.5)}" stroke="#7ab88a" stroke-width="3" fill="none" opacity="0.7"/>`);
    const H = 262 * k;
    C2.raw(`<path d="M${g(-24 * k)},${g(-H + 4)}L${g(24 * k)},${g(-H + 4)}" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M${g(-23 * k)},${g(-H + 4)}L${g(23 * k)},${g(-H + 4)}" stroke="#8ac08a" stroke-width="5" stroke-linecap="round"/>`);
    C2.cel(poly([[-17 * k, -H + 4], [-19 * k, -H - 22], [19 * k, -H - 22], [17 * k, -H + 4]]), '#a87a4a', { w: 2.4, hatch: 0, tone: 0.25 });
  });
  // the sea spitting out round the cork, forward along the flight
  const ck = [bp[0] + Math.sin(rot * Math.PI / 180) * 262 * k, bp[1] - Math.cos(rot * Math.PI / 180) * 262 * k];
  A.ribbon(C, [[ck[0] + 16, ck[1] + 8], [ck[0] + 44, ck[1] - 4], [ck[0] + 80, ck[1] + 4]], 9, 5, { body: SEA.body, core: SEA.core, shade: SEA.shade });
  for (const [dx, dy, r] of [[104, 14, 7], [136, 30, 5], [90, -22, 5], [124, -8, 4], [70, 30, 4]]) A.clearBead(C, [ck[0] + dx, ck[1] + dy], r, [1, 0.2]);
  return C.svg();
};

// Cover: The Hand (art brief, Cole 2026-12-09). A gauntleted hand holds a fan of glowing cards up toward the viewer;
// behind it the Drowned King's face looms huge and cold out of the dark; OSTIUM lettered big across the top.
// Drawn new at cover scale in the Living Ink look (inked outlines, crosshatched shadow, flat colour on paper grain),
// one ink weight and one hatch density for hand, King and title. The cards are the game's own, rendered by
// tests/card_shots.gd. Every element is its own layer (Inkscape layers), so the SVG is the layered source.
//   node art/cover/paint/c_the_hand.js <out.svg> <cards dir> [cover|social|bare] [notitle]
//     cover  1260 x 1000 (2x the 630 x 500 itch cover)   social  1280 x 640 (GitHub social preview)
'use strict';
const fs = require('fs');
const path = require('path');
const [, , OUT, CARDS = '', FRAME = 'cover', NOTITLE] = process.argv;
const ROOT = path.resolve(__dirname, '../../..');
const W = FRAME === 'social' ? 1280 : 1260, H = FRAME === 'social' ? 640 : 1000;
const TITLE = NOTITLE !== 'notitle';

// ---------------------------------------------------------------- helpers
let seed = 9071;
const R = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const f1 = n => Math.round(n * 10) / 10;
const INK = '#0b0c0f';
const P = pts => 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L');
function smooth(pts, closed = true, t = 1) {   // Catmull-Rom through the points, as cubic Beziers
  const n = pts.length, Q = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = Q(i - 1), p1 = Q(i), p2 = Q(i + 1), p3 = Q(i + 2);
    d += ` C${f1(p1[0] + (p2[0] - p0[0]) / 6 * t)} ${f1(p1[1] + (p2[1] - p0[1]) / 6 * t)} ${f1(p2[0] - (p3[0] - p1[0]) / 6 * t)} ${f1(p2[1] - (p3[1] - p1[1]) / 6 * t)} ${f1(p2[0])} ${f1(p2[1])}`;
  }
  return d + (closed ? ' Z' : '');
}
const mirror = pts => pts.map(([x, y]) => [-x, y]);
const sym = half => half.concat(mirror(half).reverse());          // a right half (top to bottom) made whole
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
let uid = 0; const id = p => `${p}${++uid}`;
const DEFS = [];
const lin = (x1, y1, x2, y2, stops) => { const g = id('lg'); DEFS.push(`<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`); return `url(#${g})`; };
const rad = (cx, cy, r, stops, sy = 1) => { const g = id('rg'); DEFS.push(`<radialGradient id="${g}" gradientUnits="userSpaceOnUse" cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" gradientTransform="translate(${f1(cx)} ${f1(cy)}) scale(1 ${sy}) translate(${f1(-cx)} ${f1(-cy)})">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`); return `url(#${g})`; };
const blurF = sd => { const g = id('bl'); DEFS.push(`<filter id="${g}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${sd}"/></filter>`); return `url(#${g})`; };
const clip = d => { const c = id('cp'); DEFS.push(`<clipPath id="${c}"><path d="${d}"/></clipPath>`); return `url(#${c})`; };

// one ink weight and one hatch for everything on the cover (2x px): line 3, heavy 5.5, hatch 9 apart
const LW = 3, HW = 5.5;
DEFS.push(`<filter id="wob" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="turbulence" baseFrequency="0.035" numOctaves="2" seed="4" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="3.2" xChannelSelector="R" yChannelSelector="G"/></filter>`);
for (const [n, a, sp, w] of [['hA', -38, 9, 1.7], ['hB', 42, 9, 1.5], ['hC', 8, 8, 1.5], ['hD', -70, 10, 1.6]])
  DEFS.push(`<pattern id="${n}" patternUnits="userSpaceOnUse" width="${sp}" height="12" patternTransform="rotate(${a})"><line x1="1" y1="-1" x2="1" y2="13" stroke="${INK}" stroke-width="${w}"/></pattern>`);
DEFS.push(`<filter id="gritf" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" seed="11"/><feColorMatrix values="0 0 0 0 0.05  0 0 0 0 0.05  0 0 0 0 0.06  0 0 0 -2.4 1.3"/></filter><pattern id="grit" patternUnits="userSpaceOnUse" width="300" height="300"><rect width="300" height="300" filter="url(#gritf)"/></pattern>`);
DEFS.push(`<filter id="mottlef"><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="3" seed="21"/><feColorMatrix values="0 0 0 0 0.03  0 0 0 0 0.04  0 0 0 0 0.05  0 0 0 -1.5 0.95"/></filter><pattern id="mottle" patternUnits="userSpaceOnUse" width="400" height="400"><rect width="400" height="400" filter="url(#mottlef)"/></pattern>`);
// mail: interlocking rings, cover scale
DEFS.push(`<pattern id="mail" patternUnits="userSpaceOnUse" width="13" height="10"><path d="M0 5 a6.5 5 0 0 1 13 0" fill="none" stroke="${INK}" stroke-width="1.9"/><path d="M-6.5 10 a6.5 5 0 0 1 13 0 M6.5 10 a6.5 5 0 0 1 13 0" fill="none" stroke="${INK}" stroke-width="1.9"/></pattern>`);

const ink = (d, w = LW, op = 1, col = INK) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${op < 1 ? ` opacity="${op}"` : ''}/>`;
const fill = (d, col, op = 1, extra = '') => `<path d="${d}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ''}${extra}/>`;
// hatch (and crosshatch) over `d`, kept inside `within`
const hatch = (d, within, o = {}) => {
  const c = within ? ` clip-path="${clip(within)}"` : '';
  let s = `<g${c}>`;
  if (o.tint) s += fill(d, o.tint, o.tintOp ?? 0.55);
  s += fill(d, `url(#${o.pat || 'hA'})`, o.op ?? 0.7);
  if (o.cross) s += fill(o.cross === true ? d : o.cross, `url(#${o.pat2 || 'hB'})`, o.op2 ?? (o.op ?? 0.7) * 0.8);
  return s + '</g>';
};
const layer = (label, body, extra = '') => (process.env.ONLY && !process.env.ONLY.split(',').includes(label)) ? '' : `<g inkscape:groupmode="layer" inkscape:label="${label}" id="L_${label.replace(/\W+/g, '_')}"${extra}>${body}</g>`;

// ---------------------------------------------------------------- the scene (drawn in 1260 x 1000 cover space)
// palette (brief): ground #05070C..#0E1622; the King a low cold blue-grey, skin a dead grey-green; the one loud
// colour the cards' fire (#FF8C28 core, #FFC46A highlights); the title bone, blood red and black
const C = { g0: '#05070c', g1: '#0e1622', skin: '#46524f', skinD: '#232b2b', skinL: '#6f8296', rim: '#a9c2d6', fire: '#ff8c28', fireL: '#ffc46a', wood: '#67583a', woodL: '#a3946c', weed: '#24382c', steel: '#4a4f58', steelD: '#1c1f25' };
const K0 = [640, 432], KS = 1.1;   // KS: the face's size (ink weights stay as they are)   // the King's face: origin between the eyes
const G = [630, 880];    // the fan's pivot, in the fist

function background() {
  let s = `<rect x="-400" y="-200" width="2060" height="1400" fill="${C.g0}"/>`;
  s += `<rect x="-400" y="-200" width="2060" height="1400" fill="${rad(640, 380, 760, [[0, '#172433'], [0.45, C.g1], [1, C.g0]], 0.9)}"/>`;
  // moonlight through water, from above and behind the King: soft slanted shafts
  for (let i = 0; i < 9; i++) {
    const x = 200 + i * 115 + (R() - 0.5) * 60, w = 30 + R() * 70, sk = 70 + R() * 40;
    s += `<path d="M${f1(x)} -40 L${f1(x + w)} -40 L${f1(x + w + sk * 2.4)} 760 L${f1(x + sk * 2.4 - w * 0.4)} 760 Z" fill="${lin(0, -40, 0, 760, [[0, '#6f93b0', 0.16 + R() * 0.08], [0.7, '#6f93b0', 0.03], [1, '#6f93b0', 0]])}" filter="${blurF(14)}"/>`;
  }
  s += `<ellipse cx="640" cy="150" rx="680" ry="380" fill="${rad(640, 150, 680, [[0, '#6a90b0', 0.7], [0.45, '#355574', 0.42], [1, '#2c4560', 0]], 0.56)}"/>`;
  // murk: drifting silt
  s += `<rect x="-400" y="-200" width="2060" height="1400" fill="url(#mottle)" opacity="0.55"/>`;
  for (let i = 0; i < 160; i++) { const x = R() * 1300 - 20, y = R() * 900, r = 0.8 + R() * 2.2; s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#8fb0c4" opacity="${f1((0.06 + R() * 0.22) * 100) / 100}"/>`; }
  return s;
}

// ---- the Drowned King: the game's own (rigs_li/drowned_king): bald grey-green head, heavy lids over milky eyes,
// a long drooping nose, grey beard, the mouth hanging open on one fang, a crown of driftwood tines grown with
// barnacles and hung with weed; drawn front-on and huge for this cover
function king() {
  const [ox, oy] = K0, T = pts => pts.map(([x, y]) => [ox + x * KS, oy + y * KS]), M = (pts, sx) => T(pts.map(([x, y]) => [x * sx, y]));
  let s = '', inkS = '';
  const SK = '#66736f', SKD = '#2c3534', SKL = '#8e9c94';
  // head: dome, temples, cheekbones, jaw, chin (right half, top to bottom)
  const head = sym([[0, -300], [116, -286], [192, -236], [212, -150], [206, -80], [226, -20], [246, 30], [236, 80], [212, 120], [196, 178], [160, 240], [112, 292], [56, 326], [0, 336]]);
  const headD = smooth(T(head));
  // the robe's collar and shoulders, sunk in the dark below
  const shoulders = T([[-700, 640], [-430, 420], [-230, 300], [0, 330], [230, 300], [430, 420], [700, 640], [700, 800], [-700, 800]]);
  s += fill(smooth(shoulders), '#18202e') + hatch(smooth(shoulders), smooth(shoulders), { op: 0.45, cross: true });
  s += fill(smooth(shoulders), lin(0, oy + 300, 0, oy + 620, [[0, '#000', 0], [1, '#03050a', 0.9]]));
  // ears, behind the head
  for (const sx of [1, -1]) {
    const ear = smooth(M([[236, -14], [258, -40], [278, -26], [282, 20], [272, 76], [254, 112], [236, 102]], sx));
    s += fill(ear, '#3a4443') + `<g clip-path="${clip(ear)}">` + fill(ear, lin(0, oy - 40, 0, oy + 120, [[0, '#0c1012', 0.6], [1, C.fire, 0.18]])) + '</g>';
    s += ink(smooth(M([[258, -38], [276, -22], [280, 20]], sx), false), 3, 0.7, C.rim);
    inkS += ink(ear, LW) + ink(smooth(M([[254, -12], [266, 16], [262, 60], [248, 84]], sx), false), LW * 0.8, 0.7);
  }
  s += fill(headD, SK) + `<path d="${headD}" fill="url(#mottle)" opacity="0.8"/>`;
  s += `<g clip-path="${clip(headD)}">`;
  // three values, in planes: the top of the head going into the dark above the light, the sides and hollows in shadow
  // (hatched), the middle of the face (brow, nose, cheekbones) the lightest, a dead grey-green
  s += fill(headD, lin(0, oy - 330, 0, oy - 60, [[0, '#0b1012', 0.95], [0.55, '#182022', 0.6], [1, '#182022', 0]]));
  const LP = smooth(T([[-70, -120], [0, -132], [70, -120], [80, -60], [150, -62], [214, -20], [226, 40], [170, 70], [110, 64], [60, 110], [0, 124], [-60, 110], [-110, 64], [-170, 70], [-226, 40], [-214, -20], [-150, -62], [-80, -60]]));
  s += fill(LP, SKL, 0.55, ` filter="${blurF(3)}"`);
  for (const sx of [1, -1]) {
    const side = smooth(M([[176, -300], [260, -200], [262, -20], [246, 40], [226, 120], [200, 200], [150, 270], [150, 200], [176, 120], [196, 50], [180, -40], [170, -140]], sx));
    s += fill(side, SKD, 0.8) + hatch(side, null, { op: 0.6, cross: true, op2: 0.35 });
    const hollow = smooth(M([[120, 76], [200, 70], [214, 110], [176, 190], [130, 230], [104, 176], [108, 120]], sx));
    s += fill(hollow, SKD, 0.6) + hatch(hollow, null, { op: 0.5, pat: sx > 0 ? 'hA' : 'hB' });
    // the sockets, sunk round the eyes
    s += fill(smooth(M([[26, -42], [95, -62], [166, -42], [176, 10], [130, 42], [60, 42], [22, 10]], sx)), '#20292a', 0.6);
    // the cheekbone: lit from below along its underside, a cold sheen on top
    s += ink(smooth(M([[120, 70], [170, 62], [218, 34]], sx), false), 7, 0.4, C.fireL) + ink(smooth(M([[132, 26], [180, 12], [222, -4]], sx), false), 4, 0.45, C.rim);
  }
  s += hatch(smooth(T([[-260, -330], [260, -330], [250, -176], [150, -204], [60, -190], [0, -216], [-70, -194], [-160, -208], [-250, -176]])), null, { op: 0.45, pat: 'hC' });
  // warm light thrown up from the cards: the lower face, the underside of the nose and of the brows, the lower lids
  s += fill(headD, rad(ox - 20, oy + 330, 360, [[0, C.fire, 0.5], [0.45, '#d06a30', 0.22], [1, '#d06a30', 0]], 0.8), 1, ' style="mix-blend-mode:screen"');
  // the cold light from above and behind: a rim round the dome and down the temples
  s += `<path d="${headD}" fill="none" stroke="${lin(0, oy - 300, 0, oy + 120, [[0, C.rim, 0.95], [0.6, C.rim, 0.5], [1, C.rim, 0]])}" stroke-width="16" filter="${blurF(2)}"/>`;
  s += '</g>';
  s += `<path d="${headD}" fill="url(#grit)" opacity="0.7"/>`;
  // eyes: narrowed and slanting up at the outer corners, milky, a pinprick pupil turned down onto the cards; drawn
  // apart (eyes) so they can glint out of the dark laid over the rest of him
  let eyes = '', eyeInk = '';
  for (const sx of [1, -1]) {
    const c = [95 * sx, 6], E = pts => T(pts.map(([x, y]) => [c[0] + x * sx, c[1] + y]));
    const eye = smooth(E([[-56, 8], [-22, -2], [20, -9], [58, -16], [34, 4], [0, 12], [-30, 13]]));
    const ic = E([[-6, 8]])[0];
    eyes += fill(eye, '#c3ccc2') + `<g clip-path="${clip(eye)}"><circle cx="${f1(ic[0])}" cy="${f1(ic[1])}" r="17" fill="#9db0aa"/><circle cx="${f1(ic[0])}" cy="${f1(ic[1] + 3)}" r="4.5" fill="#0b0f10"/>` +
      fill(eye, lin(0, oy + c[1] * KS - 18, 0, oy + c[1] * KS + 16, [[0, '#0b0f10', 0.85], [0.5, '#0b0f10', 0.2], [1, '#0b0f10', 0]])) +
      `<ellipse cx="${f1(ic[0] - 9 * sx)}" cy="${f1(ic[1] + 7)}" rx="10" ry="3.6" fill="${C.fireL}" opacity="0.9"/></g>`;
    // the heavy lid pressing down, the lower lid pushed up (he is smiling)
    const lid = smooth(E([[-62, 8], [-30, -14], [16, -26], [64, -26], [58, -16], [20, -9], [-22, -2]]));
    eyes += fill(lid, '#1c2323') + hatch(lid, lid, { op: 0.5, pat: 'hC' });
    eyeInk += ink(eye, LW) + ink(smooth(E([[-60, 8], [-22, -2], [20, -9], [62, -18]]), false), HW) + ink(smooth(E([[-40, 18], [0, 22], [40, 8]]), false), LW * 0.8, 0.7);
    // the brow: low over the inner corner, lifted at the outer, knotted between the eyes
    inkS += ink(smooth(T([[16 * sx, -30], [70 * sx, -52], [130 * sx, -68], [188 * sx, -62]]), false), HW + 1);
    // the bags, and the crow's feet of the smile
    inkS += ink(smooth(E([[-44, 32], [-6, 42], [36, 30]]), false), LW * 0.8, 0.7);
    for (const k of [0, 1, 2]) inkS += ink(smooth(E([[66, -8 + k * 12], [86, -14 + k * 16], [100, -16 + k * 22]]), false), LW * 0.7, 0.6);
  }
  inkS += ink(smooth(T([[-12, -70], [-8, -44], [-14, -20]]), false), LW, 0.9) + ink(smooth(T([[12, -70], [8, -44], [14, -20]]), false), LW, 0.9);
  for (const [y, w] of [[-104, 110]]) inkS += ink(smooth(T([[-w, y + 6], [-w / 2, y - 6], [0, y + 4], [w / 2, y - 8], [w, y + 4]]), false), LW * 0.75, 0.5);
  // the nose: long and drooping, its bridge in shadow, the tip and the nostrils' rims lit from below
  const nose = smooth(T([[-20, -40], [-30, 20], [-44, 70], [-60, 92], [-46, 114], [-22, 110], [0, 122], [22, 110], [46, 114], [60, 92], [44, 70], [30, 20], [20, -40]]));
  s += fill(nose, '#66726e');
  s += `<g clip-path="${clip(nose)}">` + fill(nose, lin(0, oy - 40, 0, oy + 120, [[0, '#141a1b', 0.45], [0.6, '#141a1b', 0.1], [1, '#141a1b', 0]])) + hatch(smooth(T([[-30, -40], [-10, -40], [-16, 60], [-40, 80]])), null, { op: 0.5, pat: 'hC' }) + hatch(smooth(T([[30, -40], [10, -40], [16, 60], [40, 80]])), null, { op: 0.5, pat: 'hC' }) + '</g>';
  s += fill(smooth(T([[-54, 100], [-24, 106], [0, 116], [24, 106], [54, 100], [30, 122], [0, 128], [-30, 122]])), C.fireL, 0.55, ' style="mix-blend-mode:screen"');
  s += ink(smooth(T([[-4, -30], [-2, 30], [-8, 80]]), false), 5, 0.55, '#c8dce8');
  inkS += ink(smooth(T([[-30, 20], [-44, 70], [-60, 92], [-46, 114], [-22, 110]]), false), LW) + ink(smooth(T([[30, 20], [44, 70], [60, 92], [46, 114], [22, 110]]), false), LW);
  inkS += ink(smooth(T([[-22, 110], [0, 122], [22, 110]]), false), LW) + fill(smooth(T([[-38, 106], [-25, 97], [-12, 106], [-23, 114]])), INK) + fill(smooth(T([[38, 106], [25, 97], [12, 106], [23, 114]])), INK);
  for (const sx of [1, -1]) inkS += ink(smooth(M([[58, 86], [88, 134], [102, 190], [98, 236]], sx), false), LW, 0.9);
  // the mouth: a thin grin pulled up on one side, the one fang laid over the lower lip
  const lipU = T([[-86, 168], [-44, 182], [0, 186], [44, 176], [92, 146]]), lipL = T([[92, 146], [50, 190], [0, 200], [-44, 196], [-86, 168]]);
  const mouthO = smooth(lipU.concat(lipL.slice(1, -1)), true, 0.8);
  s += fill(mouthO, '#0a0c0d');
  const fang = T([[28, 182], [44, 178], [40, 214], [36, 220]]);
  s += fill(P(fang) + ' Z', '#cfc6a8');
  inkS += ink(P(fang) + ' Z', LW * 0.8) + ink(smooth(lipU, false), HW) + ink(smooth(lipL, false), LW);
  for (const sx of [1, -1]) inkS += ink(smooth(M([[sx > 0 ? 92 : 86, sx > 0 ? 146 : 168], [sx > 0 ? 112 : 104, sx > 0 ? 128 : 160], [sx > 0 ? 120 : 110, sx > 0 ? 108 : 146]], sx), false), LW, 0.8);
  const head1 = s, ink1 = inkS + ink(headD, HW); s = ''; inkS = '';
  // no moustache: as in the game, his lip is bare and the beard hangs from the jaw and chin
  // the beard: grey, hanging in wet strands, going down into the dark behind the cards
  const beard = smooth(T([[-200, 170], [-150, 250], [-110, 300], [-60, 322], [0, 330], [60, 322], [110, 300], [150, 250], [200, 170], [214, 300], [196, 430], [160, 540], [100, 620], [36, 660], [-20, 630], [-86, 650], [-146, 566], [-194, 446], [-218, 300]]));
  s += fill(beard, '#47514d') + `<g clip-path="${clip(beard)}">`;
  for (let k = 0; k < 60; k++) { const x0 = -200 + k * 7 + (R() - 0.5) * 6, y0 = 200 + Math.abs(x0) * 0.1, wv = (R() - 0.5) * 40; s += ink(smooth(T([[x0, y0], [x0 + wv * 0.5, y0 + 150 + R() * 60], [x0 * 0.8 + wv, y0 + 300 + R() * 120]]), false), 2 + R() * 3, 0.5, R() < 0.5 ? '#8d9894' : '#121718'); }
  s += fill(beard, lin(0, oy + 220, 0, oy + 640, [[0, '#000', 0], [1, '#04060a', 0.9]])) + '</g>';
  inkS += ink(beard, LW, 0.8);
  // as he is drawn now (rigs_li/drowned_king, 2026-12-22): the wet hair hanging from under the crown past his ears, a moustache drooping
  // either side of the mouth, and the hole rotted through one cheek with the teeth showing
  for (const sx of [1, -1]) {
    const lock = smooth(M([[168, -196], [236, -176], [272, -60], [286, 80], [292, 240], [262, 400], [232, 330], [226, 180], [216, 60], [204, -60], [182, -140]], sx));
    s += fill(lock, '#3c4643') + `<g clip-path="${clip(lock)}">`;
    for (let k = 0; k < 15; k++) { const x0 = 172 + k * 7, w = (R() - 0.5) * 16; s += ink(smooth(M([[x0 - 6, -200], [x0 + 20 + w, -40], [x0 + 26 - w, 130], [x0 + 18 + w, 400]], sx), false), 2 + R() * 3.4, 0.6, k % 3 ? '#141a1b' : '#8d9a96'); }
    s += '</g>'; inkS += ink(lock, LW + 0.6) + ink(smooth(M([[214, -170], [244, -30], [250, 150], [240, 320]], sx), false), LW * 0.8, 0.7);
    const mo = smooth(M([[2, 134], [40, 130], [84, 142], [116, 176], [128, 230], [124, 286], [106, 236], [84, 190], [46, 162], [4, 158]], sx));
    s += fill(mo, '#66716c') + `<g clip-path="${clip(mo)}">`;
    for (let k = 0; k < 7; k++) s += ink(smooth(M([[4, 136 + k * 4], [54, 138 + k * 5], [96 - k * 2, 170 + k * 5], [120 - k * 3, 280]], sx), false), 2.4, 0.65, k % 2 ? '#1a2021' : '#a9b5af');
    s += '</g>'; inkS += ink(mo, LW + 0.4);
  }
  { const hole = smooth(T([[128, 118], [160, 120], [186, 146], [190, 172], [166, 178], [138, 156]]));
    s += fill(hole, '#090b0c') + `<g clip-path="${clip(hole)}">`; for (let k = 0; k < 4; k++) s += `<path d="${smooth(T([[132 + k * 14, 126 + k * 9], [145 + k * 14, 128 + k * 10], [143 + k * 14, 150 + k * 9], [131 + k * 14, 146 + k * 9]]), true, 0.7)}" fill="#b9b294" stroke="${INK}" stroke-width="2"/>`;
    s += '</g>'; inkS += ink(hole, LW + 0.6) + ink(smooth(T([[190, 172], [204, 188], [200, 206]]), false), LW * 0.8) + ink(smooth(T([[128, 118], [116, 104]]), false), LW * 0.8); }
  // wet: a cold sheen on the brow and cheekbones, water running down from under the crown
  let wet = '';
  for (const [x, y, l] of [[-150, -110, 40], [130, -96, 50], [-60, -140, 26]]) wet += ink(P(T([[x, y], [x + l, y - l * 0.18]])), 3, 0.55, '#c8dce8');
  for (const x of [-150, 40, 170]) { const y0 = -150 + Math.abs(x) * -0.1, L = 40 + R() * 90; wet += ink(smooth(T([[x, y0], [x + 3, y0 + L * 0.5], [x - 2, y0 + L]]), false), 3, 0.5, '#a9c8d8') + `<circle cx="${f1(ox + x - 2)}" cy="${f1(oy + y0 + L + 4)}" r="3.4" fill="#c8e0ec" opacity="0.7"/>`; }
  return { head: head1, ink1, wet, s, inkS, eyes, eyeInk };
}

// the crown of driftwood: a twisted band round the brow, tines grown up and out (the two great ones run off the
// frame), barnacles thick on the wood, weed hanging off the tines
function crown() {
  const [ox, oy] = K0, T = pts => pts.map(([x, y]) => [ox + x * KS, oy + y * KS]);
  let s = '', inkS = '';
  const tine = (pts, w0, w1) => {   // a tapered branch along pts, its outline path and centre line
    const L = [], Rr = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * i / (pts.length - 1)) / 2 * (0.88 + R() * 0.24);
      L.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); Rr.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]);
    }
    const tip = pts[pts.length - 1];
    return smooth(L.concat([tip], Rr.reverse()), true, 0.9);
  };
  const tines = [];
  for (const sx of [1, -1]) {
    const m = pts => T(pts.map(([x, y]) => [x * sx, y]));
    const j = sx > 0 ? 1 : 0.92;   // driftwood: the two sides are not alike
    tines.push([m([[180, -178], [290, -250], [400, -300], [500, -360 * j], [620, -400], [760, -420]]), 46, 16]);
    tines.push([m([[400, -300], [430, -380], [416, -460 * j], [450, -540]]), 26, 8]);
    tines.push([m([[560, -380], [600, -470], [650, -540]]), 22, 7]);
    tines.push([m([[96, -200], [128, -300], [112, -400 * j], [156, -500], [146, -580]]), 32, 9]);
    tines.push([m([[122, -330], [66, -400], [56, -470]]), 16, 6]);
    tines.push([m([[30, -208], [44, -300], [20, -380]]), 22, 8]);
  }
  for (const [pts, w0, w1] of tines) {
    const d = tine(pts, w0, w1);
    s += fill(d, C.wood) + `<path d="${d}" fill="url(#mottle)" opacity="0.6"/>`;
    // shadow on the underside of each tine, the cold moonlight along its top edge
    s += `<g clip-path="${clip(d)}">` + hatch(smooth(pts.map(p => [p[0] + 4, p[1] + w0 * 0.22]), false) + ` L${f1(pts[pts.length - 1][0])} ${f1(pts[pts.length - 1][1] + 80)} L${f1(pts[0][0])} ${f1(pts[0][1] + 80)} Z`, null, { op: 0.65, tint: '#141412', tintOp: 0.55, pat: 'hA' }) +
      ink(smooth(pts.map(p => [p[0], p[1] - w0 * 0.3]), false), 4, 0.8, C.woodL) + '</g>';
    inkS += ink(d, LW);
    for (let k = 1; k < pts.length - 1; k++) { inkS += ink(P([lerp(pts[k - 1], pts[k], 0.3), lerp(pts[k - 1], pts[k], 0.62)]), 1.6, 0.6); if (R() < 0.6) { const q = lerp(pts[k - 1], pts[k], 0.5 + R() * 0.3); inkS += `<ellipse cx="${f1(q[0])}" cy="${f1(q[1])}" rx="${f1(w0 * 0.16)}" ry="${f1(w0 * 0.1)}" fill="#1a1814" stroke="${INK}" stroke-width="1.6"/>`; } }   // grain and knots
  }
  // the cold light from above catching only the tops of the tines: drawn over the dark laid on him, so the crown
  // reads as his even where nothing else of it does
  let rim = '';
  for (const [pts, w0] of tines) rim += ink(smooth(pts.map(p => [p[0] + 2, p[1] - w0 * 0.36]), false), 4, 0.9, C.rim) + `<path d="${smooth(pts.map(p => [p[0] + 2, p[1] - w0 * 0.36]), false)}" fill="none" stroke="${C.rim}" stroke-width="14" opacity="0.32" filter="${blurF(5)}"/>`;
  const back = s, backInk = inkS; s = ''; inkS = '';
  // the band: twisted wood round the brow, bowed up at the front (seen from below)
  const top = T([[-252, -170], [-140, -198], [0, -210], [140, -198], [252, -170]]), bot = T([[250, -122], [140, -146], [0, -156], [-140, -146], [-250, -122]]);
  const band = smooth(top.concat(bot), true, 0.8);
  s += fill(band, '#7b6a40') + hatch(band, band, { op: 0.5, pat: 'hD', cross: true, op2: 0.25 });
  // the gilt circlet: gone green in its seams, dark sea-stones set along it, ermine showing under its lower edge
  for (let k = 0; k < 9; k++) { const t = (k + 0.5) / 9; s += `<ellipse cx="${f1(lerp(top[0], top[4], t)[0])}" cy="${f1(oy - 160 * KS - Math.sin(t * Math.PI) * 34)}" rx="${f1(14 + R() * 14)}" ry="6" fill="#3f6a5c" opacity="0.6"/>`; }
  for (const t of [0.14, 0.32, 0.5, 0.68, 0.86]) { const x = lerp(top[0], top[4], t)[0], y = oy - 146 * KS - Math.sin(t * Math.PI) * 38, r = t === 0.5 ? 17 : 12; s += `<rect x="${f1(x - r)}" y="${f1(y - r * 0.8)}" width="${f1(r * 2)}" height="${f1(r * 1.6)}" rx="4" fill="#1f474c" stroke="${INK}" stroke-width="4"/><path d="M${f1(x - r * 0.6)} ${f1(y - r * 0.35)} h${f1(r * 0.8)}" stroke="#a9d8dc" stroke-width="3" opacity="0.8"/>`; }
  { let e = []; for (let k = 0; k <= 26; k++) { const t = k / 26, x = lerp(bot[4], bot[0], t)[0], y = oy - 122 * KS - Math.sin(t * Math.PI) * 37; e.push([x, y + (k % 2 ? 22 : 9) + R() * 5]); } const er = P(bot.slice().reverse().concat(e.reverse())) + ' Z'; s += fill(er, '#8f968f') + hatch(er, er, { op: 0.4, pat: 'hC' }); inkS += ink(er, LW); }
  for (let k = 0; k < 9; k++) { const a = lerp(top[0], top[4], k / 9), t = k / 8; inkS += ink(smooth([[a[0] + 10, top[0][1] - 26 + Math.sin(t * Math.PI) * -40], [a[0] + 34, oy - 180 - Math.sin(t * Math.PI) * 18], [a[0] + 46, oy - 136 - Math.sin(t * Math.PI) * 16]], false), LW * 0.8, 0.8); }
  s += ink(smooth(top, false), 2.6, 0.9, C.woodL);
  inkS += ink(band, HW);
  // barnacles: little volcanoes, pale, a dark mouth each
  const bar = (x, y, r) => `<path d="M${f1(x - r)} ${f1(y + r * 0.4)} L${f1(x - r * 0.5)} ${f1(y - r * 0.7)} L${f1(x + r * 0.5)} ${f1(y - r * 0.7)} L${f1(x + r)} ${f1(y + r * 0.4)} Z" fill="#a6a89a" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="${f1(x)}" cy="${f1(y - r * 0.62)}" rx="${f1(r * 0.42)}" ry="${f1(r * 0.18)}" fill="${INK}"/>`;
  for (let k = 0; k < 26; k++) { const t = R(), p = lerp(top[0], top[4], t); s += bar(p[0] + (R() - 0.5) * 20, oy - 182 - Math.sin(t * Math.PI) * 26 + (R() - 0.2) * 30, 8 + R() * 9); }
  for (const [pts] of tines) for (let k = 0; k < 4; k++) { const i = Math.floor(R() * (pts.length - 1)), p = lerp(pts[i], pts[i + 1], R()); s += bar(p[0] + (R() - 0.5) * 10, p[1] + (R() - 0.5) * 10, 6 + R() * 6); }
  // weed: dark green ribbons hanging off the tines and the band
  for (let k = 0, n = 0; k < 60 && n < 12; k++) {
    const [pts] = tines[Math.floor(R() * tines.length)], p = lerp(pts[1], pts[2], R()), L = 80 + R() * 170, dx = (R() - 0.5) * 30;
    if (Math.abs(p[0] - ox) < 290) continue;   // none over his face
    n++;
    const d = smooth([[p[0] - 4, p[1]], [p[0] + dx * 0.3 - 7, p[1] + L * 0.4], [p[0] + dx - 3, p[1] + L], [p[0] + dx + 4, p[1] + L - 10], [p[0] + dx * 0.3 + 6, p[1] + L * 0.4], [p[0] + 5, p[1]]], true, 0.8);
    s += fill(d, C.weed, 0.95); inkS += ink(d, 1.8, 0.85);
    s += `<circle cx="${f1(p[0] + dx)}" cy="${f1(p[1] + L + 12 + R() * 20)}" r="2.6" fill="#9fc0d0" opacity="0.6"/>`;
  }
  for (const t of [0.04, 0.1, 0.9, 0.97]) { const p = lerp(bot[0], bot[4], t), L = 70 + R() * 110; const d = smooth([[p[0] - 4, p[1]], [p[0] - 8, p[1] + L * 0.5], [p[0] + 2, p[1] + L], [p[0] + 6, p[1] + L * 0.5], [p[0] + 4, p[1]]], true, 0.8); s += fill(d, C.weed, 0.9); inkS += ink(d, 1.6, 0.8); }
  rim += ink(smooth(top, false), 3.5, 0.6, C.rim);
  return { back, backInk, s, inkS, rim };
}

// bubbles rising off him: out of the open mouth and the nostrils, and up past the crown
function bubbles() {
  let s = '';
  const [ox, oy] = K0;
  const trail = (x, y, n, sp) => { for (let i = 0; i < n; i++) { const r = 3 + R() * 7 + i * 0.4, bx = x + Math.sin(i * 1.3 + x) * 10, by = y - i * sp - R() * 10; s += `<circle cx="${f1(bx)}" cy="${f1(by)}" r="${f1(r)}" fill="#9fc0d0" fill-opacity="0.12" stroke="#a9c8d8" stroke-width="1.6" stroke-opacity="0.7"/><circle cx="${f1(bx - r * 0.35)}" cy="${f1(by - r * 0.35)}" r="${f1(r * 0.25)}" fill="#e8f4f8" opacity="0.8"/>`; } };
  trail(ox - 64, oy + 150, 4, 28); trail(ox + 70, oy + 140, 3, 30);
  trail(ox - 300, oy - 40, 6, 36); trail(ox + 320, oy - 80, 7, 34); trail(ox + 220, oy - 380, 5, 40); trail(ox - 210, oy - 340, 4, 42);
  return s;
}

// ---- the cards: the game's own (tests/card_shots.gd), each burning with the accent fire
const CS = 1.32, CW = 186 * CS, CH = 252 * CS, PAD = 40 * CS;
const rotv = (v, a) => { const r = a * Math.PI / 180; return [v[0] * Math.cos(r) - v[1] * Math.sin(r), v[0] * Math.sin(r) + v[1] * Math.cos(r)]; };
function card(cid, c, a, o = {}) {
  const img = path.join(CARDS, cid + '.png');
  const href = fs.existsSync(img) ? 'data:image/png;base64,' + fs.readFileSync(img).toString('base64') : '';
  const g = `transform="translate(${f1(c[0])} ${f1(c[1])}) rotate(${a})"`;
  let glow = `<g ${g}><rect x="${f1(-CW / 2 - 16)}" y="${f1(-CH / 2 - 16)}" width="${f1(CW + 32)}" height="${f1(CH + 32)}" rx="22" fill="${C.fire}" opacity="${o.hot ? 0.85 : 0.5}" filter="${blurF(o.hot ? 30 : 18)}"/>`;
  // the card about to be played: a tight white-gold halo hugging its edge, as the game rings a card in hand that is lifted
  if (o.hot) glow += `<rect x="${f1(-CW / 2 - 7)}" y="${f1(-CH / 2 - 7)}" width="${f1(CW + 14)}" height="${f1(CH + 14)}" rx="14" fill="none" stroke="#ffe8b0" stroke-width="9" opacity="0.9" filter="${blurF(5)}"/>`;
  glow += '</g>';
  let sv = `<g ${g}>`;
  sv += href ? `<image href="${href}" x="${f1(-CW / 2 - PAD)}" y="${f1(-CH / 2 - PAD)}" width="${f1(CW + PAD * 2)}" height="${f1(CH + PAD * 2)}"/>` : `<rect x="${f1(-CW / 2)}" y="${f1(-CH / 2)}" width="${f1(CW)}" height="${f1(CH)}" rx="8" fill="#e8d8b0" stroke="${INK}" stroke-width="3"/>`;
  sv += `<rect x="${f1(-CW / 2 + 4)}" y="${f1(-CH / 2 + 4)}" width="${f1(CW - 8)}" height="${f1(CH - 8)}" rx="8" fill="${lin(0, -CH / 2, 0, CH / 2, [[0, C.fireL, 0.0], [0.6, C.fire, 0.12], [1, C.fire, 0.36]])}" style="mix-blend-mode:screen"/>`;
  sv += `<rect x="${f1(-CW / 2 + 1)}" y="${f1(-CH / 2 + 1)}" width="${f1(CW - 2)}" height="${f1(CH - 2)}" rx="9" fill="none" stroke="${o.hot ? '#fff1cc' : C.fireL}" stroke-width="${o.hot ? 4 : 2.2}" opacity="${o.hot ? 1 : 0.85}"/>`;
  return { glow, s: sv + '</g>' };
}
function embers(cx, cy, n, spread) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = (R() - 0.5) * 2.0, d = 160 + R() * spread, x = cx + Math.sin(a) * d + (R() - 0.5) * 60, y = cy - Math.cos(a) * d - R() * 90, r = 1.2 + R() * 3.2, L = 6 + R() * 16;
    s += `<path d="M${f1(x)} ${f1(y)} l${f1((R() - 0.4) * 5)} ${f1(-L)}" stroke="${R() < 0.5 ? C.fireL : C.fire}" stroke-width="${f1(r)}" stroke-linecap="round" opacity="${f1((0.5 + R() * 0.5) * 100) / 100}"/>`;
    if (R() < 0.3) s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 3)}" fill="${C.fire}" opacity="0.25" filter="${blurF(3)}"/>`;
  }
  return s;
}

// ---- steel and leather
const ST = { top: '#b49a7e', front: '#5e646e', under: '#262a31', spec: '#ffe6bc', rim: '#9fb8cf' };
const rivet = (x, y, r = 6) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="#868c96" stroke="${INK}" stroke-width="2.2"/><circle cx="${f1(x - r * 0.25)}" cy="${f1(y - r * 0.35)}" r="${f1(r * 0.34)}" fill="#ffe2a8"/>`;
function mixc(a, b, t) { const h = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); const A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
// a plate (path d): flat colour on mottle and grit; a top facet struck by the cards' light (flat, a bright edge), an
// underside in hatched shadow. topF / under: the facet regions, in the plate's own frame (tx)
function plate(d, o = {}) {
  let out = fill(d, o.col || ST.front) + `<g clip-path="${clip(d)}">`;
  if (o.topF) out += `<path d="${o.topF}" transform="${o.tx || ''}" fill="${o.topCol || mixc(o.col || ST.front, ST.top, o.lit ?? 1)}"/>`;
  if (o.under) out += `<g transform="${o.tx || ''}">` + fill(o.under, o.underCol || ST.under, 0.9) + hatch(o.under, null, { op: 0.6, cross: o.cross, op2: 0.35 }) + '</g>';
  out += `<path d="${d}" fill="url(#mottle)" opacity="0.75"/><path d="${d}" fill="url(#grit)" opacity="0.65"/>`;
  if (o.spec) out += ink(o.spec, 3.4, 0.9 * (o.lit ?? 1), ST.spec);
  if (o.rim) out += ink(o.rim, 4, 0.8, ST.rim);
  return out + '</g>';
}
const band = (y0, y1, x0 = -400, x1 = 400) => `M${x0} ${y0} L${x1} ${y0} L${x1} ${y1} L${x0} ${y1} Z`;

// ---- a gauntlet holding cards: the Bulwark's (rigs_li/bulwark: grey riveted plate, brown leather, mail at the
// wrist). Seen from the palm's side, as a player holds his own hand of cards: the fingers go up behind the cards
// (handFore, handCurl: what shows of them); the thumb lies on the cards' faces; below the cards' foot the leather palm's heel, the mail at the wrist
// and the flared cuff, the forearm coming toward us out of the frame. Drawn for a right hand at the origin (the grip:
// where the cards' feet sit in the crook of the thumb), cards above. Palm toward us, the thumb is on the hand's own side:
// drawn as a LEFT hand (thumb at our left); the right hand is the same drawn mirrored.
// back(): palm, wrist and cuff, under the cards; thumb(): over them.
function handBack() {
  let s = '', inkS = '';
  // the cuff: a flared bell of plate with a roped rim and a row of rivets
  const cuff = smooth([[-118, 150], [0, 140], [120, 150], [196, 330], [-196, 330]], true, 0.7);
  s += plate(cuff, { topF: band(-400, 172), under: smooth([[30, 200], [220, 200], [220, 340], [60, 340]]), spec: smooth([[-108, 160], [0, 150], [110, 160]], false), cross: true });
  for (let k = 0; k < 6; k++) { const t = k / 5; s += rivet(-112 + t * 226, 186 - Math.sin(t * Math.PI) * 8, 6); }
  s += `<path d="${smooth([[-126, 160], [-162, 240], [-200, 330]], false)}" fill="none" stroke="${ST.rim}" stroke-width="16" opacity="0.35" filter="${blurF(5)}"/>` + ink(smooth([[-126, 160], [-162, 240], [-200, 330]], false), 7, 1, ST.rim) + ink(smooth([[128, 162], [164, 240], [200, 330]], false), 3, 0.35, ST.rim);
  s += ink(smooth([[-108, 150], [0, 140], [110, 150]], false), 5, 0.6, '#ffc46a');
  inkS += ink(cuff, HW) + ink(smooth([[-120, 170], [0, 160], [122, 170]], false), LW, 0.85);
  // mail at the wrist
  const mail = smooth([[-88, 104], [86, 100], [108, 150], [-112, 154]], true, 0.6);
  s += fill(mail, '#454a54') + fill(mail, 'url(#mail)', 0.95) + fill(mail, lin(0, 100, 0, 154, [[0, '#ffb45a', 0.25], [0.5, '#000', 0.25], [1, '#000', 0.6]]));
  s += ink(smooth([[-112, 108], [-118, 150]], false), 5, 0.8, ST.rim);
  inkS += ink(mail, LW);
  // the palm: brown leather, its heel and the ball of the thumb showing under the cards' foot; a plate strapped over
  // the heel, as the Bulwark's gauntlets have
  const palm = smooth([[-116, -40], [80, -54], [104, 10], [92, 70], [58, 112], [-30, 122], [-90, 100], [-128, 40]], true, 0.8);
  s += plate(palm, { col: '#5a3e2c', topF: band(-400, 24), topCol: '#b07a46', spec: smooth([[-110, 22], [-20, 18], [70, 16]], false), rim: smooth([[-124, 30], [-96, 96], [-40, 120]], false), under: smooth([[-140, 70], [120, 60], [120, 140], [-140, 140]]), underCol: '#1e140e' });
  for (let k = 0; k < 9; k++) s += `<path d="M${f1(-100 + k * 22)} ${f1(46 + Math.sin(k) * 4)} l6 0" stroke="#c8a070" stroke-width="2" opacity="0.6"/>`;   // stitching
  inkS += ink(palm, HW) + ink(smooth([[-112, 30], [-60, 60], [-20, 112]], false), LW * 0.8, 0.8);   // the crease of the thumb's ball
  return { s, inkS };
}
// one gauntleted finger along a bent centre line, root to tip: overlapping plates on a leather glove, blunt at the end, the upper
// edge struck by the cards' light and the lower in hatched shadow
function finger(pts, w0, w1, seams) {
  let s = '', inkS = '';
  const N = 14, cl = [], at = t => { const q = t * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(q)), u = q - k, p = i => pts[Math.max(0, Math.min(pts.length - 1, i))];
    return [0, 1].map(c => 0.5 * (2 * p(k)[c] + (p(k + 1)[c] - p(k - 1)[c]) * u + (2 * p(k - 1)[c] - 5 * p(k)[c] + 4 * p(k + 1)[c] - p(k + 2)[c]) * u * u + (3 * p(k)[c] - p(k - 1)[c] - 3 * p(k + 1)[c] + p(k + 2)[c]) * u * u * u)); };
  for (let i = 0; i <= N; i++) cl.push(at(i / N));
  const dir = i => { const a = cl[Math.max(0, i - 1)], b = cl[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const wid = i => w0 + (w1 - w0) * i / N + 2.2 * Math.sin(i * 1.4), off = (i, k) => { const d = dir(i), n = [-d[1], d[0]], up = n[1] < 0 ? 1 : -1, w = wid(i) * k * up; return [cl[i][0] + n[0] * w, cl[i][1] + n[1] * w]; };   // k = 1: the upper edge
  const d1 = dir(N), tip = [0.82, 0.4, -0.05, -0.5, -0.86].map(k => { const o = off(N, k), e = Math.sqrt(1 - k * k) * w1 * 0.92; return [o[0] + d1[0] * e, o[1] + d1[1] * e]; });
  const top = cl.map((_, i) => off(i, 1)), bot = cl.map((_, i) => off(i, -1)), d0 = dir(0), root = [-0.7, 0, 0.7].map(k => { const o = off(0, k), e = Math.sqrt(1 - k * k) * w0 * 0.62; return [o[0] - d0[0] * e, o[1] - d0[1] * e]; }), d = smooth(top.concat(tip, bot.slice().reverse(), root), true, 0.8);   // the knuckle rounds back out of sight
  s += `<path d="${d}" transform="translate(5 13)" fill="#000" opacity="0.5" filter="${blurF(6)}"/>`;
  s += fill(d, ST.front) + `<g clip-path="${clip(d)}">` + fill(smooth([root[2]].concat(top, tip.slice(0, 2), cl.map((_, i) => off(i, 0.30)).reverse()), true, 0.5), ST.top);
  const dk = smooth(bot.concat(tip.slice(3).reverse(), cl.map((_, i) => off(i, -0.36)).reverse()), true, 0.5);
  s += fill(dk, ST.under, 0.9) + hatch(dk, null, { op: 0.6, cross: true, op2: 0.35 }) + `<path d="${d}" fill="url(#mottle)" opacity="0.75"/><path d="${d}" fill="url(#grit)" opacity="0.65"/>` + ink(smooth(cl.map((_, i) => off(i, 0.72)), false), 3, 0.85, ST.spec);
  for (const i of seams) {   // each plate rides over the next: a bowed edge, a sliver of shade under it, a rivet
    const e = k => { const q = off(i, k); return [q[0] + d1[0] * 7 * (1 - k * k), q[1] + d1[1] * 7 * (1 - k * k)]; }, f = [1.1, 0.5, 0, -0.5, -1.1].map(e);
    s += fill(smooth(f.concat(f.map(q => [q[0] + dir(i)[0] * 9, q[1] + dir(i)[1] * 9]).reverse()), true, 0.3), '#000', 0.4) + ink(smooth(f.map(q => [q[0] - dir(i)[0] * 4, q[1] - dir(i)[1] * 4]).slice(0, 3), false), 2.4, 0.7, ST.spec); inkS += ink(smooth(f, false), LW + 0.4);
  }
  s += '</g>'; for (const i of seams) { const q = off(Math.max(0, i - 2), 0.05); s += rivet(q[0], q[1], 4.2); }
  return { s, inkS: inkS + ink(d, HW) };
}
// the fingers that show: the forefinger's end comes round the edge of the cards from behind (under them), and the last two are curled
// round the cards' foot into the palm (over them), so the hand is seen to hold what it holds (2026-12-23)
const handFore = () => finger([[-20, -50], [-84, -112], [-146, -150]], 30, 23, [5, 10]);
function handCurl() {
  const a = finger([[94, 80], [34, 70], [-34, 82]], 25, 21, [4, 9]), b = finger([[102, 28], [40, 8], [-40, 22]], 29, 24, [4, 9]);
  return { s: a.s + `<g filter="url(#wob)">${a.inkS}</g>` + b.s + `<g filter="url(#wob)">${b.inkS}</g>` };
}
function handThumb() {
  let s = '', inkS = '';
  // the thumb: up out of the ball of the hand and bent at its knuckle onto the cards' faces, blunt-tipped; three plates
  // overlapping toward the tip. Built along a bent centre line: outer edge lit by the cards, inner edge in shadow
  const B = [-100, 52], J = [-70, -22], Tp = [-30, -82];
  const cl = []; for (let i = 0; i <= 12; i++) { const t = i / 12; cl.push(t < 0.5 ? lerp(B, J, t * 2) : lerp(J, Tp, (t - 0.5) * 2)); }
  const wid = t => 50 - t * 16;   // half-width, base to tip
  const nrm = i => { const a = cl[Math.max(0, i - 1)], b = cl[Math.min(cl.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [dy / l, -dx / l]; };   // toward the left (outer) edge
  const off = (i, k) => { const nn = nrm(i), w = wid(i / 12) * k; return [cl[i][0] + nn[0] * w, cl[i][1] + nn[1] * w]; };
  const dT = [Tp[0] - J[0], Tp[1] - J[1]], lT = Math.hypot(...dT), uT = [dT[0] / lT, dT[1] / lT], wT = wid(1);
  const tipArc = [60, 30, 0, -30, -60].map(dg => { const nn = nrm(12), r = dg * Math.PI / 180; return [Tp[0] + uT[0] * wT * Math.cos(r) * 0.95 + nn[0] * wT * Math.sin(r), Tp[1] + uT[1] * wT * Math.cos(r) * 0.95 + nn[1] * wT * Math.sin(r)]; });
  const outer = cl.map((_, i) => off(i, 1)), inner = cl.map((_, i) => off(i, -1));
  const thumb = smooth(outer.concat(tipArc).concat(inner.slice().reverse()), true, 0.7);
  const lit = smooth(outer.concat(cl.map((_, i) => off(i, 0.3)).reverse()), true, 0.6);
  const dk = smooth(inner.concat(cl.map((_, i) => off(i, -0.42)).reverse()), true, 0.6);
  // its shadow on the cards, below and to the right
  s += `<path d="${smooth(inner.map(p => [p[0] + 18, p[1] + 14]).concat(outer.slice().reverse().map(p => [p[0] + 26, p[1] + 20])), true, 0.6)}" fill="#000" opacity="0.38" filter="${blurF(9)}"/>`;
  const ball = smooth([[-150, 40], [-138, -4], [-96, -6], [-52, 30], [-30, 84], [-60, 122], [-118, 118], [-150, 86]], true, 0.8);
  s += plate(ball, { col: '#5a3e2c', topF: band(-400, 26), topCol: '#a8743f', rim: smooth([[-148, 50], [-144, 92], [-116, 116]], false), under: band(80, 400), underCol: '#1e140e' });
  inkS += ink(ball, HW);
  s += fill(thumb, ST.front) + `<g clip-path="${clip(thumb)}">` + fill(lit, ST.top) + fill(dk, ST.under, 0.9) + hatch(dk, null, { op: 0.6, cross: true, op2: 0.35 }) +
    `<path d="${thumb}" fill="url(#mottle)" opacity="0.75"/><path d="${thumb}" fill="url(#grit)" opacity="0.65"/>` + ink(smooth(cl.map((_, i) => off(i, 0.3)), false), 3.4, 0.9, ST.spec);
  // the plates' overlapping edges, each casting a sliver of shadow toward the base
  for (const i of [4, 8]) { const a = off(i, 1.1), b = off(i, -1.1), a2 = off(i - 1, 1.1), b2 = off(i - 1, -1.1); s += fill(smooth([a, b, b2, a2], true, 0.2), '#000', 0.35); inkS += ink(smooth([a, lerp(a, b, 0.5).map((v, k) => v + (cl[i + 1][k] - cl[i][k]) * 0.4), b], false), LW + 0.4); }
  s += '</g>' + rivet(cl[2][0], cl[2][1], 6) + rivet(off(5, 0.45)[0], off(5, 0.45)[1], 4.5) + rivet(off(9, 0.4)[0], off(9, 0.4)[1], 4);
  inkS += ink(thumb, HW);
  // the bend at the knuckle: a crease across the plate where the thumb turns onto the cards
  inkS += ink(smooth([off(6, 1.05), lerp(off(6, 1), off(6, -1), 0.5).map((v, k) => v + (cl[7][k] - cl[6][k]) * 0.6), off(6, -1.05)], false), LW, 0.8);
  for (let k = 0; k < 6; k++) { const p = cl[1 + Math.floor(R() * 10)]; inkS += ink(P([[p[0] - 8 + R() * 10, p[1]], [p[0] + 4 + R() * 10, p[1] - 3 - R() * 4]]), 1.4, 0.45); }
  return { s, inkS };
}
// place a hand: grip at g, turned a degrees, mirrored for the left hand
const place = (g, a, left, body) => `<g transform="translate(${f1(g[0])} ${f1(g[1])}) rotate(${f1(a)}) scale(${left ? -1 : 1} 1)">${body}</g>`;

// ---- the title: OSTIUM in the game's blackletter, thickened, bone with a blood-red outline and a black edge;
// the cards' warm light catching the letters' feet
function title(o = {}) {
  const font = fs.readFileSync(path.join(ROOT, 'assets/fonts/UnifrakturMaguntia-Book.ttf')).toString('base64');
  const sc = fs.readFileSync(path.join(ROOT, 'assets/fonts/IMFeENsc28P.ttf')).toString('base64');
  DEFS.push(`<style>@font-face{font-family:'Unifraktur';src:url(data:font/ttf;base64,${font}) format('truetype');}@font-face{font-family:'FellSC';src:url(data:font/ttf;base64,${sc}) format('truetype');}</style>`);
  const { x, y, size, sub, subY, subSize, anchor = 'middle' } = o;
  const fillG = lin(0, y - size * 0.62, 0, y + size * 0.08, [[0, '#f6eddb'], [0.6, '#f0e4cd'], [1, '#ffcf8a']]);
  const t = (extra) => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Unifraktur" font-size="${size}" ${extra}>Ostium</text>`;
  let s = '';
  s += `<g filter="${blurF(14)}" opacity="0.85">${t(`fill="#000" stroke="#000" stroke-width="${size * 0.11}" stroke-linejoin="round" transform="translate(6 14)"`)}</g>`;
  s += t(`fill="#050304" stroke="#050304" stroke-width="${f1(size * 0.105)}" stroke-linejoin="round"`);
  s += t(`fill="#961414" stroke="#961414" stroke-width="${f1(size * 0.062)}" stroke-linejoin="round"`);
  s += t(`fill="${fillG}" stroke="${fillG}" stroke-width="${f1(size * 0.022)}" stroke-linejoin="round"`);
  if (sub) s += `<text x="${x}" y="${subY}" text-anchor="${anchor}" font-family="FellSC" font-size="${subSize}" letter-spacing="${f1(subSize * 0.16)}" fill="#e6d3ab" stroke="#050304" stroke-width="${f1(subSize * 0.22)}" paint-order="stroke" stroke-linejoin="round">${sub}</text>`;
  return s;
}

// ---------------------------------------------------------------- compose
// the right hand holds a fan of three; the left lifts one card, ready to play it
const GR = [888, 866], FAN = [['el_sixfold_ring', -38], ['el_painted_sky', -12], ['el_grand_conjunction', 14]], REACH = CH / 2 + 8;
const PLAY = ['el_brass_reservoir', [360, 626], -6];   // card, centre, turn
const K = king(), CR = crown();
const fan = FAN.map(([cid, a]) => card(cid, [GR[0] + rotv([0, -REACH], a)[0], GR[1] + rotv([0, -REACH], a)[1]], a));
const play = card(PLAY[0], PLAY[1], PLAY[2], { hot: true });
const GL = [PLAY[1][0] + rotv([0, CH / 2 + 8], PLAY[2])[0], PLAY[1][1] + rotv([0, CH / 2 + 8], PLAY[2])[1]];
const HB = handBack(), HF = handFore(), HC = handCurl(), HT = handThumb();
const handB = (g, a, left) => place(g, a, left, HB.s + `<g filter="url(#wob)">${HB.inkS}</g>` + HF.s + `<g filter="url(#wob)">${HF.inkS}</g>`);
const handT = (g, a, left) => place(g, a, left, HC.s + HT.s + `<g filter="url(#wob)">${HT.inkS}</g>`);
const eyeY = K0[1] + 6 * KS;
// the dark laid over him: he is only a presence behind the cards, his eyes catching their light
const dark = `<rect x="-400" y="-200" width="2060" height="1400" fill="${rad(640, eyeY + 30, 560, [[0, '#04060a', 0.38], [0.35, '#04060a', 0.56], [0.75, '#04060a', 0.84], [1, '#04060a', 0.95]], 0.6)}"/>`;
const bloom = (c, r, op) => `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${r}" ry="${f1(r * 0.75)}" fill="${rad(c[0], c[1], r, [[0, C.fire, op], [0.5, '#c0501c', op * 0.4], [1, '#c0501c', 0]], 0.75)}" style="mix-blend-mode:screen"/>`;
const scene = layer('background', background()) +
  layer('king', CR.back + `<g filter="url(#wob)">${CR.backInk}</g>` + K.head + `<g filter="url(#wob)">${K.ink1}</g>` + K.wet + K.s + `<g filter="url(#wob)">${K.inkS}</g>` + CR.s + `<g filter="url(#wob)">${CR.inkS}</g>` + bubbles() +
    dark + CR.rim + K.eyes + `<g filter="url(#wob)">${K.eyeInk}</g>` + `<g opacity="0.55">${dark}</g>`.replace(/^/, '').slice(0, 0)) +
  layer('haze', `<rect x="-400" y="600" width="2060" height="600" fill="${lin(0, 600, 0, 1000, [[0, '#0b1520', 0], [0.5, '#0b1520', 0.45], [1, '#06090e', 0.8]])}"/>`) +
  layer('card light', bloom([GR[0], GR[1] - 200], 380, 0.3) + bloom([PLAY[1][0], PLAY[1][1]], 330, 0.34) + fan.map(c => c.glow).join('') + play.glow) +
  layer('left hand', handB(GL, PLAY[2] - 2, false) + play.s + handT(GL, PLAY[2] - 2, false)) +
  layer('right hand', handB(GR, 0, true) + fan.map(c => c.s).join('') + handT(GR, 0, true)) +
  layer('embers', embers(GR[0], GR[1] - 60, 34, 240) + embers(PLAY[1][0], PLAY[1][1] + 100, 30, 220)) +
  layer('grade', `<rect x="-400" y="-200" width="2060" height="1400" fill="${rad(640, 560, 820, [[0.45, '#000', 0], [1, '#020305', 0.8]], 0.85)}"/><rect x="-400" y="-200" width="2060" height="1400" fill="url(#grit)" opacity="0.35"/>`);
let body;
if (FRAME === 'social') {
  // reframed wide: the King, the fan and the hand on the right, the title on the left
  body = `<g transform="translate(520 -10) scale(0.66)">${scene}</g>` + `<rect width="${W}" height="${H}" fill="${lin(0, 0, W, 0, [[0, C.g0, 1], [0.38, C.g0, 0.9], [0.55, C.g0, 0]])}"/>` +
    (TITLE ? layer('title', title({ x: 330, y: 330, size: 210, sub: 'A Dark Fantasy Roguelike Deckbuilder', subY: 392, subSize: 23 })) : '');
} else {
  body = scene + (TITLE ? layer('title', title({ x: 630, y: 277, size: 347, sub: 'A Dark Fantasy Roguelike Deckbuilder', subY: 323, subSize: 30 })) : '');
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${DEFS.join('\n')}</defs>${process.env.ONLY ? '' : `<rect width="${W}" height="${H}" fill="${C.g0}"/>`}${body}</svg>`;
fs.mkdirSync(path.dirname(path.resolve(OUT)), { recursive: true });
fs.writeFileSync(OUT, svg);
console.log(OUT, (svg.length / 1e6).toFixed(2) + ' MB');

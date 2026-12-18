'use strict';
// Ordeal by Fire. OBJECT (still life): a brand face-on over a bowl of coals.
// Chain: a branding iron hangs just over an iron bowl heaped with glowing coals -> we see its head nearly face-on: the
// order's abbey-door mark forged in iron bar (an arched door outline with a bar across it), glowing white at its heart
// through orange to a dark, cooler rim -> heat shimmer wavering above it, a few sparks rising from the coals; its
// shank and wooden grip recede back and up out of the light.
// 3D: the shank runs from the back of the head away from us (foreshortened, up and right); the bowl a wide shallow
// lathe form on a foot, its rim's near half in front of the coals.
// Layers: shank + grip -> bowl back -> coals -> bowl front rim -> glow -> brand head -> shimmer -> sparks.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), S = require('../surf'), AL = require('../parts_al'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_ordeal_by_fire', { land: [560, 300] });
  P.inkDefs(C);
  C.def(`<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter><filter id="fsoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>`);
  const hc = [560, 250];
  // ---- shank and grip, receding back and up from the head's back
  A.fbar(C, [hc, [640, 160], [720, 76]], [22, 16, 12], { pal: { base: '#3a2e28', dark: '#120c08', lite: '#7a6a5a', edge: '#9a8a7a' }, t: 5, dents: 3, seed: 3 });
  AL.tube(C, [[716, 80], [770, 30], [820, -16]], 22, 18, { col: '#6a4a32', dark: '#24140a', lite: '#a88262', spec: '#d0a878', lx: 1, w: 2.4 });
  // ---- the bowl: wide and shallow on a foot; its back first, the coals, then its near rim
  const bc = [560, 474], br = 250, be = 0.3;
  C.raw(`<ellipse cx="${bc[0]}" cy="${bc[1]}" rx="${br}" ry="${br * be}" fill="#1a1412" stroke="${INK}" stroke-width="3"/>`);
  AL.lathe(C, [560, 612], [[0, 74], [16, 64], [28, 40], [44, 44], [62, 120], [100, 210], [138, br]], { e: be, col: '#4a4440', dark: '#161412', lite: '#8a827a', spec: '#c8beb4', top: 'none', w: 3 });
  // the coals: a heaped mound rising above the rim, dark crusted lumps split by glowing seams, hottest under the brand
  // (white-hot cores there), dulling toward the edges where grey ash lies
  C.raw(`<ellipse cx="560" cy="430" rx="240" ry="80" fill="#ff7a20" opacity="0.4" filter="url(#fsoft)"/>`);
  let z = 9; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const coal = (p, r, heat) => { const n = 8, pts = Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 + rnd() * 0.4, rr = r * (0.75 + rnd() * 0.35); return [p[0] + Math.cos(a) * rr, p[1] + Math.sin(a) * rr * 0.72]; });
    const d = K.smooth(pts, true, 0.3), id = 'cl' + C.id_();
    C.def(`<radialGradient id="${id}" cx="0.45" cy="0.55" r="0.6"><stop offset="0" stop-color="${heat > 0.75 ? '#fff2c0' : heat > 0.45 ? '#ffb040' : '#c85a1a'}"/><stop offset="${f(0.25 + heat * 0.35)}" stop-color="#d8601a"/><stop offset="1" stop-color="#2a1610"/></radialGradient>`);
    C.raw(`<path d="${d}" fill="${heat > 0.25 ? `url(#${id})` : '#2a1610'}" stroke="#120806" stroke-width="2"/>`);
    // the crust: dark plates over it, the seams between them glowing
    const cid = 'cc' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${d}"/></clipPath>`); let g = `<g clip-path="url(#${cid})">`;
    for (let k = 0; k < 3; k++) { const q = [p[0] + (rnd() - 0.5) * r, p[1] + (rnd() - 0.5) * r * 0.6]; g += `<path d="${K.smooth(Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2; return [q[0] + Math.cos(a) * r * (0.3 + rnd() * 0.25), q[1] + Math.sin(a) * r * 0.25]; }), true, 0.4)}" fill="#24120c" opacity="${f(0.95 - heat * 0.5)}"/>`; }
    for (let k = 0; k < 2; k++) { let q = [p[0] + (rnd() - 0.5) * r * 0.6, p[1] + (rnd() - 0.5) * r * 0.4], a = rnd() * Math.PI * 2; const pts = [q]; for (let j = 0; j < 4; j++) { a += (rnd() - 0.5) * 1.6; q = [q[0] + Math.cos(a) * r * 0.35, q[1] + Math.sin(a) * r * 0.25]; pts.push(q); }
      g += `<path d="M${pts.map(t => f(t[0]) + ',' + f(t[1])).join('L')}" stroke="${heat > 0.5 ? '#ffd060' : '#ff8a20'}" stroke-width="${f(1.4 + heat * 2.2)}" fill="none" stroke-linejoin="round" opacity="${f(0.45 + heat * 0.55)}"/>`; }
    g += '</g>'; C.raw(g); };
  { const bed = []; for (let i = 0; i <= 24; i++) { const t = i / 24 * 2 - 1; bed.push([560 + t * 238, 470 - (1 - t * t) * 86]); } for (let i = 24; i >= 0; i--) { const t = i / 24 * 2 - 1; bed.push([560 + t * 238, 478 + Math.sqrt(1 - t * t) * 60]); }
    C.raw(`<path d="${K.smooth(bed, true, 0.4)}" fill="#1e0e08" stroke="#0a0402" stroke-width="2"/>`); C.raw(`<ellipse cx="560" cy="440" rx="140" ry="44" fill="#ff8a30" opacity="0.55" filter="url(#soft)"/>`); }
  const lumps = []; for (let i = 0; i < 150; i++) { const t = rnd() * 2 - 1, h = (1 - t * t), x = 560 + t * 222, top = 470 - h * 80, bottom = 478 + Math.sqrt(Math.max(0, 1 - t * t)) * 50, y = top + 8 + rnd() * (bottom - top - 8); lumps.push([x, y, 13 + rnd() * 9, Math.max(0, 1 - Math.abs(t) * 1.25) * (0.55 + rnd() * 0.55)]); }
  lumps.sort((a, b) => a[1] - b[1]).forEach(([x, y, r, h]) => coal([x, y], r, Math.min(1, h)));
  // grey ash lying at the heap's edges against the rim
  for (const sg of [-1, 1]) for (let i = 0; i < 8; i++) { const x = 560 + sg * (180 + rnd() * 50), y = 478 + rnd() * 16; C.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(10 + rnd() * 10)}" ry="${f(5 + rnd() * 4)}" fill="${['#7a7c80', '#6a6c70', '#8a8c90'][i % 3]}" opacity="0.9"/>`); }
  // the bowl's near rim over the coals' foot
  C.raw(`<path d="M${bc[0] - br},${bc[1]}A${br},${br * be} 0 0 0 ${bc[0] + br},${bc[1]}" stroke="${INK}" stroke-width="14" fill="none"/><path d="M${bc[0] - br},${bc[1]}A${br},${br * be} 0 0 0 ${bc[0] + br},${bc[1]}" stroke="#5a524c" stroke-width="9" fill="none"/><path d="M${bc[0] - br + 30},${bc[1] + 14}A${br},${br * be} 0 0 0 ${bc[0] + br - 40},${bc[1] + 12}" stroke="#ffb060" stroke-width="2.4" fill="none" opacity="0.5"/>`);
  // ---- the brand head: the abbey door in iron bar; layers from the dark cool rim in to the white-hot heart
  C.raw(`<circle cx="${hc[0]}" cy="${hc[1]}" r="160" fill="#ff9030" opacity="0.4" filter="url(#fsoft)"/>`);
  const w = 100, h = 150, arch = `M${hc[0] - w / 2},${hc[1] + h / 2}L${hc[0] - w / 2},${hc[1] - h / 2 + w / 2}A${w / 2},${w / 2} 0 0 1 ${hc[0] + w / 2},${hc[1] - h / 2 + w / 2}L${hc[0] + w / 2},${hc[1] + h / 2}Z`;
  const bars = `M${hc[0] - w / 2},${hc[1] + 6}L${hc[0] + w / 2},${hc[1] + 6}M${hc[0]},${hc[1] - h / 2}L${hc[0]},${hc[1] + h / 2}M${hc[0] - w / 2 - 20},${hc[1] + h / 2}L${hc[0] + w / 2 + 20},${hc[1] + h / 2}`;
  for (const [col, sw, op] of [['#241a16', 34, 1], ['#6a2410', 27, 1], ['#d8561a', 20, 1], ['#ff9a3a', 13, 1], ['#ffe08a', 7, 1], ['#fffbea', 3, 0.9]]) C.raw(`<path d="${arch}" stroke="${col}" stroke-width="${sw}" fill="none" stroke-linejoin="round" opacity="${op}"/><path d="${bars}" stroke="${col}" stroke-width="${sw}" fill="none" stroke-linecap="round" opacity="${op}"/>`);
  // ---- heat shimmer: a few faint wavering strokes rising off it
  for (let i = 0; i < 4; i++) { const x0 = hc[0] - 40 + i * 26, pts = []; for (let k = 0; k <= 8; k++) pts.push([x0 + Math.sin(k * 1.3 + i) * 6, hc[1] - h / 2 - 20 - k * 14]); C.raw(`<path d="${K.smooth(pts, false, 0.5)}" stroke="#fff2d8" stroke-width="3" fill="none" opacity="${f(0.16 - i * 0.02)}" filter="url(#rsoft)"/>`); }
  C.def(`<filter id="rsoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2"/></filter>`);
  // ---- sparks rising from the coals
  for (let i = 0; i < 9; i++) { const x = 420 + rnd() * 280, y = 300 + rnd() * 140, L = 5 + rnd() * 8; C.raw(`<path d="M${f(x)},${f(y)}l${f((rnd() - 0.5) * 4)},${f(-L)}" stroke="#ffb050" stroke-width="2.4" stroke-linecap="round" opacity="0.9"/>`); }
  return C.svg();
};

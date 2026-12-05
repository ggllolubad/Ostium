// The abbey's buildings, drawn new for the abbey mock-ups (Cole, 2026-12-05: "NEW art", a stronger first impression).
// Each is a front elevation in local px (S px to the metre, origin at the bottom-left of the front wall, y up negative),
// in the Living Ink manner: flat colour, mottle, hatching in the shade, ink outlines, warm light only where people are.
// building3d() stands one in a perspective scene (lik camera): side walls and roofs in true 3D, the front elevation
// laid on its face. Used by mock_a.js (the reworked garth), mock_b.js (the panorama), mock_c.js (the bird's-eye plan).
'use strict';
const S = 40;   // px to the metre in the elevations

module.exports = function Elev(K) {
  const { R, f1, INK, mix, lin, rad, blur } = K;
  const hatch = () => K.S.hatchA(3);
  const P2 = pts => 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L') + ' Z';
  const poly = (pts, fill, w = 2, op = 1) => `<path d="${P2(pts)}" fill="${fill}"${op < 1 ? ` opacity="${op}"` : ''} stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const rect = (x0, y0, x1, y1, fill, w = 2) => poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], fill, w);
  const ln = (x0, y0, x1, y1, w = 1.4, col = INK, op = 1) => `<path d="M${f1(x0)} ${f1(y0)} L${f1(x1)} ${f1(y1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${op < 1 ? ` opacity="${op}"` : ''}/>`;
  const tex = (pts, op = 0.5) => `<path d="${P2(pts)}" fill="url(#mottle)" opacity="${op}"/>`;
  const shadeLow = (pts, y0, y1, op = 0.55) => `<path d="${P2(pts)}" fill="${lin(0, y0, 0, y1, [[0, '#0a0c14', 0], [1, '#0a0c14', op]])}"/>`;

  // ---- materials, cold in the dusk
  const STONE = '#6a6e78', STONE_D = '#4a4e5a', PLASTER = '#a8a49a', TIMBER = '#3a2a22', SLATE = '#3c4250', TILE = '#6a3e30', WARM = '#ffb860', GOLD = '#ffd890';

  function stone(pts, x0, y0, x1, y1, col = STONE) {
    let s = `<path d="${P2(pts)}" fill="${col}"/>` + tex(pts, 0.55);
    const cid = K.id('st');
    s += `<clipPath id="${cid}"><path d="${P2(pts)}"/></clipPath><g clip-path="url(#${cid})">`;
    for (let y = y1, k = 0; y > y0 - 200; y -= 0.45 * S, k++) {
      s += ln(x0 - 5, y, x1 + 5, y, 1.1, INK, 0.55);
      for (let x = x0 + ((k % 2) * 0.35 + R() * 0.2) * S; x < x1; x += (0.6 + R() * 0.4) * S) s += ln(x, y, x, y - 0.45 * S, 1, INK, 0.45);
      if (R() < 0.5) { const x = x0 + R() * (x1 - x0); s += `<rect x="${f1(x)}" y="${f1(y - 0.42 * S)}" width="${f1(0.5 * S)}" height="${f1(0.4 * S)}" fill="${mix(col, R() < 0.5 ? '#000' : '#fff', 0.08)}"/>`; }
    }
    s += `<path d="${P2(pts)}" fill="${hatch()}" opacity="0.28"/></g>`;
    return s + `<path d="${P2(pts)}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;
  }
  function plaster(pts, x0, y0, x1, y1, col = PLASTER, frame = true) {
    let s = `<path d="${P2(pts)}" fill="${col}"/>` + tex(pts, 0.4);
    if (frame) {
      const cid = K.id('pl');
      s += `<clipPath id="${cid}"><path d="${P2(pts)}"/></clipPath><g clip-path="url(#${cid})" stroke="${INK}" stroke-width="2">`;
      const bw = 0.22 * S;
      for (let x = x0; x <= x1 + 1; x += 1.4 * S) s += `<rect x="${f1(x - bw / 2)}" y="${f1(y0 - 400)}" width="${f1(bw)}" height="${f1(y1 - y0 + 400)}" fill="${TIMBER}"/>`;
      for (const y of [y1, (y0 + y1) / 2 + 0.2 * S]) s += `<rect x="${f1(x0)}" y="${f1(y - bw)}" width="${f1(x1 - x0)}" height="${f1(bw)}" fill="${TIMBER}"/>`;
      for (let x = x0; x < x1 - 1.4 * S + 1; x += 2.8 * S) s += `<path d="M${f1(x)} ${f1(y1 - bw)} L${f1(x + 1.4 * S)} ${f1((y0 + y1) / 2 + 0.2 * S)}" stroke="${TIMBER}" stroke-width="${f1(bw)}"/>`;
      s += `</g>`;
    }
    return s + `<path d="${P2(pts)}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;
  }
  // a window: lit (warm, mullioned) or dark; arched head or square
  function win(cx, yb, w, h, lit = true, arch = false) {
    const x0 = cx - w / 2, x1 = cx + w / 2, yt = yb - h;
    const head = arch ? [[x0, yt + w / 2], ...Array.from({ length: 9 }, (_, i) => { const a = Math.PI + Math.PI * i / 8; return [cx + Math.cos(a) * w / 2, yt + w / 2 + Math.sin(a) * w / 2]; }), [x1, yt + w / 2]] : [[x0, yt], [x1, yt]];
    const pts = [[x0, yb], ...head, [x1, yb]];
    let s = '';
    if (lit) s += `<ellipse cx="${f1(cx)}" cy="${f1(yb - h / 2)}" rx="${f1(w * 1.6)}" ry="${f1(h * 1.1)}" fill="${rad(cx, yb - h / 2, Math.max(w, h) * 1.4, [[0, WARM, 0.35], [1, WARM, 0]])}"/>`;
    s += `<path d="${P2(pts)}" fill="${lit ? lin(0, yt, 0, yb, [[0, '#ffe2a0'], [1, '#e8923a']]) : '#14161c'}" stroke="${INK}" stroke-width="2.2"/>`;
    s += ln(cx, yt + 2, cx, yb, 1.6) + ln(x0, yb - h * 0.55, x1, yb - h * 0.55, 1.4);
    s += `<path d="M${f1(x0 - 3)} ${f1(yb)} L${f1(x1 + 3)} ${f1(yb)}" stroke="${INK}" stroke-width="4"/>`;
    return s;
  }
  // a doorway: open on warm light (an interior glimpsed), or shut (planked); arched or square
  function door(cx, w, h, open = true, arch = true, yb = 0) {
    const x0 = cx - w / 2, x1 = cx + w / 2, yt = yb - h;
    const head = arch ? Array.from({ length: 11 }, (_, i) => { const a = Math.PI + Math.PI * i / 10; return [cx + Math.cos(a) * w / 2, yt + w / 2 + Math.sin(a) * w / 2]; }) : [[x0, yt], [x1, yt]];
    const pts = [[x0, yb], ...head, [x1, yb]];
    let s = '';
    if (open) {
      s += `<ellipse cx="${f1(cx)}" cy="${f1(yb - h * 0.3)}" rx="${f1(w * 2.2)}" ry="${f1(h * 1.0)}" fill="${rad(cx, yb - h * 0.3, w * 2.2, [[0, WARM, 0.45], [1, WARM, 0]])}"/>`;
      s += `<path d="${P2(pts)}" fill="${lin(0, yt, 0, yb, [[0, '#c87a30'], [0.6, '#ffc870'], [1, '#fff0c8']])}"/>`;
      // the leaf swung in, dark against the light
      s += `<path d="M${f1(x0)} ${f1(yb)} L${f1(x0)} ${f1(yt + w * 0.5)} L${f1(x0 + w * 0.28)} ${f1(yt + w * 0.62)} L${f1(x0 + w * 0.28)} ${f1(yb - 2)} Z" fill="${TIMBER}" stroke="${INK}" stroke-width="1.6"/>`;
    } else {
      s += `<path d="${P2(pts)}" fill="${TIMBER}"/>` + tex(pts, 0.5);
      for (let x = x0 + w / 4; x < x1 - 2; x += w / 4) s += ln(x, yt + (arch ? w * 0.3 : 0), x, yb, 1.2);
      for (const t of [0.3, 0.7]) s += `<rect x="${f1(x0)}" y="${f1(yb - h * t - 3)}" width="${f1(w)}" height="6" fill="#25252a" stroke="${INK}" stroke-width="1"/>`;
    }
    s += `<path d="${P2(pts)}" fill="none" stroke="${INK}" stroke-width="2.6"/>`;
    return s;
  }
  // the threshold: a step lit from inside
  const step = (cx, w, yb = 0, lit = true) => rect(cx - w / 2 - 6, yb, cx + w / 2 + 6, yb - 7, lit ? '#b89a70' : STONE_D, 1.6);

  // ---- emblems for the hanging signs, about 40 px across, centred
  const EM = {
    purse: `<path d="M-12 -2 C-14 10 14 10 12 -2 C10 -8 -10 -8 -12 -2 Z" fill="#8a6a3a" stroke="${INK}" stroke-width="1.6"/><path d="M-6 -8 L-2 -14 L2 -14 L6 -8" fill="none" stroke="${INK}" stroke-width="1.6"/><circle cx="10" cy="8" r="5" fill="${GOLD}" stroke="${INK}" stroke-width="1.2"/><circle cx="-10" cy="10" r="4" fill="${GOLD}" stroke="${INK}" stroke-width="1.2"/>`,
    anvil: `<path d="M-16 -8 L12 -8 C16 -8 18 -6 18 -4 L6 -2 L6 4 L10 10 L-10 10 L-6 4 L-6 -2 L-16 -4 Z" fill="#5a5e68" stroke="${INK}" stroke-width="1.6"/><path d="M-4 -20 L8 -12" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M-4 -20 L8 -12" stroke="#8a6a4a" stroke-width="2.6" stroke-linecap="round"/><path d="M4 -16 L10 -22 L14 -18 L8 -12 Z" fill="#5a5e68" stroke="${INK}" stroke-width="1.3"/>`,
    barrel: `<path d="M-11 -14 C-15 -4 -15 4 -11 14 L11 14 C15 4 15 -4 11 -14 Z" fill="#8a5a30" stroke="${INK}" stroke-width="1.6"/><path d="M-13 -6 L13 -6 M-13 6 L13 6" stroke="#3a3a40" stroke-width="2.6"/><path d="M-3 -14 L-4 14 M4 -14 L5 14" stroke="${INK}" stroke-width="1"/>`,
    mortar: `<path d="M-14 -2 L14 -2 C14 10 6 14 0 14 C-6 14 -14 10 -14 -2 Z" fill="#b8b4a8" stroke="${INK}" stroke-width="1.6"/><path d="M2 -4 L14 -18" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M2 -4 L14 -18" stroke="#d8d0c0" stroke-width="3.4" stroke-linecap="round"/><path d="M-8 -4 C-10 -12 -4 -16 -2 -10 M-6 -4 C-4 -14 4 -12 0 -6" stroke="#4a7a3a" stroke-width="2" fill="none"/>`,
    bed: `<path d="M-16 8 L-16 -10 M16 8 L16 -2" stroke="${INK}" stroke-width="3"/><rect x="-16" y="-2" width="32" height="8" fill="#b8a888" stroke="${INK}" stroke-width="1.6"/><rect x="-14" y="-8" width="9" height="6" rx="2" fill="#e8e0d0" stroke="${INK}" stroke-width="1.2"/><path d="M-5 -2 L14 -2 L14 -5 C6 -8 -2 -7 -5 -5 Z" fill="#8a3a2a" stroke="${INK}" stroke-width="1.2"/>`,
    quill: `<path d="M-12 12 L-14 4 L6 -6 L14 -18 C16 -10 12 -2 4 2 Z" fill="#e8e2d4" stroke="${INK}" stroke-width="1.6"/><path d="M-12 12 L8 -10" stroke="${INK}" stroke-width="1"/><path d="M-16 14 L-6 14" stroke="#2a3a6a" stroke-width="3" stroke-linecap="round"/>`,
    relic: `<path d="M-12 12 L-12 -2 L0 -14 L12 -2 L12 12 Z" fill="${GOLD}" stroke="${INK}" stroke-width="1.6"/><path d="M-5 6 C-6 -2 -2 -6 0 -6 C2 -6 6 -2 5 6 C3 8 -3 8 -5 6 Z" fill="#f0e8d0" stroke="${INK}" stroke-width="1.2"/><path d="M0 -14 L0 -20 M-3 -17 L3 -17" stroke="${INK}" stroke-width="1.6"/>`,
    seal: `<circle r="13" fill="#8a2a22" stroke="${INK}" stroke-width="1.6"/><circle r="8.5" fill="none" stroke="#e8b0a0" stroke-width="1.2"/><path d="M-4 5 L-4 -5 L0 -1 L4 -5 L4 5" fill="none" stroke="#f0d0c0" stroke-width="1.8"/><path d="M-6 12 L-9 20 L-4 17 L-1 21 L0 13" fill="#8a2a22" stroke="${INK}" stroke-width="1"/>`,
  };
  // a board hung from an iron bracket out from the wall at (x, y); side: which way the bracket reaches
  function sign(x, y, em, side = 1, scale = 1) {
    const s = scale, bx = x + side * 46 * s;
    let o = `<path d="M${f1(x)} ${f1(y)} L${f1(bx + side * 10 * s)} ${f1(y)} M${f1(x)} ${f1(y + 16 * s)} L${f1(x + side * 22 * s)} ${f1(y)}" stroke="${INK}" stroke-width="${f1(3 * s)}" fill="none"/>`;
    o += `<path d="M${f1(bx - 18 * s)} ${f1(y)} L${f1(bx - 18 * s)} ${f1(y + 10 * s)} M${f1(bx + 18 * s)} ${f1(y)} L${f1(bx + 18 * s)} ${f1(y + 10 * s)}" stroke="${INK}" stroke-width="${f1(1.4 * s)}"/>`;
    o += `<rect x="${f1(bx - 26 * s)}" y="${f1(y + 10 * s)}" width="${f1(52 * s)}" height="${f1(46 * s)}" rx="${f1(3 * s)}" fill="#4a3424" stroke="${INK}" stroke-width="${f1(2.2 * s)}"/>`;
    o += `<rect x="${f1(bx - 22 * s)}" y="${f1(y + 14 * s)}" width="${f1(44 * s)}" height="${f1(38 * s)}" fill="#d8c8a0" stroke="${INK}" stroke-width="${f1(1.2 * s)}"/>`;
    o += `<g transform="translate(${f1(bx)} ${f1(y + 33 * s)}) scale(${f1(0.85 * s * 100) / 100})">${EM[em]}</g>`;
    return o;
  }
  const lantern = (x, y, s = 1) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(26 * s)}" fill="${rad(x, y, 26 * s, [[0, WARM, 0.55], [1, WARM, 0]])}"/><path d="M${f1(x)} ${f1(y - 14 * s)} L${f1(x)} ${f1(y - 8 * s)}" stroke="${INK}" stroke-width="2"/><rect x="${f1(x - 5 * s)}" y="${f1(y - 8 * s)}" width="${f1(10 * s)}" height="${f1(14 * s)}" fill="#ffe0a0" stroke="${INK}" stroke-width="1.8"/>`;
  const smoke = (x, y, h) => { let o = ''; for (let i = 0; i < 6; i++) { const yy = y - i * h / 6; o += `<circle cx="${f1(x + Math.sin(i * 1.3) * 10 + i * 6)}" cy="${f1(yy)}" r="${f1(8 + i * 5)}" fill="#8a8e98" opacity="${f1(0.28 - i * 0.035)}" filter="${blur(4)}"/>`; } return o; };
  const sparks = (x, y, n, h) => Array.from({ length: n }, () => `<circle cx="${f1(x + (R() - 0.5) * 40)}" cy="${f1(y - R() * h)}" r="${f1(1 + R() * 1.6)}" fill="#ffc060" opacity="${f1(0.5 + R() * 0.5)}"/>`).join('');
  // a gable front: wall rect w x h, gable to h + rise; the verge (roof edge) as a thick band
  const gablePts = (W, Hh, rise) => [[0, 0], [W, 0], [W, -Hh], [W / 2, -Hh - rise], [0, -Hh]];
  const verge = (W, Hh, rise, col = SLATE, o = 0.35 * S) => `<path d="M${f1(-o)} ${f1(-Hh + o * 0.4)} L${f1(W / 2)} ${f1(-Hh - rise - o * 0.5)} L${f1(W + o)} ${f1(-Hh + o * 0.4)}" stroke="${INK}" stroke-width="${f1(o * 0.62 + 5)}" fill="none" stroke-linejoin="round"/><path d="M${f1(-o)} ${f1(-Hh + o * 0.4)} L${f1(W / 2)} ${f1(-Hh - rise - o * 0.5)} L${f1(W + o)} ${f1(-Hh + o * 0.4)}" stroke="${col}" stroke-width="${f1(o * 0.62)}" fill="none" stroke-linejoin="round"/>`;
  // an eaves front: the roof seen from the front as a slope rising behind the wall's top
  const eavesRoof = (W, Hh, rise, col = SLATE) => { const pts = [[-0.4 * S, -Hh + 6], [W + 0.4 * S, -Hh + 6], [W - 0.6 * S, -Hh - rise], [0.6 * S, -Hh - rise]];
    let o = `<path d="${P2(pts)}" fill="${col}"/>` + tex(pts, 0.5);
    for (let k = 1; k < 6; k++) { const t = k / 6, y = -Hh + 6 - (rise + 6) * t, xa = -0.4 * S + 1 * S * t, xb = W + 0.4 * S - 1 * S * t; o += ln(xa, y, xb, y, 1.1, INK, 0.6); }
    return o + `<path d="${P2(pts)}" fill="none" stroke="${INK}" stroke-width="2.4"/>`; };

  // ---- the buildings. Each returns { w, h, rise, front, d, wall, svg, door: [cx, width] } in elevation px (S per m).
  const B = {};
  // the abbey church: a tall gable front, a great pointed portal open on the nave's light, a rose window, buttresses,
  // a bell tower on its left with a slate spire
  B.church = () => {
    const w = 15 * S, h = 10 * S, rise = 5 * S;
    let s = stone(gablePts(w, h, rise), 0, -h - rise, w, 0, '#727684');
    // the tower, standing proud on the left
    const tx0 = -4.6 * S, tx1 = 0.4 * S, th = 17 * S;
    s = stone([[tx0, 0], [tx1, 0], [tx1, -th], [tx0, -th]], tx0, -th, tx1, 0, '#6a6e7a') + s;
    s += win((tx0 + tx1) / 2, -th + 3.4 * S, 1.1 * S, 2.2 * S, false, true) + win((tx0 + tx1) / 2, -th + 7.6 * S, 0.9 * S, 1.8 * S, true, true);
    s += poly([[tx0 - 0.3 * S, -th], [tx1 + 0.3 * S, -th], [(tx0 + tx1) / 2, -th - 6 * S]], SLATE, 2.6) + `<path d="${P2([[tx0 - 0.3 * S, -th], [tx1 + 0.3 * S, -th], [(tx0 + tx1) / 2, -th - 6 * S]])}" fill="${hatch()}" opacity="0.35"/>`;
    s += ln((tx0 + tx1) / 2, -th - 6 * S, (tx0 + tx1) / 2, -th - 7.2 * S, 3) + ln((tx0 + tx1) / 2 - 10, -th - 6.8 * S, (tx0 + tx1) / 2 + 10, -th - 6.8 * S, 3);
    // buttresses
    for (const x of [0.2 * S, w - 1.2 * S]) s += stone([[x, 0], [x + 1 * S, 0], [x + 1 * S, -h * 0.82], [x + 0.5 * S, -h * 0.92], [x, -h * 0.82]], x, -h, x + S, 0, '#62666f');
    // the portal: three orders of moulding stepping in to a wide pointed doorway, open on the nave
    const cx = w / 2, dw = 4.4 * S, dh = 7 * S;
    for (let k = 3; k >= 1; k--) { const ww = dw + k * 0.7 * S, hh = dh + k * 0.5 * S, pts = []; for (let i = 0; i <= 16; i++) { const a = Math.PI + Math.PI * i / 16; pts.push([cx + Math.cos(a) * ww / 2, -hh + ww / 2 * 0.9 + Math.sin(a) * ww / 2 * 1.25]); }
      s += poly([[cx - ww / 2, 0], ...pts, [cx + ww / 2, 0]], mix('#80848e', '#ffb860', 0.12 * (4 - k)), 2); }
    s += door(cx, dw, dh, true, true);
    // light pouring out of the portal down the steps
    s += `<path d="M${f1(cx - dw / 2)} 0 L${f1(cx + dw / 2)} 0 L${f1(cx + dw * 1.2)} ${f1(1.6 * S)} L${f1(cx - dw * 1.2)} ${f1(1.6 * S)} Z" fill="${lin(0, 0, 0, 1.6 * S, [[0, '#ffe2a0', 0.8], [1, '#ffe2a0', 0]])}"/>`;
    for (let k = 0; k < 3; k++) s += rect(cx - dw / 2 - (k + 1) * 0.5 * S, k * 0.18 * S, cx + dw / 2 + (k + 1) * 0.5 * S, (k + 1) * 0.18 * S, mix('#8a8678', '#ffd890', 0.4 - k * 0.12), 1.6);
    // the rose window over the portal, burning gold
    const ry = -h - 0.6 * S, rr = 1.7 * S;
    s += `<circle cx="${cx}" cy="${ry}" r="${rr * 2}" fill="${rad(cx, ry, rr * 2, [[0, WARM, 0.45], [1, WARM, 0]])}"/><circle cx="${cx}" cy="${ry}" r="${rr}" fill="${rad(cx, ry, rr, [[0, '#fff0c0'], [1, '#e08a3a']])}" stroke="${INK}" stroke-width="4"/>`;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; s += ln(cx, ry, cx + Math.cos(a) * rr, ry + Math.sin(a) * rr, 2.2); }
    s += `<circle cx="${cx}" cy="${ry}" r="${rr * 0.35}" fill="#ffe8b0" stroke="${INK}" stroke-width="2.2"/>`;
    // tall lancets either side, red banners
    for (const x of [cx - 4.4 * S, cx + 4.4 * S]) s += win(x, -2.6 * S, 1 * S, 4 * S, true, true);
    for (const x of [cx - 3.2 * S, cx + 3.2 * S]) s += poly([[x - 0.45 * S, -8.2 * S], [x + 0.45 * S, -8.2 * S], [x + 0.45 * S, -4 * S], [x, -4.5 * S], [x - 0.45 * S, -4 * S]], '#8a2422', 1.8);
    s += verge(w, h, rise, SLATE, 0.5 * S) + ln(cx, -h - rise - 0.3 * S, cx, -h - rise - 1.6 * S, 4) + ln(cx - 0.45 * S, -h - rise - 1.1 * S, cx + 0.45 * S, -h - rise - 1.1 * S, 4);
    s += `<path d="M${cx} ${-h - rise - 0.3 * S} L${cx} ${-h - rise - 1.6 * S} M${cx - 0.45 * S} ${-h - rise - 1.1 * S} L${cx + 0.45 * S} ${-h - rise - 1.1 * S}" stroke="${GOLD}" stroke-width="2"/>`;
    s += lantern(cx - 3 * S, -2.2 * S) + lantern(cx + 3 * S, -2.2 * S);
    return { w, h, rise, front: 'gable', d: 26 * S, wall: '#727684', roof: SLATE, svg: s, door: [cx, dw], tower: [tx0, tx1, th] };
  };
  // the smithy: low and stone, a great forge arch blazing, a lean-to of tools, a tall chimney throwing sparks
  B.smithy = () => {
    const w = 7 * S, h = 3.6 * S, rise = 2.4 * S;
    let s = stone(gablePts(w, h, rise), 0, -h - rise, w, 0, STONE);
    const cx = w * 0.42;
    s += `<ellipse cx="${cx}" cy="${-1.2 * S}" rx="${3.4 * S}" ry="${2.4 * S}" fill="${rad(cx, -1.2 * S, 3.4 * S, [[0, '#ff8a3a', 0.6], [1, '#ff8a3a', 0]])}"/>`;
    const pts = [[cx - 1.5 * S, 0]]; for (let i = 0; i <= 12; i++) { const a = Math.PI + Math.PI * i / 12; pts.push([cx + Math.cos(a) * 1.5 * S, -1.6 * S + Math.sin(a) * 1.3 * S]); } pts.push([cx + 1.5 * S, 0]);
    s += `<path d="${P2(pts)}" fill="${lin(0, -2.9 * S, 0, 0, [[0, '#6a2a10'], [0.5, '#ff7a2a'], [1, '#ffd070']])}" stroke="${INK}" stroke-width="3"/>`;
    s += `<path d="M${cx - 0.7 * S} ${-0.2 * S} L${cx + 0.3 * S} ${-0.2 * S} L${cx + 0.4 * S} ${-0.6 * S} L${cx - 0.3 * S} ${-0.75 * S} Z" fill="#2a2a30" stroke="${INK}" stroke-width="1.6"/>`;   // the anvil inside
    s += sparks(cx, -1.4 * S, 14, 1.6 * S);
    // the voussoirs over the forge arch
    for (let i = 0; i <= 8; i++) { const a = Math.PI + Math.PI * i / 8; s += ln(cx + Math.cos(a) * 1.5 * S, -1.6 * S + Math.sin(a) * 1.3 * S, cx + Math.cos(a) * 1.95 * S, -1.6 * S + Math.sin(a) * 1.75 * S, 2); }
    s += win(w * 0.82, -1.4 * S, 0.8 * S, 1.1 * S, true);
    // chimney, smoke and sparks
    const chx = w * 0.78; s += stone([[chx, -h - 1.2 * S], [chx + 0.9 * S, -h - 1.2 * S], [chx + 0.9 * S, -h - rise - 2.6 * S], [chx, -h - rise - 2.6 * S]], chx, -h - rise - 2.6 * S, chx + S, -h, STONE_D);
    s += smoke(chx + 0.45 * S, -h - rise - 3 * S, 4 * S) + sparks(chx + 0.45 * S, -h - rise - 2.8 * S, 10, 2 * S);
    s += verge(w, h, rise, TILE) + sign(w * 0.06, -h + 0.4 * S, 'anvil', -1);
    // a quench barrel and a grindstone by the door
    s += poly([[w * 0.72, 0], [w * 0.7, -0.9 * S], [w * 0.92, -0.9 * S], [w * 0.9, 0]], '#5a3a22', 2) + `<ellipse cx="${w * 0.81}" cy="${-0.9 * S}" rx="${0.45 * S}" ry="6" fill="#20262e" stroke="${INK}" stroke-width="1.6"/>`;
    return { w, h, rise, front: 'gable', d: 8 * S, wall: STONE, roof: TILE, svg: s, door: [cx, 3 * S] };
  };
  // the almonry: two storeys of timber frame, the upper jettied out, a shop window with its shutter let down as a
  // counter and an awning over it, a purse sign
  B.almonry = () => {
    const w = 6 * S, h = 6.2 * S, rise = 3 * S;
    let s = stone([[0, 0], [w, 0], [w, -2.8 * S], [0, -2.8 * S]], 0, -2.8 * S, w, 0, STONE_D);
    s += plaster([[-0.3 * S, -2.8 * S], [w + 0.3 * S, -2.8 * S], [w + 0.3 * S, -h], [w / 2, -h - rise], [-0.3 * S, -h]], -0.3 * S, -h - rise, w + 0.3 * S, -2.8 * S, PLASTER);
    s += rect(-0.4 * S, -2.8 * S, w + 0.4 * S, -3.1 * S, TIMBER, 2);
    // the shop window, its counter and goods
    const x0 = 0.5 * S, x1 = 3.6 * S;
    s += `<ellipse cx="${(x0 + x1) / 2}" cy="${-1.4 * S}" rx="${2.6 * S}" ry="${1.6 * S}" fill="${rad((x0 + x1) / 2, -1.4 * S, 2.6 * S, [[0, WARM, 0.5], [1, WARM, 0]])}"/>`;
    s += rect(x0, -0.9 * S, x1, -2.3 * S, '#ffcf80', 2.6) + `<rect x="${x0}" y="${-2.3 * S}" width="${x1 - x0}" height="${1.4 * S}" fill="${lin(0, -2.3 * S, 0, -0.9 * S, [[0, '#6a3a1a', 0.6], [1, '#6a3a1a', 0]])}"/>`;
    for (let i = 0; i < 4; i++) s += ln(x0 + 0.2 * S, -1.6 * S - i * 0, x1 - 0.2 * S, -1.6 * S, 2, '#5a3a22');
    for (let i = 0; i < 6; i++) s += `<circle cx="${x0 + 0.4 * S + i * 0.5 * S}" cy="${-1.75 * S}" r="${0.14 * S}" fill="${['#c84a2a', '#4a7a3a', GOLD, '#6a6aa8'][i % 4]}" stroke="${INK}" stroke-width="1"/>`;
    s += rect(x0 - 0.2 * S, -0.9 * S, x1 + 0.2 * S, -0.7 * S, '#6a4a2a', 2) + rect(x0 - 0.1 * S, -0.7 * S, x0 + 0.1 * S, 0, TIMBER, 1.4) + rect(x1 - 0.1 * S, -0.7 * S, x1 + 0.1 * S, 0, TIMBER, 1.4);
    // the awning, striped
    const aw = [[x0 - 0.4 * S, -2.4 * S], [x1 + 0.4 * S, -2.4 * S], [x1 + 0.7 * S, -1.8 * S], [x0 - 0.7 * S, -1.8 * S]];
    s += `<path d="${P2(aw)}" fill="#8a2a22" stroke="${INK}" stroke-width="2"/>`;
    for (let i = 0; i < 6; i += 2) { const t0 = i / 6, t1 = (i + 1) / 6, L = (t) => [aw[3][0] + (aw[2][0] - aw[3][0]) * t, aw[0][0] + (aw[1][0] - aw[0][0]) * t]; s += `<path d="M${f1(L(t0)[1])} ${f1(-2.4 * S)} L${f1(L(t1)[1])} ${f1(-2.4 * S)} L${f1(L(t1)[0])} ${f1(-1.8 * S)} L${f1(L(t0)[0])} ${f1(-1.8 * S)} Z" fill="#d8c8a0"/>`; }
    s += `<path d="${P2(aw)}" fill="none" stroke="${INK}" stroke-width="2"/>`;
    s += door(4.9 * S, 1.1 * S, 2.2 * S, false, false);
    s += win(1.6 * S, -4.0 * S, 0.9 * S, 0.9 * S, true) + win(4.4 * S, -4.0 * S, 0.9 * S, 0.9 * S, false) + win(w / 2, -6.6 * S, 0.7 * S, 0.8 * S, true);
    s += verge(w + 0.6 * S, h, rise, TILE).replace(/M(-?[\d.]+)/, (m, x) => 'M' + f1(+x - 0.3 * S)) + sign(w + 0.3 * S, -3.6 * S, 'purse', 1);
    return { w, h, rise, front: 'gable', d: 7 * S, wall: PLASTER, roof: TILE, svg: s, door: [(x0 + x1) / 2, x1 - x0] };
  };
  // the cellarium: a stone storehouse, big double doors at ground level, a hoist beam and pulley over a loft door,
  // barrels and sacks stacked outside
  B.cellarium = () => {
    const w = 7.5 * S, h = 5 * S, rise = 2.6 * S;
    let s = stone(gablePts(w, h, rise), 0, -h - rise, w, 0, '#666a72');
    const cx = w * 0.45;
    s += door(cx, 2.6 * S, 2.8 * S, true, false);
    s += rect(cx - 0.6 * S, -3.8 * S, cx + 0.6 * S, -h + 0.1 * S, TIMBER, 2) + ln(cx - 0.4 * S, -4.4 * S, cx + 0.4 * S, -4.4 * S, 1.2);
    s += rect(cx - 0.12 * S, -h - 1.4 * S, cx + 0.12 * S, -h + 0.4 * S, TIMBER, 1.6) + rect(cx - 0.12 * S, -h - 1.4 * S, cx + 1.6 * S, -h - 1.15 * S, TIMBER, 1.6);
    s += `<circle cx="${cx + 1.4 * S}" cy="${-h - 1 * S}" r="${0.2 * S}" fill="#4a4a50" stroke="${INK}" stroke-width="1.4"/>` + ln(cx + 1.6 * S, -h - 1 * S, cx + 1.6 * S, -3.2 * S, 1.4);
    s += poly([[cx + 1.35 * S, -3.2 * S], [cx + 1.85 * S, -3.2 * S], [cx + 1.9 * S, -2.7 * S], [cx + 1.3 * S, -2.7 * S]], '#b8a070', 1.4);
    s += win(w * 0.85, -2.6 * S, 0.5 * S, 0.7 * S, true) + win(w * 0.12, -2.6 * S, 0.5 * S, 0.7 * S, false);
    // barrels and sacks
    for (const [x, y, r] of [[w * 0.82, 0, 0.55], [w * 0.95, 0, 0.5], [w * 0.88, -1.0 * S, 0.5]]) { const rr = r * S;
      s += poly([[x - rr, y], [x - rr * 1.12, y - rr], [x - rr, y - rr * 2], [x + rr, y - rr * 2], [x + rr * 1.12, y - rr], [x + rr, y]], '#7a4a26', 1.8) + ln(x - rr * 1.1, y - rr * 0.5, x + rr * 1.1, y - rr * 0.5, 2.2, '#2a2a30') + ln(x - rr * 1.1, y - rr * 1.5, x + rr * 1.1, y - rr * 1.5, 2.2, '#2a2a30'); }
    for (const x of [w * 0.06, w * 0.16]) s += `<path d="M${x - 0.35 * S} 0 C${x - 0.45 * S} ${-0.8 * S} ${x + 0.45 * S} ${-0.8 * S} ${x + 0.35 * S} 0 Z" fill="#c8b890" stroke="${INK}" stroke-width="1.8"/>`;
    s += verge(w, h, rise, SLATE) + sign(w - 0.1 * S, -3.4 * S, 'barrel', 1);
    return { w, h, rise, front: 'gable', d: 9 * S, wall: '#666a72', roof: SLATE, svg: s, door: [cx, 2.6 * S] };
  };
  // the infirmarium: long and whitewashed, eaves to the front, a row of warm windows, herb beds, a bell by the door
  B.infirmarium = () => {
    const w = 10 * S, h = 4.2 * S, rise = 3 * S;
    let s = eavesRoof(w, h, rise, SLATE);
    s += plaster([[0, 0], [w, 0], [w, -h], [0, -h]], 0, -h, w, 0, '#c4c0b4', false);
    s += `<path d="M0 0 L${w} 0 L${w} ${-0.6 * S} L0 ${-0.6 * S} Z" fill="${STONE_D}" stroke="${INK}" stroke-width="2"/>`;
    for (let i = 0; i < 5; i++) if (i !== 2) s += win(1.1 * S + i * 1.95 * S, -1.6 * S, 0.8 * S, 1.6 * S, i !== 4, true);
    s += door(w / 2, 1.3 * S, 2.6 * S, true, true) + step(w / 2, 1.3 * S);
    s += `<path d="M${w / 2 - 1.4 * S} ${-3.2 * S} L${w / 2 + 1.4 * S} ${-3.2 * S} L${w / 2 + 1.1 * S} ${-2.8 * S} L${w / 2 - 1.1 * S} ${-2.8 * S} Z" fill="${TILE}" stroke="${INK}" stroke-width="2"/>`;   // a little hood over the door
    // the bell on a bracket, the herb beds
    s += ln(w * 0.66, -3 * S, w * 0.66 + 0.7 * S, -3 * S, 3) + `<path d="M${w * 0.66 + 0.5 * S} ${-3 * S} C${w * 0.66 + 0.25 * S} ${-2.95 * S} ${w * 0.66 + 0.25 * S} ${-2.5 * S} ${w * 0.66 + 0.2 * S} ${-2.45 * S} L${w * 0.66 + 0.8 * S} ${-2.45 * S} C${w * 0.66 + 0.75 * S} ${-2.5 * S} ${w * 0.66 + 0.75 * S} ${-2.95 * S} ${w * 0.66 + 0.5 * S} ${-3 * S} Z" fill="#a8823a" stroke="${INK}" stroke-width="1.6"/>`;
    for (const x0 of [0.3 * S, w - 3.4 * S]) { s += rect(x0, 0, x0 + 3.1 * S, -0.45 * S, '#5a3a22', 1.8); for (let i = 0; i < 9; i++) s += `<path d="M${f1(x0 + 0.2 * S + i * 0.33 * S)} ${-0.45 * S} q${f1(-6 + R() * 12)} ${f1(-12 - R() * 10)} ${f1(R() * 6)} ${f1(-22 - R() * 10)}" stroke="#4a7a3a" stroke-width="3" fill="none" stroke-linecap="round"/>`; }
    s += sign(w * 0.36, -3.4 * S, 'mortar', -1);
    return { w, h, rise, front: 'eaves', d: 6 * S, wall: '#c4c0b4', roof: SLATE, svg: s, door: [w / 2, 1.3 * S] };
  };
  // the guesthouse: tall, three storeys of timber frame, every window lit, a porch with a lantern, a bed sign
  B.guesthouse = () => {
    const w = 6.4 * S, h = 8 * S, rise = 3.6 * S;
    let s = stone([[0, 0], [w, 0], [w, -2.6 * S], [0, -2.6 * S]], 0, -2.6 * S, w, 0, STONE);
    s += plaster([[-0.2 * S, -2.6 * S], [w + 0.2 * S, -2.6 * S], [w + 0.2 * S, -h], [w / 2, -h - rise], [-0.2 * S, -h]], -0.2 * S, -h - rise, w + 0.2 * S, -2.6 * S, '#b4ac9c');
    for (const y of [-4.2 * S, -6.4 * S]) for (const x of [1.3 * S, w / 2, w - 1.3 * S]) s += win(x, y, 0.8 * S, 1.1 * S, R() < 0.8);
    s += win(w / 2, -8.8 * S, 0.7 * S, 0.9 * S, true, true);
    s += door(w * 0.35, 1.3 * S, 2.3 * S, true, false) + step(w * 0.35, 1.3 * S);
    s += win(w * 0.78, -1.1 * S, 0.9 * S, 1.1 * S, true);
    s += poly([[w * 0.35 - 1.2 * S, -2.5 * S], [w * 0.35 + 1.2 * S, -2.5 * S], [w * 0.35 + 0.9 * S, -2.05 * S], [w * 0.35 - 0.9 * S, -2.05 * S]], TILE, 2);
    s += lantern(w * 0.35 + 1.1 * S, -2 * S) + verge(w + 0.4 * S, h, rise, TILE).replace(/M(-?[\d.]+)/, (m, x) => 'M' + f1(+x - 0.2 * S)) + sign(-0.2 * S, -3.6 * S, 'bed', -1);
    return { w, h, rise, front: 'gable', d: 8 * S, wall: '#b4ac9c', roof: TILE, svg: s, door: [w * 0.35, 1.3 * S] };
  };
  // the scriptorium: stone, two tall lancets glowing gold where the monks write, a small bellcote
  B.scriptorium = () => {
    const w = 6 * S, h = 6.4 * S, rise = 3.2 * S;
    let s = stone(gablePts(w, h, rise), 0, -h - rise, w, 0, '#70747e');
    for (const x of [1.5 * S, w - 1.5 * S]) s += win(x, -2.2 * S, 1 * S, 3.4 * S, true, true);
    s += win(w / 2, -h + 0.2 * S, 0.8 * S, 1.6 * S, true, true);
    s += door(w / 2, 1.1 * S, 2.4 * S, false, true) + step(w / 2, 1.1 * S, 0, false);
    s += verge(w, h, rise, SLATE) + poly([[w / 2 - 0.4 * S, -h - rise - 0.1 * S], [w / 2 + 0.4 * S, -h - rise - 0.1 * S], [w / 2 + 0.4 * S, -h - rise - 1.2 * S], [w / 2, -h - rise - 1.7 * S], [w / 2 - 0.4 * S, -h - rise - 1.2 * S]], '#70747e', 2);
    s += sign(w + 0.05 * S, -3.8 * S, 'quill', 1);
    return { w, h, rise, front: 'gable', d: 9 * S, wall: '#70747e', roof: SLATE, svg: s, door: [w / 2, 1.1 * S] };
  };
  // the sacristy: a small chapel against the church, a round window, an iron-bound door, candles on the sill
  B.sacristy = () => {
    const w = 4.4 * S, h = 4.4 * S, rise = 2.2 * S;
    let s = stone(gablePts(w, h, rise), 0, -h - rise, w, 0, '#6e727c');
    s += `<circle cx="${w / 2}" cy="${-h + 0.2 * S}" r="${0.6 * S}" fill="${rad(w / 2, -h + 0.2 * S, 0.6 * S, [[0, '#fff0c0'], [1, '#d88a3a']])}" stroke="${INK}" stroke-width="3"/>` + ln(w / 2 - 0.6 * S, -h + 0.2 * S, w / 2 + 0.6 * S, -h + 0.2 * S, 1.6) + ln(w / 2, -h - 0.4 * S, w / 2, -h + 0.8 * S, 1.6);
    s += door(w / 2, 1.2 * S, 2.4 * S, true, true) + step(w / 2, 1.2 * S);
    for (let i = 0; i < 5; i++) { const x = w / 2 - 1.5 * S + i * 0.18 * S; s += `<rect x="${f1(x)}" y="${-0.4 * S}" width="5" height="${f1(0.4 * S)}" fill="#e8e0c8" stroke="${INK}" stroke-width="0.8"/><circle cx="${f1(x + 2.5)}" cy="${-0.45 * S}" r="2.4" fill="#ffd070"/>`; }
    s += verge(w, h, rise, SLATE) + sign(-0.05 * S, -3.2 * S, 'relic', -1);
    return { w, h, rise, front: 'gable', d: 6 * S, wall: '#6e727c', roof: SLATE, svg: s, door: [w / 2, 1.2 * S] };
  };
  // the chapter house: many-sided, a tall conical roof, banners of the order, the abbot's seal over the door
  B.chapter = () => {
    const w = 7 * S, h = 6 * S, rise = 4.6 * S;
    // the facets: a centre face and two turned away, darker
    let s = '';
    s += stone([[0, 0], [1.6 * S, 0.3 * S], [1.6 * S, -h + 0.3 * S], [0, -h]], 0, -h, 1.6 * S, 0.3 * S, '#565a64');
    s += stone([[w - 1.6 * S, 0.3 * S], [w, 0], [w, -h], [w - 1.6 * S, -h + 0.3 * S]], w - 1.6 * S, -h, w, 0.3 * S, '#565a64');
    s += stone([[1.6 * S, 0.3 * S], [w - 1.6 * S, 0.3 * S], [w - 1.6 * S, -h + 0.3 * S], [1.6 * S, -h + 0.3 * S]], 1.6 * S, -h, w - 1.6 * S, 0.3 * S, '#72767f');
    const roof = [[-0.4 * S, -h + 0.1 * S], [w / 2, -h - rise], [w + 0.4 * S, -h + 0.1 * S], [w - 1.6 * S, -h + 0.5 * S], [1.6 * S, -h + 0.5 * S]];
    s += `<path d="${P2(roof)}" fill="${SLATE}"/>` + tex(roof, 0.5) + `<path d="M${w / 2} ${-h - rise} L${1.6 * S} ${-h + 0.5 * S} M${w / 2} ${-h - rise} L${w - 1.6 * S} ${-h + 0.5 * S}" stroke="${INK}" stroke-width="1.6"/>` + `<path d="${P2(roof)}" fill="none" stroke="${INK}" stroke-width="2.6"/>`;
    s += `<path d="M${-0.4 * S} ${-h + 0.1 * S} L${w / 2} ${-h - rise} L${1.6 * S} ${-h + 0.5 * S} Z" fill="${hatch()}" opacity="0.5"/>`;
    s += ln(w / 2, -h - rise, w / 2, -h - rise - 1 * S, 3) + `<circle cx="${w / 2}" cy="${-h - rise - 1.1 * S}" r="5" fill="${GOLD}" stroke="${INK}" stroke-width="1.4"/>`;
    s += door(w / 2, 1.4 * S, 2.8 * S, true, true) + step(w / 2, 1.4 * S, 0.3 * S);
    s += `<g transform="translate(${w / 2} ${-3.6 * S}) scale(0.9)">${EM.seal}</g>`;
    for (const x of [0.8 * S, w - 0.8 * S]) s += poly([[x - 0.4 * S, -5.4 * S], [x + 0.4 * S, -5.4 * S], [x + 0.4 * S, -2.2 * S], [x, -2.6 * S], [x - 0.4 * S, -2.2 * S]], '#8a2422', 1.8) + `<path d="M${x} ${-4.6 * S} l-6 8 l6 8 l6 -8 Z" fill="${GOLD}" stroke="${INK}" stroke-width="1"/>`;
    for (const x of [2.3 * S, w - 2.3 * S]) s += win(x, -2.4 * S, 0.6 * S, 2 * S, true, true);
    return { w, h, rise, front: 'gable', d: 7 * S, wall: '#72767f', roof: SLATE, svg: s, door: [w / 2, 1.4 * S] };
  };
  // the well, and the company's camp (fire, bedrolls, the door-shield), as small props
  B.well = () => { const w = 1.8 * S, h = 0.9 * S; let s = stone([[0, 0], [w, 0], [w, -h], [0, -h]], 0, -h, w, 0, '#666a72');
    s += rect(0.1 * S, -h, 0.25 * S, -2.6 * S, TIMBER, 1.6) + rect(w - 0.25 * S, -h, w - 0.1 * S, -2.6 * S, TIMBER, 1.6) + poly([[-0.3 * S, -2.5 * S], [w / 2, -3.3 * S], [w + 0.3 * S, -2.5 * S]], TILE, 2) + ln(0.2 * S, -2.2 * S, w - 0.2 * S, -2.2 * S, 3) + ln(w / 2, -2.2 * S, w / 2, -1.4 * S, 1) + rect(w / 2 - 0.15 * S, -1.4 * S, w / 2 + 0.15 * S, -1.1 * S, '#5a3a22', 1.2);
    return { w, h, rise: 0, svg: s }; };

  // ---- stand a building in a perspective scene: front face centre (X, Z) on the ground, its front turned by yaw
  // (radians; 0 faces the camera, + turns it to face right). Side walls and roof in 3D, the elevation on the front.
  function building3d(b, X, Z, yaw, o = {}) {
    const P = K.S.P, E = K.S.EYE;
    const m = 1 / S, w = b.w * m, h = b.h * m, rise = b.rise * m, d = (o.d ?? b.d) * m;
    const n = [Math.sin(yaw), 0, -Math.cos(yaw)], u = [Math.cos(yaw), 0, Math.sin(yaw)];
    const at = (s, y, t) => [X + u[0] * (s - w / 2) - n[0] * t, y, Z + u[2] * (s - w / 2) - n[2] * t];   // s along the front, t back
    const pr = p => P(p[0], p[1], p[2]);
    const vis = (p, nn) => (0 - p[0]) * nn[0] + (E - p[1]) * nn[1] + (0 - p[2]) * nn[2] > 0;
    const face = (pts3, col, dark) => { const q = pts3.map(pr); return `<path d="${P2(q)}" fill="${col}"/>` + tex(q, 0.45) + `<path d="${P2(q)}" fill="#0a0c14" opacity="${dark}"/><path d="${P2(q)}" fill="${hatch()}" opacity="0.35"/><path d="${P2(q)}" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`; };
    let out = '';
    const sides = [];
    // side walls (gable-front buildings show their eaves sides; eaves-front ones their gable ends)
    for (const [sgn, s0] of [[-1, 0], [1, w]]) {
      const nn = [u[0] * sgn, 0, u[2] * sgn];
      if (!vis(at(s0, h / 2, d / 2), nn)) continue;
      let pts = b.front === 'eaves' ? [at(s0, 0, 0), at(s0, 0, d), at(s0, h, d), at(s0, h + rise, d / 2), at(s0, h, 0)] : [at(s0, 0, 0), at(s0, 0, d), at(s0, h, d), at(s0, h, 0)];
      sides.push(face(pts, b.wall, 0.42));
    }
    // roof planes
    const roofs = [];
    if (b.front === 'eaves') {
      roofs.push([[at(-0.3, h, -0.3), at(w + 0.3, h, -0.3), at(w + 0.3, h + rise, d / 2), at(-0.3, h + rise, d / 2)], [n[0], 1, n[2]]]);
      roofs.push([[at(-0.3, h, d + 0.3), at(w + 0.3, h, d + 0.3), at(w + 0.3, h + rise, d / 2), at(-0.3, h + rise, d / 2)], [-n[0], 1, -n[2]]]);
    } else if (rise > 0) {
      roofs.push([[at(-0.35, h - 0.1, -0.2), at(w / 2, h + rise + 0.15, -0.2), at(w / 2, h + rise + 0.15, d), at(-0.35, h - 0.1, d)], [-u[0], 1, -u[2]]]);
      roofs.push([[at(w + 0.35, h - 0.1, -0.2), at(w / 2, h + rise + 0.15, -0.2), at(w / 2, h + rise + 0.15, d), at(w + 0.35, h - 0.1, d)], [u[0], 1, u[2]]]);
    }
    const roofSvg = roofs.filter(([pts, nn]) => vis(pts[0], nn)).map(([pts, nn]) => { const q = pts.map(pr); let r = `<path d="${P2(q)}" fill="${b.roof}"/>` + tex(q, 0.5);
      for (let k = 1; k < 7; k++) { const t = k / 7, a = [q[0][0] + (q[3][0] - q[0][0]) * t, q[0][1] + (q[3][1] - q[0][1]) * t], c = [q[1][0] + (q[2][0] - q[1][0]) * t, q[1][1] + (q[2][1] - q[1][1]) * t]; r += ln(a[0], a[1], c[0], c[1], 1, INK, 0.5); }
      const lit = nn[1] > 0 ? 0.0 : 0.3; return r + `<path d="${P2(q)}" fill="#0a0c14" opacity="${0.18 + lit}"/><path d="${P2(q)}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`; });
    // seen from behind (the ring's far side from the sky, 2026-12-05): its back wall, plain, instead of the elevation
    if (!vis(at(w / 2, h / 2, 0), n)) {
      const back = b.front === 'eaves' ? [at(0, 0, d), at(w, 0, d), at(w, h, d), at(0, h, d)] : [at(0, 0, d), at(w, 0, d), at(w, h, d), at(w / 2, h + rise, d), at(0, h, d)];
      out += face(back, b.wall, 0.4) + sides.join('') + roofSvg.join('');
      return { svg: out, door: null, top: pr(at(w / 2, h + rise, b.front === 'eaves' ? d / 2 : 0)), base: pr(at(w / 2, 0, 0)), scale: 0, back: true };
    }
    out += sides.join('') + roofSvg.join('');
    // the front: the elevation laid onto the face by the affine of three of its corners
    const O = pr(at(0, 0, 0)), Rr = pr(at(w, 0, 0)), Tt = pr(at(0, h + rise, 0));
    const a = (Rr[0] - O[0]) / b.w, bb = (Rr[1] - O[1]) / b.w, c = (O[0] - Tt[0]) / (b.h + b.rise), dd = (O[1] - Tt[1]) / (b.h + b.rise);
    out += `<g transform="matrix(${[a, bb, c, dd, O[0], O[1]].map(v => f1(v * 1000) / 1000).join(' ')})">${b.svg}</g>`;
    return { svg: out, door: pr(at(b.door ? b.door[0] * m : w / 2, 0, 0)), top: pr(at(w / 2, h + rise, b.front === 'eaves' ? d / 2 : 0)), base: pr(at(w / 2, 0, 0)), scale: Math.hypot(a, bb) };
  }

  return { S, B, building3d, sign, lantern, smoke, sparks, door, win, stone, plaster, poly, rect, ln, P2, tex, EM, WARM, GOLD, STONE, SLATE, TILE, TIMBER };
};

'use strict';
// Props for the round-3 renamed cards (docs/design/art-renames-03.md): drawn with the card kit's cel shading and ink
// line like scene2's props. A mace striking down, a scourged back, a blood wave, a broad brush and its panel, a dyer's
// vat with its cloth, a cord of net sinkers.
const { f, smooth, poly, capsule, fist } = require('./kit');
const S = require('./scene2');
const { lerp, unit } = S;
const rot = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]], mul = (a, k) => [a[0] * k, a[1] * k];

// a flanged mace driven head-first into the floor: head at `head`, the haft rising toward `grip` where a gauntleted
// fist holds it; returns nothing
function maceDown(C, head, grip, { flanges = 6, s = 1 } = {}) {
  const u = unit(head, grip), n = [-u[1], u[0]], L = Math.hypot(grip[0] - head[0], grip[1] - head[1]), ang = Math.atan2(u[1], u[0]) * 180 / Math.PI;
  // the haft: ash wood with two iron bands and a leather wrap at the grip
  const hw = 15 * s, h0 = add(head, mul(u, 40 * s)), h1 = add(grip, mul(u, 60 * s));
  C.cel(poly([add(h0, mul(n, hw)), add(h1, mul(n, hw * 0.9)), add(h1, mul(n, -hw * 0.9)), add(h0, mul(n, -hw))]), '#6a4a2c', { shadow: poly([add(h0, mul(n, -hw * 0.1)), add(h1, mul(n, -hw * 0.1)), add(h1, mul(n, -hw)), add(h0, mul(n, -hw))]), w: 4.5 });
  for (const t of [0.12, 0.5]) { const p = add(h0, mul(u, L * t)); C.cel(poly([add(p, mul(n, hw + 3)), add(add(p, mul(u, 16 * s)), mul(n, hw + 3)), add(add(p, mul(u, 16 * s)), mul(n, -hw - 3)), add(p, mul(n, -hw - 3))]), '#4a4c52', { w: 3 }); }
  for (let i = 0; i < 6; i++) { const p = add(grip, mul(u, (-30 + i * 14) * s)); C.line(`M${f(p[0] + n[0] * hw)},${f(p[1] + n[1] * hw)}L${f(p[0] - n[0] * hw + u[0] * 10)},${f(p[1] - n[1] * hw + u[1] * 10)}`, { w: 3, col: '#2a1a10', op: 0.8 }); }
  // the head: a heavy iron hub with flanges standing out round it, seen from the side: one flange on each flank, one
  // turned toward us down the middle, the haft's collar on top
  C.g(`translate(${f(head[0])},${f(head[1])}) rotate(${f(ang + 90)}) scale(${f(s)})`, G => {
    const fl = (pts, x0) => G.cel(poly(pts), '#5c6068', { shadow: poly([[x0, -90], [90, -90], [90, 90], [x0, 90]]), light: poly([[-90, -90], [90, -90], [90, -60], [-90, -60]]), w: 4 });
    fl([[-40, -30], [-86, -12], [-90, 8], [-86, 26], [-40, 34]], -60); fl([[40, -30], [86, -12], [90, 8], [86, 26], [40, 34]], 60); // the side flanges
    fl([[-30, -44], [0, -58], [30, -44], [0, -34]], 0);
    G.cel(smooth([[-46, -28], [-34, -46], [0, -52], [34, -46], [46, -28], [48, 10], [38, 38], [0, 50], [-38, 38], [-48, 10]]), '#3e4248', { shadow: poly([[-60, 8], [60, 8], [60, 60], [-60, 60]]), light: poly([[-60, -60], [60, -60], [60, -30], [-60, -30]]), w: 5 });
    G.cel(poly([[-12, -46], [12, -46], [16, 40], [0, 52], [-16, 40]]), '#6e737c', { shadow: poly([[0, -60], [20, -60], [20, 60], [0, 60]]), w: 3.5 }); // the front flange, edge-on toward us
    G.cel(smooth([[-16, -66], [16, -66], [20, -48], [-20, -48]]), '#2e3036', { w: 3 }); // the collar where the haft goes in
    for (const [x, y] of [[-30, -10], [24, 18], [30, -24]]) G.line(`M${x},${y}l9,5`, { w: 2, col: '#9a9ea6', op: 0.6 }); // nicks
  });
  fist(C, grip, ang - 90, 1.15 * s, { glove: '#4a4e56', dark: '#1e2026', light: 'rgba(230,240,255,0.3)' });
  // the vambrace running off up the frame from the fist
  const v0 = add(grip, mul(u, 40 * s)), v1 = add(grip, mul(u, 400 * s)), m2 = [-u[0], -u[1]];
  const fa = [add(v0, rot(mul(n, 44 * s), 0)), add(v1, mul(n, 58 * s)), add(v1, mul(n, -58 * s)), add(v0, mul(n, -46 * s))];
  C.cel(poly(fa), '#585c64', { shadow: poly([add(v0, mul(n, -10 * s)), add(v1, mul(n, -10 * s)), add(v1, mul(n, -58 * s)), add(v0, mul(n, -46 * s))]), w: 5 });
  for (const t of [0.15, 0.45, 0.75]) { const p = lerp(v0, v1, t), w2 = (46 + 12 * t) * s; C.line(`M${f(p[0] + n[0] * w2)},${f(p[1] + n[1] * w2)}Q${f(p[0] + m2[0] * 10)},${f(p[1] + m2[1] * 10)} ${f(p[0] - n[0] * w2)},${f(p[1] - n[1] * w2)}`, { w: 3, col: '#1e2026', op: 0.8 }); }
  C.cel(poly([add(v0, mul(n, 50 * s)), add(add(v0, mul(u, 34 * s)), mul(n, 54 * s)), add(add(v0, mul(u, 34 * s)), mul(n, -54 * s)), add(v0, mul(n, -52 * s))]), '#6a4a2c', { w: 4 }); // the leather cuff
}

// a jagged crack running along a floor line from x0 to x1 at y (sloping by dy), widest near its start
function crackRun(C, a, b, { w = 16, col = '#04080e', lit = '#cfe6f4', seed = 1 } = {}) {
  let s = seed; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const N = 22, top = [], bot = [];
  for (let i = 0; i <= N; i++) { const t = i / N, p = lerp(a, b, t), j = (r() - 0.5) * 14, ww = w * (1 - t * 0.75) * (0.6 + r() * 0.6); top.push([p[0] + (r() - 0.5) * 10, p[1] + j - ww / 2]); bot.push([p[0] + (r() - 0.5) * 10, p[1] + j + ww / 2]); }
  C.raw(`<path d="M${top.map(q => q.map(f).join(',')).join('L')}L${bot.reverse().map(q => q.map(f).join(',')).join('L')}Z" fill="${col}"/>`);
  C.line('M' + top.map(q => q.map(f).join(',')).join('L'), { w: 2.4, col: lit, op: 0.7 });
  // short side cracks branching off it
  for (let i = 2; i < N; i += 3) { const p = top[Math.min(i, top.length - 1)], ln = 20 + r() * 40, an = -0.6 + r() * 1.2; C.line(`M${f(p[0])},${f(p[1])}l${f(Math.cos(an) * ln)},${f(Math.sin(an) * ln * 0.3 + (r() < 0.5 ? -6 : 8))}`, { w: 2, col, op: 0.85 }); }
}

// a cord of round lead net sinkers: the cord from `top` running down through each weight in turn; each weight a
// cast-lead bead, dull grey with a pale scuffed sheen, the cord's hole at each end. pts: the beads' centres
function sinkers(C, top, pts, { r = 44, seed = 3 } = {}) {
  let sd = seed; const rr = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const cord = [top, ...pts, add(pts[pts.length - 1], [6, 60])];
  C.line('M' + cord.map(q => q.map(f).join(',')).join('L'), { w: 9, col: '#1a120a' }); C.line('M' + cord.map(q => q.map(f).join(',')).join('L'), { w: 5, col: '#8a7454' });
  pts.forEach((c, i) => {
    const R = r * (0.82 + rr() * 0.3), a = Math.atan2(cord[i + 2][1] - cord[i][1], cord[i + 2][0] - cord[i][0]), ry = R * 1.18;   // a little longer along the cord
    C.g(`translate(${f(c[0])},${f(c[1])}) rotate(${f(a * 180 / Math.PI - 90)})`, G => {
      const E2 = []; for (let k = 0; k < 18; k++) { const t = k / 18 * Math.PI * 2; E2.push([Math.cos(t) * R * (1 + 0.04 * Math.sin(3 * t + seed)), Math.sin(t) * ry]); }
      G.cel(smooth(E2), '#8a8e96', { shadow: smooth([[R * 0.1, -ry], [R * 1.1, -ry * 0.6], [R * 1.1, ry * 0.8], [0, ry * 1.1], [-R * 0.6, ry]]), light: smooth([[-R * 0.8, -ry * 0.6], [-R * 0.3, -ry * 0.85], [-R * 0.05, -ry * 0.4], [-R * 0.55, -ry * 0.05]]), w: 4.5 });
      G.raw(`<ellipse cx="0" cy="${f(-ry * 0.93)}" rx="${f(R * 0.22)}" ry="${f(R * 0.09)}" fill="#0c0a08"/><ellipse cx="0" cy="${f(ry * 0.93)}" rx="${f(R * 0.2)}" ry="${f(R * 0.08)}" fill="#0c0a08"/>`);
      for (let k = 0; k < 4; k++) { const x = (rr() - 0.5) * R * 1.2, y = (rr() - 0.5) * ry * 1.2; G.line(`M${f(x)},${f(y)}l${f(6 + rr() * 8)},${f((rr() - 0.5) * 6)}`, { w: 1.6, col: '#c0c4c8', op: 0.6 }); } // scuffs from the stones
      G.line(`M${f(-R * 0.96)},${f(-ry * 0.1)}Q0,${f(ry * 0.06)} ${f(R * 0.96)},${f(-ry * 0.1)}`, { w: 1.6, col: '#2a2c30', op: 0.7 }); // the mould's seam
    });
  });
}

// a dyer's vat: a wide, squat tub of oak staves bound with iron hoops, seen from a little above, no legs, full nearly
// to the rim with dye. c: the rim's centre; w: its width
function vat(C, c, w, { dye = '#1e4a78', depth = 0.62 } = {}) {
  const rx = w / 2, ry = rx * 0.26, hgt = w * depth, bx = rx * 0.9, by = ry * 0.9, b = [c[0], c[1] + hgt];
  // the body: from the rim's back edge down the sides to the base's front arc, wider at the rim
  const body = `M${f(c[0] - rx)},${f(c[1])}L${f(b[0] - bx)},${f(b[1])}A${f(bx)},${f(by)} 0 0 0 ${f(b[0] + bx)},${f(b[1])}L${f(c[0] + rx)},${f(c[1])}A${f(rx)},${f(ry)} 0 0 1 ${f(c[0] - rx)},${f(c[1])}Z`;
  C.cel(body, '#6a4a2c', { shadow: `M${f(c[0] + rx * 0.15)},${f(c[1])}L${f(c[0] + rx)},${f(c[1])}L${f(b[0] + bx)},${f(b[1])}A${f(bx)},${f(by)} 0 0 1 ${f(b[0] + bx * 0.15)},${f(b[1] + by)}Z`, light: `M${f(c[0] - rx)},${f(c[1])}L${f(c[0] - rx * 0.6)},${f(c[1] + ry)}L${f(b[0] - bx * 0.6)},${f(b[1] + by)}L${f(b[0] - bx)},${f(b[1])}Z`, w: 5 });
  // the staves: seams following the body's curve, one stave split and stained
  for (let i = 1; i < 12; i++) { const t = -1 + i * 2 / 12, x0 = c[0] + rx * t, y0 = c[1] + ry * Math.sqrt(1 - t * t), x1 = b[0] + bx * t, y1 = b[1] + by * Math.sqrt(1 - t * t); C.line(`M${f(x0)},${f(y0)}L${f(x1)},${f(y1)}`, { w: 2.4, col: '#2a1a0e', op: 0.75 }); }
  // dye run down the outside from the rim, darker where it has soaked into the wood
  for (const [t, L] of [[-0.55, 0.6], [-0.2, 0.35], [0.3, 0.75], [0.62, 0.4]]) { const x = c[0] + rx * t, y = c[1] + ry * Math.sqrt(1 - t * t); C.raw(`<path d="M${f(x - 8)},${f(y)}Q${f(x - 6)},${f(y + hgt * L * 0.6)} ${f(x + 2)},${f(y + hgt * L)}Q${f(x + 8)},${f(y + hgt * L * 0.5)} ${f(x + 10)},${f(y)}Z" fill="${dye}" opacity="0.7"/>`); }
  // the hoops: iron bands round the body at three heights, each an arc with its rivet
  for (const t of [0.12, 0.5, 0.86]) { const X = rx + (bx - rx) * t, Y = ry + (by - ry) * t, cy = c[1] + hgt * t; C.raw(`<path d="M${f(c[0] - X)},${f(cy)}A${f(X)},${f(Y)} 0 0 0 ${f(c[0] + X)},${f(cy)}" fill="none" stroke="#1a1612" stroke-width="16"/><path d="M${f(c[0] - X)},${f(cy)}A${f(X)},${f(Y)} 0 0 0 ${f(c[0] + X)},${f(cy)}" fill="none" stroke="#4a4c50" stroke-width="10"/><path d="M${f(c[0] - X * 0.9)},${f(cy + Y * 0.3)}A${f(X)},${f(Y)} 0 0 0 ${f(c[0] - X * 0.2)},${f(cy + Y * 0.98)}" fill="none" stroke="#9a9ea4" stroke-width="2.5" opacity="0.6"/><circle cx="${f(c[0] - X * 0.3)}" cy="${f(cy + Y * 0.95)}" r="4" fill="#9a9ea4"/>`); }
  // the rim: the top of the staves, thick, then the dye just under it, dark with a skin of colour and a slow swirl
  C.raw(`<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(rx)}" ry="${f(ry)}" fill="#3a2818" stroke="#120c06" stroke-width="5"/>`);
  C.raw(`<ellipse cx="${f(c[0])}" cy="${f(c[1] + 4)}" rx="${f(rx - 14)}" ry="${f(ry - 7)}" fill="${dye}"/><ellipse cx="${f(c[0] - rx * 0.1)}" cy="${f(c[1] + 6)}" rx="${f(rx - 40)}" ry="${f(ry - 16)}" fill="#000000" opacity="0.35"/>`);
  C.raw(`<path d="M${f(c[0] - rx * 0.5)},${f(c[1] + 4)}Q${f(c[0])},${f(c[1] - ry * 0.4)} ${f(c[0] + rx * 0.45)},${f(c[1] + 2)}" fill="none" stroke="#ffffff" stroke-width="3" opacity="0.3"/><path d="M${f(c[0] - rx * 0.3)},${f(c[1] + ry * 0.4)}Q${f(c[0] + rx * 0.1)},${f(c[1] + ry * 0.1)} ${f(c[0] + rx * 0.4)},${f(c[1] + ry * 0.45)}" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.2"/>`);
  return { rimL: [c[0] - rx, c[1]], rimR: [c[0] + rx, c[1]], top: c };
}

// a length of cloth lifted out of the dye on a stick: the stick from `a` (in the dye) to `b` (raised), the cloth hanging
// from its upper part in folds, banded darker toward the bottom where it went in again and again (bands: dye tones from
// the top down), dripping
function dyedCloth(C, a, b, { len = 300, bands = ['#7a9cbc', '#4a76a2', '#25507e'], w = 150 } = {}) {
  C.cel(poly([[a[0] - 7, a[1]], [b[0] - 7, b[1]], [b[0] + 7, b[1]], [a[0] + 7, a[1]]]), '#7a5a36', { shadow: poly([[a[0], a[1]], [b[0], b[1]], [b[0] + 7, b[1]], [a[0] + 7, a[1]]]), w: 4 });
  const p0 = lerp(a, b, 0.5), p1 = lerp(a, b, 0.86), u = unit(a, b);
  // the cloth: draped over the stick between p0 and p1, falling in a hanging sheet with folds and a ragged hem
  const top = [p0, lerp(p0, p1, 0.5), p1], L = len, hem = [];
  for (let i = 0; i <= 8; i++) { const t = i / 8, x = p1[0] + (p0[0] - p1[0]) * t - 30 + Math.sin(t * 9) * 16, y = Math.max(p0[1], p1[1]) + L - Math.abs(t - 0.5) * 60 + Math.sin(t * 13) * 14; hem.push([x, y]); }
  const sheet = [[p1[0] + 10, p1[1] - 8], [p1[0] + 34, p1[1] + 80], [p1[0] + 20, p1[1] + 200], ...hem, [p0[0] - 30, p0[1] + 160], [p0[0] - 16, p0[1] + 40], [p0[0] - 4, p0[1] - 10]];
  const sp = smooth(sheet);
  C.cel(sp, bands[0], { shadow: poly([[p0[0] + (p1[0] - p0[0]) * 0.55, p0[1] - 40], [p1[0] + 60, p1[1] - 40], [p1[0] + 60, p1[1] + L + 40], [p0[0] + (p1[0] - p0[0]) * 0.55, p1[1] + L + 40]]), w: 4.5 });
  // the dips: each band of deeper colour from its tide line down, the tide lines ragged where the dye wicked up
  const id = 'dc' + Math.round(a[0] + b[1]);
  C.raw(`<clipPath id="${id}"><path d="${sp}"/></clipPath><g clip-path="url(#${id})">`);
  const yTop = Math.min(p0[1], p1[1]), yB = Math.max(p0[1], p1[1]) + L;
  bands.slice(1).forEach((col, k) => { const y = yTop + (yB - yTop) * (0.38 + k * 0.24), pts = []; for (let i = 0; i <= 12; i++) pts.push([p0[0] - 120 + i * ((p1[0] - p0[0]) + 240) / 12, y + Math.sin(i * 1.7 + k) * 9]);
    C.raw(`<path d="M${pts.map(q => q.map(f).join(',')).join('L')}L${f(p1[0] + 200)},${f(yB + 80)}L${f(p0[0] - 200)},${f(yB + 80)}Z" fill="${col}" opacity="0.92"/>`);
    C.line('M' + pts.map(q => q.map(f).join(',')).join('L'), { w: 3, col: '#0e1e30', op: 0.5 }); });
  // folds: long vertical creases down the sheet
  for (let i = 0; i < 5; i++) { const x = p0[0] - 10 + i * (p1[0] - p0[0] + 30) / 5; C.line(`M${f(x)},${f(yTop + 20)}Q${f(x - 12)},${f(yTop + L * 0.5)} ${f(x - 4)},${f(yB - 10)}`, { w: 3, col: '#0a1626', op: 0.35 }); }
  C.raw('</g>');
  // drips from the hem, falling back toward the vat
  hem.forEach((q, i) => { if (i % 2) return; C.raw(`<path d="M${f(q[0] - 4)},${f(q[1])}Q${f(q[0])},${f(q[1] + 26)} ${f(q[0] + 4)},${f(q[1])}Z" fill="${bands[2]}"/><ellipse cx="${f(q[0] + 2)}" cy="${f(q[1] + 40 + (i * 13) % 30)}" rx="4" ry="7" fill="${bands[2]}"/>`); });
  return hem;
}

// a board with a sheet of vellum tacked on it, seen from a little above (a parallelogram with its thickness), coated
// from its left edge to `edge` (0..1 across) with an even first coat of `ink`, the brush strokes' grain in the coat
function coatedPanel(C, q, { edge = 0.6, ink = '#2a5a8a', seed = 5 } = {}) {
  // q: the board's top face corners [back-left, back-right, front-right, front-left]
  const [BL, BR, FR, FL] = q, th = 26, dn = p => [p[0] + 6, p[1] + th];
  C.cel(poly([FL, FR, dn(FR), dn(FL)]), '#4a3220', { w: 4 }); C.cel(poly([BR, FR, dn(FR), [BR[0] + 6, BR[1] + th]]), '#3a2618', { w: 4 }); // the board's edges
  C.cel(poly(q), '#6a4a2c', { w: 4.5 });
  // the vellum: inset, its corners tacked, slightly cockled
  const ins = (p, c, k) => lerp(p, c, k), cen = lerp(lerp(BL, FR, 0.5), lerp(BR, FL, 0.5), 0.5), V = q.map(p => ins(p, cen, 0.08));
  C.cel(poly(V), '#e4d8bc', { shadow: poly([lerp(V[0], V[1], 0.9), V[1], V[2], lerp(V[3], V[2], 0.9)]), w: 3.5 });
  for (const p of V) C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="6" fill="#2a2420" stroke="#9a8a70" stroke-width="2"/>`);
  // the coat: from the vellum's left edge to the wet edge, even, its grain running along the stroke
  const e0 = lerp(V[0], V[1], edge), e1 = lerp(V[3], V[2], edge), coat = [V[0], e0, e1, V[3]];
  const id = 'cp' + seed; C.raw(`<clipPath id="${id}"><path d="${poly(coat)}"/></clipPath>`);
  C.raw(`<path d="${poly(coat)}" fill="${ink}" opacity="0.92"/><g clip-path="url(#${id})">`);
  for (let i = 0; i < 26; i++) { const t = (i + 0.5) / 26, a2 = lerp(V[0], V[3], t), b2 = lerp(e0, e1, t); C.line(`M${f(a2[0])},${f(a2[1])}L${f(b2[0])},${f(b2[1])}`, { w: 1.6, col: i % 3 ? '#0a1a2c' : '#ffffff', op: i % 3 ? 0.25 : 0.12 }); }
  C.raw('</g>');
  // the wet edge: a bead of ink standing at the front of the coat, catching the light
  C.line(`M${f(e0[0])},${f(e0[1])}L${f(e1[0])},${f(e1[1])}`, { w: 7, col: ink, op: 1 }); C.line(`M${f(e0[0] + 3)},${f(e0[1] + 2)}L${f(e1[0] + 3)},${f(e1[1] - 2)}`, { w: 2, col: '#ffffff', op: 0.5 });
  return { e0, e1, V };
}

// a broad flat brush drawn across the panel: its bristles pressed flat on the surface and bent back over the wet coat
// (tips at t0..t1, the trailing side), the tin ferrule over the wet edge (f0..f1), the handle leaning on ahead toward
// `end`, the way a brush is pulled through a stroke
function broadBrush(C, t0, t1, f0, f1, end, { ink = '#2a5a8a' } = {}) {
  // bristles: a block bowed by the pressure, ink worked through them
  const bow = (a, b, k) => { const m = lerp(a, b, 0.5), d = unit(a, b); return add(m, mul([d[1], -d[0]], k)); };
  C.cel(smooth([t0, bow(t0, t1, -10), t1, f1, f0].map((q, i) => i === 1 ? q : q), true, 0.4), '#c8b48a', { shadow: poly([lerp(t0, t1, 0.6), t1, f1, lerp(f0, f1, 0.6)]), w: 4 });
  C.raw(`<path d="${poly([t0, t1, lerp(t1, f1, 0.7), lerp(t0, f0, 0.7)])}" fill="${ink}" opacity="0.85"/>`);
  for (let i = 1; i < 12; i++) { const a = lerp(t0, t1, i / 12), b2 = lerp(f0, f1, i / 12); C.line(`M${f(a[0])},${f(a[1])}L${f(b2[0])},${f(b2[1])}`, { w: 1.4, col: '#0e1a28', op: 0.55 }); }
  // the ferrule: a band of tin crimped round the bristles' root, narrowing to the handle
  const u = unit(lerp(f0, f1, 0.5), end), n = [-u[1], u[0]], fm = lerp(f0, f1, 0.5), g = add(fm, mul(u, 90)), gw = Math.hypot(f1[0] - f0[0], f1[1] - f0[1]) * 0.16;
  const fer = [f0, f1, add(g, mul(n, -gw)), add(g, mul(n, gw))];
  C.cel(poly(fer), '#8a8c90', { shadow: poly([lerp(f0, f1, 0.55), f1, add(g, mul(n, -gw)), g]), light: poly([f0, lerp(f0, f1, 0.2), lerp(add(g, mul(n, gw)), g, 0.4), add(g, mul(n, gw))]), w: 4 });
  for (const k of [0.25, 0.55]) { const a = lerp(f0, add(g, mul(n, gw)), k), b2 = lerp(f1, add(g, mul(n, -gw)), k); C.line(`M${f(a[0])},${f(a[1])}L${f(b2[0])},${f(b2[1])}`, { w: 2.4, col: '#3a3c40', op: 0.8 }); }
  // the handle: turned wood tapering a little, then swelling to its end
  const h0 = add(g, mul(u, -6)), hw = gw * 0.8;
  C.cel(smooth([add(h0, mul(n, hw)), add(lerp(h0, end, 0.6), mul(n, hw * 0.7)), add(end, mul(n, hw * 0.95)), add(end, mul(u, 14)), add(end, mul(n, -hw * 0.95)), add(lerp(h0, end, 0.6), mul(n, -hw * 0.7)), add(h0, mul(n, -hw))]), '#7a4e2a', { shadow: poly([h0, end, add(end, mul(n, -hw)), add(h0, mul(n, -hw))]), w: 4 });
  C.raw(`<circle cx="${f(end[0] - u[0] * 30)}" cy="${f(end[1] - u[1] * 30)}" r="${f(hw * 0.3)}" fill="#1a120a"/>`); // the hole to hang it by
  for (const k of [0.3, 0.75]) { const p = lerp(h0, end, k); C.line(`M${f(p[0] + n[0] * hw * 0.6)},${f(p[1] + n[1] * hw * 0.6)}l${f(u[0] * 8)},${f(u[1] * 8)}`, { w: 2, col: ink, op: 0.6 }); } // ink fingermarks on the handle
}

// a heavy man's bare back and shoulders seen from behind, cropped at the waist, the upper arms hanging at his sides:
// c is the spine at the shoulder blades' level, k the scale (k = 1 is about 600 px across the shoulders). Returns a
// mapper from local coordinates (x right, y down; the spine is x = 0) for laying marks on it
function bareBack(C, c, k = 1, { skin = '#b48a68', hair = '#2a1e16' } = {}) {
  const M = p => [c[0] + p[0] * k, c[1] + p[1] * k];
  // the arms first, behind the back's edge: upper arms hanging, thick, cut by the frame at the elbow
  for (const sg of [-1, 1]) { C.cel(smooth([[sg * 220, -170], [sg * 290, -196], [sg * 340, -150], [sg * 352, -40], [sg * 340, 120], [sg * 326, 300], [sg * 240, 310], [sg * 226, 100]].map(M)), skin, { shadow: sg > 0 ? smooth([[sg * 300, -170], [sg * 352, -40], [sg * 340, 120], [sg * 326, 300], [sg * 290, 300], [sg * 304, 60], [sg * 290, -80]].map(M)) : smooth([[-226, -120], [-262, -100], [-272, 100], [-262, 300], [-236, 300], [-224, 100]].map(M)), w: 5 });
    C.line(`M${M([sg * 300, -60]).map(f).join(',')}Q${M([sg * 322, 30]).map(f).join(',')} ${M([sg * 318, 120]).map(f).join(',')}`, { w: 4 * k, col: '#3a2214', op: 0.35 }); } // the deltoid's back edge
  const back = [[-214, 420], [-232, 240], [-252, 90], [-272, -40], [-300, -130], [-286, -196], [-210, -224], [-130, -240], [-74, -270], [-56, -320], [56, -320], [74, -270], [130, -240], [210, -224], [286, -196], [300, -130], [272, -40], [252, 90], [232, 240], [214, 420]].map(M);
  // the head's back: close-cropped hair over a thick neck, the ears' rims at its sides
  C.cel(smooth([[-76, -290], [-92, -390], [-68, -460], [0, -486], [68, -460], [92, -390], [76, -290]].map(M)), hair, { shadow: smooth([[20, -466], [82, -380], [70, -290], [20, -290]].map(M)), w: 5 });
  for (const sg of [-1, 1]) C.cel(smooth([[sg * 76, -392], [sg * 94, -372], [sg * 90, -338], [sg * 74, -334]].map(M)), '#9a6e50', { w: 3 });
  C.cel(smooth(back), skin, { shadow: smooth([[150, -226], [272, -178], [286, -120], [262, -40], [246, 90], [230, 240], [214, 420], [120, 420], [150, 200], [180, 0], [190, -140]].map(M)), light: smooth([[-250, -160], [-140, -214], [-70, -244], [-90, -170], [-210, -120]].map(M)), w: 5.5 });
  const cid = 'bb' + Math.round(c[0]); C.raw(`<clipPath id="${cid}"><path d="${smooth(back)}"/></clipPath><g clip-path="url(#${cid})">`);
  const sh = (pts, w, op) => C.raw(`<path d="${smooth(pts.map(M), false, 0.6)}" fill="none" stroke="#3a2214" stroke-width="${f(w * k)}" opacity="${op}" stroke-linecap="round"/>`);
  const fill = (pts, col, op) => C.raw(`<path d="${smooth(pts.map(M))}" fill="${col}" opacity="${op}" filter="url(#soft2)"/>`);
  // the muscles under the skin: the trapezius from the neck down to the shoulders, the shoulder blades standing out,
  // the deep groove of the spine between its long columns, the lats flaring out under the arms
  for (const sg of [-1, 1]) {
    fill([[sg * 60, -140], [sg * 170, -170], [sg * 206, -90], [sg * 176, 20], [sg * 100, 50], [sg * 56, -30]], '#2a160c', 0.28); // the hollow inside the shoulder blade
    fill([[sg * 120, -150], [sg * 190, -160], [sg * 200, -100], [sg * 150, -100]], '#fff0dc', 0.18); // the blade's ridge catching light
    sh([[sg * 40, -290], [sg * 100, -228], [sg * 210, -200]], 5, 0.4);
    sh([[sg * 66, -150], [sg * 176, -168], [sg * 204, -90], [sg * 168, 30]], 5, 0.45);
    sh([[sg * 226, -40], [sg * 216, 100], [sg * 186, 240], [sg * 150, 400]], 4, 0.3);
    fill([[sg * 30, 40], [sg * 70, 60], [sg * 74, 380], [sg * 30, 400]], '#fff0dc', 0.12); // the long column beside the spine
  }
  C.raw(`<path d="${smooth([[-16, -270], [16, -270], [12, 420], [-12, 420]].map(M))}" fill="#2a160c" opacity="0.35" filter="url(#soft2)"/>`); C.line(`M${M([0, -262]).map(f).join(',')}L${M([0, 420]).map(f).join(',')}`, { w: 2.5 * k, col: '#2a160c', op: 0.55 }); // the spine's groove
  for (let i = 0; i < 8; i++) { const p = M([0, -240 + i * 30]); C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${f(7 * k)}" ry="${f(5 * k)}" fill="#f0d0b0" opacity="0.3"/>`); }
  C.raw('</g>');
  return { M, back };
}

// a scar or welt along a curve: a tapered band, fat in the middle and fine at both ends
function welt(C, pts, w, col, op = 1) { const L = [], R = []; for (let i = 0; i < pts.length; i++) { const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = unit(a, b), n = [-d[1], d[0]], t = i / (pts.length - 1), ww = w * Math.pow(Math.sin(Math.PI * t), 0.6) * 0.5 + 0.4; L.push(add(p, mul(n, ww))); R.push(add(p, mul(n, -ww))); }
  C.raw(`<path d="${smooth([...L, ...R.reverse()])}" fill="${col}" opacity="${op}"/>`); }
// lash scars laid across a back: the lash wraps round the ribs, so each runs in a curve; old ones pale, thin and flat,
// the newest raised, dark and angry, with small thorns grown out along them like barbs from the wound
function lashScars(C, M, { old = [], fresh = [], k = 1, seed = 9 } = {}) {
  let sd = seed; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const curve = (a, b, bend, n = 16) => { const m = add(lerp(a, b, 0.5), [0, bend]), out = []; for (let i = 0; i <= n; i++) { const u = i / n; out.push(M([(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * m[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * m[1] + u * u * b[1]])); } return out; };
  for (const [a, b, bend, w = 7] of old) { const P = curve(a, b, bend); welt(C, P, (w + 4) * k, '#6a3a26', 0.3); welt(C, P, w * k, '#efdcc6', 0.8); }
  for (const [a, b, bend] of fresh) { const P = curve(a, b, bend, 24);
    welt(C, P, 30 * k, '#a0503a', 0.35); welt(C, P, 15 * k, '#5a1410', 0.95); welt(C, P, 6 * k, '#b0503c', 0.7);
    for (let i = 2; i < P.length - 2; i += 1 + Math.floor(r() * 2)) { const p = P[i], tg = unit(P[i - 1], P[i + 1]), nn = [tg[1], -tg[0]], side = r() < 0.5 ? 1 : -1, L = (12 + r() * 22) * k, root = add(p, mul(nn, side * 4 * k));
      const tip = add(add(root, mul(nn, side * L)), mul(tg, L * 0.5)), w2 = (4 + r() * 2.5) * k;
      C.cel(poly([add(root, mul(tg, -w2)), add(lerp(root, tip, 0.55), mul(nn, side * 2 * k)), [...tip, 1], add(root, mul(tg, w2))]), '#24140c', { w: 2 * k, rough: false });
      if (r() < 0.28) C.raw(`<path d="M${f(root[0] - 3 * k)},${f(root[1])}q${f(3 * k)},${f(10 * k)} ${f(6 * k)},0z" fill="#7a1208"/>`); }
  }
}

// a low wave of blood running along a floor from a to b: a long surge, low where it leaves the body and rising to a
// crest that curls over at the front; wet and glossy (flat fills and a hard highlight, no cel grime, so it reads as
// liquid), the floor left wet behind it, drops thrown off the crest
function bloodWave(C, a, b, { h = 110, seed = 4 } = {}) {
  let sd = seed; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const N = 28, top = [];
  for (let i = 0; i <= N; i++) { const t = i / N, p = lerp(a, b, t), hh = h * (0.12 + 0.88 * Math.pow(t, 1.6)) * (1 + 0.12 * Math.sin(t * 19)); top.push([p[0], p[1] - hh]); }
  const crest = top[N], lipTip = [b[0] + h * 0.55, b[1] - h * 0.45], face = [[b[0] + h * 0.3, b[1] - h * 0.95], lipTip, [b[0] + h * 0.42, b[1] - h * 0.3], [b[0] + h * 0.3, b[1] - h * 0.05], [b[0] + h * 0.5, b[1] + 8]];
  const body = [[a[0] - 30, a[1] + 8], ...top, ...face, [a[0] - 30, b[1] + 10]];
  C.raw(`<path d="${smooth([[a[0] - 60, a[1] - 8], [b[0] + h * 0.5, b[1] - 6], [b[0] + h * 0.6, b[1] + 16], [a[0] - 60, a[1] + 18]])}" fill="#2a0404" opacity="0.9"/>`); // the wet floor
  C.raw(`<path d="${smooth(body, true, 0.45)}" fill="#4a0806" stroke="#120202" stroke-width="5" stroke-linejoin="round"/>`);
  // the light through its upper body and the darker trough under the curl
  C.raw(`<path d="${smooth([...top.slice(4).map(q => [q[0], q[1] + 4]), [b[0] + h * 0.28, b[1] - h * 0.85], ...top.slice(4).reverse().map((q, i, A) => [q[0], q[1] + 10 + 26 * (1 - i / A.length)])], true, 0.45)}" fill="#8a1a10" opacity="0.9"/>`);
  C.raw(`<path d="${smooth([[b[0] - h * 0.2, b[1] - h * 0.6], [b[0] + h * 0.3, b[1] - h * 0.75], [b[0] + h * 0.36, b[1] - h * 0.2], [b[0], b[1] - h * 0.1]])}" fill="#1e0302" opacity="0.8"/>`);
  // the gloss: a hard highlight along the crest and broken ones along the back of the surge
  C.line('M' + top.slice(Math.round(N * 0.55)).map(q => [q[0], q[1] + 6].map(f).join(',')).join('L') + `L${f(b[0] + h * 0.34)},${f(b[1] - h * 0.9)}`, { w: 4, col: '#ffd8cc', op: 0.55 });
  for (let i = 3; i < N * 0.55; i += 4) { const q = top[i]; C.line(`M${f(q[0])},${f(q[1] + 5)}l${f(24 + r() * 16)},${f(-2)}`, { w: 2.6, col: '#ffc0b0', op: 0.4 }); }
  // drops thrown off the curl, forward and up
  for (let i = 0; i < 16; i++) { const x = lipTip[0] - 30 + r() * 80, y = lipTip[1] - 20 - r() * 90, rr = 3 + r() * 6; C.raw(`<path d="M${f(x - rr)},${f(y)}a${f(rr)},${f(rr)} 0 1 0 ${f(rr * 2)},0l${f(-rr)},${f(-rr * 1.9)}z" fill="#6a0c08" transform="rotate(${f(-150 + r() * 60)} ${f(x)} ${f(y)})"/><circle cx="${f(x - rr * 0.3)}" cy="${f(y + rr * 0.1)}" r="${f(rr * 0.3)}" fill="#ffc0b0" opacity="0.5"/>`); }
  return { crest };
}

module.exports = { bloodWave, maceDown, crackRun, sinkers, vat, dyedCloth, coatedPanel, broadBrush, bareBack, welt, lashScars, rot, add, mul };

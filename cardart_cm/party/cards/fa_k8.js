// The detail pass, part 1 (2026-12-07, Cole: "anything that reads as a simple geometric shape or a featureless cube or
// circle ... I want you to redo", e.g. the World's Weight orb). These builders replace the plain ones of the same kind
// (float_all loads the fa_k files in order, so a later def wins). Every object is built from its real parts, worked, worn
// and used, and every detail is sized in metres so it holds at any size the card draws it (L73).
'use strict';
const { def, turned, hoop, rivetsRound, cordLine, smallFlame, FX, SO, mix, lerp, INK, f1, ellP, part, chainF, STROKE } = require('./fa_core');
const BODY = () => require('./fa_body');
const rot = arr => v => ({ rot: arr[v % arr.length] });
const A0 = (top, edge, under, drip, hole, cut, o = {}) => Object.assign({ top, strike: top, edge, under, drip, hole, cut }, o);
const edgeLine = (x0, x1, y) => [[x0, y], [(x0 * 3 + x1) / 4, y], [(x0 + x1) / 2, y], [(x0 + x1 * 3) / 4, y], [x1, y]];
const RNG = seed => { let s = seed * 7919 + 13; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); };
const IRON = () => SO.MAT.darkIron(), OAK = () => SO.MAT.oak(), BRASS = () => SO.MAT.brass();
// metre-sized strokes and fills
const mk = (f, u) => { const W = m => f1(m * u);
  return { W,
    line: (pts, col, w, op = 1, close = false) => f.raw(`<path d="${close ? SO.sm(pts) : SO.sm(pts, false)}" fill="none" stroke="${col}" stroke-width="${W(w)}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`),
    seg: (a, b, col, w, op = 1) => f.raw(`<path d="M${f1(a[0])} ${f1(a[1])} L${f1(b[0])} ${f1(b[1])}" stroke="${col}" stroke-width="${W(w)}" stroke-linecap="round" opacity="${op}"/>`),
    fill: (pts, col, op = 1, ink = 0, sharp = false) => f.raw(`<path d="${sharp ? SO.pd(pts) : SO.sm(pts)}" fill="${col}" opacity="${op}"${ink ? ` stroke="${INK}" stroke-width="${W(ink)}" stroke-linejoin="round"` : ''}/>`),
    dot: (c, r, col, ink = 0, op = 1) => f.raw(`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${W(r)}" fill="${col}" opacity="${op}"${ink ? ` stroke="${INK}" stroke-width="${W(ink)}"` : ''}/>`),
    ell: (c, rx, ry, col, ink = 0, op = 1, rotd = 0) => f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${W(rx)}" ry="${W(ry)}" fill="${col}" opacity="${op}"${ink ? ` stroke="${INK}" stroke-width="${W(ink)}"` : ''}${rotd ? ` transform="rotate(${rotd} ${f1(c[0])} ${f1(c[1])})"` : ''}/>`),
    grad: (stops, x1 = 0.15, y1 = 0, x2 = 0.85, y2 = 1, radial = false) => { const id = `fk8g${f.o.seed}_${(f._nid = (f._nid || 0) + 1)}`; f.defs.push(radial ? `<radialGradient id="${id}" cx="${x1}" cy="${y1}" r="${x2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>` : `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`); return `url(#${id})`; },
    clip: (pts, inner) => f.raw(`<g ${SO.clipTo(f, SO.sm(pts))}>${inner}</g>`) }; };
// cloth: a filled shape with soft folds drawn as shadow and light strokes running along given fold lines, and a woven texture
function cloth(f, u, pts, col, folds, o = {}) { const D = mk(f, u), dark = mix(col, '#0a0604', 0.55), lit = mix(col, '#fffaf0', 0.35);
  f.raw(`<path d="${SO.sm(pts)}" fill="${D.grad([[0, lit], [0.45, col], [1, dark]], 0.1, 0, 0.9, 1)}"/>`);
  let g = ''; const bb = pts.reduce((a, p) => [Math.min(a[0], p[0]), Math.min(a[1], p[1]), Math.max(a[2], p[0]), Math.max(a[3], p[1])], [1e9, 1e9, -1e9, -1e9]), st = (o.weave ?? 0.006) * u;
  if (st > 1.2) { for (let x = bb[0]; x < bb[2]; x += st) g += `<path d="M${f1(x)} ${f1(bb[1])} L${f1(x)} ${f1(bb[3])}" stroke="${dark}" stroke-width="${f1(st * 0.25)}" opacity="0.25"/>`; for (let y = bb[1]; y < bb[3]; y += st) g += `<path d="M${f1(bb[0])} ${f1(y)} L${f1(bb[2])} ${f1(y)}" stroke="${lit}" stroke-width="${f1(st * 0.22)}" opacity="0.18"/>`; }
  for (const fl of folds) g += `<path d="${SO.sm(fl, false)}" stroke="${dark}" stroke-width="${f1(0.014 * u)}" fill="none" stroke-linecap="round" opacity="0.6"/><path d="${SO.sm(fl.map(p => [p[0] - 0.006 * u, p[1] - 0.003 * u]), false)}" stroke="${lit}" stroke-width="${f1(0.007 * u)}" fill="none" stroke-linecap="round" opacity="0.45"/>`;
  f.raw(`<g ${SO.clipTo(f, SO.sm(pts))}>${g}</g><path d="${SO.sm(pts)}" fill="none" stroke="${INK}" stroke-width="${SO.w(o.ink ?? 3.2)}" stroke-linejoin="round"/>`); }

// ---- WORLD'S WEIGHT (orb): an orb of gilt bronze: its round body, the raised band round its middle and the half band over
// its top, both set with pearls and stones in claw mounts, engraved scrolling between, the knop and the cross on top
def('orb', { size: 0.36, Yc: 0.16, look: 0.05, set: rot([-8, 8]), draw({ f, u, q, v }) {
  const D = mk(f, u), c = q(0, 0.13), R = 0.12, g0 = '#b08a30', gL = '#fff0b0', gD = '#5a3e10';
  const ball = ellP(c, R * u, R * u, 0, 60);
  f.raw(`<path d="${SO.sm(ball)}" fill="${D.grad([[0, '#fff4c8'], [0.25, '#e8c060'], [0.6, g0], [1, gD]], 0.35, 0.3, 0.75, 0, true)}"/>`);
  // engraved scrolls on the four quarters: a running vine with leaves
  const P = (lon, lat) => { const x = Math.sin(lon) * Math.cos(lat), y = Math.sin(lat), z = Math.cos(lon) * Math.cos(lat); return z > -0.05 ? q(x * R, 0.13 + y * R) : null; };
  for (const [l0, la] of [[-1.2, 0.45], [0.3, 0.45], [-1.2, -0.45], [0.3, -0.45]]) { const pts = []; for (let i = 0; i <= 12; i++) { const p = P(l0 + i * 0.075, la + Math.sin(i * 0.9) * 0.18); if (p) pts.push(p); } if (pts.length > 3) { D.line(pts, gD, 0.0025, 0.7); for (let i = 2; i < pts.length - 1; i += 3) D.ell(pts[i], 0.006, 0.0035, gD, 0, 0.5, i * 30); } }
  // the band round the middle (seen a little from above) and the half band over the top, each a raised strip with beaded edges
  const band = (fn, n) => { const A = [], B = []; for (let i = 0; i <= n; i++) { const [p1, p2] = fn(i / n); if (p1 && p2) { A.push(p1); B.push(p2); } } if (A.length < 2) return [];
    f.raw(`<path d="${SO.sm([...A, ...B.reverse()])}" fill="${D.grad([[0, gL], [0.5, '#d8a848'], [1, '#7a5418']], 0, 0, 0, 1)}" stroke="${INK}" stroke-width="${D.W(0.0028)}" stroke-linejoin="round"/>`); return A; };
  const eq = band(t => { const lon = -Math.PI / 2 + t * Math.PI; return [P(lon, 0.085), P(lon, -0.085)]; }, 24);
  const mer = band(t => { const lat = -Math.PI / 2 * 0.98 + t * Math.PI * 0.98; return [P(-0.085, lat), P(0.085, lat)]; }, 24);
  for (let i = 1; i < 12; i++) { const p = P(-Math.PI / 2 + i * Math.PI / 12, 0.0); if (p) D.dot(p, i % 3 === 0 ? 0.0075 : 0.004, i % 3 === 0 ? ['#8a1a2a', '#2a5a8a', '#2e6a3a'][(i / 3 + v) % 3] : '#f4ecd8', 0.0012); }
  for (let i = 1; i < 10; i++) { const p = P(0, -Math.PI / 2 + i * Math.PI / 10); if (p && Math.abs(i - 5) > 0) D.dot(p, i % 2 ? 0.004 : 0.0065, i % 2 ? '#f4ecd8' : ['#8a1a2a', '#2a5a8a'][(i + v) % 2], 0.0012); }
  // the knop and the cross on top, its arms flaring, a stone at the crossing
  turned(f, q, u, [[0.008, 0.265], [0.022, 0.258], [0.024, 0.25], [0.012, 0.244]], BRASS(), { t: 0.5, top: 'flat' });
  const cr = (x0, y0, x1, y1, w) => { const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L; return [q(x0 + nx * w * 0.6, y0 + ny * w * 0.6), q(x1 + nx * w, y1 + ny * w), q(x1 - nx * w, y1 - ny * w), q(x0 - nx * w * 0.6, y0 - ny * w * 0.6)]; };
  for (const [a, b] of [[[0, 0.265], [0, 0.36]], [[0, 0.315], [-0.04, 0.315]], [[0, 0.315], [0.04, 0.315]]]) D.fill(cr(a[0], a[1], b[0], b[1], 0.007), '#d8a848', 1, 0.003, true);
  D.dot(q(0, 0.315), 0.0075, '#8a1a2a', 0.002); D.dot(q(-0.002, 0.317), 0.002, '#fff', 0);
  // the light: a window caught in the gold, the rim light
  D.fill(ellP(q(-0.05, 0.19), 0.022 * u, 0.012 * u, -0.6, 14), '#fffaf0', 0.55); D.line(ball.slice(34, 46), '#fff4c8', 0.004, 0.6);
  f.raw(`<path d="${SO.sm(ball)}" fill="none" stroke="${INK}" stroke-width="${SO.w(3.4)}"/>`);
  return A0([0, 0.36], [[-0.12, 0.13], [-0.085, 0.215], [0, 0.25], [0.085, 0.215], [0.12, 0.13]], [[-0.1, 0.06], [0.1, 0.06]], [[0, 0.01]], [0.06, 0.08, 0.018, 0.018], '#ffe8a0'); } });

// ---- SACK: a sack of coarse hessian, full and slumped, its neck gathered in a cord knotted round it, the ends loose; a
// merchant's mark stencilled on it, a patch sewn over a tear, a little of what it holds spilt at its foot
def('sack', { size: 0.42, Yc: 0.18, look: 0.05, set: rot([-4, 5, -7]), draw({ f, u, q, C, v, id }) {
  const D = mk(f, u), col = ['#a08a5a', '#8a7448', '#b09a68'][v % 3], dark = mix(col, '#1a0e06', 0.55);
  const body = [q(-0.15, 0.03), q(-0.06, -0.005), q(0.06, -0.005), q(0.16, 0.03), q(0.19, 0.1), q(0.17, 0.19), q(0.1, 0.25), q(0.035, 0.28), q(-0.035, 0.28), q(-0.11, 0.25), q(-0.17, 0.19), q(-0.19, 0.1)];
  cloth(f, u, body, col, [[q(-0.03, 0.27), q(-0.08, 0.18), q(-0.1, 0.06)], [q(0.03, 0.27), q(0.07, 0.16), q(0.06, 0.04)], [q(0.0, 0.27), q(0.0, 0.2)], [q(-0.16, 0.12), q(-0.1, 0.1), q(-0.05, 0.12)], [q(0.12, 0.08), q(0.16, 0.14)]], { weave: 0.005 });
  // the gathered neck and its ruff above the cord
  cloth(f, u, [q(-0.04, 0.27), q(-0.06, 0.33), q(-0.03, 0.36), q(0.0, 0.34), q(0.03, 0.365), q(0.065, 0.33), q(0.04, 0.27)], col, [[q(-0.02, 0.28), q(-0.03, 0.34)], [q(0.015, 0.28), q(0.02, 0.345)]], { weave: 0.005 });
  for (let k = 0; k < 3; k++) cordLine(f, [q(-0.045, 0.285 + k * 0.009), q(0.0, 0.28 + k * 0.009), q(0.045, 0.287 + k * 0.009)], D.W(0.006), '#6a5030');
  cordLine(f, [q(0.04, 0.29), q(0.075, 0.27), q(0.09, 0.22)], D.W(0.005), '#6a5030'); cordLine(f, [q(0.04, 0.295), q(0.085, 0.285), q(0.11, 0.25)], D.W(0.005), '#6a5030');
  D.dot(q(0.09, 0.218), 0.006, '#6a5030', 0.0015); D.dot(q(0.11, 0.248), 0.006, '#6a5030', 0.0015);
  // the mark: a cross over a circle, stencilled in red-brown, rubbed
  { const c = q(-0.05, 0.13); f.raw(`<g opacity="0.7"><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${D.W(0.035)}" fill="none" stroke="#6a1a10" stroke-width="${D.W(0.008)}"/><path d="M${f1(c[0])} ${f1(c[1] - 0.05 * u)} L${f1(c[0])} ${f1(c[1] + 0.035 * u)} M${f1(c[0] - 0.035 * u)} ${f1(c[1] - 0.025 * u)} L${f1(c[0] + 0.035 * u)} ${f1(c[1] - 0.025 * u)}" stroke="#6a1a10" stroke-width="${D.W(0.008)}"/></g>`); }
  // a patch sewn over a tear, low on the right
  { const pp = [q(0.07, 0.05), q(0.14, 0.055), q(0.135, 0.11), q(0.065, 0.105)]; D.fill(pp, mix(col, '#5a4a2a', 0.4), 1, 0.002, true); f.stitches([...pp, pp[0]], '#e8dcc0', 1.2); }
  // what it holds, spilt: grain, or bones for the bone pouch
  const bones = id === 'or_the_bone_pouch';
  for (let k = 0; k < (bones ? 3 : 14); k++) { const p = q(-0.12 + C.r() * 0.08 + (bones ? k * 0.05 : 0), -0.005 + C.r() * 0.012); if (bones) { SO.tube(f, z => z, [[p[0] - 0.02 * u, p[1]], [p[0] + 0.02 * u, p[1] - 0.004 * u]], D.W(0.008), SO.mat('#d4c8a4', 'matte', { lit: '#f4ecd8' }), { straight: true }); } else D.ell(p, 0.006, 0.0035, '#d8b868', 0.001, 1, C.r() * 180); }
  return A0([0, 0.36], [[-0.17, 0.19], [-0.11, 0.25], [0, 0.28], [0.1, 0.25], [0.17, 0.19]], [[-0.15, 0.03], [0.16, 0.03]], [[-0.06, -0.005], [0.06, -0.005]], [-0.05, 0.13, 0.03, 0.03], '#c8b088'); } });

// ---- PURSE: a leather drawstring purse: the gathered neck through its eyelets, the drawstring tied with a tassel, the
// seam stitched up its side, a worn shine, coins at its mouth and one fallen
def('purse', { size: 0.3, Yc: 0.13, look: 0.12, set: rot([-8, 10, -4]), draw({ f, u, q, C, v, id }) {
  const D = mk(f, u), col = ['#6a3e22', '#5a2a1e', '#4a3828'][v % 3], dark = mix(col, '#0a0604', 0.6), lit = mix(col, '#e8c898', 0.45);
  const body = [q(-0.1, 0.02), q(0.0, -0.005), q(0.1, 0.02), q(0.13, 0.09), q(0.11, 0.16), q(0.05, 0.19), q(-0.05, 0.19), q(-0.11, 0.16), q(-0.13, 0.09)];
  f.raw(`<path d="${SO.sm(body)}" fill="${D.grad([[0, lit], [0.4, col], [1, dark]])}"/>`);
  for (const fl of [[q(-0.04, 0.185), q(-0.07, 0.12), q(-0.08, 0.05)], [q(0.03, 0.185), q(0.05, 0.11), q(0.04, 0.03)], [q(0.0, 0.19), q(-0.005, 0.14)]]) { D.line(fl, dark, 0.006, 0.7); D.line(fl.map(p => [p[0] - 0.004 * u, p[1]]), lit, 0.003, 0.5); }
  D.ell(q(-0.06, 0.12), 0.03, 0.045, '#fff', 0, 0.12, -20);   // the shine of handling
  f.stitches([q(0.1, 0.03), q(0.125, 0.09), q(0.105, 0.155)], '#d8c8a0', 1.3);
  f.raw(`<path d="${SO.sm(body)}" fill="none" stroke="${INK}" stroke-width="${SO.w(3.2)}"/>`);
  // the ruffled neck above the drawstring, with its eyelets
  const neck = [q(-0.06, 0.185), q(-0.075, 0.22), q(-0.05, 0.245), q(-0.02, 0.228), q(0.01, 0.25), q(0.045, 0.232), q(0.075, 0.24), q(0.065, 0.185)];
  f.raw(`<path d="${SO.sm(neck)}" fill="${mix(col, '#e8c898', 0.15)}" stroke="${INK}" stroke-width="${SO.w(2.6)}"/>`); for (const x of [-0.04, -0.01, 0.02, 0.05]) D.line([q(x, 0.19), q(x + 0.004, 0.235)], dark, 0.004, 0.6);
  for (let k = 0; k < 5; k++) D.dot(q(-0.052 + k * 0.027, 0.192), 0.0045, BRASS().mid, 0.0015);
  cordLine(f, [q(-0.065, 0.19), q(0.0, 0.198), q(0.065, 0.19)], D.W(0.005), '#c8a060');
  cordLine(f, [q(0.065, 0.19), q(0.09, 0.16), q(0.1, 0.12)], D.W(0.004), '#c8a060'); for (let k = -2; k <= 2; k++) D.line([q(0.1, 0.12), q(0.1 + k * 0.004, 0.09)], '#c8a060', 0.003, 0.9); D.ell(q(0.1, 0.122), 0.006, 0.005, '#a87830', 0.0012);
  // what is in it
  if (id === 'al_herb_bag') { for (let k = 0; k < 5; k++) { const b = q(-0.03 + k * 0.015, 0.23), e = [b[0] + (k - 2) * 0.012 * u, b[1] - (0.05 + (k % 2) * 0.02) * u]; D.seg(b, e, '#5a6a3a', 0.003); D.ell(e, 0.008, 0.004, '#6a8a4a', 0.001, 1, (k - 2) * 25); } }
  else for (let k = 0; k < 3; k++) { const c = q(-0.02 + k * 0.022, 0.24 + (k % 2) * 0.008); D.ell(c, 0.014, 0.005, '#c8a040', 0.0015); }
  { const c = q(-0.12, 0.0); D.ell(c, 0.018, 0.007, '#c8a040', 0.0018); D.ell(c, 0.01, 0.003, '#8a6a20', 0, 0.6); }
  return A0([0, 0.25], [[-0.11, 0.16], [-0.05, 0.19], [0, 0.2], [0.05, 0.19], [0.11, 0.16]], [[-0.1, 0.02], [0.1, 0.02]], [[0, -0.005]], [-0.03, 0.09, 0.025, 0.025], '#c8a070'); } });

// ---- SHARD: a broken piece of ice (the glacier, the ice breaker), a shard of mirror glass, or a prism of clear crystal;
// its faces, the fracture planes running into it, the bevel of its broken edge, the light through it
def('shard', { size: 0.36, Yc: 0.15, look: 0, set: v => ({ rot: [-12, 18, -26, 8, 22][v % 5] }), draw({ f, u, q, C, v, id }) {
  const D = mk(f, u), kind = id === 'mirror_shard' ? 'mirror' : id === 'el_prism_ward' ? 'prism' : 'ice';
  const pts = [[-0.11, 0.3], [-0.02, 0.34], [0.06, 0.25], [0.12, 0.21], [0.09, 0.08], [0.03, 0.0], [-0.04, 0.05], [-0.1, 0.12], [-0.13, 0.2]].map(([x, y]) => q(x * (1 + (v % 3) * 0.05), y));
  const back = pts.map(p => [p[0] + 0.014 * u, p[1] + 0.012 * u]);
  D.fill(back, kind === 'mirror' ? '#3a3026' : kind === 'ice' ? '#5a8aa8' : '#8a9aa8', 1, 0.004, true);   // the thickness, seen along the lower right
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((b[0] - a[0]) * 0.6 + (b[1] - a[1]) > 0) D.fill([a, b, back[(i + 1) % pts.length], back[i]], kind === 'mirror' ? '#8a9a96' : kind === 'ice' ? '#a8d0e4' : '#d8e8f0', 0.9, 0.0015, true); }
  if (kind === 'mirror') { // silvered glass: a slice of a reflected window and room, a scratch, the silvering flaking at the break
    D.fill(pts, D.grad([[0, '#c8d0d0'], [0.5, '#7a8888'], [1, '#3a4448']]), 1, 0, true);
    f.raw(`<g ${SO.clipTo(f, SO.pd(pts))}><path d="${SO.pd([q(-0.08, 0.36), q(0.02, 0.36), q(-0.03, 0.12), q(-0.12, 0.12)])}" fill="#e8ecea" opacity="0.6"/><path d="M${q(-0.055, 0.36).join(' ')} L${q(-0.075, 0.12).join(' ')} M${q(-0.11, 0.24).join(' ')} L${q(0.0, 0.25).join(' ')}" stroke="#3a4448" stroke-width="${D.W(0.006)}" opacity="0.7"/><path d="${SO.pd([q(-0.14, 0.1), q(0.14, 0.16), q(0.14, 0.0), q(-0.14, 0.0)])}" fill="#2a2420" opacity="0.55"/></g>`);
    for (const [x, y] of [[0.08, 0.1], [0.04, 0.03], [0.1, 0.18]]) D.fill(ellP(q(x, y), 0.012 * u, 0.008 * u, 0.4, 9), '#3a3026', 0.8);
    D.line([q(-0.06, 0.28), q(0.04, 0.12)], '#f4f8f8', 0.0018, 0.8); }
  else { const base = kind === 'ice' ? ['#e8f4fa', '#a8d0e8', '#5a8ab0'] : ['#ffffff', '#d8e4ec', '#9aaab8'];
    D.fill(pts, D.grad([[0, base[0]], [0.5, base[1]], [1, base[2]]]), kind === 'ice' ? 0.92 : 0.75, 0, true);
    // the facets: flat planes meeting at ridges, lit and shaded
    const ctr = q(0.0, 0.18), facets = [[0, 1], [1, 2], [2, 4], [4, 5], [5, 7], [7, 8], [8, 0]];
    facets.forEach(([a, b], i) => D.fill([pts[a], pts[b], ctr], i % 2 ? '#ffffff' : base[2], i % 2 ? 0.25 : 0.18, 0, true));
    for (const i of [0, 2, 4, 6]) D.seg(ctr, pts[i], '#ffffff', 0.002, 0.7);
    // fracture planes inside, trapped bubbles, a frosted edge
    const R = RNG(v + 3); for (let k = 0; k < 4; k++) { const a = q(-0.08 + R() * 0.15, 0.05 + R() * 0.25), b = [a[0] + (R() - 0.5) * 0.12 * u, a[1] + (R() - 0.5) * 0.1 * u]; D.seg(a, b, kind === 'ice' ? '#ffffff' : '#c8d8e8', 0.0025, 0.75); D.seg([a[0] + 0.004 * u, a[1]], [b[0] + 0.004 * u, b[1]], '#3a6a8a', 0.0012, 0.4); }
    for (let k = 0; k < 14; k++) D.dot(q(-0.09 + R() * 0.18, 0.04 + R() * 0.26), 0.002 + R() * 0.003, '#ffffff', 0, 0.7);
    if (kind === 'prism') { const e = [pts[3], pts[4], pts[5]]; ['#e8541a', '#e8c82a', '#4aa84a', '#3a6ad8', '#8a3ab8'].forEach((cc, i) => D.line(e.map(p => [p[0] + (i - 2) * 0.004 * u, p[1] + (i - 2) * 0.002 * u]), cc, 0.003, 0.7)); }
    D.line([pts[0], pts[1], pts[2]], '#ffffff', 0.004, 0.85); }
  f.raw(`<path d="${SO.pd(pts)}" fill="none" stroke="${INK}" stroke-width="${SO.w(3.4)}" stroke-linejoin="round"/>`);
  return A0([-0.02, 0.34], [[-0.11, 0.3], [-0.06, 0.32], [-0.02, 0.34], [0.02, 0.3], [0.06, 0.25]], [[-0.1, 0.12], [0.09, 0.08]], [[0.03, 0.0]], [0.02, 0.18, 0.02, 0.025], kind === 'mirror' ? '#c8d0d0' : '#e8f4fa'); } });

// ---- ROBE: a monk's habit of coarse wool hung from a peg by its shoulders: the hood fallen down its back, the long
// sleeves hanging in deep folds, the knotted cord girdle, a patch at the knee, the hem frayed
def('robe', { size: 0.62, Yc: 0.29, look: 0, set: { rot: 0, hang: true }, draw({ f, u, q, v, id }) {
  const D = mk(f, u), col = id === 'bw_hair_shirt' ? '#5a4a34' : ['#3a2e26', '#4a3a2a', '#2a2a30'][v % 3];
  SO.tube(f, p => p, [q(-0.03, 0.62), q(0.03, 0.62)], D.W(0.014), OAK(), { straight: true }); D.dot(q(0, 0.62), 0.012, OAK().mid, 0.003);
  const body = [q(-0.07, 0.6), q(0.07, 0.6), q(0.15, 0.56), q(0.2, 0.5), q(0.22, 0.3), q(0.19, 0.28), q(0.16, 0.42), q(0.15, 0.25), q(0.17, 0.02), q(0.1, -0.01), q(0.03, 0.01), q(-0.04, -0.005), q(-0.11, 0.01), q(-0.17, 0.0), q(-0.15, 0.25), q(-0.16, 0.42), q(-0.19, 0.28), q(-0.22, 0.3), q(-0.2, 0.5), q(-0.15, 0.56)];
  cloth(f, u, body, col, [[q(-0.06, 0.55), q(-0.09, 0.35), q(-0.1, 0.05)], [q(0.04, 0.5), q(0.06, 0.3), q(0.06, 0.03)], [q(-0.01, 0.42), q(-0.015, 0.2), q(-0.02, 0.0)], [q(-0.19, 0.48), q(-0.2, 0.32)], [q(0.19, 0.48), q(0.2, 0.32)], [q(0.11, 0.24), q(0.12, 0.05)], [q(-0.12, 0.25), q(-0.13, 0.04)]], { weave: id === 'bw_hair_shirt' ? 0.004 : 0.005 });
  // the hood fallen behind the shoulders, its inside dark
  cloth(f, u, [q(-0.08, 0.6), q(-0.1, 0.52), q(-0.05, 0.47), q(0.0, 0.45), q(0.05, 0.47), q(0.1, 0.52), q(0.08, 0.6)], mix(col, '#fffaf0', 0.08), [[q(-0.05, 0.56), q(0.0, 0.48), q(0.05, 0.56)]]);
  D.fill([q(-0.05, 0.6), q(0.0, 0.57), q(0.05, 0.6), q(0.0, 0.61)], '#0a0604', 0.9);
  // the cord girdle, knotted three times, its ends hanging
  cordLine(f, [q(-0.155, 0.31), q(0.0, 0.295), q(0.155, 0.31)], D.W(0.008), '#d8c8a0');
  cordLine(f, [q(0.02, 0.297), q(0.03, 0.2), q(0.025, 0.08)], D.W(0.007), '#d8c8a0'); cordLine(f, [q(0.0, 0.297), q(-0.01, 0.18), q(-0.005, 0.1)], D.W(0.007), '#d8c8a0');
  for (const y of [0.24, 0.18, 0.12]) D.ell(q(0.028, y), 0.008, 0.009, '#c8b890', 0.0018);
  // a patch at the knee, the hem frayed
  { const pp = [q(-0.1, 0.14), q(-0.04, 0.145), q(-0.045, 0.09), q(-0.105, 0.085)]; D.fill(pp, mix(col, '#8a7a5a', 0.35), 1, 0.0025, true); f.stitches([...pp, pp[0]], '#c8b890', 1.1); }
  for (let k = 0; k < 18; k++) { const p = q(-0.16 + k * 0.019, 0.002 + Math.sin(k * 2.1) * 0.006); D.seg(p, [p[0] + (k % 3 - 1) * 0.003 * u, p[1] + 0.014 * u], col, 0.003, 0.9); }
  return A0([0, 0.62], [[-0.2, 0.5], [-0.15, 0.56], [0, 0.6], [0.15, 0.56], [0.2, 0.5]], [[-0.17, 0.0], [0.17, 0.02]], [[-0.1, 0.0], [0.1, 0.0]], [0.06, 0.38, 0.03, 0.04], mix(col, '#e8d8b8', 0.5), { fireW: 0.4, fireH: 0.3 }); } });

// ---- HOOD: a hooded cape hung on a peg: the hood's opening showing its lining, the cape spreading below it in folds,
// its edge stitched and bound, the brooch that pins it at the throat
def('hood', { size: 0.52, Yc: 0.24, look: 0, set: { rot: 0, hang: true }, draw({ f, u, q, C, v, id }) {
  const D = mk(f, u), col = ['#3a2e26', '#2e3a2e', '#4a2a22', '#2a2a34'][v % 4], lin = ['#6a5a42', '#8a7a5a', '#4a5a3a', '#5a4a3a'][v % 4];
  SO.tube(f, p => p, [q(0, 0.52), q(0, 0.58)], D.W(0.014), OAK(), { straight: true });
  const cape = [q(-0.08, 0.36), q(-0.17, 0.25), q(-0.23, 0.08), q(-0.22, 0.0), q(-0.12, 0.02), q(-0.03, -0.01), q(0.06, 0.02), q(0.15, -0.005), q(0.23, 0.02), q(0.22, 0.12), q(0.17, 0.26), q(0.08, 0.36)];
  cloth(f, u, cape, col, [[q(-0.12, 0.25), q(-0.16, 0.1), q(-0.17, 0.02)], [q(-0.04, 0.3), q(-0.06, 0.15), q(-0.06, 0.0)], [q(0.05, 0.3), q(0.08, 0.14), q(0.07, 0.02)], [q(0.14, 0.25), q(0.18, 0.1), q(0.18, 0.02)]]);
  const hd = [q(0.0, 0.53), q(-0.07, 0.51), q(-0.11, 0.44), q(-0.11, 0.37), q(-0.07, 0.33), q(0.0, 0.32), q(0.07, 0.33), q(0.11, 0.37), q(0.11, 0.44), q(0.07, 0.51)];
  cloth(f, u, hd, col, [[q(-0.08, 0.48), q(-0.09, 0.4)], [q(0.08, 0.48), q(0.09, 0.4)]]);
  // the hood hangs empty, folded flat: its opening a slack fold showing the lining, not a face
  const op = [q(-0.08, 0.47), q(-0.02, 0.5), q(0.04, 0.495), q(0.085, 0.465), q(0.04, 0.455), q(-0.02, 0.46)];
  D.fill(op, lin, 1, 0.003); D.fill([q(-0.06, 0.468), q(0.06, 0.47), q(0.03, 0.462), q(-0.03, 0.462)], mix(lin, '#0a0604', 0.55), 0.85);
  D.line([q(-0.06, 0.485), q(0.0, 0.495), q(0.06, 0.482)], mix(lin, '#fffaf0', 0.3), 0.004, 0.7);
  f.stitches([q(-0.08, 0.47), q(-0.02, 0.5), q(0.04, 0.495), q(0.085, 0.465)], mix(col, '#e8d8b8', 0.5), 1.1);
  f.stitches([q(-0.23, 0.06), q(-0.12, 0.035), q(-0.03, 0.005), q(0.06, 0.035), q(0.15, 0.01), q(0.23, 0.035)], mix(col, '#e8d8b8', 0.5), 1.1);
  // the brooch at the throat: a ring brooch of bronze, its pin across it
  { const c = q(0, 0.335); f.raw(`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${D.W(0.02)}" fill="none" stroke="${INK}" stroke-width="${D.W(0.011)}"/><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${D.W(0.02)}" fill="none" stroke="#c8a050" stroke-width="${D.W(0.007)}"/>`); D.seg(q(-0.03, 0.325), q(0.03, 0.345), '#e8d8a0', 0.004); }
  if (id === 'al_fume_hood' || id === 'w_pits_wet_hood') for (let k = 0; k < 6; k++) { const p = q(-0.18 + k * 0.07, 0.03 + (k % 2) * 0.02); D.dot(p, 0.004, '#8aa8b8', 0.001, 0.8); }   // wet
  return A0([0, 0.53], [[-0.11, 0.44], [-0.07, 0.51], [0, 0.53], [0.07, 0.51], [0.11, 0.44]], [[-0.23, 0.02], [0.23, 0.02]], [[-0.12, 0.02], [0.15, 0.0]], [0.12, 0.15, 0.03, 0.04], mix(col, '#e8d8b8', 0.5), { fireW: 0.4, fireH: 0.3 }); } });

// ---- COLUMN: a broken column of dressed stone: the fluted shaft swelling a little, the joints between its drums, the
// carved capital (volutes and leaves) or the broken top, the moulded base on its plinth; chips, lichen, a crack
def('column', { size: 0.66, Yc: 0.3, look: 0.1, set: rot([0, 4, -4]), draw({ f, u, q, v, id }) {
  const D = mk(f, u), st = SO.mat(['#b8b0a0', '#a89c88', '#c0b8a8'][v % 3], 'matte', { lit: '#ece6d8' }), broken = id === 'or_collapse' || v % 3 === 1;
  box3(f, q, u, -0.11, 0.11, 0.0, 0.04, st); turned(f, q, u, [[0.075, 0.075], [0.085, 0.065], [0.09, 0.05], [0.082, 0.045], [0.09, 0.04]], st, { t: 0.3, top: 'flat' });
  const topY = broken ? 0.44 : 0.5, prof = [[0.066, topY], [0.07, 0.3], [0.072, 0.15], [0.07, 0.075]], b = turned(f, q, u, prof, st, { t: 0.3, top: 'flat' });
  for (let k = -5; k <= 5; k++) { const pts = []; for (let j = 0; j <= 8; j++) pts.push(b.at(k / 6, 0.08 + j * (topY - 0.09) / 8, 0.0005)); D.line(pts, '#5a5448', 0.004, 0.55); D.line(pts.map(p => [p[0] + 0.004 * u, p[1]]), '#f4f0e4', 0.002, 0.45); }
  for (const y of [0.2, 0.34]) D.line(b.ring(y, 0.0005, 17), '#3a362e', 0.003, 0.8);
  if (broken) { const tp = [q(-0.066, topY), q(-0.04, topY + 0.03), q(-0.01, topY + 0.01), q(0.02, topY + 0.045), q(0.045, topY + 0.015), q(0.066, topY)]; D.fill([...tp, q(0.066, topY - 0.01), q(-0.066, topY - 0.01)], '#d8d0c0', 1, 0.003, true); D.fill([q(-0.04, topY + 0.03), q(-0.01, topY + 0.01), q(0.02, topY + 0.045), q(0.0, topY + 0.02)], '#8a8274', 0.6, 0, true);
    for (let k = 0; k < 3; k++) D.fill(ellP(q(-0.12 + k * 0.1, 0.01), 0.012 * u, 0.008 * u, k, 8), '#b0a898', 1, 0.002); }
  else { turned(f, q, u, [[0.07, topY + 0.01], [0.075, topY], [0.07, topY - 0.005]], st, { t: 0.3, top: 'flat' });
    const cap = [q(-0.1, topY + 0.06), q(0.1, topY + 0.06), q(0.075, topY + 0.01), q(-0.075, topY + 0.01)]; D.fill(cap, st.mid, 1, 0.003, true);
    for (let k = -2; k <= 2; k++) { const x = k * 0.032; D.fill([q(x - 0.016, topY + 0.012), q(x, topY + 0.05), q(x + 0.016, topY + 0.012)], mix(st.base, '#fffaf0', 0.2), 1, 0.0018); D.seg(q(x, topY + 0.015), q(x, topY + 0.045), '#5a5448', 0.0015); }
    for (const sx of [-1, 1]) { const c = q(sx * 0.09, topY + 0.055); for (let k = 0; k < 2; k++) f.raw(`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${D.W(0.018 - k * 0.008)}" fill="${k ? st.mid : mix(st.base, '#fffaf0', 0.2)}" stroke="${INK}" stroke-width="${D.W(0.0022)}"/>`); }
    box3(f, q, u, -0.115, 0.115, topY + 0.06, topY + 0.085, st); }
  // age: lichen, chips, a crack
  for (const [x, y, r] of [[-0.04, 0.12, 0.012], [0.05, 0.27, 0.009], [-0.03, 0.38, 0.008]]) for (let k = 0; k < 4; k++) D.dot(q(x + (k - 1.5) * r * 0.6, y + (k % 2) * r * 0.5), r * 0.5, ['#8a9a5a', '#c8b84a'][k % 2], 0, 0.65);
  D.line([q(0.03, topY - 0.02), q(0.04, topY - 0.08), q(0.025, topY - 0.13)], INK, 0.0025, 0.8);
  return A0([0, topY + (broken ? 0.04 : 0.085)], broken ? [[-0.066, topY], [-0.04, topY + 0.03], [0, topY + 0.02], [0.02, topY + 0.045], [0.066, topY]] : edgeLine(-0.115, 0.115, topY + 0.085), [[-0.11, 0.04], [0.11, 0.04]], [[-0.1, 0.0], [0.1, 0.0]], [0.0, 0.25, 0.02, 0.03], '#ece6d8', { fireW: 0.4, fireH: 0.3 }); } });
// a squared block with its top face (for plinths and slabs)
function box3(f, q, u, x0, x1, y0, y1, m) { SO.slab(f, [q(x0, y1), q(x1, y1), q(x1, y0), q(x0, y0)], [f1(0.02 * u), f1(-0.014 * u)], m, { frontLum: 0.7 }); }

// ---- COFFIN: a coffin of elm, shouldered: its planks and their grain, the lid's raised cross, the nail heads round it,
// the iron grips along its side, a brass plate where the name goes, chalk marks and a rope round it
def('coffin', { size: 0.7, Yc: 0.32, look: 0.2, set: v => ({ rot: [-58, 54, -62, 60][v % 4] }), draw({ f, u, q, C, v }) {
  const D = mk(f, u), wood = SO.mat(['#6a4a2e', '#5a3e28', '#7a5434'][v % 3], 'matte', { lit: '#b08a5e' });
  const lid = [q(-0.07, 0.0), q(0.07, 0.0), q(0.11, 0.42), q(0.07, 0.6), q(-0.07, 0.6), q(-0.11, 0.42)];
  SO.slab(f, lid, [f1(0.035 * u), f1(-0.022 * u)], wood, { frontLum: 0.72 });
  for (let k = 1; k < 4; k++) { const x = -0.09 + k * 0.045; D.line([q(x * 0.75, 0.005), q(x, 0.42), q(x * 0.75, 0.595)], '#2a1a0e', 0.003, 0.75); }
  for (let k = -4; k <= 4; k++) { const pts = []; for (let j = 0; j <= 10; j++) pts.push(q(k * 0.018 * (0.7 + 0.3 * Math.sin(j / 10 * Math.PI)) + Math.sin(j + k) * 0.003, 0.01 + j * 0.058)); D.line(pts, '#2a1a0e', 0.0015, 0.35); }
  // the raised cross on the lid and its moulding
  const cr = [q(-0.012, 0.08), q(0.012, 0.08), q(0.012, 0.36), q(0.05, 0.36), q(0.05, 0.385), q(0.012, 0.385), q(0.012, 0.5), q(-0.012, 0.5), q(-0.012, 0.385), q(-0.05, 0.385), q(-0.05, 0.36), q(-0.012, 0.36)];
  SO.slab(f, cr, [f1(0.006 * u), f1(-0.005 * u)], wood, { frontLum: 0.85 });
  // the nail heads round the lid's edge, the brass plate
  for (let k = 0; k < 11; k++) { const t = k / 10; for (const sx of [-1, 1]) { const p = t < 0.7 ? lerp(q(sx * 0.07, 0.015), q(sx * 0.105, 0.42), t / 0.7) : lerp(q(sx * 0.105, 0.42), q(sx * 0.068, 0.59), (t - 0.7) / 0.3); D.dot(p, 0.004, '#2a2a2e', 0.0012); D.dot([p[0] - 0.0012 * u, p[1] - 0.0012 * u], 0.0012, '#9a9a9a'); } }
  { const pl = [q(-0.035, 0.24), q(0.035, 0.24), q(0.035, 0.2), q(-0.035, 0.2)]; SO.slab(f, pl, [f1(0.002 * u), f1(-0.002 * u)], BRASS(), { frontLum: 0.85 }); for (let k = 0; k < 2; k++) D.line([q(-0.025, 0.228 - k * 0.014), q(0.02 - k * 0.012, 0.228 - k * 0.014)], '#4a3418', 0.002, 0.8); }
  // the iron grips on the side, a rope round it, a chalk mark
  for (const y of [0.12, 0.32]) { const a = q(0.11 + (y > 0.2 ? 0.0 : -0.02), y); f.raw(`<path d="M${f1(a[0] + 0.03 * u)} ${f1(a[1] - 0.02 * u)} q${D.W(0.03)} ${D.W(0.02)} 0 ${D.W(0.05)}" stroke="${INK}" stroke-width="${D.W(0.012)}" fill="none"/><path d="M${f1(a[0] + 0.03 * u)} ${f1(a[1] - 0.02 * u)} q${D.W(0.03)} ${D.W(0.02)} 0 ${D.W(0.05)}" stroke="#5a5a5e" stroke-width="${D.W(0.007)}" fill="none"/>`); }
  cordLine(f, [q(-0.12, 0.16), q(0.0, 0.15), q(0.13, 0.16)], D.W(0.007), '#a08a5a');
  if (v % 2) D.line([q(-0.04, 0.53), q(0.04, 0.55)], '#e8e4d8', 0.004, 0.7);
  return A0([0, 0.6], [[-0.07, 0.6], [-0.035, 0.6], [0, 0.6], [0.035, 0.6], [0.07, 0.6]], [[-0.11, 0.42], [0.11, 0.42]], [[-0.07, 0.0], [0.07, 0.0]], [-0.05, 0.3, 0.025, 0.03], '#b08a5e', { fireW: 0.35, fireH: 0.3 }); } });

// ---- SETTLE / CHAIR: oak, joined and pegged: a high back of linenfold panels between rails, turned arm posts and front
// legs, a seat with its cushion of red wool, the stretchers worn by feet
const seat = wide => ({ f, u, q, v }) => { const D = mk(f, u), oak = SO.mat(['#5a3e26', '#6a4a2e'][v % 2], 'matte', { lit: '#a8845a' }), W2 = wide ? 0.3 : 0.15;
  SO.slab(f, [q(-W2, 0.62), q(W2, 0.62), q(W2, 0.24), q(-W2, 0.24)], [f1(0.014 * u), f1(-0.01 * u)], oak, { frontLum: 0.6 });
  const np = wide ? 3 : 1, pw = (2 * W2 - 0.04 - (np - 1) * 0.02) / np;
  for (let i = 0; i < np; i++) { const x0 = -W2 + 0.02 + i * (pw + 0.02), x1 = x0 + pw; SO.slab(f, [q(x0, 0.58), q(x1, 0.58), q(x1, 0.28), q(x0, 0.28)], [f1(-0.003 * u), f1(0.003 * u)], oak, { frontLum: 0.75 });
    for (let k = 1; k < 5; k++) { const x = x0 + pw * k / 5; D.line([q(x, 0.55), q(x - pw * 0.03, 0.43), q(x, 0.31)], k % 2 ? '#2a1a0e' : '#c8a878', k % 2 ? 0.003 : 0.002, 0.7); }
    D.line([q(x0 + pw * 0.15, 0.55), q(x0 + pw * 0.5, 0.565), q(x1 - pw * 0.15, 0.55)], '#2a1a0e', 0.0025, 0.7); D.line([q(x0 + pw * 0.15, 0.31), q(x0 + pw * 0.5, 0.295), q(x1 - pw * 0.15, 0.31)], '#2a1a0e', 0.0025, 0.7); }
  for (const x of [-W2 - 0.01, W2 - 0.01]) for (const y of [0.6, 0.27]) D.dot(q(x + 0.02, y), 0.0035, '#2a1a0e');   // the pegs
  // the seat and its cushion, the turned front legs and arm posts, the stretcher
  SO.slab(f, [q(-W2 - 0.02, 0.25), q(W2 + 0.02, 0.25), q(W2 + 0.02, 0.21), q(-W2 - 0.02, 0.21)], [f1(0.03 * u), f1(-0.018 * u)], oak, { frontLum: 0.82 });
  cloth(f, u, [q(-W2 + 0.01, 0.25), q(-W2 + 0.03, 0.29), q(W2 - 0.03, 0.29), q(W2 - 0.01, 0.25), q(W2 - 0.03, 0.245), q(-W2 + 0.03, 0.245)], ['#7a1a12', '#2a3a5a'][v % 2], [[q(-W2 * 0.3, 0.255), q(-W2 * 0.2, 0.285)], [q(W2 * 0.4, 0.255), q(W2 * 0.3, 0.285)]]);
  for (const x of [-W2, W2 - 0.03]) { turned(f, q, u, [[0.012, 0.21], [0.018, 0.19], [0.012, 0.16], [0.018, 0.11], [0.012, 0.06], [0.016, 0.02], [0.014, 0.0]], oak, { t: 0.3, top: 'flat', dx: x + 0.015 });
    if (wide) turned(f, q, u, [[0.014, 0.42], [0.018, 0.4], [0.012, 0.36], [0.016, 0.3], [0.012, 0.25]], oak, { t: 0.3, top: 'flat', dx: x + 0.015 }); }
  if (wide) for (const sx of [-1, 1]) SO.slab(f, [q(sx * (W2 + 0.025), 0.43), q(sx * (W2 - 0.06), 0.43), q(sx * (W2 - 0.06), 0.41), q(sx * (W2 + 0.025), 0.41)], [f1(0.01 * u), f1(-0.008 * u)], oak, { frontLum: 0.8 });
  SO.slab(f, [q(-W2, 0.06), q(W2, 0.06), q(W2, 0.045), q(-W2, 0.045)], [f1(0.01 * u), f1(-0.008 * u)], oak, { frontLum: 0.65 }); D.line([q(-W2 * 0.5, 0.06), q(W2 * 0.4, 0.06)], '#d8b888', 0.003, 0.5);
  return A0([0, 0.62], edgeLine(-W2, W2, 0.62), [[-W2 - 0.02, 0.21], [W2 + 0.02, 0.21]], [[-W2, 0.0], [W2, 0.0]], [0.0, 0.42, 0.03, 0.04], '#a8845a', { fireW: 0.4, fireH: 0.3 }); };
def('settle', { size: 0.64, Yc: 0.3, look: 0.1, set: rot([-4, 4]), draw: seat(true) });
def('chair', { size: 0.64, Yc: 0.3, look: 0.1, set: rot([6]), draw: seat(false) });

// ---- DRAWBAR: a section of a plank door and the oak bar laid across it in its two iron staples, the door's strap hinges
// and nails, the bar's ends rounded by handling
def('drawbar', { size: 0.46, Yc: 0.2, look: 0, set: rot([-4, 4]), draw({ f, u, q, v }) {
  const D = mk(f, u), oak = SO.mat('#5a3e26', 'matte', { lit: '#a8845a' }), plank = SO.mat('#6a4a2e', 'matte', { lit: '#b08a5e' }), iron = IRON();
  for (let k = 0; k < 5; k++) { const x0 = -0.25 + k * 0.1; SO.slab(f, [q(x0, 0.4), q(x0 + 0.1, 0.4), q(x0 + 0.1, 0.0), q(x0, 0.0)], [0, 0], plank, { frontLum: 0.6 + (k % 2) * 0.08 });
    for (let j = 0; j < 3; j++) D.line([q(x0 + 0.02 + j * 0.03, 0.39), q(x0 + 0.025 + j * 0.03, 0.2), q(x0 + 0.02 + j * 0.03, 0.01)], '#2a1a0e', 0.0015, 0.4); }
  D.fill([q(-0.25, 0.4), q(0.25, 0.4), q(0.25, 0.0), q(-0.25, 0.0)], 'none', 1, 0.004, true);
  for (const y of [0.33, 0.07]) { SO.slab(f, [q(-0.25, y + 0.018), q(0.12, y + 0.018), q(0.16, y), q(0.12, y - 0.018), q(-0.25, y - 0.018)], [f1(0.003 * u), f1(-0.003 * u)], iron, { frontLum: 0.55 }); for (let k = 0; k < 6; k++) { const p = q(-0.22 + k * 0.065, y); D.dot(p, 0.006, '#2a2a2e', 0.0015); D.dot([p[0] - 0.0015 * u, p[1] - 0.0015 * u], 0.002, '#9a9a9a'); } }
  for (const x of [-0.17, 0.17]) { SO.tube(f, p => p, [q(x - 0.035, 0.12), q(x - 0.035, 0.27), q(x + 0.035, 0.27), q(x + 0.035, 0.12)], D.W(0.016), iron); }
  SO.slab(f, [q(-0.3, 0.245), q(0.3, 0.245), q(0.3, 0.155), q(-0.3, 0.155)], [f1(0.02 * u), f1(-0.014 * u)], oak, { frontLum: 0.75 });
  for (let k = 0; k < 4; k++) D.line([q(-0.29, 0.17 + k * 0.022), q(0.0, 0.172 + k * 0.022 + Math.sin(k) * 0.004), q(0.29, 0.17 + k * 0.022)], '#2a1a0e', 0.0018, 0.45);
  D.line([q(-0.29, 0.24), q(-0.1, 0.242)], '#d8b888', 0.004, 0.5);
  for (const x of [-0.17, 0.17]) SO.tube(f, p => p, [q(x - 0.035, 0.27), q(x + 0.035, 0.27)], D.W(0.016), iron, { straight: true });
  return A0([0, 0.4], edgeLine(-0.25, 0.25, 0.4), [[-0.3, 0.155], [0.3, 0.155]], [[-0.2, 0.0], [0.2, 0.0]], [0.08, 0.2, 0.03, 0.03], '#a8845a', { fireW: 0.4, fireH: 0.4 }); } });

// ---- YOKE: an ox yoke hewn from one log of elm: the beam shaped over each neck, worn smooth, carved at its ends; the two
// bows of bent ash pinned through it, the iron staple and ring in the middle, the chain hanging
def('yoke', { size: 0.42, Yc: 0.18, look: 0, set: rot([-4, 6]), draw({ f, u, q, v }) {
  const D = mk(f, u), elm = SO.mat('#6a4a2c', 'matte', { lit: '#b08a5e' }), ash = SO.mat('#b8a078', 'matte', { lit: '#e8d8b0' });
  for (const x of [-0.17, 0.17]) { SO.tube(f, p => p, [q(x - 0.075, 0.27), q(x - 0.08, 0.12), q(x - 0.04, 0.04), q(x, 0.03), q(x + 0.04, 0.04), q(x + 0.08, 0.12), q(x + 0.075, 0.27)], D.W(0.022), ash);
    for (const sx of [-1, 1]) { const p = q(x + sx * 0.075, 0.31); D.dot(p, 0.006, IRON().mid, 0.0015); } }
  const beam = [q(-0.32, 0.33), q(-0.27, 0.36), q(-0.17, 0.33), q(-0.07, 0.355), q(0.07, 0.355), q(0.17, 0.33), q(0.27, 0.36), q(0.32, 0.33), q(0.32, 0.27), q(0.26, 0.27), q(0.17, 0.23), q(0.08, 0.27), q(-0.08, 0.27), q(-0.17, 0.23), q(-0.26, 0.27), q(-0.32, 0.27)];
  f.raw(`<path d="${SO.sm(beam)}" fill="${D.grad([[0, elm.lit], [0.5, elm.mid], [1, mix(elm.base, '#0a0604', 0.5)]], 0, 0, 0, 1)}" stroke="${INK}" stroke-width="${SO.w(3.4)}" stroke-linejoin="round"/>`);
  for (let k = 0; k < 4; k++) D.line([q(-0.31, 0.285 + k * 0.016), q(-0.17, 0.25 + k * 0.022), q(0.0, 0.285 + k * 0.016), q(0.17, 0.25 + k * 0.022), q(0.31, 0.285 + k * 0.016)], '#2a1a0e', 0.0016, 0.4);
  for (const sx of [-1, 1]) { D.line([q(sx * 0.17, 0.24), q(sx * 0.17, 0.32)], '#e8c898', 0.006, 0.35); for (let k = 0; k < 3; k++) D.line([q(sx * (0.29 + k * 0.008), 0.28), q(sx * (0.29 + k * 0.008), 0.34)], '#2a1a0e', 0.002, 0.7); }
  SO.tube(f, p => p, [q(-0.02, 0.29), q(-0.02, 0.24), q(0.02, 0.24), q(0.02, 0.29)], D.W(0.01), IRON()); chainF(f, q(0, 0.24), q(0.01, 0.06), 6, D.W(0.012), IRON());
  return A0([0, 0.36], [[-0.32, 0.33], [-0.17, 0.33], [0, 0.355], [0.17, 0.33], [0.32, 0.33]], [[-0.32, 0.27], [0.32, 0.27]], [[-0.17, 0.03], [0.17, 0.03]], [0.12, 0.3, 0.02, 0.02], '#b08a5e', { fireW: 0.4, fireH: 0.4 }); } });

// ---- MILLSTONE: an upper millstone lying tilted: its dressed face cut in harps of furrows and lands, the eye at its middle
// with the rynd's slot, the thick edge with its tool marks and the iron band round it, a chip off it, flour in the furrows
def('millstone', { size: 0.44, Yc: 0.16, look: 0.45, set: rot([-4, 4]), draw({ f, u, q, v }) {
  const D = mk(f, u), st = SO.mat(['#8a867a', '#7a6e5e'][v % 2], 'matte', { lit: '#c8c0b0' }), t = 0.45, c = q(0, 0.1), R = 0.2;
  const b = turned(f, q, u, [[R, 0.1], [R, 0.02]], st, { t, top: 'flat' });
  for (let k = 0; k < 30; k++) { const p = b.at(-0.95 + k * 0.065, 0.02 + (k % 3) * 0.025, 0.001); D.seg(p, [p[0] + 0.006 * u, p[1] + 0.01 * u], k % 2 ? '#3a362e' : '#e8e4d8', 0.002, 0.5); }
  D.line(b.ring(0.06, 0.004, 21), INK, 0.012, 1); D.line(b.ring(0.06, 0.004, 21), '#4a4a4e', 0.008, 1);   // the iron band
  // the face: ten harps, each a set of parallel furrows cut off the radius
  f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${D.W(R)}" ry="${D.W(R * t)}" fill="${D.grad([[0, st.lit], [0.6, st.mid], [1, mix(st.base, '#2a2620', 0.4)]], 0.2, 0, 0.8, 1)}" stroke="${INK}" stroke-width="${SO.w(3)}"/>`);
  const P = (r, a) => [c[0] + Math.cos(a) * r * u, c[1] + Math.sin(a) * r * u * t];
  for (let h = 0; h < 10; h++) { const a0 = h / 10 * Math.PI * 2; for (let k = 0; k < 4; k++) { const off = k * 0.03, a = P(0.04, a0 + 0.1 + k * 0.12), e = P(R * 0.96, a0 + 0.1 + k * 0.12 + 0.35); D.seg(a, e, '#3a362e', 0.006 - k * 0.0008, 0.75); D.seg([a[0], a[1] - 0.002 * u], [e[0], e[1] - 0.002 * u], '#f4f0e8', 0.002, 0.6); } }
  f.raw(`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${D.W(0.04)}" ry="${D.W(0.04 * t)}" fill="#0c0a08" stroke="${INK}" stroke-width="${D.W(0.003)}"/>`);
  for (const sx of [-1, 1]) D.fill([P(0.04, sx > 0 ? 0 : Math.PI), P(0.075, sx > 0 ? -0.15 : Math.PI + 0.15), P(0.075, sx > 0 ? 0.15 : Math.PI - 0.15)].map(p => p), '#1a1610', 1, 0.002, true);
  for (let k = 0; k < 20; k++) { const p = P(0.06 + (k % 7) * 0.02, k * 1.3); D.dot(p, 0.0025, '#f4f0e8', 0, 0.6); }   // flour caught in the furrows
  D.fill([P(R, 0.6), P(R * 0.82, 0.75), P(R * 0.9, 0.95), P(R, 1.0)], '#a8a090', 1, 0.002, true);   // a chip off the edge
  return A0([0, 0.12], [[-0.2, 0.1], [-0.1, 0.1 + 0.17 * t], [0, 0.1 + 0.2 * t], [0.1, 0.1 + 0.17 * t], [0.2, 0.1]], [[-0.2, 0.02], [0.2, 0.02]], [[0, 0.0]], [0.1, 0.08, 0.025, 0.012], st.lit, { fireW: 0.6, fireH: 0.4 }); } });

// ---- GAUNTLET: a plate gauntlet: the flared cuff with its rolled and engraved edge, the overlapping lames over the back of
// the hand, each finger a run of small plates riveted on a leather glove, the knuckle ridge, the leather showing at the joints
def('gauntlet', { size: 0.38, Yc: 0.17, look: 0, set: v => ({ rot: [-18, 14, -26][v % 3] }), draw({ f, u, q, C, v }) {
  const D = mk(f, u), st = [SO.mat('#7a7e84', 'metal', { lit: '#e8ecf0' }), SO.mat('#5a5c60', 'metal', { lit: '#c0c4c8' }), SO.mat('#8a7a5a', 'metal', { lit: '#e8d8a8' })][v % 3];
  const lea = SO.mat('#4a3020', 'matte', { lit: '#8a6a4a' });
  const H = BODY().handAt(f, q, u, { x: 0, y: 0.1, s: 1.05, col: lea, spread: 0.25, curl: [0.15, 0.1, 0.15, 0.2], lines: false });
  // plates over each finger: three overlapping lames, riveted, edged with light
  H.tips.forEach((tp, i) => { const bx = [-0.48, -0.16, 0.16, 0.45][i] * 0.068 * 1.05, base = [bx, 0.1 + 2.0 * 0.78 * 0.068 * 1.05], dx = tp[0] - base[0], dy = tp[1] - base[1];
    for (let k = 0; k < 3; k++) { const t0 = k / 3 + 0.02, t1 = (k + 1) / 3 + 0.04, w = 0.0095 * (1 - k * 0.08), nx = -dy / Math.hypot(dx, dy), ny = dx / Math.hypot(dx, dy), P = (t, s) => q(base[0] + dx * t + nx * w * s, base[1] + dy * t + ny * w * s);
      const pl = [P(t0, -1), P(t1, -0.9), P(t1 + 0.02, 0), P(t1, 0.9), P(t0, 1)]; f.raw(`<path d="${SO.sm(pl)}" fill="${D.grad([[0, st.lit], [0.5, st.mid], [1, mix(st.base, '#0a0a0c', 0.5)]])}" stroke="${INK}" stroke-width="${D.W(0.0018)}"/>`); D.dot(P((t0 + t1) / 2, 0), 0.0016, st.lit, 0.0006); } });
  // the lames over the back of the hand, and the knuckle ridge
  const hb = (y, w2) => [q(-0.048 * w2, y + 0.012), q(0.0, y + 0.016), q(0.05 * w2, y + 0.012), q(0.052 * w2, y - 0.004), q(0.0, y), q(-0.05 * w2, y - 0.004)];
  for (let k = 0; k < 5; k++) { const pl = hb(0.13 + k * 0.016, 1 + k * 0.02); f.raw(`<path d="${SO.sm(pl)}" fill="${D.grad([[0, st.lit], [0.6, st.mid], [1, mix(st.base, '#0a0a0c', 0.5)]], 0, 0, 0, 1)}" stroke="${INK}" stroke-width="${D.W(0.0022)}"/>`); for (const sx of [-1, 1]) D.dot(q(sx * 0.045, 0.135 + k * 0.016), 0.0018, st.lit, 0.0006); }
  D.line([q(-0.05, 0.215), q(-0.02, 0.224), q(0.02, 0.224), q(0.05, 0.215)], st.lit, 0.004, 0.8);
  // the flared cuff, its rolled edge and a band of engraving
  const cuff = [q(-0.06, 0.13), q(0.06, 0.13), q(0.085, 0.02), q(0.065, 0.0), q(-0.065, 0.0), q(-0.085, 0.02)];
  f.raw(`<path d="${SO.sm(cuff)}" fill="${D.grad([[0, st.lit], [0.45, st.mid], [1, mix(st.base, '#0a0a0c', 0.5)]])}" stroke="${INK}" stroke-width="${SO.w(3)}"/>`);
  SO.tube(f, p => p, [q(-0.085, 0.015), q(0.0, 0.002), q(0.085, 0.015)], D.W(0.01), st);
  for (let k = 0; k < 8; k++) { const x = -0.06 + k * 0.017; f.raw(`<path d="M${q(x, 0.05).join(' ')} q${D.W(0.006)} ${D.W(-0.012)} ${D.W(0.012)} 0 q${D.W(0.004)} ${D.W(0.01)} ${D.W(0.009)} 0" stroke="${INK}" stroke-width="${D.W(0.0016)}" fill="none" opacity="0.6"/>`); }
  for (const sx of [-1, 1]) D.dot(q(sx * 0.055, 0.115), 0.003, st.lit, 0.001);
  D.line([q(-0.045, 0.12), q(-0.06, 0.03)], '#ffffff', 0.004, 0.5);
  return A0([H.top[0], H.top[1]], H.tips.concat([H.thumbTip]).sort((a, b) => a[0] - b[0]), [[-0.085, 0.0], [0.085, 0.0]], [[0, 0.0]], [0.0, 0.17, 0.018, 0.018], st.lit, { fireW: 0.3, fireH: 0.4 }); } });

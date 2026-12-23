'use strict';
// Rubric Capital (place added by OS, 2026-12-23: the deep window of a tower over a river valley at evening). Still life (no figure). Chain: the Oracle's book lies open on the stone -> all her omens have gone
// into one great red capital at the head of the left page, still wet, ringed in gold leaf, a red vine running from it
// down the margin -> the red ink horn that held them lies tipped over and empty beside the book, the reed pen laid in
// the gutter with its nib still red (spend all Omen; Prime for each).
// Anchor: the book's two pages, each a curved sheet set by its four corners (gutter top and bottom, outer top and
// bottom) with a lift that rises from the outer edge toward the gutter and drops into the spine. Everything on a page
// (the capital, its gold frame, the vine, the script lines) is built in that page's own (u, v) coordinates and mapped
// through it, so it bends with the paper. The ink horn and the pen are placed from the book's measured corners and
// gutter. The book sits on the slab's top face (its feet on the face's traced depth), its shadow under it.
// Layers: sky -> the stone slab -> the book's shadow -> the cover boards -> the page stacks (edges) -> the two pages ->
// script lines -> the gold frame -> the capital -> the vine -> the reed pen in the gutter -> the ink horn and its drip.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), CK = require('../../card_kit'), { hy, f, smooth } = K;
module.exports = () => {
  const id = 'or_rubric_capital';
  const C = hy.card(id, { land: [560, 120] }); P.inkDefs(C);
  const r = C.r;
  require('../parts_ors').towerWindow(C);
  // ---- the stone it lies on: the window's own deep sill
  S.slab(C, -40, 1160, 300, 470, { col: '#6e685e', inset: 90, bottom: 660 });
  // ---- the book: page corners (outer top, gutter top, gutter bottom, outer bottom)
  const GT = [535, 140], GB = [540, 428], L = { ot: [190, 168], ob: [168, 452] }, Rp = { ot: [866, 170], ob: [890, 454] };
  const bil = (a, b, c, d, u, v) => { const top = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], bot = [d[0] + (c[0] - d[0]) * u, d[1] + (c[1] - d[1]) * u]; return [top[0] + (bot[0] - top[0]) * v, top[1] + (bot[1] - top[1]) * v]; };
  // u runs from the outer edge (0) to the gutter (1) on both pages; the sheet lifts toward the gutter, then drops into it
  const lift = u => 34 * Math.sin(Math.PI * Math.pow(Math.min(1, Math.max(0, u)), 2.2));
  const pg = side => (u, v) => { const q = side === 'L' ? bil(L.ot, GT, GB, L.ob, u, v) : bil(Rp.ot, GT, GB, Rp.ob, u, v); return [q[0], q[1] - lift(u) * (1 - 0.25 * v)]; };
  const PL = pg('L'), PR = pg('R');
  const outline = Pf => { const pts = []; for (let i = 0; i <= 20; i++) pts.push(Pf(i / 20, 0)); for (let i = 0; i <= 10; i++) pts.push(Pf(1, i / 10)); for (let i = 20; i >= 0; i--) pts.push(Pf(i / 20, 1)); for (let i = 10; i >= 0; i--) pts.push(Pf(0, i / 10)); return pts; };
  // the shadow on the stone, the cover boards (dark red leather) a little larger than the pages, the page stacks
  C.raw(`<ellipse cx="540" cy="${f(GB[1] + 34)}" rx="440" ry="34" fill="#0c0806" opacity="0.5"/>`);
  const board = [[L.ot[0] - 14, L.ot[1] + 6], [GT[0], GT[1] + 14], [Rp.ot[0] + 14, Rp.ot[1] + 6], [Rp.ob[0] + 18, Rp.ob[1] + 26], [GB[0], GB[1] + 34], [L.ob[0] - 18, L.ob[1] + 24]];
  C.raw(`<path d="${O.D(board, true)}" fill="#4a1614" stroke="#120604" stroke-width="3.5" stroke-linejoin="round"/><path d="${O.D([board[5], board[4], board[3]])}" fill="none" stroke="#8a3a2e" stroke-width="2" opacity="0.6"/>`);
  for (const side of ['L', 'R']) { const Pf = pg(side), st = []; for (let i = 0; i <= 20; i++) st.push(Pf(i / 20, 1)); const o2 = side === 'L' ? [L.ob, L.ot] : [Rp.ob, Rp.ot];
    // the stack's thickness below the near edge and outside the outer edge: page edges as fine lines
    const stack = [...st, ...st.slice().reverse().map(q => [q[0], q[1] + 16])];
    C.raw(`<path d="${O.D(stack, true)}" fill="#d8ccac" stroke="#2a1c10" stroke-width="2"/>`);
    for (const k of [4, 8, 12]) C.raw(`<path d="${O.D(st.map(q => [q[0], q[1] + k]))}" fill="none" stroke="#8a7a5c" stroke-width="1" opacity="0.8"/>`);
    const oe = [Pf(0, 0), Pf(0, 1), [Pf(0, 1)[0] + (side === 'L' ? -8 : 8), Pf(0, 1)[1] + 16], [Pf(0, 0)[0] + (side === 'L' ? -8 : 8), Pf(0, 0)[1] + 6]];
    C.raw(`<path d="${O.D(oe, true)}" fill="#cfc2a0" stroke="#2a1c10" stroke-width="2"/>`); }
  // the two pages: vellum, a warm shade into the gutter and toward the lifted part's far side
  for (const [side, Pf] of [['L', PL], ['R', PR]]) { const ol = outline(Pf), gx = side === 'L' ? [GT[0], L.ot[0]] : [GT[0], Rp.ot[0]];
    C.raw(`<path d="${O.D(ol, true)}" fill="#eadfc0" stroke="#2a1c10" stroke-width="2.6" stroke-linejoin="round"/>`);
    const gid = C.lin('rgba(90,60,30,0.55)', 'rgba(90,60,30,0)', side === 'L' ? 180 : 0);
    C.raw(`<path d="${O.D(ol.filter((q, i) => true), true)}" fill="${gid}" opacity="0.9"/>`);
    C.raw(`<path d="${O.D(ol, true)}" fill="none" stroke="#fff8e4" stroke-width="1.2" opacity="0.35" transform="translate(-1,-1)"/>`); }
  // the gutter: a dark crease where the pages go down into the spine
  { const gp = []; for (let i = 0; i <= 10; i++) gp.push(PL(0.995, i / 10)); C.raw(`<path d="${O.D(gp)}" fill="none" stroke="#3a2614" stroke-width="5" opacity="0.7"/>`); }
  // ---- script: lines of brown-black ink, broken into words, following each page's curve
  const script = (Pf, u0, u1, v, seed) => { let s = ''; let u = u0; while (u < u1) { const wl = 0.05 + 0.08 * r(), ue = Math.min(u1, u + wl), pts = []; for (let k = 0; k <= 10; k++) { const t = u + (ue - u) * k / 10, q = Pf(t, v); pts.push([q[0], q[1] + Math.sin(k * 1.7 + seed) * 1.6]); }
      s += `<path d="${smooth(pts, false, 0.5)}" fill="none" stroke="#2a1a10" stroke-width="2.2" stroke-linecap="round" opacity="0.85"/>`; u = ue + 0.02 + 0.015 * r(); } return s; };
  let txt = ''; for (let i = 0; i < 12; i++) { const v = 0.1 + i * 0.072; txt += script(PR, 0.1, 0.9, v, i); if (i === 3 || i === 8) { const q = PR(0.12, v); txt += `<path d="M${f(q[0])},${f(q[1] - 5)}l10,-2l2,9l-10,2z" fill="#a8201a"/>`; } }
  for (let i = 0; i < 12; i++) { const v = 0.1 + i * 0.072; txt += script(PL, i < 6 ? 0.6 : 0.1, 0.9, v, i + 20); }
  C.raw(txt);
  // ---- the capital: a great R (stem, bowl, leg, serifs) in the page's own coordinates, inside a gold-leaf frame
  const M = q => PL(q[0], q[1]), dens = (pp, n = 6) => { const o = []; for (let i = 0; i < pp.length; i++) { const a = pp[i], b = pp[(i + 1) % pp.length]; for (let j = 0; j < n; j++) o.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); } return o.map(M); };
  const frame = [[0.1, 0.06], [0.56, 0.06], [0.56, 0.52], [0.1, 0.52]], inner = [[0.13, 0.085], [0.53, 0.085], [0.53, 0.495], [0.13, 0.495]];
  C.raw(`<path d="${O.D(dens(frame, 10), true)} ${O.D(dens(inner, 10), true)}" fill-rule="evenodd" fill="#c8962a" stroke="#3a2406" stroke-width="2"/>`);
  C.raw(`<path d="${O.D(dens(inner, 10), true)}" fill="#e8dcc0"/>`);
  // the gold catches the light along its top and left edges
  C.raw(`<path d="${O.D(dens([[0.1, 0.52], [0.1, 0.06], [0.56, 0.06]], 10).slice(0, 21))}" fill="none" stroke="#fff0b0" stroke-width="2" opacity="0.8"/>`);
  for (const q of [[0.115, 0.07], [0.545, 0.07], [0.545, 0.51], [0.115, 0.51]]) { const p = M(q); C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="5" fill="#e0b040" stroke="#3a2406" stroke-width="1.5"/>`); }
  // the letter: stem with serifs, the bowl (an outer and inner curve), the leg kicking out to the lower right
  const bowlO = [], bowlI = []; for (let i = 0; i <= 14; i++) { const a = -Math.PI / 2 + Math.PI * i / 14; bowlO.push([0.3 + Math.cos(a) * 0.15, 0.2 + Math.sin(a) * 0.1]); bowlI.push([0.3 + Math.cos(a) * 0.075, 0.2 + Math.sin(a) * 0.045]); }
  const Rletter = [[0.16, 0.1], [0.3, 0.1], ...bowlO.slice(1, 14), [0.3, 0.3], [0.46, 0.44], [0.5, 0.45], [0.5, 0.47], [0.36, 0.47], [0.36, 0.45], [0.38, 0.44], [0.27, 0.31], [0.25, 0.31], [0.25, 0.45], [0.28, 0.46], [0.28, 0.47], [0.16, 0.47], [0.16, 0.46], [0.19, 0.45], [0.19, 0.115], [0.16, 0.11]];
  const hole = [[0.25, 0.155], [0.3, 0.155], ...bowlI.slice(1, 14), [0.3, 0.245], [0.25, 0.245]];
  const dL = `${O.D(dens(Rletter, 4), true)} ${O.D(dens(hole, 4), true)}`;
  C.raw(`<path d="${dL}" fill-rule="evenodd" fill="#b4201a" stroke="#3a0604" stroke-width="2.6" stroke-linejoin="round"/>`);
  // wet: a darker pooled edge on the lower side of each stroke, a bright highlight along the upper side
  { const cid = 'rl' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${dL}" clip-rule="evenodd"/></clipPath>`); C.raw(`<g clip-path="url(#${cid})"><path d="${dL}" fill="none" stroke="#5a0806" stroke-width="10" opacity="0.5" transform="translate(3,4)"/></g>`); }
  for (const seg of [[[0.175, 0.13], [0.175, 0.42]], [[0.32, 0.115], [0.42, 0.15], [0.44, 0.2]], [[0.31, 0.33], [0.44, 0.44]]]) C.raw(`<path d="${smooth(seg.map(M), false, 0.5)}" fill="none" stroke="#ffd0c4" stroke-width="2.4" stroke-linecap="round" opacity="0.85"/>`);
  // a small gold diamond inside the bowl and a fine red flourish inside the frame
  { const d = [[0.3, 0.185], [0.315, 0.2], [0.3, 0.215], [0.285, 0.2]].map(M); C.raw(`<path d="${O.D(d, true)}" fill="#e0b040" stroke="#3a2406" stroke-width="1"/>`); }
  // ---- the vine: a red stem out of the frame's lower left corner, curling down the margin, small leaves along it
  const vine = []; for (let i = 0; i <= 24; i++) { const t = i / 24; vine.push([0.1 - 0.035 * Math.sin(t * Math.PI * 3), 0.52 + t * 0.42]); }
  C.raw(`<path d="${smooth(vine.map(M), false, 0.5)}" fill="none" stroke="#3a0604" stroke-width="5" stroke-linecap="round"/><path d="${smooth(vine.map(M), false, 0.5)}" fill="none" stroke="#b4201a" stroke-width="3" stroke-linecap="round"/>`);
  for (let i = 3; i < 24; i += 4) { const a = M(vine[i]), b = M(vine[i + 1]), u = O.norm([b[0] - a[0], b[1] - a[1]]), sd = (i / 4) % 2 ? 1 : -1, n = [-u[1] * sd, u[0] * sd], tip = [a[0] + n[0] * 16 + u[0] * 6, a[1] + n[1] * 16 + u[1] * 6];
    C.raw(`<path d="M${f(a[0])},${f(a[1])}Q${f(a[0] + n[0] * 9 - u[0] * 6)},${f(a[1] + n[1] * 9 - u[1] * 6)} ${f(tip[0])},${f(tip[1])}Q${f(a[0] + n[0] * 5 + u[0] * 10)},${f(a[1] + n[1] * 5 + u[1] * 10)} ${f(a[0])},${f(a[1])}Z" fill="#4a7a3a" stroke="#14240c" stroke-width="1.3"/>`); }
  { const e = M(vine[24]); C.raw(`<circle cx="${f(e[0])}" cy="${f(e[1])}" r="5" fill="#b4201a" stroke="#3a0604" stroke-width="1.5"/>`); }
  // ---- the reed pen laid in the gutter, its split nib still wet red, resting on the right page
  { const a = PR(0.06, 0.22), b = PR(0.5, 0.86), u = O.norm([b[0] - a[0], b[1] - a[1]]);
    O.litG(C, () => { O.stylus(C, b, [-u[0], -u[1]], Math.hypot(b[0] - a[0], b[1] - a[1]), { w: 5, col: '#c8a868', dark: '#6a5428', lite: '#f4e4b4' }); });
    C.raw(`<path d="M${f(b[0])},${f(b[1])}l${f(-u[0] * 22 - u[1] * 3)},${f(-u[1] * 22 + u[0] * 3)}l${f(u[1] * 6)},${f(-u[0] * 6)}z" fill="#b4201a" stroke="#3a0604" stroke-width="1.2"/>`);
    const dp = [b[0] + 4, b[1] + 8]; C.raw(`<ellipse cx="${f(dp[0])}" cy="${f(dp[1])}" rx="7" ry="3.5" fill="#9a1a14" stroke="#3a0604" stroke-width="1"/><circle cx="${f(dp[0] - 2)}" cy="${f(dp[1] - 1)}" r="1.4" fill="#ffd0c4"/>`); }
  // ---- the ink horn: a cow's horn cup lying on its side on the stone to the right, mouth toward us, empty, one drip
  { const m = [972, 418], k = 1;
    O.litG(C, () => { C.raw(`<path d="M${m[0] - 30},${m[1] - 22} C${m[0] + 10},${m[1] - 40} ${m[0] + 70},${m[1] - 36} ${m[0] + 112},${m[1] - 60} C${m[0] + 96},${m[1] - 30} ${m[0] + 60},${m[1] + 6} ${m[0] - 24},${m[1] + 22} Z" fill="#c8b08a" stroke="#1a1006" stroke-width="3" stroke-linejoin="round"/>`
      + `<path d="M${m[0] - 20},${m[1] - 26} C${m[0] + 20},${m[1] - 38} ${m[0] + 70},${m[1] - 34} ${m[0] + 106},${m[1] - 56}" fill="none" stroke="#f4e8cc" stroke-width="2.4" opacity="0.8"/>`
      + `<path d="M${m[0] - 10},${m[1] + 14} C${m[0] + 40},${m[1] + 2} ${m[0] + 80},${m[1] - 18} ${m[0] + 100},${m[1] - 40}" fill="none" stroke="#6a5030" stroke-width="3" opacity="0.6"/>`
      + [0.3, 0.55].map(t => `<path d="M${f(m[0] + t * 110)},${f(m[1] - 28 - t * 20)} l${f(-6 + 10 * t)},${f(40 - 30 * t)}" stroke="#5a3e1c" stroke-width="3" opacity="0.7"/>`).join('')
      + `<ellipse cx="${m[0] - 27}" cy="${m[1]}" rx="12" ry="22" fill="#2a0806" stroke="#1a1006" stroke-width="3"/><ellipse cx="${m[0] - 25}" cy="${m[1] + 2}" rx="7" ry="15" fill="#140404"/>`); });
    // the last of the red: a thin run from the lip and a small pool on the stone
    C.raw(`<path d="M${m[0] - 34},${m[1] + 16} q-4,10 -2,18" fill="none" stroke="#9a1a14" stroke-width="3.5" stroke-linecap="round"/>`);
    O.pool(C, [m[0] - 40, m[1] + 38], 22, 6); }
  return C.svg();
};

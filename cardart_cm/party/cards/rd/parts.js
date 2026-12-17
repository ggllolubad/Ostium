'use strict';
// Character and prop parts for the redesign: each drawn in its own frame (origin at its natural pivot, about 100
// units to a head) and placed with a transform, so a card poses them freely. The heroes keep the looks the game's
// figures have: the bulwark's great helm, plate and barred door; the duelist's black doublet, red sash, moustache and
// queue (the barber's red-and-white sleeve); the alchemist's leather cap, goggles, beard and quilted coat; the
// oracle's hood and white blindfold; the hexweaver's lank black hair, candles and poppets.
const { smooth, poly, capsule, fist, f, INK } = require('./kit');

const at = (C, x, y, a, s, fn) => C.g(`translate(${f(x)},${f(y)}) rotate(${f(a)}) scale(${(+s).toFixed(4)})`, fn);

// ---------- bulwark ----------
const STEEL = '#a2a8b0', STEEL_M = '#7e848c', STEEL_D = '#4e525a', MAIL = '#666a70';
function steelFill(C) { return C.lin('#d8dce2', '#5a5e66', 115, [[0, '#e2e6ea'], [0.35, '#a8aeb6'], [0.62, '#7a8088'], [1, '#3e424a']]); }
// a specular streak: a sharp white sliver along a curve
function spec(C, pts, w = 7, op = 0.85) { const L = pts.length, up = [], dn = []; for (let i = 0; i < L; i++) { const t = i / (L - 1), k = Math.sin(Math.PI * t) * w; up.push([pts[i][0], pts[i][1] - k / 2]); dn.push([pts[i][0], pts[i][1] + k / 2]); } C.fill(poly(up.concat(dn.reverse())), '#fffaf0', op); }

// the great helm, facing the viewer turned by `turn` (-1 left .. 1 right); origin at its centre, 100 wide
function greatHelm(C, x, y, a, s, { turn = 0.25, glare = '#ff6a2a', rim } = {}) {
  at(C, x, y, a, s, C2 => {
    const sf = steelFill(C2), w = 52, cx = turn * 14;
    const helm = smooth([[-w, -66], [w, -70], [w + 6, -10], [w + 2, 62], [cx, 74], [-w - 2, 62], [-w - 6, -10]], true, 0.55);
    C2.cel(helm, sf, { shadow: poly([[cx + 4, -90], [90, -90], [90, 90], [cx + 10, 90]]), w: 6, rim, tone: 0.1 });
    C2.cel(poly([[-w - 2, -70], [w + 2, -74], [w + 3, -54], [-w - 3, -50]]), STEEL_M, { w: 4.5 });   // crown band
    C2.cel(poly([[-w - 4, -16], [w + 4, -18], [w + 4, -2], [-w - 4, 0]]), '#0a0604', { w: 4.5, tone: 0 });   // eye slit
    C2.raw(`<path d="M${-w + 8},-8L${-w + 24},-9M${w - 26},-10L${w - 10},-11" stroke="${glare}" stroke-width="3.5" opacity="0.9"/>`);
    C2.line(`M${cx},-50L${cx + 1},72`, { w: 5 });   // the ridge
    spec(C2, [[-w + 10, -44], [-w + 6, 0], [-w + 12, 50]], 8, 0.55);
    spec(C2, [[cx - 6, -46], [cx - 7, 10], [cx - 4, 60]], 5, 0.7);
    for (let i = 0; i < 4; i++) for (const sx of [-1, 1]) C2.raw(`<circle cx="${f(cx + sx * (24 + (i % 2) * 5))}" cy="${16 + i * 12}" r="2.8" fill="#0a0604"/>`);   // breaths
    C2.fill(`M${w - 10},10Q${w - 2},34 ${w - 12},56`, '#7a1a12', 0.65);
  });
}

// a breastplate torso: shoulders at y=0 (width sw), waist at y=hgt, the lames below; twist moves the ridge
function breastplate(C, x, y, a, s, { sw = 150, hgt = 210, twist = 0.2, rim, belt = true, lames = 3 } = {}) {
  at(C, x, y, a, s, C2 => {
    const sf = steelFill(C2), hw = sw / 2, ww = hw * 0.72, rx = twist * hw * 0.5;
    const d = smooth([[-hw, 8], [-hw * 0.6, -14], [hw * 0.6, -16], [hw, 6], [ww + 10, hgt * 0.55], [ww, hgt], [-ww, hgt], [-ww - 12, hgt * 0.55]], true, 0.7);
    C2.cel(d, sf, { shadow: smooth([[rx + 10, -30], [hw + 30, -30], [hw + 30, hgt + 30], [rx - 10, hgt + 30]]), w: 6, rim, tone: 0.1 });
    C2.line(`M${f(rx)},-10Q${f(rx + 10)},${f(hgt * 0.5)} ${f(rx)},${f(hgt)}`, { w: 4, op: 0.7 });
    spec(C2, [[rx - 20, 0], [rx - 26, hgt * 0.4], [rx - 18, hgt * 0.8]], 9, 0.6);
    for (let i = 0; i < lames; i++) { const y0 = hgt + i * 30, k = 1 + i * 0.08;
      C2.cel(smooth([[-ww * k - 4, y0], [ww * k + 4, y0], [ww * k + 8, y0 + 34], [-ww * k - 8, y0 + 34]], true, 0.4), sf, { shadow: poly([[rx, y0 - 5], [200, y0 - 5], [200, y0 + 40], [rx, y0 + 40]]), w: 5, rim, tone: 0.1 }); }
    if (belt) { C2.cel(smooth([[-ww - 6, hgt - 18], [ww + 6, hgt - 20], [ww + 6, hgt + 6], [-ww - 6, hgt + 8]], true, 0.4), '#4e3220', { w: 5 }); C2.raw(`<rect x="${f(rx - 14)}" y="${hgt - 24}" width="28" height="32" rx="5" fill="#c8a050" stroke="${INK}" stroke-width="4"/>`); }
    // mail at the neck
    const mail = smooth([[-hw * 0.5, -10], [hw * 0.5, -12], [hw * 0.4, -40], [-hw * 0.4, -38]]);
    C2.cel(mail, MAIL, { w: 4 }); C2.fill(mail, 'url(#hatchX)', 0.55);
  });
}

// a plate arm from shoulder to wrist through the elbow; returns the wrist point
function plateArm(C, sh, el, wr, { r = 34, rim, pauldron = true } = {}) {
  const sf = steelFill(C);
  C.cel(capsule(sh, el, r, r * 0.86, 0.06), sf, { w: 6, rim, tone: 0.1, shadow: capsule([sh[0] + r * 0.4, sh[1] + r * 0.5], [el[0] + r * 0.4, el[1] + r * 0.5], r * 0.8, r * 0.7) });
  C.cel(capsule(el, wr, r * 0.88, r * 0.74), sf, { w: 6, rim, tone: 0.1, shadow: capsule([el[0] + r * 0.4, el[1] + r * 0.5], [wr[0] + r * 0.4, wr[1] + r * 0.5], r * 0.7, r * 0.6) });
  spec(C, [[sh[0] - r * 0.3, sh[1] - r * 0.5], [(sh[0] + el[0]) / 2 - r * 0.3, (sh[1] + el[1]) / 2 - r * 0.5], [el[0] - r * 0.3, el[1] - r * 0.5]], 6, 0.6);
  C.cel(smooth([[el[0] - r * 0.7, el[1] - r * 0.6], [el[0] + r * 0.5, el[1] - r * 0.8], [el[0] + r * 0.9, el[1] + r * 0.2], [el[0] - r * 0.1, el[1] + r * 0.8], [el[0] - r * 0.9, el[1] + r * 0.2]]), STEEL_M, { w: 5, rim });   // couter
  if (pauldron) { // one domed shell over the shoulder, turned along the upper arm, with two lames hanging under it
    const d = [el[0] - sh[0], el[1] - sh[1]], L = Math.hypot(d[0], d[1]), u = [d[0] / L, d[1] / L], nr = [-u[1], u[0]], p = (a, b) => [sh[0] + u[0] * a * r + nr[0] * b * r, sh[1] + u[1] * a * r + nr[1] * b * r];
    for (let i = 1; i >= 0; i--) C.cel(smooth([p(0.5 + i * 0.5, -1.25), p(1.1 + i * 0.5, -0.2), p(0.6 + i * 0.5, 1.3), p(0.2 + i * 0.5, 1.2), p(0.6 + i * 0.5, -0.1)]), sf, { w: 5, rim, tone: 0.1 });
    C.cel(smooth([p(-1.0, -1.1), p(0.2, -1.55), p(0.9, -1.0), p(0.85, 0.6), p(0.2, 1.45), p(-0.9, 1.1), p(-1.3, 0)]), sf, { w: 6, rim, tone: 0.1, shadow: smooth([p(0.1, 0.1), p(1.4, 0), p(1.4, 2), p(0.1, 2)]) });
    spec(C, [p(-0.7, -0.7), p(-0.1, -1.1), p(0.5, -0.9)], 7, 0.7); }
  return wr;
}

// the barred door the bulwark carries as a shield: four corners (top-left, top-right, bottom-right, bottom-left)
function door(C, q, { rim, tally = true, blood = true } = {}) {
  const L = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const WOOD = C.lin('#a06a3a', '#5a3418', 100);
  C.cel(poly(q), WOOD, { w: 7, rim, shadow: poly([L(q[0], q[1], 0.62), q[1], q[2], L(q[3], q[2], 0.62)]) });
  for (const t of [0.22, 0.44, 0.66, 0.84]) { const a = L(q[0], q[1], t), b = L(q[3], q[2], t); C.line(`M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}`, { w: 3.5, op: 0.65 }); }
  for (const t of [0.18, 0.72]) { const a = L(q[0], q[3], t), b = L(q[1], q[2], t), a2 = L(q[0], q[3], t + 0.07), b2 = L(q[1], q[2], t + 0.07);
    C.cel(poly([a, b, b2, a2]), '#3e3e44', { w: 4, light: poly([a, b, L(b, b2, 0.35), L(a, a2, 0.35)]), li: 'rgba(255,255,255,0.3)' });
    for (const u of [0.08, 0.5, 0.92]) { const p = L(L(a, b, u), L(a2, b2, u), 0.5); C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="6" fill="#22222a" stroke="${INK}" stroke-width="2.5"/>`); } }
  if (tally) { for (let i = 0; i < 5; i++) { const a = L(L(q[0], q[3], 0.38), L(q[1], q[2], 0.38), 0.45 + i * 0.05), b = L(L(q[0], q[3], 0.5), L(q[1], q[2], 0.5), 0.45 + i * 0.05); C.line(`M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}`, { w: 3, col: '#2a1a10' }); } }
  if (blood) { const a = L(L(q[0], q[3], 0.3), L(q[1], q[2], 0.3), 0.25); C.fill(`M${f(a[0])},${f(a[1])}q12,40 0,80q14,30 -6,70q-10,-30 -4,-70q-8,-40 10,-80z`, '#7a1a12', 0.8); }
}

// ---------- duelist ----------
// the duelist's head in three-quarter profile facing right: black hair swept back into a queue, a moustache
function duelistHead(C, x, y, a, s, { rim, grit = true, mouth = 'set' } = {}) {
  at(C, x, y, a, s, C2 => {
    const SKIN = C2.lin('#e2b58c', '#9a6440', 120);
    C2.cel(smooth([[-34, -20], [-46, 40], [-70, 70], [-62, 96], [-40, 70], [-26, 40]]), '#16100c', { w: 4 });   // the queue behind
    C2.cel(smooth([[-6, 50], [20, 46], [24, 84], [-14, 88]]), SKIN, { w: 4.5, shadow: poly([[-20, 60], [30, 50], [30, 90], [-20, 90]]) });   // neck
    const face = smooth([[-40, -40], [6, -58], [40, -40], [52, -10], [62, 10], [50, 18], [54, 30], [44, 46], [26, 62], [-6, 60], [-36, 30], [-46, -4]], true, 0.75);
    C2.cel(face, SKIN, { shadow: smooth([[-60, -10], [0, -6], [10, 30], [-10, 70], [-60, 70]]), w: 5, rim });
    C2.cel(smooth([[-46, -6], [-38, -46], [0, -66], [44, -48], [50, -30], [20, -38], [-6, -30], [-22, -10], [-34, 12]]), '#1c140e', { w: 5, light: smooth([[-30, -40], [10, -60], [30, -50], [0, -48]]), li: 'rgba(200,180,160,0.35)' });   // hair
    C2.raw(`<path d="M22,-8L42,-10" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M26,0L38,-1" stroke="#fff" stroke-width="3"/><circle cx="34" cy="-1" r="3.2" fill="${INK}"/>`);   // brow and narrowed eye
    C2.cel(smooth([[20, 28], [40, 22], [62, 30], [58, 40], [40, 34], [24, 40]]), '#1c140e', { w: 3.5 });   // moustache
    if (mouth === 'snarl') C2.raw(`<path d="M30,44Q44,40 54,46" stroke="${INK}" stroke-width="3.5" fill="#5a1a12"/>`); else C2.line('M30,46L50,44', { w: 3.5 });
    C2.line('M-8,10Q-16,22 -6,32', { w: 3, op: 0.7 });   // ear
    if (grit) C2.line('M-20,40Q-10,52 6,56', { w: 2.5, op: 0.5 });
  });
}

// a rapier: grip at origin pointing along +x, the blade `len` long; swept hilt and a cup
function rapier(C, x, y, a, s, { len = 520, rim, bloody = false } = {}) {
  at(C, x, y, a, s, C2 => {
    const BL = C2.lin('#f4f6f8', '#7a8088', 90);
    C2.cel(poly([[40, -7], [len, -1.5], [len + 26, 0], [len, 1.5], [40, 7]]), BL, { w: 3.5, rim, tone: 0 });
    C2.line(`M60,0L${len},0`, { w: 1.5, col: '#ffffff', op: 0.8 });
    if (bloody) C2.fill(`M${len * 0.7},-2L${len},-1.4L${len + 24},0L${len},1.4L${len * 0.75},3Z`, '#8a1a12', 0.9);
    C2.cel(capsule([-40, 0], [16, 0], 9, 9), '#3a2418', { w: 4 });   // grip
    C2.fill('M-36,-6L12,-6M-36,6L12,6', 'none'); for (let i = 0; i < 6; i++) C2.line(`M${-34 + i * 9},-8L${-28 + i * 9},8`, { w: 2, col: '#c8a050', op: 0.8 });
    C2.raw(`<circle cx="-48" cy="0" r="13" fill="#c8a050" stroke="${INK}" stroke-width="4"/>`);   // pommel
    C2.cel(poly([[18, -60], [28, -60], [30, 60], [20, 60]]), '#c8a050', { w: 4 });   // quillons
    C2.line('M24,-8Q-10,-46 -34,-14', { w: 5, col: '#c8a050' }); C2.line('M24,-8Q-10,-46 -34,-14', { w: 1.5, col: INK, op: 0.6 });   // swept guard
    C2.line('M24,8Q-4,40 -30,16', { w: 5, col: '#c8a050' });
    C2.cel(smooth([[26, -26], [40, -20], [42, 20], [26, 26]]), '#b89040', { w: 4 });   // the cup
  });
}

// a sleeve and gloved hand: arm from shoulder through elbow to wrist, then a fist at the wrist (ang: its grip line)
function sleeveArm(C, sh, el, wr, { col = '#2a2228', r = 26, rim, stripes = false, glove = '#2a1a14', fistAng = 0, fistS = 0.55, cuff = '#3a2a2e' } = {}) {
  const sl = C.lin(col, '#0e0a0c', 120);
  C.cel(capsule(sh, el, r, r * 0.86, 0.12), sl, { w: 5, rim, shadow: capsule([sh[0] + r * 0.4, sh[1] + r * 0.5], [el[0] + r * 0.4, el[1] + r * 0.5], r * 0.8, r * 0.7) });
  C.cel(capsule(el, wr, r * 0.86, r * 0.7, 0.08), sl, { w: 5, rim, shadow: capsule([el[0] + r * 0.4, el[1] + r * 0.4], [wr[0] + r * 0.4, wr[1] + r * 0.4], r * 0.7, r * 0.6) });
  if (stripes) { // the barber's red and white, wound round the sleeve
    for (const [a, b] of [[sh, el], [el, wr]]) for (let t = 0.12; t < 0.95; t += 0.24) { const p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(d[0], d[1]), u = [d[0] / L, d[1] / L], nr = [-u[1], u[0]], rr = r * 0.85;
      C.cel(poly([[p[0] + nr[0] * rr, p[1] + nr[1] * rr], [p[0] + nr[0] * rr + u[0] * 22, p[1] + nr[1] * rr + u[1] * 22], [p[0] - nr[0] * rr + u[0] * 34, p[1] - nr[1] * rr + u[1] * 34], [p[0] - nr[0] * rr + u[0] * 12, p[1] - nr[1] * rr + u[1] * 12]]), '#c41e1e', { w: 3, tone: 0 }); } }
  C.cel(capsule([wr[0] - (wr[0] - el[0]) * 0.15, wr[1] - (wr[1] - el[1]) * 0.15], wr, r * 0.82, r * 0.8), cuff, { w: 4 });
  fist(C, wr, fistAng, fistS, { glove });
}


// the duelist's doublet torso: neck at origin, hips at y=hgt; facing right, lean by rotating the frame
function doublet(C, x, y, a, s, { hgt = 190, sw = 120, rim, sash = '#b0201a', col = '#2a2228' } = {}) {
  at(C, x, y, a, s, C2 => {
    const DB = C2.lin('#4a3e46', col, 120), hw = sw / 2;
    const d = smooth([[-hw, 10], [-hw * 0.3, -8], [hw * 0.5, -6], [hw + 6, 14], [hw * 0.72, hgt * 0.6], [hw * 0.6, hgt], [-hw * 0.62, hgt], [-hw * 0.8, hgt * 0.55]], true, 0.75);
    C2.cel(d, DB, { w: 5, rim, shadow: smooth([[-hw - 20, hgt * 0.3], [hw * 0.2, hgt * 0.25], [hw * 0.3, hgt + 20], [-hw - 20, hgt + 20]]) });
    for (let i = 1; i < 5; i++) C2.line(`M${-hw * 0.5 + i * 12},${4 + i * 2}Q${-hw * 0.3 + i * 14},${hgt * 0.5} ${-hw * 0.4 + i * 14},${hgt * 0.86}`, { w: 2, op: 0.45, col: '#8a7a84' });   // quilting
    for (let i = 0; i < 6; i++) C2.raw(`<circle cx="${f(hw * 0.38 + i * 1.5)}" cy="${f(16 + i * 24)}" r="4" fill="#c8a050" stroke="${INK}" stroke-width="2"/>`);   // buttons
    C2.cel(smooth([[-hw * 0.7, hgt * 0.78], [hw * 0.7, hgt * 0.74], [hw * 0.72, hgt * 0.94], [-hw * 0.7, hgt * 0.98]], true, 0.5), sash, { w: 5, rim, light: poly([[-hw, hgt * 0.74], [hw, hgt * 0.72], [hw, hgt * 0.8], [-hw, hgt * 0.82]]), li: 'rgba(255,200,180,0.35)' });
    C2.cel(smooth([[-hw * 0.6, hgt * 0.9], [-hw * 0.9, hgt * 1.25], [-hw * 0.7, hgt * 1.32], [-hw * 0.4, hgt * 0.98]]), sash, { w: 4 });   // the sash's tail
    C2.cel(smooth([[-hw * 0.5, -8], [hw * 0.4, -6], [hw * 0.3, 8], [-hw * 0.4, 8]]), '#e8e0d0', { w: 3.5 });   // a white collar
  });
}
// a leg in dark breeches and a boot, hip to knee to ankle; the boot's toe points along toe
function bootLeg(C, hip, kn, an, { r = 30, rim, toe = [1, 0.2], col = '#2a2228' } = {}) {
  const BR = C.lin('#3e343a', '#120e10', 110);
  C.cel(capsule(hip, kn, r, r * 0.8, 0.1), BR, { w: 5, rim, shadow: capsule([hip[0] + r * 0.4, hip[1] + r * 0.4], [kn[0] + r * 0.4, kn[1] + r * 0.4], r * 0.8, r * 0.6) });
  C.cel(capsule(kn, an, r * 0.85, r * 0.62), C.lin('#5a3a26', '#24160e', 100), { w: 5, rim });
  const L = Math.hypot(toe[0], toe[1]), u = [toe[0] / L, toe[1] / L], nr = [-u[1], u[0]];
  C.cel(smooth([[an[0] - u[0] * r * 0.7 - nr[0] * r * 0.5, an[1] - u[1] * r * 0.7 - nr[1] * r * 0.5], [an[0] + u[0] * r * 1.8 - nr[0] * r * 0.2, an[1] + u[1] * r * 1.8 - nr[1] * r * 0.2], [an[0] + u[0] * r * 1.9 + nr[0] * r * 0.45, an[1] + u[1] * r * 1.9 + nr[1] * r * 0.45], [an[0] - u[0] * r * 0.8 + nr[0] * r * 0.6, an[1] - u[1] * r * 0.8 + nr[1] * r * 0.6]]), '#24160e', { w: 5, rim });
  C.cel(smooth([[kn[0] - r * 0.95, kn[1] - r * 0.2], [kn[0] + r * 0.9, kn[1] - r * 0.4], [kn[0] + r * 0.8, kn[1] + r * 0.5], [kn[0] - r * 0.9, kn[1] + r * 0.6]]), '#4a2e1e', { w: 4 });   // boot cuff
}
// a cape streaming behind: from the shoulders (a, b) out to a ragged edge along dir
function cape(C, a, b, dir, len, { col = '#1e1418', lining = '#6a1a16', rim } = {}) {
  const L = Math.hypot(dir[0], dir[1]), u = [dir[0] / L, dir[1] / L], nr = [-u[1], u[0]], pts = [a];
  for (let i = 0; i <= 6; i++) { const t = i / 6, base = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], l = len * (0.75 + 0.3 * Math.sin(t * 9) + (i % 2) * 0.12); pts.push([base[0] + u[0] * l + nr[0] * (t - 0.5) * 80, base[1] + u[1] * l + nr[1] * (t - 0.5) * 80]); }
  pts.push(b);
  C.cel(smooth(pts, true, 0.6), C.lin('#3a2a30', col, 90), { w: 5, rim, shadow: smooth(pts.slice(3).concat([b])) });
  C.line(smooth(pts.slice(1, 8), false), { w: 6, col: lining, op: 0.9 });
}
// the headsman's black hood: a peaked sack with two eye holes, facing right
function hood(C, x, y, a, s, { rim, eyes = '#ffd27a' } = {}) {
  at(C, x, y, a, s, C2 => {
    const HD = C2.lin('#3a3236', '#0e0a0c', 120);
    C2.cel(smooth([[-50, 60], [-56, -10], [-20, -86], [10, -110], [40, -70], [58, -10], [54, 60], [70, 90], [-70, 92]], true, 0.7), HD, { w: 5, rim, shadow: poly([[10, -120], [90, -120], [90, 100], [20, 100]]) });
    C2.raw(`<ellipse cx="18" cy="-12" rx="11" ry="8" fill="#0a0604" stroke="${INK}" stroke-width="3"/><ellipse cx="44" cy="-14" rx="8" ry="7" fill="#0a0604" stroke="${INK}" stroke-width="3"/><circle cx="20" cy="-12" r="3" fill="${eyes}"/><circle cx="45" cy="-14" r="2.6" fill="${eyes}"/>`);
    C2.line('M-30,-40Q-20,10 -36,50', { w: 2.5, op: 0.5 });
  });
}

// ---------- shared props ----------
function burstFlecks(C, p, n, col, R) { for (let i = 0; i < n; i++) { const a = C.r() * Math.PI * 2, d = R * (0.4 + C.r()), s = 4 + C.r() * 9; C.raw(`<path d="M${f(p[0] + Math.cos(a) * d)},${f(p[1] + Math.sin(a) * d)}l${f(s)},${f(-s * 0.4)}l${f(-s * 0.3)},${f(s)}z" fill="${col}" stroke="${INK}" stroke-width="2"/>`); } }

module.exports = { doublet, bootLeg, cape, hood, at, STEEL, STEEL_M, STEEL_D, MAIL, steelFill, spec, greatHelm, breastplate, plateArm, door, duelistHead, rapier, sleeveArm, burstFlecks };

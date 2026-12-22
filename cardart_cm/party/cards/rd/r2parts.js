'use strict';
// Round 2 quality pass (2026-12-11, Cole: "the hot blade ... the hammer ... are basically just flat colours and geometric
// shapes"). Every prop or effect a round 2 card adds is drawn here the way the painted cut-outs are: inked outline on a
// rough line, a base tone, a cast shadow side with hatching, a lit side, grain or texture, specular slivers on metal.
// Steam, wind, sound and cracks use the game's dry-brush ink (card_kit.drybrush) instead of flat shapes or glows.
const CK = require('../card_kit');
const { f, smooth, poly, capsule, INK } = require('./kit');
const PT = require('./parts');

// the ink filters the dry brush uses (card_kit puts them in only for course cards)
function inkDefs(C) { if (C._inkDefs) return; C._inkDefs = 1; const d = CK.cardDefs(7, CK.COURSE.physical);
  for (const id of ['kRag', 'kWob', 'kRough']) { const m = d.match(new RegExp(`<filter id="${id}"[\\s\\S]*?</filter>`)); if (m) C.def(m[0]); } }
const dry = (C, pts, w, col, o = {}) => { inkDefs(C); C.raw(CK.drybrush(C.r, pts, w, col, o)); };
const steam = (C, b, h, col = '#e4e0d6', o = {}) => { inkDefs(C); C.raw(CK.inkSteam(C.r, b, h, col, o)); };
const billow = (C, c, w, h, col = '#d8d4c8', o = {}) => { inkDefs(C); C.raw(CK.billow(C.r, c, w, h, col, o)); };
const splat = (C, c, R, col, o = {}) => { inkDefs(C); C.raw(CK.splatter(C.r, c, R, col, o)); };

// local frame helper: draw fn in a frame at p rotated by a (degrees), scaled s
const at = (C, p, a, s, fn) => C.g(`translate(${f(p[0])},${f(p[1])}) rotate(${f(a)}) scale(${(+s).toFixed(4)})`, fn);
const deg = v => Math.atan2(v[1], v[0]) * 180 / Math.PI;

// ---- a forged sword, guard at the origin, blade along +x. heat: how much of the blade, from the tip, glows
function sword(C, guard, dir, { len = 300, w = 20, s = 1, heat = 0, heatFrom = 0, grip = 92 } = {}) {
  at(C, guard, deg(dir), s, C2 => {
    const L = len, bl = poly([[6, -w], [L * 0.8, -w * 0.82], [L, 0], [L * 0.8, w * 0.82], [6, w]]);
    // the blade: two bevels either side of a ridge; the far bevel in shadow, a lit strip along the near edge
    C2.cel(bl, PT.steelFill(C2), { w: 4.5, shadow: poly([[0, 1], [L, 0], [L * 0.8, w], [0, w + 2]]), light: poly([[8, -w + 2], [L * 0.78, -w * 0.8 + 2], [L * 0.86, -w * 0.5], [8, -w * 0.45]]), hatch: 0.18, tone: 0.12, rim: [0, 3] });
    if (heat) { const id = 'ht' + C2.id_(), x0 = L * (1 - heat) + heatFrom;
      C2.def(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f(x0 - L * 0.25)}" y1="0" x2="${f(L)}" y2="0"><stop offset="0" stop-color="#7a1c0c" stop-opacity="0"/><stop offset="0.3" stop-color="#9a2412" stop-opacity="0.75"/><stop offset="0.62" stop-color="#e0561a" stop-opacity="0.95"/><stop offset="0.86" stop-color="#ffa830"/><stop offset="1" stop-color="#ffd878"/></linearGradient>`);
      C2.raw(`<path d="${bl}" fill="url(#${id})"/>`);
      C2.line(`M${f(x0 + L * 0.1)},-1L${f(L * 0.9)},-1`, { w: 3, col: '#fff2c0', op: 0.85 });
      C2.cel(bl, 'none', { w: 4.5 }); }
    C2.line(`M12,0L${f(L * 0.84)},0`, { w: 2.2, col: INK, op: 0.6 }); C2.line(`M12,-2.5L${f(L * 0.8)},-2.5`, { w: 1.4, col: '#fffaf0', op: heat ? 0.5 : 0.7 });
    PT.spec(C2, [[20, -w + 4], [L * 0.3, -w * 0.94 + 3], [L * 0.55, -w * 0.88 + 3]], 3.2, 0.8);
    // hammer scale and pits near the guard
    for (let i = 0; i < 9; i++) C2.raw(`<circle cx="${f(16 + C.r() * L * 0.4)}" cy="${f((C.r() - 0.5) * w * 1.4)}" r="${f(0.8 + C.r() * 1.6)}" fill="${INK}" opacity="0.45"/>`);
    // guard: a forged bar, the ends drooping toward the blade, a boss at the middle
    const gd = smooth([[-8, -w * 3.2], [4, -w * 3.5], [10, -w * 1.2], [12, 0], [10, w * 1.2], [4, w * 3.5], [-8, w * 3.2], [-12, w * 1], [-14, 0], [-12, -w * 1]], true, 0.6);
    C2.cel(gd, '#5c544c', { w: 4.5, shadow: poly([[-20, 0], [20, 0], [20, w * 4], [-20, w * 4]]), light: poly([[-6, -w * 3.3], [6, -w * 3.4], [6, -w * 0.6], [-6, -w * 0.6]]), hatch: 0.25 });
    C2.raw(`<circle cx="-1" cy="0" r="${f(w * 0.5)}" fill="#7a7068" stroke="${INK}" stroke-width="3"/>`);
    // grip: leather bound in a crossed cord; pommel: a wheel
    const gp = capsule([-14, 0], [-14 - grip, 0], w * 0.62, w * 0.56);
    C2.cel(gp, '#4a2e1e', { w: 4, shadow: poly([[-14, 2], [-20 - grip, 2], [-20 - grip, w], [-14, w]]), hatch: 0.3 });
    for (let i = 0; i < 7; i++) { const x = -20 - i * grip / 7; C2.line(`M${f(x)},${f(-w * 0.6)}L${f(x - grip / 9)},${f(w * 0.6)}`, { w: 3, col: '#1e120a', op: 0.85 }); C2.line(`M${f(x - 2)},${f(-w * 0.55)}L${f(x - grip / 9 - 2)},${f(w * 0.5)}`, { w: 1.2, col: '#a87a52', op: 0.7 }); }
    const pc = [-24 - grip, 0];
    C2.cel(smooth([[pc[0] + 10, -w * 0.9], [pc[0] - 10, -w * 1.1], [pc[0] - 22, 0], [pc[0] - 10, w * 1.1], [pc[0] + 10, w * 0.9], [pc[0] + 6, 0]], true, 0.8), '#6a625a', { w: 4, shadow: poly([[pc[0] - 30, 2], [pc[0] + 20, 2], [pc[0] + 20, 40], [pc[0] - 30, 40]]), hatch: 0.25 });
    PT.spec(C2, [[pc[0] - 4, -w * 0.9], [pc[0] - 14, -w * 0.4]], 3, 0.8);
  });
}

// ---- a war hammer's iron head: a block with a striking face, a fluke behind, the eye for the haft. Local: haft on -y
function hammerHead(C2, { col = '#5e626a' } = {}) {
  const face = poly([[-70, -34], [70, -38], [78, -30], [78, 30], [70, 36], [-70, 32], [-78, 26], [-78, -28]]);
  C2.cel(face, col, { w: 5, shadow: poly([[-90, 6], [90, 4], [90, 50], [-90, 50]]), light: poly([[-70, -30], [70, -34], [70, -20], [-70, -18]]), hatch: 0.22, rim: [0, 3] });
  C2.cel(poly([[78, -30], [104, -24], [108, 0], [104, 24], [78, 30]]), '#4a4e56', { w: 4.5, shadow: poly([[76, 0], [120, 0], [120, 40], [76, 40]]), hatch: 0.3 });
  PT.spec(C2, [[-60, -28], [0, -31], [50, -32]], 3.5, 0.85);
  C2.cel(poly([[-14, 32], [14, 32], [12, 46], [-12, 46]]), '#3e424a', { w: 4 });   // the eye's collar
}
// iron fragments of a broken head: inked chips with a bright fresh fracture face on one side
function ironChip(C, p, a, s) { at(C, p, a, s, C2 => {
  const d = poly([[-30, -18], [18, -24], [34, -4], [20, 22], [-16, 26], [-36, 6]]);
  C2.cel(d, '#6e737a', { w: 4, shadow: poly([[-40, 4], [40, 0], [40, 30], [-40, 30]]), hatch: 0.25 });
  C2.cel(poly([[18, -24], [34, -4], [20, 22], [8, 4]]), '#b8bcc0', { w: 3, light: poly([[18, -24], [30, -6], [16, -2]]) });
  for (let i = 0; i < 4; i++) C2.raw(`<circle cx="${f(16 + C.r() * 14)}" cy="${f(-10 + C.r() * 24)}" r="${f(1 + C.r() * 1.5)}" fill="${INK}" opacity="0.6"/>`); }); }
// a wooden haft from a to b, grain and a shaded side; broken: a splintered end at b
function haft(C, a, b, { r = 13, col = '#7a5634', broken = false, bands = [] } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  at(C, a, deg([b[0] - a[0], b[1] - a[1]]), 1, C2 => {
    const end = broken ? [[L - 6, -r], [L + 10, -r * 0.6], [L + 2, -r * 0.1], [L + 22, r * 0.2], [L + 4, r * 0.7], [L, r]] : [[L, -r], [L + 4, 0], [L, r]];
    const d = poly([[0, -r], ...end, [0, r]]);
    C2.cel(d, col, { w: 4.5, shadow: poly([[0, r * 0.15], [L + 30, r * 0.15], [L + 30, r * 2], [0, r * 2]]), light: poly([[0, -r + 2], [L, -r + 2], [L, -r * 0.5], [0, -r * 0.5]]), hatch: 0.25 });
    for (let i = 0; i < 4; i++) { const y = (C.r() - 0.5) * r * 1.4, x0 = C.r() * L * 0.3; C2.line(`M${f(x0)},${f(y)}C${f(x0 + L * 0.3)},${f(y + 2)} ${f(x0 + L * 0.5)},${f(y - 2)} ${f(Math.min(L, x0 + L * 0.8))},${f(y + 1)}`, { w: 1.4, col: '#2a180c', op: 0.55 }); }
    if (broken) { C2.cel(poly([[L - 6, -r], [L + 10, -r * 0.6], [L + 2, -r * 0.1], [L + 22, r * 0.2], [L + 4, r * 0.7], [L - 4, r * 0.3]]), '#c8a070', { w: 3 }); for (const [y, l] of [[-r * 0.7, 26], [r * 0.1, 34], [r * 0.6, 18]]) C2.line(`M${f(L)},${f(y)}l${f(l)},${f(y * 0.3)}`, { w: 3, col: '#c8a070' }); }
    for (const t of bands) { const x = L * t; C2.cel(poly([[x - 9, -r - 3], [x + 9, -r - 3], [x + 9, r + 3], [x - 9, r + 3]]), '#4a4c52', { w: 3.5, shadow: poly([[x - 12, 2], [x + 12, 2], [x + 12, r + 6], [x - 12, r + 6]]) }); C2.raw(`<circle cx="${f(x)}" cy="${f(-r * 0.3)}" r="2.4" fill="#c8ccd0"/>`); }
  });
}

// ---- an arrow stuck in wood: head buried at p, the shaft and its fletching out along dir
function arrow(C, p, dir, L = 180, { s = 1, fl = '#d8cfc0', band = '#8a2a1a' } = {}) {
  const l = Math.hypot(dir[0], dir[1]), u = [dir[0] / l, dir[1] / l];
  at(C, p, deg(u), s, C2 => {
    // splinters thrown up round the hole
    for (const [a, k] of [[-150, 18], [150, 16], [-110, 12], [120, 12]]) { const r = a * Math.PI / 180; C2.cel(poly([[0, -2], [Math.cos(r) * k, Math.sin(r) * k], [4, 3]]), '#c8a070', { w: 2.5, tone: 0 }); }
    C2.raw(`<ellipse cx="0" cy="0" rx="5" ry="9" fill="${INK}"/>`);
    // shaft
    C2.cel(poly([[0, -4.5], [L, -4], [L, 4], [0, 4.5]]), '#b08a5a', { w: 3.5, shadow: poly([[0, 1], [L, 1], [L, 6], [0, 6]]), hatch: 0, tone: 0.15, rough: false });
    C2.line(`M4,-2.4L${f(L - 4)},-2.4`, { w: 1.2, col: '#f0dcb0', op: 0.7 });
    // binding below the fletching, and the fletching: three cut feathers, the near one and the two set either side
    const fx = L - 62;
    for (const [sg, op, col] of [[-1, 1, fl], [1, 1, fl], [0, 0.9, '#a89c8a']]) { const y0 = sg * 4, y1 = sg ? sg * 17 : -12;
      const d = smooth([[fx, y0], [fx + 18, y0 + (y1 - y0) * 0.6], [fx + 46, y1], [fx + 60, y1 * 0.95], [fx + 58, y0]], true, 0.4);
      C2.cel(d, col, { w: 2.8, op, shadow: sg > 0 ? d : undefined, sh: 'rgba(20,8,4,0.25)', hatch: 0, tone: 0.1, rough: false });
      for (let k = 0; k < 5; k++) { const x = fx + 14 + k * 9; C2.line(`M${f(x)},${f(y0)}L${f(x + 8)},${f(y0 + (y1 - y0) * 0.92)}`, { w: 1, col: INK, op: 0.45 }); }
      C2.line(`M${f(fx + 40)},${f(y0 + (y1 - y0) * 0.2)}L${f(fx + 46)},${f(y1 * 0.95)}`, { w: 3.5, col: band, op: 0.85 }); }
    C2.cel(poly([[fx - 14, -5.5], [fx - 2, -5.5], [fx - 2, 5.5], [fx - 14, 5.5]]), '#6a2a1a', { w: 2.5, tone: 0, rough: false });
    C2.cel(poly([[L, -5], [L + 8, -5], [L + 8, -1.5], [L + 4, 0], [L + 8, 1.5], [L + 8, 5], [L, 5]]), '#3a2a1e', { w: 2.5, tone: 0, rough: false });   // nock
  });
}
// a spent arrow lying on the floor, snapped: the fletched end and the head end apart
function brokenArrow(C, p, a, s = 1) { at(C, p, a, s, C2 => {
  C2.cel(poly([[-90, -4], [-6, -4], [2, -1], [-4, 1], [4, 4], [-90, 4]]), '#b08a5a', { w: 3, tone: 0, rough: false, shadow: poly([[-100, 1], [10, 1], [10, 6], [-100, 6]]), hatch: 0 });
  for (const sg of [-1, 1]) C2.cel(smooth([[-90, sg * 3], [-70, sg * 12], [-44, sg * 14], [-40, sg * 3]], true, 0.4), '#d8cfc0', { w: 2.5, tone: 0, rough: false });
  C2.cel(poly([[22, -4], [90, -4], [90, 4], [22, 4], [14, 0]]), '#b08a5a', { w: 3, tone: 0, rough: false });
  C2.cel(poly([[90, -9], [116, 0], [90, 9], [94, 0]]), PT.steelFill(C2), { w: 3, tone: 0, rough: false }); }); }

// ---- a cork stopper lying on its side
function cork(C, p, a, s = 1) { at(C, p, a, s, C2 => {
  const body = poly([[-40, -26], [36, -32], [36, 32], [-40, 26]]);
  C2.cel(body, '#a8804e', { w: 4.5, shadow: poly([[-50, 6], [50, 6], [50, 40], [-50, 40]]), light: poly([[-38, -24], [34, -30], [34, -18], [-38, -14]]), hatch: 0.3 });
  C2.cel(`M36,-32A12,32 0 0,1 36,32A12,32 0 0,1 36,-32Z`, '#c49a62', { w: 4.5, tone: 0.1 });
  for (let i = 0; i < 16; i++) C2.raw(`<circle cx="${f(-34 + C.r() * 66)}" cy="${f(-22 + C.r() * 44)}" r="${f(1 + C.r() * 2)}" fill="#4a2e16" opacity="0.7"/>`);
  for (let i = 0; i < 5; i++) C2.raw(`<circle cx="${f(34 + (C.r() - 0.3) * 10)}" cy="${f(-20 + C.r() * 40)}" r="${f(1 + C.r() * 1.5)}" fill="#4a2e16" opacity="0.7"/>`);
  C2.line('M30,-30A12,30 0 0,1 30,28', { w: 6, col: '#3a2a3a', op: 0.5 }); }); }   // the stain where it sat in the neck

// ---- a moth: two pairs of dusty wings, the body inked
function moth(C, p, a, s = 1, col = '#d8ccb0') { at(C, p, a, s, C2 => {
  for (const sg of [-1, 1]) { C2.cel(smooth([[0, 0], [sg * 10, -18], [sg * 30, -20], [sg * 34, -6], [sg * 12, 4]], true, 0.6), col, { w: 2.5, tone: 0.2, rough: false });
    C2.cel(smooth([[0, 2], [sg * 20, 6], [sg * 22, 18], [sg * 8, 16]], true, 0.6), PTmix(col), { w: 2.5, tone: 0.1, rough: false });
    C2.raw(`<circle cx="${sg * 20}" cy="-10" r="3" fill="${INK}" opacity="0.6"/>`); }
  C2.cel(capsule([0, -10], [0, 16], 4, 3), '#4a3a2a', { w: 2, tone: 0, rough: false }); }); }
const PTmix = c => '#b8a888';

// ---- a crack in a stone floor, seen low: dry-brush ink running out from p, broken chips lifted at the start
function crack(C, p, dir, L, { w = 7 } = {}) { let q = p; const pts = [p]; for (let i = 0; i < 5; i++) { q = [q[0] + dir[0] * L / 5 + (C.r() - 0.5) * 18, q[1] + dir[1] * L / 5 + (C.r() - 0.5) * 6]; pts.push(q); }
  dry(C, pts, w, INK, { dry: 0.9, op: 0.85, bodyLen: 0.6, bristles: 4, profile: t => 1 - t * 0.8 });
  const m = pts[2]; dry(C, [m, [m[0] + dir[1] * 30 + dir[0] * 20, m[1] - 10]], w * 0.6, INK, { dry: 1, op: 0.7, body: false, bristles: 3 }); }
function chip(C, p, a, s = 1, col = '#7a7468') { at(C, p, a, s, C2 => C2.cel(poly([[-14, -8], [10, -12], [16, 4], [-4, 10], [-16, 4]]), col, { w: 3, shadow: poly([[-20, 2], [20, 2], [20, 14], [-20, 14]]), hatch: 0.3 })); }

// ---- steam or vapour as painted puffs: rising clusters of soft rounded lobes, lit on top and shaded under, thinning and
// drifting as they climb, with a few inked curls on their edges (the woodcut steam curl)
// a big bank of smoke is held back over foes (they are solid); small puffs of steam off a foe are left as drawn
function puffs(C, b, H, o = {}) { return H < 170 ? puffs0(C, b, H, o) : require('./hy').keep(C, () => puffs0(C, b, H, o), 0.3); }
function puffs0(C, b, H, { col = '#ece8de', shade = '#8e8a80', drift = 0.25, n = 7, w = 70, op = 0.85, curls = 0 } = {}) {
  const pts = []; for (let i = 0; i < n; i++) { const t = i / (n - 1); pts.push([b[0] + drift * H * t + Math.sin(t * 5 + C.r()) * w * 0.35 * t, b[1] - H * t]); }
  pts.forEach((q, i) => { const t = i / (n - 1), R = w * (0.45 + t * 0.8), a = op * (1 - t * 0.8);
    for (let k = 0; k < 3; k++) { const c = [q[0] + (C.r() - 0.5) * R, q[1] + (C.r() - 0.5) * R * 0.5], rr = R * (0.5 + C.r() * 0.4);
      const d = CK.pathD(CK.blob(C.r, c, rr, 12, 0.3, 0.8), true);
      C.raw(`<path d="${d}" fill="${shade}" opacity="${f(a * 0.45)}" transform="translate(4,${f(rr * 0.22)})" filter="url(#soft)"/><path d="${d}" fill="${col}" opacity="${f(a)}" filter="url(#soft)"/>`); } });
  for (let i = 0; i < curls; i++) { const q = pts[1 + Math.floor(C.r() * (n - 2))], R = w * 0.6, c = [q[0] + (C.r() - 0.5) * R, q[1] - C.r() * R * 0.3];
    C.raw(`<path d="M${f(c[0] - R * 0.4)},${f(c[1] + R * 0.1)}q${f(R * 0.2)},${f(-R * 0.5)} ${f(R * 0.5)},${f(-R * 0.2)}q${f(R * 0.15)},${f(R * 0.12)} ${f(-R * 0.05)},${f(R * 0.2)}" stroke="#5a564e" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.55"/>`); }
}
// ---- a painted cut-out from the object library used as a prop: image point ip lands on card point cp, turned a degrees
// and scaled s (flip mirrors it first). The image is put in the defs once per card and used by reference.
const OBJ = '/home/claude/ostium/build/emblem2/_objcut/';
function pin(C, id, ip, cp, a = 0, s = 1, { flip = false, filter, clip, op = 1 } = {}) {
  C._pins = C._pins || {}; const ref = 'pin_' + id;
  if (!C._pins[id]) { C._pins[id] = 1; const fs = require('fs'), b = fs.readFileSync(OBJ + id + '.png'), w = b.readUInt32BE(16), h = b.readUInt32BE(20);
    C.def(`<image id="${ref}" href="data:image/png;base64,${b.toString('base64')}" x="0" y="0" width="${w}" height="${h}"/>`); }
  const f4 = v => (+v).toFixed(4);   // scales need more than f()'s one decimal: 0.234 drawn as 0.2 put tips 25% off
  C.raw(`<g${clip ? ` clip-path="url(#${clip})"` : ''}${op < 1 ? ` opacity="${op}"` : ''}><g transform="translate(${f(cp[0])},${f(cp[1])}) rotate(${f(a)}) scale(${f4(flip ? -s : s)},${f4(s)}) translate(${f(-ip[0])},${f(-ip[1])})"${filter ? ` filter="${filter}"` : ''}><use href="#${ref}"/></g></g>`);
}
// where image point q lands under the same placement
function pinAt(ip, cp, a, s, q, flip = false) { const r = a * Math.PI / 180, x = (q[0] - ip[0]) * (flip ? -s : s), y = (q[1] - ip[1]) * s; return [cp[0] + x * Math.cos(r) - y * Math.sin(r), cp[1] + x * Math.sin(r) + y * Math.cos(r)]; }
// draw in a pinned image's own pixel frame (for cuts, cracks and marks that must sit on the painting)
function inImg(C, ip, cp, a, s, fn, flip = false) { const f4 = v => (+v).toFixed(4); C.g(`translate(${f(cp[0])},${f(cp[1])}) rotate(${f(a)}) scale(${f4(flip ? -s : s)},${f4(s)}) translate(${f(-ip[0])},${f(-ip[1])})`, fn); }
// ---- a liquid thrown or poured: one continuous sheet along pts (catmull), width running w0 at the source to w1 at the
// end, inked edge, a lit core, beads shed off its edges and a crown of splash where it lands at the last point
function liquid(C, pts, w0, w1, { body = '#c8ceb4', core = '#f2f4e6', shade = '#8a9278', splash = true, dir } = {}) {
  inkDefs(C); const Pp = CK.catmull(pts, 12), N = CK.normals(Pp), A = [], B = [], Ci = [];
  Pp.forEach((q, i) => { const t = i / (Pp.length - 1), w = (w0 + (w1 - w0) * t) * (0.9 + 0.2 * Math.sin(t * 9 + 1)); A.push([q[0] + N[i][0] * w / 2, q[1] + N[i][1] * w / 2]); B.push([q[0] - N[i][0] * w / 2, q[1] - N[i][1] * w / 2]); Ci.push([q[0] - N[i][0] * w * 0.12, q[1] - N[i][1] * w * 0.12]); });
  const d = CK.pathD([...A, ...B.slice().reverse()], true);
  C.raw(`<path d="${d}" fill="${body}"/><path d="${CK.pathD([...Pp.map((q, i) => [q[0] + N[i][0] * 3, q[1] + N[i][1] * 3]), ...B.slice().reverse()], true)}" fill="${shade}" opacity="0.5"/>`);
  C.cel(d, 'none', { w: 4, tone: 0 });
  dry(C, Ci, Math.max(4, w0 * 0.14), core, { dry: 0.5, body: false, op: 0.8, bristles: 3 });
  for (let i = 2; i < Pp.length - 2; i += 2) { const t = i / (Pp.length - 1), sg = C.r() < 0.5 ? -1 : 1, e = sg > 0 ? A[i] : B[i], q = [e[0] + N[i][0] * sg * (8 + C.r() * 20), e[1] + N[i][1] * sg * (8 + C.r() * 20) + C.r() * 10], r = 3 + C.r() * 5 * (1 - t * 0.5);
    C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(r)}" fill="${body}" stroke="${INK}" stroke-width="2"/><circle cx="${f(q[0] - r * 0.3)}" cy="${f(q[1] - r * 0.3)}" r="${f(r * 0.35)}" fill="${core}"/>`); }
  if (splash) { const e = Pp[Pp.length - 1], u = dir || (() => { const a = Pp[Pp.length - 2]; const l = Math.hypot(e[0] - a[0], e[1] - a[1]); return [(e[0] - a[0]) / l, (e[1] - a[1]) / l]; })();
    for (let k = 0; k < 9; k++) { const a = Math.atan2(-u[1], -u[0]) + (k / 8 - 0.5) * 2.6, L = w1 * (0.6 + C.r() * 0.9), q = [e[0] + Math.cos(a) * L, e[1] + Math.sin(a) * L], m = [e[0] + Math.cos(a) * L * 0.5, e[1] + Math.sin(a) * L * 0.5];
      C.cel(CK.pathD([[e[0] + Math.cos(a + 1.57) * 6, e[1] + Math.sin(a + 1.57) * 6], m, q, [m[0] + Math.cos(a - 1.57) * 4, m[1] + Math.sin(a - 1.57) * 4], [e[0] - Math.cos(a + 1.57) * 6, e[1] - Math.sin(a + 1.57) * 6]], true), body, { w: 2.5, tone: 0, rough: false });
      C.raw(`<circle cx="${f(q[0] + Math.cos(a) * 8)}" cy="${f(q[1] + Math.sin(a) * 8)}" r="${f(3 + C.r() * 3)}" fill="${body}" stroke="${INK}" stroke-width="2"/>`); } }
  return Pp;
}
// where a point of a library object's own image lands on the card when drawn as K.obj(C, id, { at, h, rot, flip })
function objPt(id, at, h, rot, q, flip = false) { const M = require('/home/claude/ostium/build/emblem2/_objcut/meta.json')[id], s = h / M.h, r = rot * Math.PI / 180;
  const x = (q[0] - M.w / 2) * s * (flip ? -1 : 1), y = (q[1] - M.h / 2) * s; return [at[0] + x * Math.cos(r) - y * Math.sin(r), at[1] + x * Math.sin(r) + y * Math.cos(r)]; }
// the same, by fraction of the image (0..1 across, 0..1 down)
function objFr(id, at, h, rot, fr, flip = false) { const M = require('/home/claude/ostium/build/emblem2/_objcut/meta.json')[id]; return objPt(id, at, h, rot, [fr[0] * M.w, fr[1] * M.h], flip); }
// a soft contact shadow on the floor under something standing at x
function ground(C, x, w, y = 598, op = 0.45) { C.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w)}" ry="${f(Math.max(14, w * 0.09))}" fill="#000" opacity="${op}" filter="url(#soft2)"/>`); }
// snow lying on the floor: a low drift with a lit top and a cold shadow along its foot
function drift(C, x0, x1, y = 596, hgt = 26) { require('./surf').bank(C, x0 - 60, x1 + 60, y - 4, hgt); }   // a heaped bank of snow (was a slab with a rectangle of shade)
// a peg in a wall: a wooden peg end-on, for hanging things
function peg(C, p, s = 1) { at(C, p, 0, s, C2 => { C2.cel(capsule([0, 0], [26, 8], 9, 8), '#6a4a2c', { w: 3.5, tone: 0.2 }); C2.raw(`<ellipse cx="0" cy="0" rx="9" ry="9" fill="#8a6440" stroke="${INK}" stroke-width="3"/>`); }); }
// an arm coming in from off the frame: plate from the frame edge (sh) through the elbow to the wrist
function plateArmIn(C, sh, el, wr, r = 30) { PT.plateArm(C, sh, el, wr, { r, pauldron: false }); }
// rime: a crust of pale broken dry-brush along pts, with specks (card_kit.inkRime)
function rime(C, pts, w = 14) { inkDefs(C);
  // a crust of frost crystals, not hairs: a pale translucent band whose outer edge breaks into small crystal facets,
  // a bright lit lip along it and a thin cold shadow under it, over a faint dry-brush bloom
  const r = C.r, q = CK.catmull(pts, 6); if (q.length < 2) return;
  const N = q.map((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(d[0], d[1]) || 1; return [d[1] / L, -d[0] / L]; });
  const up = N.reduce((t, n) => t + n[1], 0) > 0 ? -1 : 1;   // the crust grows on the upper side of the line
  const top = [], bot = [];
  q.forEach((p, i) => { const n = [N[i][0] * up, N[i][1] * up], end = Math.min(i, q.length - 1 - i), taper = Math.min(1, 0.35 + end * 0.22);
    const h = w * taper * (0.5 + 0.5 * r());
    top.push([p[0] + n[0] * h, p[1] + n[1] * h]); bot.push([p[0] - n[0] * w * 0.22 * taper * (0.6 + 0.6 * r()), p[1] - n[1] * w * 0.22 * taper * (0.6 + 0.6 * r())]); });
  const sm = a => CK.catmull(a.filter((_, i) => i % 3 === 0 || i === a.length - 1), 3);
  top.splice(0, top.length, ...sm(top)); bot.splice(0, bot.length, ...sm(bot));
  const band = top.concat(bot.slice().reverse());
  const D = pp => 'M' + pp.map(p => f(p[0]) + ',' + f(p[1])).join('L');
  C.raw(CK.drybrush(r, pts, w * 1.1, '#dfe8ec', { dry: 1, op: 0.35, body: false, bristles: 5 }));
  C.raw(`<path d="${D(bot)}" fill="none" stroke="#5d6f7c" stroke-width="${f(w * 0.22)}" stroke-linecap="round" opacity="0.35"/>`);
  C.raw(`<path d="${D(band)}Z" fill="#dde8ee" fill-opacity="0.88" stroke="#7d95a4" stroke-width="1.3" stroke-linejoin="miter"/>`);
  C.raw(`<path d="${D(band)}Z" fill="#b9ccd8" fill-opacity="0.45" transform="translate(0,${f(w * 0.12)})" clip-path="none" opacity="0.6"/>`);
  C.raw(`<path d="${D(top)}" transform="translate(0,${f(w * 0.12)})" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/>`);
  for (let i = 2; i < top.length - 2; i += 5 + Math.floor(r() * 4)) { const p = top[i]; C.raw(`<path d="M${f(p[0] - 2.2)},${f(p[1])}L${f(p[0])},${f(p[1] - 2.2)}L${f(p[0] + 2.2)},${f(p[1])}L${f(p[0])},${f(p[1] + 2.2)}Z" fill="#ffffff" opacity="0.85"/>`); }
}
// a foe crusted with frost: rime along the crown of its hood and over its shoulder
function frostFoe(C, F, w = 12) { require('./surf').snowFoe(C, F, w / 12); }   // snow lying on the hood itself, clipped to the foe's own outline (was a crust laid along guessed outline points)
// snow falling: soft round flakes, a few near and large, most small, drifting on a slant
function snow(C, n = 40, slant = -0.3, box = [0, 0, 1120, 600]) { for (let i = 0; i < n; i++) { const x = box[0] + C.r() * (box[2] - box[0]), y = box[1] + C.r() * (box[3] - box[1]), r = C.r() < 0.15 ? 4 + C.r() * 3 : 1.5 + C.r() * 2;
  C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#eef4f6" opacity="${f(0.5 + C.r() * 0.4)}"${r > 4 ? ' filter="url(#soft)"' : ''}/>`); } }
// an icicle in flight, point first along d, with the streak of its flight behind it
function icicle(C, p, d, L = 70) { inkDefs(C); const l = Math.hypot(d[0], d[1]), u = [d[0] / l, d[1] / l];
  dry(C, [[p[0] - u[0] * L * 2.4, p[1] - u[1] * L * 2.4], [p[0] - u[0] * L * 0.6, p[1] - u[1] * L * 0.6]], 6, '#dfeaf0', { dry: 1, body: false, op: 0.55, bristles: 4 });
  at(C, p, deg(u), 1, C2 => C2.cel(poly([[-L * 0.55, -7], [-L * 0.1, -9], [L, 0], [-L * 0.1, 9], [-L * 0.55, 6]]), '#cfe4ee', { w: 3, light: poly([[-L * 0.5, -6], [L * 0.9, -1], [-L * 0.1, -3]]), li: 'rgba(255,255,255,0.7)', tone: 0.1 })); }
// a cleaver left bitten into wood: blade buried at p along dir, its haft standing out; steel with a lit edge, wood grip
function cleaver(C, p, ang, s = 1) { at(C, p, ang, s, C2 => {
  C2.cel(poly([[-10, -34], [70, -30], [76, 26], [-10, 30]]), PT.steelFill(C2), { w: 4, shadow: poly([[-20, 6], [90, 6], [90, 40], [-20, 40]]), hatch: 0.2, light: poly([[-8, -32], [68, -28], [68, -20], [-8, -24]]) });
  C2.cel(capsule([74, -2], [190, -10], 10, 9), '#5a3a22', { w: 4, shadow: capsule([74, 4], [190, -4], 8, 7), hatch: 0.3 });
  C2.raw(`<circle cx="60" cy="-2" r="4" fill="#c8ccd0" stroke="${INK}" stroke-width="2"/>`);
  for (const [x, y, a] of [[-12, -30, 200], [-12, 26, 160], [-14, -2, 180]]) C2.cel(poly([[x, y], [x + Math.cos(a * Math.PI / 180) * 22, y + Math.sin(a * Math.PI / 180) * 22 - 4], [x, y + 6]]), '#c8a070', { w: 2, tone: 0, rough: false }); });
  const r = ang * Math.PI / 180, g = [Math.cos(r), Math.sin(r)]; require('./hy').regrip(C, [p[0] + g[0] * 156 * s, p[1] + g[1] * 156 * s], [-g[0], -g[1]]); }
// an iron spike standing out of a surface at p, pointing along ang
function spike(C, p, ang, L = 40, s = 1) { at(C, p, ang, s, C2 => C2.cel(poly([[0, -9], [L, 0], [0, 9]]), PT.steelFill(C2), { w: 3, light: poly([[0, -8], [L, 0], [0, -3]]), tone: 0, rough: false })); }
// icicles hanging under a line of points: single icicles at uneven gaps, lengths varying a lot (a few long spears, many
// short nubs), each wavy-edged with drip bulges, clear: a pale body you can half see through, a darker cold core and a
// white catch-light down one side
function icicles(C, pts, L = 60) { const Pp = CK.catmull(pts, 6);
  // walk the edge by distance: an icicle every 14..44 px, so density does not depend on how many points the edge has
  let acc = 0, next = 6 + C.r() * 20, i = 0;
  for (let j = 1; j < Pp.length; j++) { acc += Math.hypot(Pp[j][0] - Pp[j - 1][0], Pp[j][1] - Pp[j - 1][1]); if (acc < next) continue; next = acc + 14 + C.r() * 30; i++;
    const q = Pp[j], k = C.r(), l = L * (k < 0.25 ? 1 + C.r() * 0.7 : 0.15 + C.r() * 0.55), w = 3 + l * 0.09 + C.r() * 2;
    const A = [], B = []; for (let m = 0; m <= 10; m++) { const t = m / 10, ww = w * Math.pow(1 - t, 0.7) * (1 + 0.22 * Math.sin(t * 13 + i)), y = q[1] - 2 + l * t, x = q[0] + Math.sin(t * 2 + i) * l * 0.03; A.push([x - ww, y]); B.push([x + ww, y]); }
    const d = CK.pathD([...A, ...B.reverse()], true);
    C.raw(`<path d="${d}" fill="#cfe4ee" fill-opacity="0.7" stroke="#1a2630" stroke-width="1.6"/><path d="M${f(q[0])},${f(q[1])}L${f(q[0] + Math.sin(2 + i) * l * 0.03)},${f(q[1] + l * 0.8)}" stroke="#7a9aac" stroke-width="${f(w * 0.5)}" opacity="0.5"/><path d="M${f(q[0] - w * 0.5)},${f(q[1] + 2)}L${f(q[0] - w * 0.2)},${f(q[1] + l * 0.6)}" stroke="#ffffff" stroke-width="1.4" opacity="0.85"/>`);
    if (l > L * 0.9 && C.r() < 0.6) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1] + l + 5)}" r="2.2" fill="#e8f4f8" stroke="#1a2630" stroke-width="1"/>`); } }
// pin a library object so its image point gI lands on card point g and its point eI lies along angle ang (deg) from g,
// L pixels away: for things held in a fist (gI the grip) or pressed to a point
function pinAlong(C, id, gI, eI, g, ang, L, o = {}) { const v = [eI[0] - gI[0], eI[1] - gI[1]], li = Math.hypot(v[0], v[1]), a = ang - Math.atan2(v[1], v[0]) * 180 / Math.PI, s = L / li;
  pin(C, id, gI, g, a, s, Object.assign({ filter: 'url(#fig)' }, o)); return { a, s, at: q => pinAt(gI, g, a, s, q) }; }
// the bulwark, posed and lit like the objects; returns the probe (R.J, R.most, R.tip) after drawing
function bulwark(C, pose, at, scale, o = {}) { const hy = require('./hy'), K = require('./r2kit'); const R = hy.heroProbe(C, 'bulwark', pose, Object.assign({ at, scale, hand: 'hand_n' }, o)); R.put = () => K.lit(C, () => R.draw()); return R; }
// ---- the silhouette of a library object, so effects sit ON it: its top, bottom, left or right edge as card points,
// over a fraction [a, b] of that edge (top/bottom run left to right, left/right run top to bottom), nudged in by inset px
const EDGES = require('/home/claude/cardart_cm/edges.json');
function edge(id, at, h, rot, side, a = 0, b = 1, { flip = false, inset = 3, keep, dy = 0 } = {}) { const E = EDGES[id], L0 = E[side], L = keep ? L0.filter(q => keep(q[0] / E.w, q[1] / E.h)) : L0, n = L.length, i0 = Math.round(a * (n - 1)), i1 = Math.round(b * (n - 1));
  const c = [E.w / 2, E.h / 2]; return L.slice(i0, i1 + 1).map(q => { const d = [c[0] - q[0], c[1] - q[1]], l = Math.hypot(d[0], d[1]) || 1; return objPt(id, at, h, rot, [q[0] + d[0] / l * inset / (h / E.h), q[1] + d[1] / l * inset / (h / E.h) + dy * E.h], flip); }); }
// spikes standing out of an object's outline, each pointing straight out from the outline where it stands (the outward
// normal), with a weld or rivet at its root; side and range as edge(); every k-th outline point
function spikesOn(C, id, at, h, rot, side, a, b, { k = 3, L = 40, root = true, o = {} } = {}) { const pts = edge(id, at, h, rot, side, a, b, Object.assign({ inset: 2 }, o)), c = objFr(id, at, h, rot, [0.5, 0.5]);
  for (let i = 1; i < pts.length - 1; i += k) { const t = [pts[i + 1][0] - pts[i - 1][0], pts[i + 1][1] - pts[i - 1][1]]; let n = [-t[1], t[0]]; const l = Math.hypot(n[0], n[1]) || 1; n = [n[0] / l, n[1] / l]; if (n[0] * (pts[i][0] - c[0]) + n[1] * (pts[i][1] - c[1]) < 0) n = [-n[0], -n[1]];
    spike(C, pts[i], deg(n), L * (0.85 + C.r() * 0.3)); if (root) C.raw(`<ellipse cx="${f(pts[i][0])}" cy="${f(pts[i][1])}" rx="7" ry="6" fill="#4a4c52" stroke="${INK}" stroke-width="2"/>`); } return pts; }
// rime crusted along one edge of an object, following its real outline
function rimeOn(C, id, at, h, rot, side, a, b, w = 12, o = {}) { const pts = edge(id, at, h, rot, side, a, b, o); if (pts.length > 1) rime(C, pts, w); }
// icicles hanging from the real underside of an object over [a, b] of its width
function iciclesUnder(C, id, at, h, rot, a, b, L = 60, o = {}) { const pts = edge(id, at, h, rot, 'bottom', a, b, Object.assign({ inset: 4 }, o)); if (pts.length > 1) icicles(C, pts, L); }
// ---- blood: wet and heavy, never a flat dot. A ragged pool with a dark rim, a lighter wet middle and a hard catch-light;
// runs of it go down from its lower edge with a bead at each end; a few flecks thrown round it
function blood(C, p, r = 14, { runs = 1, run = 40, fleck = 4 } = {}) { inkDefs(C);
  const body = CK.pathD(CK.blob(C.r, p, r, 12, 0.55, 0.8), true), mid = CK.pathD(CK.blob(C.r, [p[0] - r * 0.15, p[1] - r * 0.15], r * 0.6, 10, 0.4, 0.8), true);
  for (let k = 0; k < runs; k++) { const x = p[0] + (C.r() - 0.5) * r, y = p[1] + r * 0.5, L = run * (0.5 + C.r()), w = r * (0.22 + C.r() * 0.15);
    C.raw(`<path d="M${f(x - w)},${f(y)}C${f(x - w * 0.8)},${f(y + L * 0.5)} ${f(x - w * 0.5)},${f(y + L * 0.8)} ${f(x - w * 0.9)},${f(y + L)}A${f(w * 1.1)},${f(w * 1.1)} 0 1,0 ${f(x + w * 0.9)},${f(y + L)}C${f(x + w * 0.5)},${f(y + L * 0.8)} ${f(x + w * 0.8)},${f(y + L * 0.5)} ${f(x + w)},${f(y)}Z" fill="#5e0804" stroke="#240302" stroke-width="1.5"/><path d="M${f(x - w * 0.3)},${f(y + 2)}L${f(x - w * 0.4)},${f(y + L * 0.8)}" stroke="#a82416" stroke-width="${f(w * 0.5)}" opacity="0.8"/><circle cx="${f(x - w * 0.4)}" cy="${f(y + L - w * 0.2)}" r="${f(w * 0.35)}" fill="#f4d8d0" opacity="0.8"/>`); }
  C.raw(`<path d="${body}" fill="#5e0804" stroke="#240302" stroke-width="1.8"/><path d="${mid}" fill="#8e140c" opacity="0.9"/><ellipse cx="${f(p[0] - r * 0.35)}" cy="${f(p[1] - r * 0.35)}" rx="${f(r * 0.22)}" ry="${f(r * 0.12)}" transform="rotate(-30 ${f(p[0] - r * 0.35)} ${f(p[1] - r * 0.35)})" fill="#f8e0d8" opacity="0.85"/>`);
  for (let i = 0; i < fleck; i++) { const a = C.r() * 6.28, d = r * (1.3 + C.r() * 1.2), q = [p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d * 0.8], rr = 1.2 + C.r() * 2.4; C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(rr)}" fill="#6a0a06" stroke="#240302" stroke-width="0.8"/>`); } }
// a falling drop of blood: a teardrop with its catch-light
function bloodDrop(C, p, r = 6) { C.raw(`<path d="M${f(p[0])},${f(p[1] - r * 2.4)}C${f(p[0] + r * 0.4)},${f(p[1] - r)} ${f(p[0] + r)},${f(p[1] - r * 0.3)} ${f(p[0] + r)},${f(p[1] + r * 0.2)}A${f(r)},${f(r)} 0 1,1 ${f(p[0] - r)},${f(p[1] + r * 0.2)}C${f(p[0] - r)},${f(p[1] - r * 0.3)} ${f(p[0] - r * 0.4)},${f(p[1] - r)} ${f(p[0])},${f(p[1] - r * 2.4)}Z" fill="#6a0a06" stroke="#240302" stroke-width="1.4"/><circle cx="${f(p[0] - r * 0.35)}" cy="${f(p[1])}" r="${f(r * 0.3)}" fill="#f4d8d0" opacity="0.8"/>`); }
// ---- a bramble cane along pts: a woody stem (shaded, inked), hooked thorns down both sides, now and then a leaf with its
// vein, and a few berries; w is the stem's thickness. Canes can be woven over and under other things by drawing them in parts.
function bramble(C, pts, w = 8, { leaves = 0.25, berries = 0.12, thorn = 1 } = {}) { const Pp = CK.catmull(pts, 8), N = CK.normals(Pp);
  const A = Pp.map((q, i) => [q[0] + N[i][0] * w / 2, q[1] + N[i][1] * w / 2]), B = Pp.map((q, i) => [q[0] - N[i][0] * w / 2, q[1] - N[i][1] * w / 2]);
  C.cel(CK.pathD([...A, ...B.slice().reverse()], true), '#5a3a22', { w: 3, shadow: CK.pathD([...Pp, ...B.slice().reverse()], true), hatch: 0.2, tone: 0.1, rough: false });
  C.raw(`<path d="${CK.pathD(A.map((q, i) => [q[0] - N[i][0] * w * 0.25, q[1] - N[i][1] * w * 0.25]), false)}" stroke="#a87a50" stroke-width="${f(Math.max(1, w * 0.18))}" fill="none" opacity="0.8"/>`);
  for (let i = 2; i < Pp.length - 1; i += 3) { const sg = i % 2 ? 1 : -1, base = sg > 0 ? A[i] : B[i], t = [Pp[i + 1][0] - Pp[i - 1][0], Pp[i + 1][1] - Pp[i - 1][1]], tl = Math.hypot(t[0], t[1]) || 1, u = [t[0] / tl, t[1] / tl], n = [N[i][0] * sg, N[i][1] * sg], L = w * 1.3 * thorn;
    const tip = [base[0] + n[0] * L - u[0] * L * 0.5, base[1] + n[1] * L - u[1] * L * 0.5];
    C.raw(`<path d="M${f(base[0] + u[0] * w * 0.4)},${f(base[1] + u[1] * w * 0.4)}Q${f(base[0] + n[0] * L * 0.5)},${f(base[1] + n[1] * L * 0.5)} ${f(tip[0])},${f(tip[1])}L${f(base[0] - u[0] * w * 0.5)},${f(base[1] - u[1] * w * 0.5)}Z" fill="#c8a880" stroke="${INK}" stroke-width="1.4"/>`);
    if (C.r() < leaves) { const lp = [base[0] + n[0] * w, base[1] + n[1] * w], a = Math.atan2(n[1], n[0]) * 180 / Math.PI + (C.r() - 0.5) * 50, ls = 0.7 + C.r() * 0.5;
      at(C, lp, a, ls, C2 => { C2.cel('M0,0C10,-14 34,-14 46,0C34,14 10,14 0,0Z', C.r() < 0.5 ? '#4a6a34' : '#5a7a3a', { w: 2.4, shadow: 'M0,0L46,0C34,14 10,14 0,0Z', hatch: 0.15, rough: false }); C2.line('M2,0L42,0', { w: 1.2, col: '#2a3a1a', op: 0.8 }); for (const x of [12, 22, 32]) C2.line(`M${x},0L${x + 6},-7M${x},0L${x + 6},7`, { w: 0.9, col: '#2a3a1a', op: 0.6 }); }); }
    if (C.r() < berries) { const bp = [base[0] - n[0] * w * 1.6, base[1] - n[1] * w * 1.6]; for (const [dx, dy] of [[0, 0], [9, 4], [3, 10], [-7, 7]]) C.raw(`<circle cx="${f(bp[0] + dx)}" cy="${f(bp[1] + dy)}" r="5.5" fill="#2a0e22" stroke="${INK}" stroke-width="1.4"/><circle cx="${f(bp[0] + dx - 1.8)}" cy="${f(bp[1] + dy - 1.8)}" r="1.6" fill="#c8a8c0"/>`); } } }
module.exports = { bramble, spikesOn, edge, rimeOn, iciclesUnder, blood, bloodDrop, pinAlong, bulwark, icicles, cleaver, spike, rime, frostFoe, snow, icicle, objFr, ground, drift, peg, plateArmIn, objPt, liquid, inImg, pin, pinAt, puffs, inkDefs, dry, steam, billow, splat, at, deg, sword, hammerHead, ironChip, haft, arrow, brokenArrow, cork, moth, crack, chip };

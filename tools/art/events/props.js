'use strict';
// Shared pieces for event plates: people (always hooded, veiled, turned away or with the face in shadow, since eyes
// belong only to the void), and the things events keep putting in front of them. Every piece is drawn with the plate's
// cel shapes and ink, and takes the plate's rim light.
const { smooth, poly, capsule, f, INK } = require('./plate');

const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, k) => [a[0] * k, a[1] * k];
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const norm = a => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; };
const perp = a => [-a[1], a[0]];
// points of a local drawing (origin at its pivot) placed at p, turned a degrees, scaled s, mirrored with flip
const place = (pts, p, a = 0, s = 1, flip = false) => { const r = a * Math.PI / 180; return pts.map(([x, y]) => { x *= flip ? -s : s; y *= s; return [p[0] + x * Math.cos(r) - y * Math.sin(r), p[1] + x * Math.sin(r) + y * Math.cos(r)]; }); };
const box = (p, w, h) => poly([[p[0] - w, p[1] - h], [p[0] + w, p[1] - h], [p[0] + w, p[1] + h], [p[0] - w, p[1] + h]]);
// the shadow half of a form lit from the upper left: everything right of / below a line through c
const shR = (c, R = 600) => poly([[c[0], c[1] - R], [c[0] + R, c[1] - R], [c[0] + R, c[1] + R], [c[0], c[1] + R]]);
// the same for a round thing (review 2026-12-10: a straight cut reads as a flat half-tone rectangle on round forms):
// the terminator is the edge of a large circle, so it curves round the form
const shO = (c, r = 300) => { const x = c[0] - 20 + r, y = c[1] + 140; return `M${x - r},${y}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0Z`; };

// ---------- people ----------
// a hood seen from the side or behind: the head inside it never shows a face (the opening is a dark shadow); h the
// hood's height, turn: -1 facing left, 1 facing right, 0 away from us
function hood(C, c, h, { col = '#2e2a2a', turn = 0, tilt = 0, rim = [-4, -4] } = {}) {
  const k = h / 100, fl = turn < 0;
  const outer = place([[-40, 40], [-46, -6], [-30, -44], [0, -54], [30, -46], [46, -10], [42, 36], [20, 52], [-20, 52]], c, tilt, k, fl);
  C.cel(smooth(outer, true, 0.7), col, { shadow: shR(add(c, [8 * k, 0])), w: 5.5, rim, rimW: 7 });
  if (turn !== 0) { const op = place([[16, -24], [40, -14], [42, 22], [26, 38], [12, 20]], c, tilt, k, fl); C.fill(smooth(op, true, 0.7), '#0a0706', 0.92); }
  else C.line(smooth(place([[-10, -40], [0, 0], [-4, 46]], c, tilt, k, fl), false), { w: 2.5, col: '#0c0908', op: 0.7 });
  return C;
}
// a long cloak or robe from the shoulders (sh: centre of the shoulders, sw: their half-width) to a hem at y = hem
// (left and right hem x given); ragged makes the hem torn
function robe(C, sh, sw, hemL, hemR, hemY, { col = '#2a2424', ragged = 0, folds = 3, rim = [-4, -4], hatch } = {}) {
  const pts = [[sh[0] - sw, sh[1] + 6], [sh[0] - sw * 0.7, sh[1] - 10], [sh[0] + sw * 0.7, sh[1] - 12], [sh[0] + sw, sh[1] + 4], [hemR, hemY]];
  const n = ragged ? 7 : 1; for (let i = 1; i < n; i++) { const t = i / n, x = hemR + (hemL - hemR) * t; pts.push([x, hemY + (i % 2 ? ragged : -ragged * 0.4)]); }
  pts.push([hemL, hemY]);
  C.cel(smooth(pts, true, ragged ? 0.35 : 0.6), col, { shadow: shR([sh[0] + sw * 0.2, sh[1]]), w: 6, rim, rimW: 7, hatch });
  for (let i = 0; i < folds; i++) { const t = (i + 1) / (folds + 1), top = [sh[0] - sw * 0.6 + sw * 1.2 * t, sh[1] + 30], bot = [hemL + (hemR - hemL) * t, hemY - 6];
    C.line(`M${f(top[0])},${f(top[1])}Q${f((top[0] + bot[0]) / 2 + 8)},${f((top[1] + bot[1]) / 2)} ${f(bot[0])},${f(bot[1])}`, { w: 2.6, col: '#0c0908', op: 0.7 }); }
  return C;
}
// an arm in a sleeve from a to b (elbow optional), ending in a hand; w the sleeve's width
function arm(C, a, b, { el, w = 30, col = '#2a2424', skin = '#a8988a', hand = true, rim = [-3, -3], fist = false } = {}) {
  const e = el || lerp(a, b, 0.5);
  C.cel(capsule(a, e, w / 2, w * 0.45), col, { w: 5, rim, rimW: 5 });
  C.cel(capsule(e, b, w * 0.45, w * 0.34), col, { w: 5, rim, rimW: 5 });
  if (hand) handAt(C, b, sub(b, e), w * 0.9, { skin, fist });
  return C;
}
// a hand at p pointing along dir, s its size; a fist or open with fingers
function handAt(C, p, dir, s, { skin = '#a8988a', fist = false } = {}) {
  const u = norm(dir), v = perp(u), c = add(p, mul(u, s * 0.35));
  const palm = [add(p, mul(v, s * 0.4)), add(c, mul(v, s * 0.46)), add(add(c, mul(u, s * 0.3)), mul(v, s * 0.2)), add(add(c, mul(u, s * 0.3)), mul(v, -s * 0.3)), add(p, mul(v, -s * 0.42))];
  C.cel(smooth(palm, true, 0.6), skin, { w: 4, shadow: poly([c, add(c, mul(v, -60)), add(add(c, mul(v, -60)), mul(u, 60)), add(c, mul(u, 60))]) });
  if (!fist) for (let i = 0; i < 4; i++) { const b0 = add(add(c, mul(u, s * 0.26)), mul(v, s * (0.3 - i * 0.2))), b1 = add(b0, mul(u, s * (0.42 - Math.abs(i - 1.5) * 0.06)));
    C.raw(`<path d="M${f(b0[0])},${f(b0[1])}L${f(b1[0])},${f(b1[1])}" stroke="${INK}" stroke-width="${f(s * 0.2 + 3)}" stroke-linecap="round"/><path d="M${f(b0[0])},${f(b0[1])}L${f(b1[0])},${f(b1[1])}" stroke="${skin}" stroke-width="${f(s * 0.2)}" stroke-linecap="round"/>`); }
  return C;
}
// a whole cloaked figure standing, feet at p, height h, turned (turn -1 left, 1 right, 0 away); returns its points
function standing(C, p, h, { col = '#2a2424', hoodCol, turn = 0, ragged = 8, lean = 0 } = {}) {
  const k = h / 400, sh = [p[0] + lean * 40 * k, p[1] - 320 * k], head = [p[0] + lean * 52 * k + turn * 6 * k, p[1] - 366 * k];
  C.shadowAt(p[0], p[1] + 4, 90 * k, 14 * k, 0.6);
  robe(C, sh, 62 * k, p[0] - 84 * k, p[0] + 80 * k, p[1], { col, ragged: ragged * k });
  hood(C, head, 92 * k, { col: hoodCol || col, turn });
  return { sh, head, shL: [sh[0] - 56 * k, sh[1] + 8 * k], shR: [sh[0] + 56 * k, sh[1] + 8 * k], k };
}
// kneeling, seen from the side (turn -1 facing left, 1 right); knees at the ground
function kneeling(C, p, h, { col = '#2a2424', hoodCol, turn = 1, bow = 0 } = {}) {
  const k = h / 300, s = turn < 0 ? -1 : 1, X = x => p[0] + x * s * k, Y = y => p[1] + y * k;
  C.shadowAt(p[0], p[1] + 4, 110 * k, 14 * k, 0.6);
  // folded legs and the skirt of the robe on the ground
  C.cel(smooth([[X(-90), Y(4)], [X(-80), Y(-70)], [X(-30), Y(-110)], [X(40), Y(-96)], [X(90), Y(-40)], [X(96), Y(4)]], true, 0.6), col, { shadow: shR([p[0] + 10, p[1] - 80]), w: 6, rim: [-4, -4] });
  const sh = [X(10 + bow * 50), Y(-230 + bow * 60)], head = [X(30 + bow * 90), Y(-278 + bow * 86)];
  C.cel(smooth([[X(-70), Y(-60)], [X(-60), Y(-170)], [sh[0] - 46 * s * k, sh[1]], [sh[0] + 46 * s * k, sh[1] + 10 * k], [X(70), Y(-110)], [X(60), Y(-50)]], true, 0.6), col, { shadow: shR([p[0] + 10 * s, p[1] - 200]), w: 6, rim: [-4, -4], rimW: 7 });
  hood(C, head, 84 * k, { col: hoodCol || col, turn: s, tilt: bow * 30 * s });
  return { sh, head, k, s };
}

// ---------- things ----------
// a candle at p (base), h tall, lit or out
function candle(C, p, h, { lit = true, col = '#d8ccb4', w } = {}) {
  const ww = w || h * 0.22;
  C.cel(smooth([[p[0] - ww / 2, p[1]], [p[0] - ww / 2, p[1] - h], [p[0] + ww / 2, p[1] - h + 2], [p[0] + ww / 2, p[1]]], true, 0.2), col, { w: 4, shadow: shR([p[0] + ww * 0.1, p[1]]) });
  C.raw(`<path d="M${f(p[0] - ww / 2)},${f(p[1] - h + 6)}q-4,${f(h * 0.3)} 0,${f(h * 0.5)}" stroke="${col}" stroke-width="${f(ww * 0.3)}" fill="none" stroke-linecap="round"/>`);
  if (lit) { C.lightPool(p[0], p[1] - h - 14, h * 2.4, '#ffb04a', 0.45); C.glow(p[0], p[1] - h - 16, h * 0.7, '#ffc060', 0.9);
    C.raw(`<path d="M${f(p[0])},${f(p[1] - h - 40 * (h / 60))}C${f(p[0] + ww * 0.6)},${f(p[1] - h - 14)} ${f(p[0] + ww * 0.4)},${f(p[1] - h)} ${f(p[0])},${f(p[1] - h)}C${f(p[0] - ww * 0.4)},${f(p[1] - h)} ${f(p[0] - ww * 0.6)},${f(p[1] - h - 14)} ${f(p[0])},${f(p[1] - h - 40 * (h / 60))}Z" fill="#fff4d0" stroke="#ff9a30" stroke-width="2"/>`); }
  else C.raw(`<path d="M${f(p[0])},${f(p[1] - h)}l0,-8" stroke="${INK}" stroke-width="3"/>`);
  return C;
}
// a chain of links from a to b sagging by sag; col its iron
function chain(C, a, b, { sag = 0, step = 22, w = 6, col = '#4a4642' } = {}) {
  const m = add(lerp(a, b, 0.5), [0, sag]), L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(L / step));
  for (let i = 0; i <= n; i++) { const t = i / n, q = [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * m[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * m[1] + t * t * b[1]];
    const t2 = Math.min(1, t + 0.02), q2 = [(1 - t2) * (1 - t2) * a[0] + 2 * (1 - t2) * t2 * m[0] + t2 * t2 * b[0], (1 - t2) * (1 - t2) * a[1] + 2 * (1 - t2) * t2 * m[1] + t2 * t2 * b[1]];
    const ang = Math.atan2(q2[1] - q[1], q2[0] - q[0]) * 180 / Math.PI, ry = i % 2 ? step * 0.14 : step * 0.32;
    C.raw(`<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(step * 0.6)}" ry="${f(ry)}" transform="rotate(${f(ang)} ${f(q[0])} ${f(q[1])})" fill="none" stroke="${INK}" stroke-width="${f(w + 3.5)}"/><ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(step * 0.6)}" ry="${f(ry)}" transform="rotate(${f(ang)} ${f(q[0])} ${f(q[1])})" fill="none" stroke="${col}" stroke-width="${f(w)}"/>`); }
  return C;
}
// a bowl or basin seen from a little above: rim centre c, rx, depth d
function bowl(C, c, rx, d, { col = '#5a5048', inner = '#1a1410', ry } = {}) {
  const r2 = ry || rx * 0.3, body = `M${f(c[0] - rx)},${f(c[1])}C${f(c[0] - rx)},${f(c[1] + d * 1.2)} ${f(c[0] + rx)},${f(c[1] + d * 1.2)} ${f(c[0] + rx)},${f(c[1])}Z`;
  C.cel(body, col, { w: 5.5, shadow: shR([c[0] + rx * 0.2, c[1]]), rim: [-3, -3] });
  C.raw(`<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(rx)}" ry="${f(r2)}" fill="${col}" stroke="${INK}" stroke-width="5"/><ellipse cx="${f(c[0])}" cy="${f(c[1] + 3)}" rx="${f(rx - 12)}" ry="${f(r2 - 6)}" fill="${inner}"/>`);
  return { inner: [c, rx - 12, r2 - 6] };
}
// a box in two-point view: front face corners (four points, clockwise from top left) and a depth vector; returns faces
function boxAt(C, F, dv, { col = '#4a3424', top, side, w = 5.5, grain = true } = {}) {
  const S = [F[1], add(F[1], dv), add(F[2], dv), F[2]], T = [F[0], add(F[0], dv), add(F[1], dv), F[1]];
  C.cel(poly(S), side || '#2e2016', { w, hatch: 0.3, tex: grain ? 'url(#grain)' : undefined });
  C.cel(poly(F), col, { w, shadow: poly([lerp(F[0], F[1], 0.7), F[1], F[2], lerp(F[3], F[2], 0.7)]) });
  C.cel(poly(T), top || '#5a4230', { w });
  return { F, S, T };
}
// snow lying on the ground from y down, with a few drifts and the light catching the near edge
function snowGround(C, y, { col = '#c8ccd0', tilt = 0 } = {}) {
  C.raw(`<path d="M-10,${f(y)}Q300,${f(y - 14)} 600,${f(y + tilt / 2)}T1210,${f(y + tilt)}L1210,1090L-10,1090Z" fill="${col}" stroke="${INK}" stroke-width="4"/>`);
  for (let i = 0; i < 8; i++) { const x = C.r() * 1200, yy = y + 40 + C.r() * (1080 - y - 60), w = 80 + C.r() * 160;
    C.raw(`<path d="M${f(x - w)},${f(yy)}q${f(w)},-${f(10 + C.r() * 14)} ${f(w * 2)},0" fill="none" stroke="#8a929a" stroke-width="3" opacity="0.6"/>`); }
  return C;
}
// coins scattered round c in an area r (a list of [x, y] can be given instead)
function coins(C, c, r, n, { col = '#8e9290', hi = '#c8ccc8', size = 14 } = {}) {
  for (let i = 0; i < n; i++) { const p = Array.isArray(c[0]) ? c[i] : [c[0] + (C.r() - 0.5) * r * 2, c[1] + (C.r() - 0.5) * r * 0.6], a = (C.r() - 0.5) * 50;
    C.raw(`<ellipse cx="${f(p[0])}" cy="${f(p[1])}" rx="${size}" ry="${f(size * 0.55)}" transform="rotate(${f(a)} ${f(p[0])} ${f(p[1])})" fill="${col}" stroke="${INK}" stroke-width="3"/><ellipse cx="${f(p[0] - 2)}" cy="${f(p[1] - 1)}" rx="${f(size * 0.5)}" ry="${f(size * 0.24)}" transform="rotate(${f(a)} ${f(p[0])} ${f(p[1])})" fill="${hi}" opacity="0.6"/>`); }
  return C;
}
// a stone wall of coursed blocks over a rectangle (x0..x1, y0..y1)
function blockWall(C, x0, y0, x1, y1, { col = '#3a3832', course = 80, joint = '#141210' } = {}) {
  C.cel(poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]), col, { w: 0, hatch: 0.2 });
  for (let r = 0, y = y0; y < y1; r++, y += course) { let x = x0 - (r % 2) * course * 0.7;
    C.raw(`<path d="M${f(x0)},${f(y)}L${f(x1)},${f(y + (C.r() - 0.5) * 4)}" stroke="${joint}" stroke-width="3" opacity="0.7"/>`);
    while (x < x1) { const w = course * (1.2 + C.r() * 0.8); if (x + w < x1 && x + w > x0) C.raw(`<path d="M${f(x + w)},${f(y)}L${f(x + w + (C.r() - 0.5) * 4)},${f(Math.min(y1, y + course))}" stroke="${joint}" stroke-width="3" opacity="0.7"/>`); x += w; } }
  return C;
}
// smoke or steam rising from p: a few soft curls
function smoke(C, p, h, { col = '#a8a49c', op = 0.5, w = 3, n = 1 } = {}) {
  for (let i = 0; i < n; i++) { const x = p[0] + (i - (n - 1) / 2) * 14; C.raw(`<path d="M${f(x)},${f(p[1])}c-12,${f(-h * 0.2)} 14,${f(-h * 0.3)} 0,${f(-h * 0.5)}c-12,${f(-h * 0.2)} 12,${f(-h * 0.3)} ${f(4 + i * 3)},${f(-h * 0.5)}" stroke="${col}" stroke-width="${f(w)}" fill="none" opacity="${op}" stroke-linecap="round"/>`); }
  return C;
}
// a skull at c, size s (its width), turned a degrees; the sockets are hollows, never eyes
function skull(C, c, s, { a = 0, col = '#c8bea6' } = {}) {
  const k = s / 100;
  C.cel(smooth(place([[-46, -10], [-40, -50], [0, -62], [40, -50], [46, -10], [34, 24], [22, 40], [-22, 40], [-34, 24]], c, a, k), true, 0.7), col, { w: 5, shadow: shR(add(c, [10 * k, 0])) });
  for (const sx of [-1, 1]) C.fill(smooth(place([[sx * 8, -8], [sx * 30, -14], [sx * 34, 6], [sx * 14, 12]], c, a, k), true, 0.7), '#1a120c');
  C.fill(poly(place([[0, 14], [-6, 26], [6, 26]], c, a, k)), '#1a120c');
  for (let i = -2; i <= 2; i++) C.line(`M${f(place([[i * 8, 34]], c, a, k)[0][0])},${f(place([[i * 8, 34]], c, a, k)[0][1])}L${f(place([[i * 8, 44]], c, a, k)[0][0])},${f(place([[i * 8, 44]], c, a, k)[0][1])}`, { w: 2.4 });
  return C;
}
// ice laid over a region (a closed path d): pale, glassy, cracked, with a cold rim
function iceOver(C, d, { op = 0.55, col = '#b8d0dc' } = {}) {
  C.raw(`<path d="${d}" fill="${col}" opacity="${op}" stroke="#e8f4fa" stroke-width="3"/>`);
  C.raw(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="4" opacity="0.6"/>`);
  return C;
}

// a fire: overlapping tongues, each bulging low, pinched, then licking to a tip that curls aside. cols: core (bottom),
// body, edge (rim line); light: a glow colour if the fire lights its surroundings
function flame(C, x, y, h, w, { core = '#ffb040', body = '#ff7a1a', tip = '#ffe0a0', edge = '#fff0c0', light, inner = '#fff4d0' } = {}) {
  const g = 'fl' + C.id_(); C.def(`<linearGradient id="${g}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${core}"/><stop offset="0.6" stop-color="${body}"/><stop offset="1" stop-color="${tip}"/></linearGradient>`);
  if (light) { C.lightPool(x, y - h * 0.4, h * 1.6, light, 0.5); C.glow(x, y - h * 0.4, h * 0.7, light, 0.7); }
  const tongue = (bx, by, hh, ww, lean, col, line = true) => { const pts = [[-ww, 0], [-ww * 1.15, -hh * 0.2], [-ww * 0.7, -hh * 0.42], [-ww * 0.85, -hh * 0.58], [-ww * 0.3, -hh * 0.8], [lean, -hh], [ww * 0.15, -hh * 0.74], [ww * 0.5, -hh * 0.55], [ww * 0.3, -hh * 0.4], [ww * 0.95, -hh * 0.22], [ww, 0]].map(([px, py]) => [bx + px + (lean * -py / hh) * 0.4, by + py]);
    const d = smooth(pts, true, 0.85); C.raw(`<path d="${d}" fill="${col}"${line ? ` stroke="${INK}" stroke-width="5" stroke-linejoin="round"` : ''}/>` + (line ? `<path d="${d}" fill="none" stroke="${edge}" stroke-width="3" opacity="0.6" transform="translate(-3 -3)"/>` : '')); };
  for (const [dx, k, lean] of [[-0.5, 0.55, -0.6], [0.55, 0.6, 0.5], [0.1, 1, 0.35], [-0.2, 0.82, -0.4]]) tongue(x + dx * w, y, h * k, w * 0.55, lean * w * 0.7, `url(#${g})`);
  for (const [dx, k, lean] of [[-0.05, 0.55, 0.3], [0.3, 0.4, -0.3]]) tongue(x + dx * w, y, h * k, w * 0.25, lean * w * 0.4, inner, false);
  return C;
}
// rain driving across the whole plate at an angle
function rain(C, { n = 160, ang = 70, col = '#c8d0d4', op = 0.35, len = 60 } = {}) {
  const a = ang * Math.PI / 180; let d = '';
  for (let i = 0; i < n; i++) { const x = C.r() * 1300 - 50, y = C.r() * 1100 - 20, l = len * (0.5 + C.r()); d += `M${f(x)},${f(y)}l${f(Math.cos(a) * l)},${f(Math.sin(a) * l)}`; }
  C.raw(`<path d="${d}" stroke="${col}" stroke-width="1.8" opacity="${op}"/>`); return C;
}
// a darkened sky: a gradient laid over the top of the plate down to y
function darkSky(C, y, { col = '#0c0e12', op = 0.8 } = {}) {
  const g = 'ds' + C.id_(); C.def(`<linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity="${op}"/><stop offset="1" stop-color="${col}" stop-opacity="${op * 0.35}"/></linearGradient>`);
  C.raw(`<rect x="0" y="0" width="1200" height="${y}" fill="url(#${g})"/>`); return C;
}

// billowing steam or smoke: soft overlapping puffs rising in a column from (x, y) to height h, widening as it climbs
function puffs(C, x, y, h, w, { col = '#f4f4f2', op = 0.55, n = 14, drift = 60 } = {}) {
  const id = 'pf' + C.id_(); C.def(`<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>`);
  let s = ''; for (let i = 0; i < n; i++) { const t = i / (n - 1), cx = x + drift * t * t + (C.r() - 0.5) * w * (0.3 + t), cy = y - h * t, r = w * (0.25 + t * 0.6) * (0.7 + C.r() * 0.5);
    s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${col}" opacity="${(op * (1 - t * 0.6)).toFixed(2)}"/>`; }
  C.raw(`<g filter="url(#${id})">${s}</g>`); return C;
}

module.exports = { shO, puffs, flame, rain, darkSky, add, sub, mul, lerp, norm, perp, place, box, shR, hood, robe, arm, handAt, standing, kneeling, candle, chain, bowl, boxAt, snowGround, coins, blockWall, smoke, skull, iceOver };

'use strict';
// Redesign kit (Cole, 2026-12-08: "work past the limitations of reusing current models"): every card drawn new, by
// hand, as bold cel-shaded shapes with a heavy ink line, a colour field behind, and graphic effects, after the STS2
// reference (claude/ostium/sts2-card-art-reference.md). Nothing here uses the hero rigs or the object builders.
const DK = require('../dyn_kit');
const G = require('./grit');
const W = 1120, H = 612, INK = '#140a06';
const f = v => (Math.round(v * 10) / 10).toString();

function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

// a smooth closed (or open) curve through points (Catmull-Rom as cubic Beziers)
function smooth(pts, closed = true, t = 1) {
  const n = pts.length; if (n < 3) return 'M' + pts.map(p => f(p[0]) + ',' + f(p[1])).join('L');
  const P = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6 * t, p1[1] + (p2[1] - p0[1]) / 6 * t], c2 = [p2[0] - (p3[0] - p1[0]) / 6 * t, p2[1] - (p3[1] - p1[1]) / 6 * t];
    d += `C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p2[0])},${f(p2[1])}`;
  }
  return d + (closed ? 'Z' : '');
}
const poly = pts => 'M' + pts.map(p => f(p[0]) + ',' + f(p[1])).join('L') + 'Z';

// a tapered limb from a (radius ra) to b (radius rb), round ends
function capsule(a, b, ra, rb, bulge = 0) {
  const d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(d[0], d[1]) || 1, u = [d[0] / L, d[1] / L], nrm = [-u[1], u[0]], pts = [];
  const ang = Math.atan2(u[1], u[0]);
  for (let i = 0; i <= 8; i++) { const a2 = ang + Math.PI / 2 + Math.PI * i / 8; pts.push([a[0] + Math.cos(a2) * ra, a[1] + Math.sin(a2) * ra]); }
  if (bulge) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], r = (ra + rb) / 2 * (1 + bulge); pts.push([m[0] - nrm[0] * r, m[1] - nrm[1] * r]); }
  for (let i = 0; i <= 8; i++) { const a2 = ang - Math.PI / 2 + Math.PI * i / 8; pts.push([b[0] + Math.cos(a2) * rb, b[1] + Math.sin(a2) * rb]); }
  if (bulge) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], r = (ra + rb) / 2 * (1 + bulge); pts.push([m[0] + nrm[0] * r, m[1] + nrm[1] * r]); }
  return smooth(pts, true, 0.9);
}

// the drawing: one card's SVG built up in layers
class Card {
  constructor(id, { seed = 1, pal, focus = [W / 2, H / 2], rays = 16, core = 1, back = true, course } = {}) {
    if (G.ON()) pal = G.palette(pal);
    this.seed = seed; this.id = id; this.r = rng(seed); this.course = course;
    this.defs = []; this.body = []; this.n = 0; this.pal = pal;
    if (course) { const K = require('../card_kit'); this.defs.push(K.cardDefs(seed % 97, K.COURSE[course] || K.COURSE.physical)); }
    this.defs.push(`<pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><rect width="9" height="9" fill="none"/><line x1="0" y1="0" x2="0" y2="9" stroke="${INK}" stroke-width="2.2"/></pattern>`
      + `<pattern id="hatchX" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><line x1="0" y1="0" x2="0" y2="8" stroke="${INK}" stroke-width="1.6"/><line x1="0" y1="0" x2="8" y2="0" stroke="${INK}" stroke-width="1.2"/></pattern>`
      + `<linearGradient id="tone" x1="0.1" y1="0" x2="0.9" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.6"/><stop offset="0.5" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.7"/></linearGradient><filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter><filter id="soft2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>`
      + `<filter id="gGrime" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="4" seed="${seed % 61}"/><feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0 0.12  0 0 0 -2.4 1.5"/></filter>`
      + `<filter id="roughG" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="3" seed="${seed % 89}"/><feDisplacementMap in="SourceGraphic" scale="5.5"/></filter>`
      + `<filter id="rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="${seed % 89}"/><feDisplacementMap in="SourceGraphic" scale="3.2"/></filter>`);
    if (pal) this.def((G.ON() ? DK.subjectFilter('fig', pal[3], { out: 2.8, halo: 11, haloOp: 0.36 }) : DK.subjectFilter('fig', pal[3], { out: 3.2, halo: 13, haloOp: 0.55 })).replace('x="-20%" y="-20%" width="140%" height="140%"', 'x="-150%" y="-150%" width="400%" height="400%"'));   // a wide filter region: at 20% a small prop's halo was cut off square (the pale box round props)
    if (back && pal) this.raw(G.ON() ? G.backdrop(this.r, { W, H, focus, pal, seed }) : DK.backdrop(this.r, { W, H, focus, pal, rays, seed, core }));
  }
  id_() { return this.id.replace(/[^a-z0-9]/gi, '') + (this.n++); }
  raw(s) { this.body.push(s); return this; }
  def(s) { this.defs.push(s); return this; }
  // a linear gradient across a shape, from light side to dark side (angle in degrees, 0 = left to right)
  lin(c0, c1, ang = 90, stops) { const id = 'g' + this.id_(), a = ang * Math.PI / 180, x = Math.cos(a) / 2, y = Math.sin(a) / 2;
    const st = stops || [[0, c0], [1, c1]];
    this.def(`<linearGradient id="${id}" x1="${f(0.5 - x)}" y1="${f(0.5 - y)}" x2="${f(0.5 + x)}" y2="${f(0.5 + y)}">${st.map(s => `<stop offset="${s[0]}" stop-color="${s[1]}"/>`).join('')}</linearGradient>`); return `url(#${id})`; }
  rad(c0, c1, cx = 0.4, cy = 0.35, r = 0.75) { const id = 'r' + this.id_(); this.def(`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></radialGradient>`); return `url(#${id})`; }
  // a cel-shaded form: base fill, its shadow and light shapes clipped to it, an ink hatch in the shadow, the ink line on top
  cel(d, fill, { shadow, light, sh = 'rgba(20,8,4,0.42)', li = 'rgba(255,240,210,0.35)', w = 5, hatch = 0.22, line = INK, rough = true, op = 1, rim, rimCol, rimW = 7, tone = 0.22 } = {}) {
    if (G.ON()) { hatch = Math.min(0.6, (hatch || 0.15) * 2); tone = (tone || 0.1) * 1.6; li = 'rgba(255,236,200,0.16)'; sh = 'rgba(14,6,2,0.55)'; }
    const cid = 'c' + this.id_();
    let s = `<clipPath id="${cid}"><path d="${d}"/></clipPath><g${op < 1 ? ` opacity="${op}"` : ''}><path d="${d}" fill="${fill}"/>`;
    // a soft fall-off across every form, light from the upper left, so flat fills read as volume
    if (tone) s += `<g clip-path="url(#${cid})"><path d="${d}" fill="url(#tone)" opacity="${tone}"/></g>`;
    if (shadow) s += `<g clip-path="url(#${cid})"><path d="${shadow}" fill="${sh}"/>${hatch ? `<path d="${shadow}" fill="url(#hatch)" opacity="${hatch}"/>` : ''}</g>`;
    if (light) s += `<g clip-path="url(#${cid})"><path d="${light}" fill="${li}"/></g>`;
    // rim light: the background's light catching the edge that faces it (rim = the direction toward the light)
    if (G.ON()) s += `<g clip-path="url(#${cid})"><rect x="-1200" y="-1200" width="3600" height="3600" filter="url(#gGrime)" opacity="0.55" style="mix-blend-mode:multiply"/></g>`;
    if (rim) s += `<g clip-path="url(#${cid})"><path d="${d}" fill="none" stroke="${rimCol || (this.pal ? this.pal[3] : '#fff')}" stroke-width="${rimW}" transform="translate(${-rim[0]},${-rim[1]})" opacity="0.7"/></g>`;
    if (w) s += `<path d="${d}" fill="none" stroke="${line}" stroke-width="${G.ON() ? w * 0.8 : w}" stroke-linejoin="round" stroke-linecap="round"${rough ? ` filter="url(#${G.ON() ? 'roughG' : 'rough'})"` : ''}/>`;
    return this.raw(s + '</g>');
  }
  line(d, { w = 4, col = INK, op = 1, cap = 'round' } = {}) { if (G.ON() && col !== INK && /^#/.test(col)) col = G.dull(col, 0.55, 0.85); return this.raw(`<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="${cap}" stroke-linejoin="round" opacity="${op}"/>`); }
  fill(d, col, op = 1, extra = '') { return this.raw(`<path d="${d}" fill="${col}" opacity="${op}" ${extra}/>`); }
  glow(x, y, r, col, op = 0.8) { if (G.ON()) { col = G.dull(col, 0.55, 0.9); op *= 0.6; } const g = this.rad(col, 'rgba(0,0,0,0)', 0.5, 0.5, 0.5); return this.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${g}" opacity="${op}" style="mix-blend-mode:screen"/>`); }
  // a group with its own transform
  g(t, fn) { this.raw(`<g transform="${t}">`); fn(this); return this.raw('</g>'); }
  // the game's real element effects (element_fx: fire, frost, lightning, water, toxin, void)
  ef(course, p, R, dir = [1, 0]) { return this.raw(`<g class="ef">${require('../element_fx').impact(this.r, course, p, R, { dir })}</g>`); }
  efStroke(course, pts, w, o = {}) { return this.raw(`<g class="ef">${require('../element_fx').stroke(this.r, course, pts, w, o)}</g>`); }
  // a picture placed on the card: centre `at`, height h (or width w), turned rot degrees, mirrored with flip;
  // used for the game's own drawings (enemy rigs, the object models cut out by objcut.js)
  img(file, { at = [W / 2, H / 2], h, w, rot = 0, flip = false, op = 1, filter, dark = 0 } = {}) {
    const fs = require('fs'), { execFileSync } = require('child_process');
    const [iw, ih] = execFileSync('python3', ['-c', `from PIL import Image; print(*Image.open('${file}').size)`]).toString().trim().split(' ').map(Number);
    const sc = h ? h / ih : w ? w / iw : 1, ww = iw * sc, hh = ih * sc, data = fs.readFileSync(file).toString('base64');
    { const r = rot * Math.PI / 180, ex = Math.abs(Math.cos(r)) * ww / 2 + Math.abs(Math.sin(r)) * hh / 2, ey = Math.abs(Math.sin(r)) * ww / 2 + Math.abs(Math.cos(r)) * hh / 2; if (op >= 0.5) (this._boxes = this._boxes || []).push([at[0] - ex * 0.9, at[1] - ey * 0.9, at[0] + ex * 0.9, at[1] + ey * 0.9]); }
    let s = `<g transform="translate(${f(at[0])},${f(at[1])}) rotate(${f(rot)}) scale(${flip ? -1 : 1},1)"${op < 1 ? ` opacity="${op}"` : ''}${filter ? ` filter="${filter}"` : ''}><image href="data:image/png;base64,${data}" x="${f(-ww / 2)}" y="${f(-hh / 2)}" width="${f(ww)}" height="${f(hh)}"/>`;
    if (dark) { const mid = 'm' + this.id_(); s = `<mask id="${mid}"><image href="data:image/png;base64,${data}" x="${f(-ww / 2)}" y="${f(-hh / 2)}" width="${f(ww)}" height="${f(hh)}" style="filter:brightness(100)"/></mask>` + s + `<rect x="${f(-ww / 2)}" y="${f(-hh / 2)}" width="${f(ww)}" height="${f(hh)}" fill="#0a0604" opacity="${dark}" mask="url(#${mid})"/>`; }
    return this.raw(s + '</g>');
  }
  streaks(o) { if (G.ON()) o = Object.assign({}, o, { op: (o.op || 0.5) * 0.45, col: G.dull(o.col || '#fff', 0.5, 0.9) }); return this.raw(DK.streaks(this.r, o)); }
  burst(p, R, o = {}) { if (G.ON()) return this.raw(G.impact(this.r, p, R, this.pal, o)); return this.raw(DK.impact(this.r, p, R, this.pal, o).replace('__DYNIS__', '1')); }
  // a thick light crescent: a swing's smear from p0 round to p1, bulging by b (positive: left of p0->p1)
  smear(p0, p1, b, w, o = {}) { if (G.ON()) return this.raw(G.smear(this.r, p0, p1, b, w, this.pal, o)); const m = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2], d = [p1[0] - p0[0], p1[1] - p0[1]], L = Math.hypot(d[0], d[1]), nr = [-d[1] / L, d[0] / L];
    const c1 = [m[0] + nr[0] * b * 1.33, m[1] + nr[1] * b * 1.33], c2 = [m[0] + nr[0] * (b - w) * 1.33, m[1] + nr[1] * (b - w) * 1.33], c3 = [m[0] + nr[0] * (b - w * 0.35) * 1.33, m[1] + nr[1] * (b - w * 0.35) * 1.33];
    const q = (a, c, b2) => `M${f(p0[0])},${f(p0[1])}Q${f(a[0])},${f(a[1])} ${f(p1[0])},${f(p1[1])}Q${f(c[0])},${f(c[1])} ${f(p0[0])},${f(p0[1])}Z`;
    this.raw(`<path d="${q(c1, c2)}" fill="${o.col || this.pal[2]}" opacity="${o.op ?? 0.9}" stroke="${INK}" stroke-width="3"/><path d="${q(c1, c3)}" fill="${o.core || this.pal[3]}"/>`);
    return this; }
  // drops of liquid: teardrops pointing back along their flight
  drops(pts, col, { r = 10, dir = [0, 1] } = {}) { if (G.ON()) col = G.dull(col, 0.7, 0.62); const L = Math.hypot(dir[0], dir[1]), u = [dir[0] / L, dir[1] / L];
    for (const p of pts) { const rr = (p[2] || 1) * r, tail = [p[0] - u[0] * rr * 2.6, p[1] - u[1] * rr * 2.6], nrm = [-u[1], u[0]];
      this.raw(`<path d="M${f(tail[0])},${f(tail[1])}Q${f(p[0] + nrm[0] * rr * 1.1)},${f(p[1] + nrm[1] * rr * 1.1 - u[1] * rr * 0.2)} ${f(p[0] + u[0] * rr)},${f(p[1] + u[1] * rr)}Q${f(p[0] - nrm[0] * rr * 1.1)},${f(p[1] - nrm[1] * rr * 1.1)} ${f(tail[0])},${f(tail[1])}Z" fill="${col}" stroke="${INK}" stroke-width="2.5"/><circle cx="${f(p[0] + u[0] * rr * 0.1 - nrm[0] * rr * 0.35)}" cy="${f(p[1] + u[1] * rr * 0.1 - nrm[1] * rr * 0.35)}" r="${f(rr * 0.25)}" fill="#fff" opacity="0.6"/>`); }
    return this; }
  svg() {
    // proposal mock-up (Change 2): the camera moved in on the subjects; the ground behind stays as it is
    if (this.zoom === 'auto') {   // the largest step in (up to 1.2) that keeps every object whole and every foe's eyes in the window, the foe pushed right
      const B = this._boxes || [], Hd = this._heads || []; let best = null;
      for (let z = 1.2; z >= 1.0 && !best; z -= 0.025) { let tx0 = -1e9, tx1 = 1e9, ty0 = -1e9, ty1 = 1e9;
        for (const b of B) { tx0 = Math.max(tx0, 14 - z * b[0]); tx1 = Math.min(tx1, 1106 - z * b[2]); ty0 = Math.max(ty0, 10 - z * b[1]); ty1 = Math.min(ty1, 606 - z * b[3]); }
        for (const h of Hd) { tx1 = Math.min(tx1, 1040 - z * h[0]); ty0 = Math.max(ty0, 80 - z * h[1]); }
        if (tx0 <= tx1 && ty0 <= ty1) best = { z, tx: tx1, ty: (ty0 + ty1) / 2 }; }
      if (best) { this.zoom = { z: best.z, c: [0, 0], to: [best.tx, best.ty] }; this.zoomUsed = best.z; } else this.zoom = null; }
    if (this.zoom && !this._zoomed) { const { z, c, to } = this.zoom, t = to || c; this.body = [this.body[0], `<g transform="translate(${f(t[0])},${f(t[1])}) scale(${f(z)}) translate(${f(-c[0])},${f(-c[1])})">`, ...this.body.slice(1), '</g>']; this._zoomed = true; }
    // the ink grain over everything, and a dark vignette that keeps the eye in the middle
    const v = `<radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.55"/></radialGradient>`
      + `<filter id="mottle" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="3" seed="3"/><feColorMatrix values="0 0 0 0 0.25  0 0 0 0 0.15  0 0 0 0 0.1  0 0 0 -2.2 1.6"/></filter>`
      + `<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0.08  0 0 0 0 0.05  0 0 0 0 0.03  0 0 0 -1.6 1.1"/></filter>`;
    if (G.ON()) { const g = G.finish(W, H, this.seed || 1); return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${this.defs.join('')}${v}${g.defs}</defs><g filter="url(#gGrade)">${this.body.join('')}</g>${g.over}</svg>`; }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${this.defs.join('')}${v}</defs>${this.body.join('')}${this.pal ? `<rect width="${W}" height="${H}" fill="${this.pal[2]}" opacity="0.28" style="mix-blend-mode:soft-light"/>` : ''}<rect width="${W}" height="${H}" filter="url(#mottle)" opacity="0.22" style="mix-blend-mode:multiply"/><rect width="${W}" height="${H}" fill="url(#vig)"/><rect width="${W}" height="${H}" filter="url(#grain)" opacity="0.35"/></svg>`;
  }
}

// a five-fingered hand seen from the back, as a fist round a grip (the grip runs along dir through c), for holding
// hilts, hafts, straps and pins; returns its SVG drawn onto the card
function fist(C, c, ang, s, { glove = '#3a2a22', dark = '#1e140f', light = 'rgba(255,230,200,0.25)' } = {}) {
  C.g(`translate(${f(c[0])},${f(c[1])}) rotate(${f(ang)}) scale(${(+s).toFixed(4)})`, C2 => {
    // knuckles: four rounded bumps over the grip, the thumb wrapped over the near side
    const palm = smooth([[-38, -30], [-10, -40], [30, -38], [46, -18], [48, 14], [30, 36], [-8, 40], [-40, 30], [-50, 0]]);
    C2.cel(palm, glove, { shadow: poly([[-60, 6], [60, 6], [60, 60], [-60, 60]]), light: poly([[-60, -50], [60, -50], [60, -24], [-60, -30]]), li: light, w: 5 });
    for (let i = 0; i < 4; i++) { const x = -30 + i * 21; C2.cel(smooth([[x - 11, -30], [x + 10, -31], [x + 13, -6], [x + 9, 18], [x - 9, 19], [x - 13, -6]]), glove, { shadow: poly([[x - 20, 4], [x + 20, 4], [x + 20, 30], [x - 20, 30]]), w: 4 }); }
    C2.cel(smooth([[-46, 8], [-20, 2], [10, 10], [26, 22], [14, 34], [-24, 32], [-48, 24]]), glove, { shadow: poly([[-60, 22], [40, 22], [40, 40], [-60, 40]]), w: 4 });
  });
  return C;
}

module.exports = { W, H, INK, f, rng, smooth, poly, capsule, Card, fist, DK };

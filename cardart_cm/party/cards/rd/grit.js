'use strict';
// The gritty pass on the redesign (Cole, 2026-12-08: "less cartoony and vibrant and more gritty"): same compositions,
// but the colour field becomes a murky, smoke-stained dark with one dull light; the comic starburst becomes an ink
// spray with a hot core; swings are dry-brush streaks, not solid crescents; the whole picture is graded down
// (desaturated, sepia, crushed blacks), stained, scratched and grained like old ink on rag paper.
const ON = () => process.env.RD_STYLE === 'grit';
const f = v => (Math.round(v * 10) / 10).toString();
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
// a colour pulled toward a dirty sepia and down in brightness
function dull(c, sat = 0.38, dark = 0.72) { const [r, g, b] = hex(c), l = 0.3 * r + 0.59 * g + 0.11 * b, s = [l * 1.06, l * 0.94, l * 0.78];
  return toHex([r, g, b].map((v, i) => (s[i] + (v - s[i]) * sat) * dark)); }
const palette = pal => pal && [dull(pal[0], 0.62, 0.9), dull(pal[1], 0.45, 0.72), dull(pal[2], 0.6, 0.9), dull(pal[3], 0.7, 1.0)];

// the ground: a murky dark, one dull pool of light where the act lands, smoke drifting across, a few faint shafts
function backdrop(r, { W, H, focus, pal, seed }) {
  const id = 'gb' + seed, [fx, fy] = focus;
  let s = `<defs><radialGradient id="${id}f" gradientUnits="userSpaceOnUse" cx="${fx}" cy="${fy}" r="${W * 0.75}"><stop offset="0" stop-color="${pal[0]}"/><stop offset="0.45" stop-color="${mixc(pal[0], pal[1], 0.6)}"/><stop offset="1" stop-color="${pal[1]}"/></radialGradient>`
    + `<radialGradient id="${id}l" gradientUnits="userSpaceOnUse" cx="${fx}" cy="${fy}" r="320"><stop offset="0" stop-color="${pal[3]}" stop-opacity="0.7"/><stop offset="0.4" stop-color="${pal[3]}" stop-opacity="0.26"/><stop offset="1" stop-color="${pal[3]}" stop-opacity="0"/></radialGradient>`
    + `<filter id="${id}s" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.014" numOctaves="4" seed="${seed % 71}"/><feColorMatrix values="0 0 0 0 0.75  0 0 0 0 0.68  0 0 0 0 0.58  0 0 0 2.4 -1.15"/><feGaussianBlur stdDeviation="3"/></filter></defs>`;
  s += `<rect x="-40" y="-40" width="${W + 80}" height="${H + 80}" fill="url(#${id}f)"/>`;
  // a few faint shafts from the light, uneven, never a full sunburst
  const a0 = r() * Math.PI * 2;
  for (let i = 0; i < 7; i++) { const a = a0 + i * 0.9 + (r() - 0.5) * 0.4, w = 0.03 + r() * 0.06, R = 1400;
    s += `<path d="M${fx},${fy}L${f(fx + Math.cos(a - w) * R)},${f(fy + Math.sin(a - w) * R)}L${f(fx + Math.cos(a + w) * R)},${f(fy + Math.sin(a + w) * R)}Z" fill="${pal[3]}" opacity="${(0.04 + r() * 0.05).toFixed(3)}"/>`; }
  s += `<circle cx="${fx}" cy="${fy}" r="320" fill="url(#${id}l)"/>`;
  s += `<rect x="-60" y="-60" width="${W + 120}" height="${H + 120}" filter="url(#${id}s)" opacity="0.2"/>`;   // drifting smoke
  return s;
}

// a blow landing: ink thrown out in a spray of drops and spatter from a small hot core, grit flying
function impact(r, p, R0, pal, { dir = [1, 0] } = {}) {
  const R = R0 * 1.35;
  const [x, y] = p, L = Math.hypot(dir[0], dir[1]) || 1, u = [dir[0] / L, dir[1] / L], a0 = Math.atan2(u[1], u[0]);
  let s = `<g class="gritimp">`;
  s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 1.1)}" fill="${pal[3]}" opacity="0.16" filter="url(#soft2)"/>`;
  // the spray: long ragged spikes mostly along the blow, short ones back
  for (let i = 0; i < 16; i++) { const a = a0 + (r() - 0.5) * (i < 10 ? 1.6 : 6.2), l = R * (i < 10 ? 0.7 + r() * 0.9 : 0.25 + r() * 0.4), w = 3 + r() * 7;
    const e = [x + Math.cos(a) * l, y + Math.sin(a) * l], nr = [-Math.sin(a) * w, Math.cos(a) * w];
    s += `<path d="M${f(x + nr[0])},${f(y + nr[1])}Q${f((x + e[0]) / 2 + nr[0] * 0.5)},${f((y + e[1]) / 2 + nr[1] * 0.5)} ${f(e[0])},${f(e[1])}Q${f((x + e[0]) / 2 - nr[0] * 0.5)},${f((y + e[1]) / 2 - nr[1] * 0.5)} ${f(x - nr[0])},${f(y - nr[1])}Z" fill="${i % 3 ? pal[3] : pal[2]}" stroke="#120805" stroke-width="2.5" opacity="0.9"/>`;
    if (r() < 0.6) s += `<circle cx="${f(e[0] + Math.cos(a) * (6 + r() * 20))}" cy="${f(e[1] + Math.sin(a) * (6 + r() * 20))}" r="${f(2 + r() * 6)}" fill="#120805"/>`; }
  s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 0.34)}" fill="${pal[3]}" opacity="0.35" filter="url(#soft)"/>`;
  if (0) s += `<path d="M${f(x - R * 0.28)},${f(y)}C${f(x - R * 0.2)},${f(y - R * 0.3)} ${f(x + R * 0.25)},${f(y - R * 0.28)} ${f(x + R * 0.3)},${f(y)}C${f(x + R * 0.22)},${f(y + R * 0.26)} ${f(x - R * 0.2)},${f(y + R * 0.3)} ${f(x - R * 0.28)},${f(y)}Z" fill="#120805"/>`;
  s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 0.2)}" fill="${pal[3]}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(R * 0.1)}" fill="#fff6e4"/>`;
  for (let i = 0; i < 10; i++) { const a = a0 + (r() - 0.5) * 2.4, d = R * (0.9 + r() * 0.9), q = [x + Math.cos(a) * d, y + Math.sin(a) * d], sz = 2 + r() * 5;
    s += `<path d="M${f(q[0])},${f(q[1])}l${f(sz)},${f(-sz * 0.6)}l${f(-sz * 0.2)},${f(sz * 1.3)}z" fill="${pal[3]}" opacity="0.8"/>`; }
  return s + '</g>';
}

// a swing's trail as dry brush: many thin streaks along the arc, broken and uneven, dark with a dull light edge
function smear(r, p0, p1, b, w, pal, o = {}) {
  const m = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2], d = [p1[0] - p0[0], p1[1] - p0[1]], L = Math.hypot(d[0], d[1]), nr = [-d[1] / L, d[0] / L];
  const col = o.col ? dull(o.col, 0.6, 0.85) : pal[2], hi = o.core ? dull(o.core, 0.6, 0.95) : pal[3];
  let s = '<g class="gritsmear">';
  for (let i = 0; i < 22; i++) { const k = i / 21, off = (b - w * k) * 1.33, c = [m[0] + nr[0] * off, m[1] + nr[1] * off], t0 = r() * 0.25, t1 = 0.7 + r() * 0.3;
    const P = t => { const q = 1 - t; return [q * q * p0[0] + 2 * q * t * c[0] + t * t * p1[0], q * q * p0[1] + 2 * q * t * c[1] + t * t * p1[1]]; };
    let dd = ''; for (let t = t0; t <= t1; t += 0.04) { const q = P(t); dd += (dd ? 'L' : 'M') + f(q[0]) + ',' + f(q[1]); }
    const edge = k < 0.2;
    s += `<path d="${dd}" fill="none" stroke="${edge ? hi : col}" stroke-width="${f(1.5 + r() * (edge ? 4 : 6))}" stroke-linecap="round" opacity="${(edge ? 0.8 : 0.3 + r() * 0.3).toFixed(2)}"/>`; }
  return s + '</g>';
}

// the grade and the wear over the whole picture
function finish(W, H, seed) {
  const defs = `<filter id="gGrade" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0.78"/><feComponentTransfer><feFuncR type="gamma" amplitude="1.12" exponent="0.96" offset="0.01"/><feFuncG type="gamma" amplitude="1.06" exponent="0.99" offset="0.008"/><feFuncB type="gamma" amplitude="0.96" exponent="1.05" offset="0.005"/></feComponentTransfer></filter>`
    + `<filter id="gStain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.006" numOctaves="4" seed="${seed % 53}"/><feColorMatrix values="0 0 0 0 0.16  0 0 0 0 0.1  0 0 0 0 0.05  0 0 0 -3 1.9"/></filter>`
    + `<filter id="gPaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="3" seed="${seed % 31}"/><feColorMatrix values="0 0 0 0 0.12  0 0 0 0 0.08  0 0 0 0 0.05  0 0 0 -1.2 0.95"/></filter>`
    + `<radialGradient id="gVig" cx="0.5" cy="0.5" r="0.72"><stop offset="0.5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#050302" stop-opacity="0.5"/></radialGradient>`;
  let scratch = '', s = seed;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 26; i++) { const x = rnd() * W, y = rnd() * H, l = 30 + rnd() * 160, a = -0.4 + rnd() * 0.8;
    scratch += `<path d="M${f(x)},${f(y)}l${f(Math.cos(a) * l)},${f(Math.sin(a) * l)}" stroke="${i % 3 ? '#e8dcc0' : '#0a0604'}" stroke-width="${f(0.6 + rnd() * 1.2)}" opacity="${(0.1 + rnd() * 0.18).toFixed(2)}"/>`; }
  for (let i = 0; i < 40; i++) scratch += `<circle cx="${f(rnd() * W)}" cy="${f(rnd() * H)}" r="${f(0.6 + rnd() * 2.2)}" fill="${i % 2 ? '#0a0604' : '#e8dcc0'}" opacity="${(0.15 + rnd() * 0.3).toFixed(2)}"/>`;
  const over = `<rect width="${W}" height="${H}" fill="#3a2414" opacity="0.06" style="mix-blend-mode:multiply"/>`
    + `<rect width="${W}" height="${H}" filter="url(#gStain)" opacity="0.4" style="mix-blend-mode:multiply"/>`
    + `<rect width="${W}" height="${H}" fill="url(#gVig)"/>` + scratch
    + `<rect width="${W}" height="${H}" filter="url(#gPaper)" opacity="0.5"/>`;
  return { defs, over };
}

function mixc(a, b, t) { const A = hex(a), B = hex(b); return toHex(A.map((v, i) => v + (B[i] - v) * t)); }

module.exports = { ON, dull, palette, backdrop, impact, smear, finish };

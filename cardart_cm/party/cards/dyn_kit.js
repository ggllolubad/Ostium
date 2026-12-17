'use strict';
// DYN (Cole, 2026-12-08, after the STS2 reference pass): a trial look for cards that read at a glance. No room behind the
// subject: a saturated colour field in the card's own colours, a burst of rays from where the act lands, a light halo and
// an ink outline round the figure or object, the subject large and cropped by the frame, the camera tilted into the act.
// Grim stays in the palette (oxblood, bruise, verdigris, tallow) and the ink grain; the brightness goes to the subject.
// Opt-in only (DYN=1): nothing shipped uses it until Cole picks a direction.

// type of card from its effects, as the game counts them (Cole, 2026-12-09: the art follows the game): an attack is
// aimed at foes and deals damage (scripts/combat.gd _deals_damage: dmg, coup, dmg_per_element, execute), so a card that
// only applies Bleed or Mark, or only pushes or pulls, is not one; block and the like make a skill; the rest are powers
function typeOf(card) {
  const fx = (card && card.fx) || [], t = new Set(fx.map(f => f.t));
  if (card && ['enemy', 'all_enemies'].includes(card.target) && ['dmg', 'coup', 'dmg_per_element', 'execute'].some(x => t.has(x))) return 'attack';
  if (['block', 'ward', 'guard', 'armor', 'steal_block'].some(x => t.has(x))) return 'skill';
  return 'power';   // a mending, a draw, a rite: the amber field
}

// [field centre, field edge, burst, light]: one set per card type on physical cards, one per element otherwise
const PAL = {
  attack: ['#6a140e', '#160504', '#b0301c', '#f6cf96'],
  skill: ['#134652', '#04121a', '#25808a', '#d8f0e6'],
  power: ['#74510f', '#1a1005', '#c08a22', '#ffe6a8'],
  fire: ['#962c08', '#1c0603', '#e8661c', '#ffdc86'],
  frost: ['#1c5288', '#050e1e', '#4596d4', '#eef8ff'],
  lightning: ['#40197a', '#0b0518', '#7740c0', '#fff4a6'],
  water: ['#104274', '#030f1e', '#2c74b6', '#c8eaff'],
  toxin: ['#3a5410', '#0a1204', '#78a822', '#ecffa0'],
  void: ['#45125a', '#0c0412', '#8a30aa', '#f0d4ff'],
};
const palOf = (card, course) => PAL[course] && course !== 'physical' ? PAL[course] : PAL[typeOf(card)];

// the field: a radial of the colours about the focus, a burst of wedges from it, a hot core, ink grain over all
function backdrop(r, { W = 1120, H = 612, focus = [W / 2, H / 2], pal, rays = 16, seed = 1, core = 1 }) {
  const id = 'dyn' + seed, [c0, c1, cb, cl] = pal, [fx, fy] = focus;
  let s = `<defs><radialGradient id="${id}f" gradientUnits="userSpaceOnUse" cx="${fx}" cy="${fy}" r="${Math.hypot(W, H) * 0.62}"><stop offset="0" stop-color="${c0}"/><stop offset="0.55" stop-color="${mix(c0, c1, 0.55)}"/><stop offset="1" stop-color="${c1}"/></radialGradient>`
    + `<radialGradient id="${id}c" gradientUnits="userSpaceOnUse" cx="${fx}" cy="${fy}" r="${260 * core}"><stop offset="0" stop-color="${cl}" stop-opacity="0.9"/><stop offset="0.3" stop-color="${cl}" stop-opacity="0.45"/><stop offset="1" stop-color="${cb}" stop-opacity="0"/></radialGradient>`
    + `<radialGradient id="${id}r" gradientUnits="userSpaceOnUse" cx="${fx}" cy="${fy}" r="${Math.hypot(W, H) * 0.7}"><stop offset="0" stop-color="${cb}" stop-opacity="0.75"/><stop offset="0.6" stop-color="${cb}" stop-opacity="0.3"/><stop offset="1" stop-color="${cb}" stop-opacity="0.05"/></radialGradient>`
    + `<filter id="${id}g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="${seed % 97}"/><feColorMatrix values="0 0 0 0 0.05  0 0 0 0 0.03  0 0 0 0 0.02  0 0 0 -1.4 1.05"/></filter></defs>`;
  s += `<rect x="-40" y="-40" width="${W + 80}" height="${H + 80}" fill="url(#${id}f)"/>`;
  // the burst: wedges of uneven width, every other one, reaching past the frame
  const R = Math.hypot(W, H) * 1.2, a0 = r() * Math.PI * 2;
  let ws = '';
  for (let i = 0; i < rays; i++) {
    const a = a0 + (i / rays) * Math.PI * 2 + (r() - 0.5) * 0.12, w = (Math.PI * 2 / rays) * (0.28 + r() * 0.3);
    ws += `M${fx},${fy}L${(fx + Math.cos(a - w / 2) * R).toFixed(1)},${(fy + Math.sin(a - w / 2) * R).toFixed(1)}L${(fx + Math.cos(a + w / 2) * R).toFixed(1)},${(fy + Math.sin(a + w / 2) * R).toFixed(1)}Z`;
  }
  s += `<path d="${ws}" fill="url(#${id}r)" opacity="0.55"/>`;
  s += `<circle cx="${fx}" cy="${fy}" r="${260 * core}" fill="url(#${id}c)"/>`;
  s += `<rect width="${W}" height="${H}" filter="url(#${id}g)" opacity="0.55"/>`;
  return s;
}

// speed lines: tapered light streaks trailing behind the subject along the act's direction
function streaks(r, { from, dir, n = 9, len = 420, spread = 220, col = '#fff', op = 0.5 }) {
  const L = Math.hypot(dir[0], dir[1]) || 1, d = [dir[0] / L, dir[1] / L], nrm = [-d[1], d[0]];
  let s = '';
  for (let i = 0; i < n; i++) {
    const o = (i / (n - 1) - 0.5) * spread * 2 + (r() - 0.5) * 30, l = len * (0.5 + r() * 0.7), back = 40 + r() * 140, w = 3 + r() * 7;
    const p0 = [from[0] + nrm[0] * o - d[0] * back, from[1] + nrm[1] * o - d[1] * back], p1 = [p0[0] - d[0] * l, p0[1] - d[1] * l];
    s += `<path d="M${p0[0].toFixed(1)},${p0[1].toFixed(1)}L${(p1[0] + nrm[0] * w * 0.1).toFixed(1)},${(p1[1] + nrm[1] * w * 0.1).toFixed(1)}L${(p0[0] + nrm[0] * w).toFixed(1)},${(p0[1] + nrm[1] * w).toFixed(1)}Z" fill="${col}" opacity="${(op * (0.5 + r() * 0.5)).toFixed(2)}"/>`;
  }
  return s;
}

// the subject's ink outline and the light halo behind it (the value break STS2 cards all have)
function subjectFilter(id, light, { ink = '#120906', out = 4, halo = 14, haloOp = 0.6 } = {}) {
  return `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">`
    + `<feMorphology in="SourceAlpha" operator="dilate" radius="${halo}" result="hd"/><feGaussianBlur in="hd" stdDeviation="${halo * 0.7}" result="hb"/><feFlood flood-color="${light}" flood-opacity="${haloOp}"/><feComposite in2="hb" operator="in" result="halo"/>`
    + `<feMorphology in="SourceAlpha" operator="dilate" radius="${out}" result="od"/><feFlood flood-color="${ink}"/><feComposite in2="od" operator="in" result="line"/>`
    + `<feMerge><feMergeNode in="halo"/><feMergeNode in="line"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
}

// a physical blow lands as a graphic burst: a jagged star with a hot core and an ink edge, flecks thrown off it
function impact(r, p, R, pal, { dir = [1, 0] } = {}) {
  const n = 11, a0 = r() * Math.PI, pts = [], fl = [];
  for (let i = 0; i < n * 2; i++) { const a = a0 + i * Math.PI / n + (r() - 0.5) * 0.18, rr = i % 2 ? R * (0.34 + r() * 0.12) : R * (0.75 + r() * 0.55); pts.push([p[0] + Math.cos(a) * rr, p[1] + Math.sin(a) * rr]); }
  const d = pts.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ',' + q[1].toFixed(1)).join('') + 'Z';
  const inner = pts.map((q, i) => { const k = 0.55; return (i ? 'L' : 'M') + (p[0] + (q[0] - p[0]) * k).toFixed(1) + ',' + (p[1] + (q[1] - p[1]) * k).toFixed(1); }).join('') + 'Z';
  for (let i = 0; i < 9; i++) { const a = Math.atan2(dir[1], dir[0]) + (r() - 0.5) * 2.2, d0 = R * (1.0 + r() * 0.8), s0 = 3 + r() * 6, q = [p[0] + Math.cos(a) * d0, p[1] + Math.sin(a) * d0];
    fl.push(`<path d="M${(q[0] - Math.cos(a) * s0 * 3).toFixed(1)},${(q[1] - Math.sin(a) * s0 * 3).toFixed(1)}L${(q[0] - Math.sin(a) * s0 * 0.5).toFixed(1)},${(q[1] + Math.cos(a) * s0 * 0.5).toFixed(1)}L${(q[0] + Math.cos(a) * s0 * 2).toFixed(1)},${(q[1] + Math.sin(a) * s0 * 2).toFixed(1)}L${(q[0] + Math.sin(a) * s0 * 0.5).toFixed(1)},${(q[1] - Math.cos(a) * s0 * 0.5).toFixed(1)}Z" fill="${pal[3]}" stroke="#120906" stroke-width="2"/>`); }
  return `<g class="dynimp" transform="translate(${p[0].toFixed(1)},${p[1].toFixed(1)}) scale(__DYNIS__) translate(${(-p[0]).toFixed(1)},${(-p[1]).toFixed(1)})"><path d="${d}" fill="${pal[2]}" stroke="#120906" stroke-width="5" stroke-linejoin="round"/><path d="${inner}" fill="${pal[3]}"/><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(R * 0.2).toFixed(1)}" fill="#fffaf0"/>${fl.join('')}</g>`;
}

// a swing's smear: a thick crescent of light from where the blade comes to where it lands, sharp at both ends
function slash(p0, p1, bulge, pal, { w = 46 } = {}) {
  const m = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2], d = [p1[0] - p0[0], p1[1] - p0[1]], L = Math.hypot(d[0], d[1]) || 1, nrm = [-d[1] / L, d[0] / L];
  const c1 = [m[0] + nrm[0] * bulge, m[1] + nrm[1] * bulge], c2 = [m[0] + nrm[0] * (bulge - w), m[1] + nrm[1] * (bulge - w)], f = v => v.toFixed(1);
  const outer = `M${f(p0[0])},${f(p0[1])}Q${f(c1[0])},${f(c1[1])} ${f(p1[0])},${f(p1[1])}Q${f(c2[0])},${f(c2[1])} ${f(p0[0])},${f(p0[1])}Z`;
  const c3 = [m[0] + nrm[0] * (bulge - w * 0.3), m[1] + nrm[1] * (bulge - w * 0.3)];
  const core = `M${f(p0[0])},${f(p0[1])}Q${f(c1[0])},${f(c1[1])} ${f(p1[0])},${f(p1[1])}Q${f(c3[0])},${f(c3[1])} ${f(p0[0])},${f(p0[1])}Z`;
  return `<g class="dynslash"><path d="${outer}" fill="${pal[2]}" opacity="0.85" stroke="#120906" stroke-width="3"/><path d="${core}" fill="${pal[3]}"/></g>`;
}

// a swing's smear along an arc (points from the swing's start to where it lands): a crescent of light, widest just
// behind the blade, thinning to nothing where the swing began, inked on its outer edge
function smear(pts, piv, w, pal) {
  const n = pts.length, out = [], inn = [], core = [], f = v => v.toFixed(1);
  for (let i = 0; i < n; i++) { const t = i / (n - 1), prof = Math.pow(t, 1.3) * (t > 0.9 ? (1 - t) * 10 * 0.6 + 0.4 : 1), p = pts[i], d = [p[0] - piv[0], p[1] - piv[1]], L = Math.hypot(d[0], d[1]) || 1, u = [d[0] / L, d[1] / L];
    out.push([p[0] + u[0] * w * 0.15 * prof, p[1] + u[1] * w * 0.15 * prof]); inn.push([p[0] - u[0] * w * prof, p[1] - u[1] * w * prof]); core.push([p[0] - u[0] * w * 0.45 * prof, p[1] - u[1] * w * 0.45 * prof]); }
  const poly = (a, b) => 'M' + a.map(q => f(q[0]) + ',' + f(q[1])).join('L') + 'L' + b.slice().reverse().map(q => f(q[0]) + ',' + f(q[1])).join('L') + 'Z';
  return `<g class="dynslash"><path d="${poly(out, inn)}" fill="${pal[2]}" opacity="0.9" stroke="#120906" stroke-width="3" stroke-linejoin="round"/><path d="${poly(out, core)}" fill="${pal[3]}"/></g>`;
}

function mix(a, b, t) {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

module.exports = { impact, slash, smear, typeOf, PAL, palOf, backdrop, streaks, subjectFilter, mix, ON: () => !!process.env.DYN };

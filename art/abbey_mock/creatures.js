// The yard's small life and loose things, drawn as Living Ink cut-outs that always face the camera (Cole, 2026-12-05:
// cat, crows, chickens, a mule at the cart; sacks, baskets, onion strings). Each takes the screen point of its foot (p),
// the scale in px per metre there (s), the time in seconds (t) and a facing (dir = 1 faces right, -1 left), and returns
// SVG. Their shapes are given in metres, y up.
'use strict';
const fs = require('fs');
const path = require('path');
const INK = '#14100c';
const f1 = v => Math.round(v * 10) / 10;
function shape(p, s, dir, pts, fill, w = 1.6, extra = '') {
  return `<path d="M${pts.map(([x, y]) => f1(p[0] + x * s * dir) + ' ' + f1(p[1] - y * s)).join(' L')} Z" fill="${fill}" stroke="${INK}" stroke-width="${f1(Math.max(0.7, Math.min(2.2, s * 0.03)) * w / 1.6)}" stroke-linejoin="round"${extra}/>`;
}
function line(p, s, dir, pts, col, w) { return `<path d="M${pts.map(([x, y]) => f1(p[0] + x * s * dir) + ' ' + f1(p[1] - y * s)).join(' L')}" fill="none" stroke="${col}" stroke-width="${f1(Math.max(0.6, w * s))}" stroke-linecap="round" stroke-linejoin="round"/>`; }
const shadow = (p, s, rx, op = 0.45) => `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(rx * s)}" ry="${f1(rx * s * 0.25)}" fill="#03040a" opacity="${op}"/>`;
const arc = (cx, cy, rx, ry, a0, a1, n = 10) => Array.from({ length: n + 1 }, (_, k) => { const a = a0 + (a1 - a0) * k / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });

// a mule standing in the shafts, head low, an ear turning now and then, tail swishing
function mule(p, s, t, dir = 1) {
  const ear = Math.sin(t * 0.9) > 0.7 ? 0.08 : 0, sw = Math.sin(t * 1.7) * 0.08, hd = Math.sin(t * 0.4) * 0.03;
  const coat = '#5a4a3c', dark = '#3a2e24', belly = '#7a6a58';
  let o = shadow(p, s, 1.1);
  for (const [x, ph] of [[-0.62, 0], [0.5, 1]]) o += shape(p, s, dir, [[x - 0.07, 0], [x + 0.06, 0], [x + 0.07, 0.62], [x - 0.08, 0.66]], dark, 1.2);   // far legs
  o += line(p, s, dir, [[-0.95, 1.05], [-1.08, 0.75 + sw], [-1.1, 0.45 + sw * 1.4]], dark, 0.05) + line(p, s, dir, [[-1.1, 0.5 + sw * 1.4], [-1.13, 0.35 + sw * 1.5]], '#1a140e', 0.09);   // tail and its brush
  o += shape(p, s, dir, [[-0.95, 0.68], [-1.0, 1.0], [-0.85, 1.22], [-0.3, 1.18], [0.35, 1.2], [0.62, 1.25], [0.8, 1.1], [0.78, 0.8], [0.6, 0.66], [0.1, 0.62], [-0.5, 0.64]], coat);   // barrel
  o += shape(p, s, dir, [[-0.6, 0.66], [0.55, 0.66], [0.45, 0.72], [-0.5, 0.72]], belly, 1, ' opacity="0.7"');
  o += shape(p, s, dir, [[0.62, 1.2], [0.88, 1.42 + hd], [1.05, 1.36 + hd], [0.95, 1.05], [0.78, 0.95]], coat);   // neck
  o += shape(p, s, dir, [[0.92, 1.44 + hd], [1.1, 1.38 + hd], [1.35, 1.02 + hd], [1.32, 0.92 + hd], [1.2, 0.92 + hd], [1.0, 1.18 + hd]], coat);   // long head, low
  o += shape(p, s, dir, [[1.27, 0.95 + hd], [1.36, 0.98 + hd], [1.34, 0.9 + hd], [1.24, 0.9 + hd]], '#2a2420', 1);   // muzzle
  o += shape(p, s, dir, [[0.94, 1.42 + hd], [0.9 + ear, 1.72 + hd], [0.98, 1.44 + hd]], coat, 1.2) + shape(p, s, dir, [[1.0, 1.42 + hd], [1.02 + ear * 0.5, 1.7 + hd], [1.07, 1.4 + hd]], coat, 1.2);   // the ears
  o += `<circle cx="${f1(p[0] + 1.07 * s * dir)}" cy="${f1(p[1] - (1.3 + hd) * s)}" r="${f1(Math.max(0.8, 0.025 * s))}" fill="#0a0806"/>`;
  o += line(p, s, dir, [[0.7, 1.25], [0.86, 1.46 + hd]], '#2a2018', 0.04);   // mane
  o += shape(p, s, dir, [[0.58, 1.28], [0.72, 1.28], [0.84, 0.92], [0.7, 0.86]], '#4a3020', 1.2) + line(p, s, dir, [[0.65, 1.27], [0.78, 0.89]], '#8a7a5a', 0.02);   // the collar
  o += shape(p, s, dir, [[-0.55, 1.22], [0.3, 1.24], [0.28, 0.82], [-0.52, 0.8]], '#5a2a24', 1.2) + line(p, s, dir, [[-0.5, 0.86], [0.24, 0.88]], '#c8a860', 0.015);   // a worn blanket
  for (const [x, ph] of [[-0.7, 0.5], [0.42, 1.5]]) o += shape(p, s, dir, [[x - 0.08, 0], [x + 0.07, 0], [x + 0.09, 0.7], [x - 0.1, 0.72]], coat, 1.3) + shape(p, s, dir, [[x - 0.09, 0], [x + 0.08, 0], [x + 0.07, 0.07], [x - 0.08, 0.07]], '#1a140e', 1);   // near legs, hooves
  o += line(p, s, dir, [[-0.3, 0.6], [-0.2, 0.68], [-0.25, 0.75]], '#2a2016', 0.02);   // mud caked on the legs
  return o;
}
// a cat sat upright, tail round its feet, the tip flicking; it looks round now and then
function cat(p, s, t, dir = 1) {
  const look = Math.sin(t * 0.5) > 0.5 ? -1 : 1, flick = Math.sin(t * 3.1) * 0.03;
  let o = shadow(p, s, 0.16, 0.5);
  o += shape(p, s, dir, [[-0.12, 0], [0.1, 0], [0.12, 0.08], [0.08, 0.2], [0.04, 0.27], [-0.06, 0.27], [-0.12, 0.16], [-0.14, 0.06]], '#2a2622');
  o += line(p, s, dir, [[-0.12, 0.03], [-0.2, 0.05], [-0.24, 0.1 + flick], [-0.22, 0.16 + flick * 2]], '#2a2622', 0.035);
  const hx = 0.01 * look;
  o += shape(p, s, dir * look, [[-0.06 + hx, 0.26], [0.07, 0.26], [0.08, 0.33], [0.06, 0.39], [0.04, 0.35], [-0.01, 0.36], [-0.04, 0.4], [-0.06, 0.34]], '#2a2622');
  o += `<circle cx="${f1(p[0] + 0.035 * s * dir * look)}" cy="${f1(p[1] - 0.32 * s)}" r="${f1(Math.max(0.6, 0.01 * s))}" fill="#c8b040"/>`;
  return o;
}
// a hen pecking: head down to the mud, then up and looking
function hen(p, s, t, dir = 1, col = '#8a5a30', seed = 1) {
  const r0 = rng(seed); s *= 0.85 + r0() * 0.3; col = mixc(col, r0() < 0.5 ? '#2a1a10' : '#e8dcc0', r0() * 0.35);
  const pk = Math.max(0, Math.sin(t * (1.8 + r0()) + seed)) ** 3, hy = -0.12 * pk, hx = 0.06 * pk;
  let o = shadow(p, s, 0.16);
  o += line(p, s, dir, [[-0.03, 0.12], [-0.04, 0]], '#c8901a', 0.012) + line(p, s, dir, [[0.03, 0.12], [0.05, 0]], '#c8901a', 0.012);
  o += shape(p, s, dir, [[-0.16, 0.2], [-0.2, 0.3], [-0.12, 0.26], [-0.02, 0.12], [0.1, 0.13], [0.15, 0.2], [0.05, 0.26], [-0.08, 0.27]], col);   // body and tail
  o += line(p, s, dir, [[-0.06, 0.2], [0.04, 0.17]], '#3a2410', 0.012);
  o += shape(p, s, dir, [[0.1 + hx, 0.2 + hy], [0.14 + hx, 0.32 + hy], [0.19 + hx, 0.33 + hy], [0.2 + hx, 0.27 + hy], [0.13, 0.17]], col);   // neck and head
  o += shape(p, s, dir, [[0.14 + hx, 0.33 + hy], [0.16 + hx, 0.37 + hy], [0.19 + hx, 0.34 + hy]], '#b02a20', 1) + shape(p, s, dir, [[0.2 + hx, 0.31 + hy], [0.25 + hx, 0.3 + hy], [0.2 + hx, 0.29 + hy]], '#d8a020', 0.8);
  return o;
}
// a crow on a ridge or the wall: hunched, head turning, sometimes a stretch of the wings
function crow(p, s, t, dir = 1) {
  const turn = Math.sin(t * 0.8 + p[0]) > 0.3 ? 1 : -1, stretch = Math.max(0, Math.sin(t * 0.6 + p[1]) - 0.85) * 6;
  let o = line(p, s, dir, [[-0.02, 0.06], [-0.03, 0]], '#1a1a1a', 0.012) + line(p, s, dir, [[0.03, 0.06], [0.04, 0]], '#1a1a1a', 0.012);
  o += shape(p, s, dir, [[-0.2, 0.08], [-0.12, 0.12], [0.06, 0.08], [0.12, 0.16], [0.08, 0.26], [-0.04, 0.24], [-0.1, 0.16]], '#14141a');
  if (stretch > 0) o += shape(p, s, dir, [[-0.04, 0.2], [-0.3, 0.3 + stretch * 0.1], [-0.12, 0.16]], '#1a1a22');
  o += shape(p, s, dir * turn, [[0.04, 0.24], [0.12, 0.26], [0.2, 0.24], [0.12, 0.2], [0.06, 0.2]], '#14141a') + `<circle cx="${f1(p[0] + 0.09 * s * dir * turn)}" cy="${f1(p[1] - 0.235 * s)}" r="${f1(Math.max(0.5, 0.008 * s))}" fill="#8a8a8a"/>`;
  return o;
}
// seeded variety: every prop is built from its own seed, so no two are the same (Cole, 2026-12-05: "variations so there
// is variety and complexity and not a copy and paste feeling")
function rng(seed) { let x = (seed * 2654435761) >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
const mixc = (a, b, t) => { const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

// ---- the figure-kit sprites (props_kit.js, baked by props_bake.py into art/party/out/props). When a scene has bound
// its defs (bind), each kind below draws its sprite instead of the flat shapes after it: the picture embedded once
// per frame as an <image> in the defs, placed with <use> at its anchor, scaled from its px-per-metre to the scene's.
const SPR_DIR = path.join(__dirname, '../party/out/props');
const SPR = fs.existsSync(path.join(SPR_DIR, 'manifest.json')) ? JSON.parse(fs.readFileSync(path.join(SPR_DIR, 'manifest.json'), 'utf8')) : {};
let DEFS = null, USED = new Set(), LIGHT = 'yard';
function bind(defs, light = 'yard') { DEFS = defs; USED = new Set(); LIGHT = light; }
function spr(names, p, s, o = {}) {
  const name = names.find(n => SPR[n]); if (!name || !DEFS) return null; const m = SPR[name];
  if (!USED.has(name)) { USED.add(name); DEFS.push(`<image id="spr_${name}" width="${m.w}" height="${m.h}" href="data:image/png;base64,${fs.readFileSync(path.join(SPR_DIR, name + '.png')).toString('base64')}"/>`); }
  if (!USED.has('tone')) { USED.add('tone'); DEFS.push(LIGHT === 'yard' ? '<filter id="spr_tone" color-interpolation-filters="sRGB"><feColorMatrix values="0.7 0.02 0.02 0 0  0.02 0.7 0.04 0 0  0.03 0.05 0.8 0 0.01  0 0 0 1 0"/></filter>'
    : '<filter id="spr_tone" color-interpolation-filters="sRGB"><feColorMatrix values="0.86 0.04 0 0 0  0.02 0.78 0 0 0  0 0.02 0.68 0 0  0 0 0 1 0"/></filter>'); }
  const k = s / m.ppm;
  return (o.shadow ? shadow(p, s, o.shadow, o.shOp ?? 0.5) : '') + `<use href="#spr_${name}" filter="url(#spr_tone)" transform="translate(${f1(p[0])} ${f1(p[1])})${o.rot ? ` rotate(${f1(o.rot)})` : ''} scale(${k.toFixed(4)}) translate(${f1(-m.ax)} ${f1(-m.ay)})"/>`;
}
const md = (a, n) => ((Math.round(a) % n) + n) % n;
const lit = (kind, i) => [`${kind}_${LIGHT}_${i}`, `${kind}_room_${i}`, `${kind}_yard_${i}`];
const SPRITE = {
  barrel: (p, s, t, dir, k, seed) => spr(lit('barrel', md(seed, 10)), p, s, { shadow: 0.36 }),
  sack: (p, s, t, dir, k, seed) => spr(lit('sack', md(seed, 8)), p, s, { shadow: 0.3 }),
  basket: (p, s, t, dir, k, seed) => spr(lit('basket', md(seed, 8)), p, s, { shadow: 0.3 }),
  onions: (p, s, t, dir, k, seed) => spr(lit('onions', md(seed, 6)), p, s, { rot: Math.sin(t * 0.9 + seed) * 2 }),
  hanging: (p, s, t, dir, k, seed) => spr(lit('hanging', md(seed, 5)), p, s, { rot: Math.sin(t * 0.7 + seed) * 1.5 }),
  jar: (p, s, t, dir, k, seed) => spr(lit('jar', md(seed, 6)), p, s, { shadow: 0.08, shOp: 0.4 }),
  bottle: (p, s, t, dir, k, seed) => spr(lit('bottle', md(seed, 6)), p, s, { shadow: 0.05, shOp: 0.4 }),
  cheese: (p, s, t, dir, k, seed) => spr(lit('cheese', md(seed, 3)), p, s, { shadow: 0.1, shOp: 0.4 }),
  candles: (p, s, t, dir, k, seed) => spr(lit('candles', md(seed, 4)), p, s),
  roll: (p, s, t, dir, k, seed) => spr(lit('roll', md(seed, 4)), p, s, { shadow: 0.15, shOp: 0.4 }),
  yew: (p, s, t, dir, k, seed) => spr(lit('yew', md(seed, 4)), p, s, { shadow: 0.7, shOp: 0.55 }),
  oak: (p, s, t, dir, k, seed) => spr(lit('oak', md(seed, 3)), p, s, { shadow: 3.2, shOp: 0.5 }),
  herb: (p, s, t, dir, k, seed) => spr(lit('herb', md(seed, 8)), p, s, { shadow: 0.2, shOp: 0.4 }),
  hen: (p, s, t, dir, col, seed) => { const pl = { '#8a5a30': ['brown', 'buff', 'speckle'], '#c8b8a0': ['white', 'speckle'], '#5a3a24': ['black', 'brown'] }[col] || ['brown'], r0 = rng(seed);
    const pick = pl[Math.floor(r0() * pl.length)], pk = Math.sin(t * (1.8 + r0()) + seed) > 0.55 ? 1 : 0;
    return spr([`hen_${LIGHT}_${pick}_${dir > 0 ? 'r' : 'l'}_${pk}`, `hen_yard_${pick}_${dir > 0 ? 'r' : 'l'}_${pk}`], p, s * (0.9 + r0() * 0.2), { shadow: 0.16 }); },
  cat: (p, s, t, dir) => spr([`cat_${LIGHT}_0_${dir > 0 ? 'r' : 'l'}_${Math.sin(t * 3.1) > 0.6 ? 1 : 0}`], p, s, { shadow: 0.16 }),
  crow: (p, s, t, dir) => spr([`crow_yard_0_${dir > 0 ? 'r' : 'l'}_${Math.sin(t * 0.6 + p[1]) > 0.85 ? 1 : 0}`], p, s, { shadow: 0.1, shOp: 0.3 }),
  anvil: (p, s, t, dir, k, seed) => spr([`anvil_${LIGHT}_0_${dir > 0 ? 'r' : 'l'}_${k ? 1 : 0}`], p, s, { shadow: 0.42 }),
  loaf: (p, s, t, dir, k, seed) => spr(lit('loaf', md(seed, 3)), p, s, { shadow: 0.1, shOp: 0.4 }),
  bowl: (p, s, t, dir, k, seed) => spr(lit('bowl', md(seed, 3)), p, s, { shadow: 0.08, shOp: 0.4 }),
  tankard: (p, s, t, dir, k, seed) => spr(lit('tankard', md(seed, 3)), p, s, { shadow: 0.05, shOp: 0.4 }),
  jug: (p, s, t, dir, k, seed) => spr(lit('jug', md(seed, 2)), p, s, { shadow: 0.07, shOp: 0.4 }),
  cloak: (p, s, t, dir, k, seed) => spr(lit('cloak', md(seed, 5)), p, s, { rot: Math.sin(t * 0.5 + seed) * 0.6 }),
  traveller: (p, s, t, dir, k, seed) => spr([`traveller_room_${md(seed, 8)}_${dir > 0 ? 'r' : 'l'}_0`], p, s, { shadow: 0.35, shOp: 0.4 }),
  monk: (p, s, t, dir, k, seed) => spr([`monk_yard_${md(seed, 4)}_${dir > 0 ? 'r' : 'l'}_${Math.floor(t * 2.2 + seed) % 2}`], p, s, { shadow: 0.3 }),
  mule: (p, s, t, dir) => spr([`mule_yard_0_${dir > 0 ? 'r' : 'l'}_${Math.sin(t * 0.9) > 0.7 ? 1 : 0}`], p, s, { shadow: 0.9 }),
};
// a sack: stood up, slumped or lying on its side; hessian of different shades, patched, tied high or low, some open with
// grain or flour spilling, some stencilled with the order's mark
function sack(p, s, t, dir = 1, k = 0, seed = 1) {
  const r = rng(seed), kind = r() < 0.25 ? 'lying' : r() < 0.3 ? 'open' : 'stood', cloth = mixc(['#5e5038', '#6a5a3e', '#544630', '#72624a'][Math.floor(r() * 4)], '#1e1810', r() * 0.3);
  const lean = (r() - 0.5) * 0.12, wid = 0.26 + r() * 0.1, h = kind === 'lying' ? 0.34 + r() * 0.06 : 0.55 + r() * 0.3, sag = 0.04 + r() * 0.08;
  let o = shadow(p, s, kind === 'lying' ? 0.5 : wid + 0.06);
  let body;
  if (kind === 'lying') { const L = 0.75 + r() * 0.25; body = [[-L / 2, 0], [L / 2, 0], [L / 2 + 0.06, h * 0.45], [L / 2 - 0.04, h * 0.9], [L / 2 - 0.18, h], [-L / 2 + 0.1, h * (0.92 - sag)], [-L / 2 - 0.02, h * 0.5]];
    o += shape(p, s, dir, body, cloth) + line(p, s, dir, [[L / 2 - 0.02, h * 0.3], [L / 2 + 0.16, h * 0.25], [L / 2 + 0.22, h * 0.38]], mixc(cloth, '#000', 0.3), 0.03);
    for (let i = 0; i < 3; i++) o += line(p, s, dir, [[-L / 2 + 0.15 + i * 0.2, h * 0.15], [-L / 2 + 0.2 + i * 0.2, h * (0.7 + r() * 0.2)]], mixc(cloth, '#000', 0.35), 0.01); }
  else { const top = kind === 'open' ? h * 0.85 : h; body = [[-wid, 0], [wid, 0], [wid + 0.04, 0.2], [wid - 0.03 + lean, h * 0.7], [0.1 + lean, top * 0.9], [0.12 + lean, top], [-0.09 + lean, top], [-0.07 + lean, top * (0.88 - sag)], [-wid + 0.02 + lean, h * 0.68], [-wid - 0.04, 0.24]];
    o += shape(p, s, dir, body, cloth);
    if (kind === 'open') { o += shape(p, s, dir, [[-0.14 + lean, top * 0.9], [0.16 + lean, top * 0.92], [0.12 + lean, top + 0.04], [-0.1 + lean, top + 0.03]], r() < 0.5 ? '#d8cfb8' : '#c8a860', 1);
      const sp = r() < 0.5 ? '#d8cfb8' : '#c8a860'; o += shape(p, s, dir, [[wid - 0.05, 0.02], [wid + 0.3, 0], [wid + 0.25, 0.04], [wid, 0.08]], sp, 0.6, ' opacity="0.85"'); }
    else o += line(p, s, dir, [[-0.1 + lean, top * 0.88], [0.13 + lean, top * 0.9]], '#3a2a18', 0.03) + line(p, s, dir, [[0.12 + lean, top * 0.89], [0.2 + lean, top * 0.8]], '#3a2a18', 0.012);
    for (let i = 0; i < 2 + Math.floor(r() * 3); i++) { const x = -wid + 0.1 + r() * wid * 1.6; o += line(p, s, dir, [[x, 0.06], [x + lean + (r() - 0.5) * 0.1, h * (0.45 + r() * 0.3)]], mixc(cloth, '#000', 0.35), 0.01); } }
  // its shadow side away from the light, the weave of the hessian, a highlight where it bulges
  { const hh = kind === 'lying' ? 0.34 : 0.7; o += shape(p, s, dir, [[0.05, 0.02], [0.3, 0.02], [0.33, hh * 0.3], [0.22, hh * 0.75], [0.08, hh * 0.85], [0.12, hh * 0.4]], '#05060a', 0.01, ' opacity="0.32"');
    for (let i = 0; i < 7; i++) { const y = 0.06 + i * hh * 0.11; o += line(p, s, dir, [[-0.26, y], [0.26, y + 0.01]], '#120e08', 0.004).replace('stroke-linecap', 'opacity="0.35" stroke-linecap'); }
    o += line(p, s, dir, [[-0.2, hh * 0.25], [-0.14, hh * 0.55]], '#c8b890', 0.016).replace('stroke-linecap', 'opacity="0.45" stroke-linecap'); }
  if (r() < 0.35) { const x = (r() - 0.6) * 0.2, y = 0.12 + r() * 0.2; o += shape(p, s, dir, [[x, y], [x + 0.12, y + 0.01], [x + 0.11, y + 0.12], [x - 0.01, y + 0.11]], mixc(cloth, r() < 0.5 ? '#2a2016' : '#b8a888', 0.35), 0.8) + line(p, s, dir, [[x, y + 0.02], [x + 0.11, y + 0.03]], '#d8c8a0', 0.006); }   // a patch
  if (kind !== 'lying' && r() < 0.3) o += `<circle cx="${f1(p[0] + 0.02 * s * dir)}" cy="${f1(p[1] - h * 0.42 * s)}" r="${f1(0.07 * s)}" fill="none" stroke="#3a2a1a" stroke-width="${f1(Math.max(0.6, 0.012 * s))}" opacity="0.7"/>`;   // the order's ring, stencilled
  o += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1] - h * 0.5 * s)}" rx="${f1(0.14 * s)}" ry="${f1(0.06 * s)}" fill="#e8e0cc" opacity="${f1(r() * 0.2)}"/>` + line(p, s, dir, [[-wid - 0.04, 0.03], [wid + 0.04, 0.04]], '#2a2016', 0.03);
  return o;
}
// a basket: round or long, deep or shallow, of loaves, apples, eggs or turnips, sometimes under a cloth
function basket(p, s, t, dir = 1, k = 0, seed = 1) {
  const r = rng(seed), w = 0.24 + r() * 0.16, h = 0.18 + r() * 0.14, wick = mixc('#8a6a3a', r() < 0.5 ? '#3a2a14' : '#b89a60', r() * 0.4);
  const load = ['loaf', 'loaf', 'apple', 'egg', 'turnip'][Math.floor(r() * 5)];
  let o = shadow(p, s, w + 0.04);
  o += shape(p, s, dir, [[-w, 0], [w, 0], [w + 0.05, h], [-w - 0.05, h]], wick);
  for (let i = 1; i <= 3; i++) o += line(p, s, dir, [[-w - i * 0.012, i * h / 4], [w + i * 0.012, i * h / 4]], mixc(wick, '#000', 0.45), 0.009);
  for (let x = -w + 0.04; x < w; x += 0.07 + r() * 0.03) o += line(p, s, dir, [[x, 0], [x * 1.15, h]], mixc(wick, '#000', 0.35), 0.007);
  if (r() < 0.25) { o += shape(p, s, dir, [[-w - 0.06, h], [w + 0.06, h - 0.01], [w * 0.6, h + 0.12], [-w * 0.2, h + 0.15], [-w * 0.8, h + 0.1]], mixc('#c8bca0', '#7a2a24', r() < 0.5 ? 0 : 0.6), 1); return o; }   // a cloth over it
  const cols = { loaf: ['#c8924a', '#b07a3a', '#d8a860'], apple: ['#9a2a20', '#7a8a30', '#b8442a'], egg: ['#e8dcc4', '#c8a880', '#f0e8d8'], turnip: ['#d8c8b8', '#9a5a8a', '#e0d0c0'] }[load];
  const n = 3 + Math.floor(r() * 4), rr = load === 'loaf' ? 0.1 : load === 'egg' ? 0.045 : 0.065;
  for (let i = 0; i < n; i++) { const x = -w + rr + r() * (2 * w - 2 * rr), y = h - 0.02 + r() * 0.07, rx = rr * (0.85 + r() * 0.35), ry = rx * (load === 'loaf' ? 0.62 : load === 'egg' ? 1.25 : 0.9);
    o += shape(p, s, dir, [...Array(12)].map((_, j) => [x + Math.cos(j / 12 * Math.PI * 2) * rx, y + ry + Math.sin(j / 12 * Math.PI * 2) * ry]), cols[Math.floor(r() * 3)], 1);
    if (load === 'loaf') o += line(p, s, dir, [[x - rx * 0.4, y + ry * 1.4], [x + rx * 0.3, y + ry * 1.6]], '#6a3a18', 0.008); }
  return o;
}
// a string of onions or garlic, or a bunch of herbs drying, hung from a hook: a braided straw cord with the bulbs packed
// round it (each its own size and turn, papery and lit on one side), or stems tied and fanning down; each its own length
function onions(p, s, t, dir = 1, k = 0, seed = 1) {
  const r = rng(seed), kind = ['onion', 'onion', 'garlic', 'herb'][Math.floor(r() * 4)], n = 5 + Math.floor(r() * 6), sway = Math.sin(t * (0.8 + r() * 0.6) + seed) * 0.02;
  let o = line(p, s, dir, [[-0.02, 0.02], [0, -0.06], [0.02, 0.02]], '#2a2a2a', 0.008);   // the hook
  if (kind === 'herb') {
    const L = 0.35 + r() * 0.15, c0 = ['#5a6a3a', '#6a6a3a', '#4a5a40'][Math.floor(r() * 3)];
    o += line(p, s, dir, [[0, -0.06], [sway, -0.12]], '#8a7440', 0.01);
    for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.09 + (r() - 0.5) * 0.05, l = L * (0.7 + r() * 0.3), x1 = sway + Math.sin(a) * l, y1 = -0.12 - Math.cos(a) * l;
      o += line(p, s, dir, [[sway, -0.12], [x1, y1]], '#4a4028', 0.008);
      for (let q = 0; q < 4; q++) { const tq = 0.4 + q * 0.15, x = sway + Math.sin(a) * l * tq, y = -0.12 - Math.cos(a) * l * tq; o += shape(p, s, dir, [[x, y], [x + 0.03, y - 0.015], [x + 0.045, y - 0.04], [x + 0.01, y - 0.02]], mixc(c0, q % 2 ? '#8a8a5a' : '#2a3420', r() * 0.5), 0.4); } }
    return o + shape(p, s, dir, [[sway - 0.025, -0.1], [sway + 0.025, -0.1], [sway + 0.025, -0.14], [sway - 0.025, -0.14]], '#8a7448', 0.6);
  }
  const L = n * 0.075 + 0.1;
  const cord = []; for (let i = 0; i <= 10; i++) { const y = -0.06 - i / 10 * L; cord.push([sway * (i / 10) + Math.sin(i * 1.7) * 0.008, y]); }
  o += line(p, s, dir, cord, '#a89050', 0.016) + line(p, s, dir, cord.map(([x, y], i) => [x + (i % 2 ? 0.01 : -0.01), y]), '#6a5a30', 0.006);
  for (let i = 0; i < n; i++) {
    const y = -0.14 - i * 0.07, side = i % 2 ? 1 : -1, x = sway * ((i + 1) / n) + side * (0.03 + r() * 0.02), rr = (kind === 'garlic' ? 0.032 : 0.04) * (0.8 + r() * 0.45), tilt = side * (0.2 + r() * 0.3);
    const col = kind === 'garlic' ? mixc('#e8e0d0', '#c8b8b0', r()) : mixc(['#b8823a', '#a8642a', '#8a3a3a', '#c8a050'][Math.floor(r() * 4)], '#3a2010', r() * 0.2);
    const pts = []; for (let j = 0; j < 14; j++) { const a = j / 14 * Math.PI * 2; const bulge = a > Math.PI * 1.1 && a < Math.PI * 1.9 ? 0.7 : 1; pts.push([x + Math.cos(a + tilt) * rr * bulge, y + Math.sin(a + tilt) * rr * 1.05]); }
    o += shape(p, s, dir, pts, col, 0.8);
    o += line(p, s, dir, [[x - rr * 0.55, y + rr * 0.1], [x - rr * 0.2, y + rr * 0.7]], mixc(col, '#fff4d8', 0.5), 0.006);   // the papery skin catching the light
    if (kind === 'garlic') for (const dx of [-0.4, 0, 0.4]) o += line(p, s, dir, [[x + dx * rr, y - rr * 0.9], [x + dx * rr * 0.8, y + rr * 0.9]], mixc(col, '#6a5a50', 0.5), 0.004);
    o += line(p, s, dir, [[x, y + rr], [x - side * 0.02, y + rr + 0.03]], '#8a7a40', 0.006);   // the dried top
  }
  return o;
}


// ---- the Almonry's stock on its shelves (Cole, 2026-12-05: every one its own; no two alike)
// a crock or jar: squat or tall, stoneware or glazed, stoppered with wax, cloth or a wooden bung, a label or none
function jar(p, s, t, dir = 1, k = 0, seed = 1) {
  const r = rng(seed), w = 0.06 + r() * 0.05, h = 0.12 + r() * 0.14, col = ['#8a7a64', '#5a4a3a', '#6a7a6a', '#a8844a', '#4a5a6a'][Math.floor(r() * 5)], sh = 0.7 + r() * 0.3;
  let o = shape(p, s, dir, [[-w * sh, 0], [w * sh, 0], [w, h * 0.3], [w * (0.9 + r() * 0.1), h * 0.75], [w * 0.55, h * 0.9], [w * 0.55, h], [-w * 0.55, h], [-w * 0.55, h * 0.9], [-w * (0.9 + r() * 0.1), h * 0.75], [-w, h * 0.3]], col, 1.1);
  o += line(p, s, dir, [[-w * 0.7, h * 0.55], [-w * 0.6, h * 0.25]], mixc(col, '#fff', 0.35), 0.006);
  const cap = r(); o += cap < 0.4 ? shape(p, s, dir, [[-w * 0.6, h], [w * 0.6, h], [w * 0.5, h + 0.03], [-w * 0.5, h + 0.03]], '#8a2a22', 0.8) : cap < 0.75 ? shape(p, s, dir, [[-w * 0.7, h - 0.01], [w * 0.7, h - 0.01], [w * 0.4, h + 0.04], [-w * 0.4, h + 0.04]], '#c8bca0', 0.8) : shape(p, s, dir, [[-w * 0.35, h], [w * 0.35, h], [w * 0.3, h + 0.04], [-w * 0.3, h + 0.04]], '#6a4a2a', 0.8);
  if (r() < 0.5) o += shape(p, s, dir, [[-w * 0.6, h * 0.35], [w * 0.6, h * 0.35], [w * 0.6, h * 0.6], [-w * 0.6, h * 0.6]], '#d8ccaa', 0.6);
  return o;
}
// a bottle of tonic: green, brown or clear, long neck or short, a cork, sometimes a seal of wax
function bottle(p, s, t, dir = 1, k = 0, seed = 1) {
  const r = rng(seed), w = 0.035 + r() * 0.03, h = 0.14 + r() * 0.12, nk = 0.04 + r() * 0.06, col = ['#3a5a3a', '#5a3a1a', '#8a9aa0', '#2a3a4a', '#6a2a2a'][Math.floor(r() * 5)];
  let o = shape(p, s, dir, [[-w, 0], [w, 0], [w, h * 0.7], [w * 0.4, h * 0.82], [w * 0.35, h + nk], [-w * 0.35, h + nk], [-w * 0.4, h * 0.82], [-w, h * 0.7]], col, 1, ' opacity="0.92"');
  o += line(p, s, dir, [[-w * 0.55, h * 0.1], [-w * 0.55, h * 0.6]], '#e8f0f0', 0.006) + shape(p, s, dir, [[-w * 0.3, h + nk], [w * 0.3, h + nk], [w * 0.25, h + nk + 0.025], [-w * 0.25, h + nk + 0.025]], r() < 0.3 ? '#8a2a22' : '#a8844a', 0.7);
  return o;
}
// a cheese: a whole wheel on its edge, a cut wheel, or a little round in wax
function cheese(p, s, t, dir = 1, k = 0, seed = 1) {
  const r = rng(seed), kind = r(), rr = 0.09 + r() * 0.07, col = mixc('#d8b060', '#a87a30', r());
  if (kind < 0.4) return shape(p, s, dir, [...Array(14)].map((_, i) => [Math.cos(i / 14 * Math.PI * 2) * rr, rr + Math.sin(i / 14 * Math.PI * 2) * rr]), col) + line(p, s, dir, [[-rr * 0.6, rr], [rr * 0.6, rr]], mixc(col, '#000', 0.3), 0.006);
  if (kind < 0.75) return shape(p, s, dir, [[-rr * 1.3, 0], [rr * 1.3, 0], [rr * 1.3, rr * 0.7], [-rr * 1.3, rr * 0.7]], col) + shape(p, s, dir, [[rr * 0.2, rr * 0.7], [rr * 1.3, rr * 0.7], [rr * 1.3, 0.01], [rr * 0.2, rr * 0.4]], '#f0d890', 0.8);
  return shape(p, s, dir, [...Array(12)].map((_, i) => [Math.cos(i / 12 * Math.PI * 2) * rr * 0.7, rr * 0.5 + Math.sin(i / 12 * Math.PI * 2) * rr * 0.5]), r() < 0.5 ? '#8a2a22' : '#3a2a20');
}
// candles: a bundle tied with twine, or a few loose of different lengths
function candles(p, s, t, dir = 1, k = 0, seed = 1) {
  const r = rng(seed), n = 3 + Math.floor(r() * 5), lying = r() < 0.4; let o = '';
  for (let i = 0; i < n; i++) { const x = (i - n / 2) * 0.03, h = 0.16 + r() * 0.12, c = mixc('#e4d8b8', '#c8b890', r());
    o += lying ? shape(p, s, dir, [[-0.12 + r() * 0.03, i * 0.022], [0.14, i * 0.022], [0.14, i * 0.022 + 0.02], [-0.12, i * 0.022 + 0.02]], c, 0.6) : shape(p, s, dir, [[x - 0.013, 0], [x + 0.013, 0], [x + 0.012, h], [x - 0.012, h]], c, 0.6); }
  return o + (lying ? '' : line(p, s, dir, [[-n * 0.017, 0.07], [n * 0.017, 0.07]], '#8a7448', 0.008));
}
// a roll of bandage linen, a small pouch of salt or herbs, a loaf
function roll(p, s, t, dir = 1, k = 0, seed = 1) {
  const r = rng(seed), kind = r(), c = mixc('#d8ccb0', '#9a8e74', r() * 0.5);
  if (kind < 0.35) { const rr = 0.05 + r() * 0.03; return shape(p, s, dir, [[-0.08, 0], [0.08, 0], [0.08, rr * 2], [-0.08, rr * 2]], c, 0.8) + shape(p, s, dir, [...Array(10)].map((_, i) => [0.08 + Math.cos(i / 10 * Math.PI * 2) * rr * 0.4, rr + Math.sin(i / 10 * Math.PI * 2) * rr]), mixc(c, '#fff', 0.2), 0.7); }
  if (kind < 0.7) { const w = 0.06 + r() * 0.04; return shape(p, s, dir, [[-w, 0], [w, 0], [w * 1.1, w * 1.2], [w * 0.4, w * 1.6], [w * 0.5, w * 1.9], [-w * 0.4, w * 1.9], [-w * 0.3, w * 1.6], [-w * 1.1, w * 1.2]], mixc('#7a5a3a', '#4a3a28', r()), 0.8) + line(p, s, dir, [[-w * 0.4, w * 1.6], [w * 0.4, w * 1.6]], '#2a1a10', 0.008); }
  const w = 0.1 + r() * 0.05; return shape(p, s, dir, [[-w, 0], [w, 0], ...[...Array(9)].map((_, i) => [Math.cos(i / 8 * Math.PI) * w, Math.sin(i / 8 * Math.PI) * w * 0.7])], mixc('#c8924a', '#8a5a2a', r() * 0.6), 0.9) + line(p, s, dir, [[-w * 0.4, w * 0.4], [w * 0.3, w * 0.55]], '#6a3a18', 0.008);
}
// a ham in its net, or a loop of sausages, or a smoked flitch, hung from a beam hook on twine; each its own
function hanging(p, s, t, dir = 1, k = 0, seed = 1) {
  const r = rng(seed), kind = r(), sw = Math.sin(t * 0.7 + seed) * 0.015;
  let o = line(p, s, dir, [[-0.02, 0.02], [0, -0.05], [0.02, 0.02]], '#2a2a2a', 0.008) + line(p, s, dir, [[0, -0.05], [sw, -0.14]], '#8a7a50', 0.008);
  if (kind < 0.4) {   // a ham: the hock and its bone to the twine, the round of the leg below, netted
    const h = 0.42 + r() * 0.12, w = 0.14 + r() * 0.05, col = mixc('#8a3a28', '#5a2414', r() * 0.6), y0 = -0.14;
    const leg = [[sw - 0.025, y0 - 0.06], [sw + 0.03, y0 - 0.06], [sw + w * 0.7, y0 - h * 0.45], [sw + w, y0 - h * 0.72], [sw + w * 0.55, y0 - h], [sw - w * 0.35, y0 - h * 0.96], [sw - w * 0.85, y0 - h * 0.7], [sw - w * 0.5, y0 - h * 0.38]];
    o += shape(p, s, dir, leg, col);
    o += shape(p, s, dir, [[sw + w * 0.1, y0 - h * 0.5], [sw + w * 0.9, y0 - h * 0.72], [sw + w * 0.5, y0 - h * 0.95], [sw + w * 0.1, y0 - h * 0.85]], mixc(col, '#05030a', 0.35), 0.01, ' opacity="0.7"');   // its shadow side
    o += line(p, s, dir, [[sw - w * 0.55, y0 - h * 0.5], [sw - w * 0.4, y0 - h * 0.8]], mixc(col, '#ffd0a0', 0.4), 0.012);   // the fat catching the lamp
    o += shape(p, s, dir, [[sw - 0.022, y0], [sw + 0.022, y0], [sw + 0.03, y0 - 0.07], [sw - 0.03, y0 - 0.07]], '#e0d4b8', 0.7);   // the bone end
    for (let i = 1; i < 5; i++) { const y = y0 - h * (0.2 + i * 0.17); o += line(p, s, dir, [[sw - w * 0.8, y], [sw + w * 0.9, y - 0.04]], '#d8c8a0', 0.004); }
    for (let i = -2; i <= 2; i++) o += line(p, s, dir, [[sw + i * 0.02, y0 - 0.06], [sw + i * w * 0.38, y0 - h * 0.97]], '#d8c8a0', 0.004);
    return o;
  }
  if (kind < 0.75) {   // a loop of sausages, link to link, hanging in a long U
    const n = 7 + Math.floor(r() * 5), drop = 0.3 + r() * 0.2, col = mixc('#7a3020', '#4a2014', r());
    let prev = null;
    for (let i = 0; i <= n; i++) { const tt = i / n, x = sw + (tt - 0.5) * 0.22, y = -0.14 - Math.sin(tt * Math.PI) * drop;
      if (prev) { const [px, py] = prev, mx = (px + x) / 2, my = (py + y) / 2, a = Math.atan2(y - py, x - px), L = Math.hypot(x - px, y - py) * 0.55, wd = 0.022;
        o += shape(p, s, dir, [...Array(12)].map((_, j) => { const b = j / 12 * Math.PI * 2; return [mx + Math.cos(a) * Math.cos(b) * L - Math.sin(a) * Math.sin(b) * wd, my + Math.sin(a) * Math.cos(b) * L + Math.cos(a) * Math.sin(b) * wd]; }), mixc(col, r() < 0.5 ? '#000' : '#a85a40', r() * 0.25), 0.7);
        o += line(p, s, dir, [[mx - Math.cos(a) * L * 0.5, my - Math.sin(a) * L * 0.5 + 0.008], [mx + Math.cos(a) * L * 0.3, my + Math.sin(a) * L * 0.3 + 0.008]], '#c87a5a', 0.004); }
      prev = [x, y]; }
    return o + line(p, s, dir, [[sw, -0.14], [sw - 0.11, -0.14], [sw + 0.11, -0.14]], '#8a7a50', 0.006);
  }
  // a smoked flitch of bacon, a slab hung by a corner
  const w = 0.22 + r() * 0.08, h = 0.3 + r() * 0.1, y0 = -0.14;
  o += shape(p, s, dir, [[sw - 0.02, y0], [sw + w * 0.6, y0 - 0.06], [sw + w * 0.55, y0 - h], [sw - w * 0.45, y0 - h + 0.04], [sw - w * 0.4, y0 - 0.08]], '#6a3a22');
  for (let i = 1; i < 4; i++) o += line(p, s, dir, [[sw - w * 0.42, y0 - h * i / 4], [sw + w * 0.55, y0 - h * i / 4 - 0.02]], '#d8b890', 0.012);
  return o;
}

// an old yew, clipped long ago and grown shaggy since: a column of foliage clumps, the ones on the moon side and up top
// catching pale, the rest deep in shade; a dead brown patch here and there; every one its own height, girth and lean
function yew(p, s, t, dir = 1, k = 0, seed = 1) {
  const r = rng(seed), h = 3.4 + r() * 1.8, w = 0.75 + r() * 0.45, lean = (r() - 0.5) * 0.3;
  let o = shadow(p, s, w * 1.3, 0.5) + shape(p, s, 1, [[-0.1, 0], [0.12, 0], [0.09, 0.6], [-0.08, 0.6]], '#2a1e16', 1.2);
  const clumps = [];
  for (let i = 0; i < 46; i++) { const v = 0.45 + Math.pow(r(), 0.9) * (h - 0.5), env = w * Math.sin(Math.min(1, (v - 0.2) / (h - 0.2)) * Math.PI * 0.92 + 0.12), x = lean * v / h + (r() - 0.5) * 2 * env * 0.8, rr = 0.2 + r() * 0.22;
    clumps.push([x, v, rr, r(), r()]); }
  clumps.sort((a, b) => (a[0] - a[1] * 0.4) - (b[0] - b[1] * 0.4)).reverse();   // the shaded back-right first, the lit front-left last
  for (const [x, v, rr, a1, a2] of clumps) {
    const n = 12, pts = []; for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2, q = 1 + (r() - 0.5) * 0.22; pts.push([x + Math.cos(a) * rr * q, v + Math.sin(a) * rr * 0.82 * q]); }
    const litK = Math.max(0, Math.min(1, (-(x - lean * v / h) / w) * 0.6 + (v / h) * 0.5 + 0.1)), dead = a2 < 0.05;
    const col = dead ? '#5a4a2a' : mixc(mixc('#142218', '#24382a', a1), '#6a8a78', litK * 0.38);
    o += shape(p, s, 1, pts, col, 1.0);
    if (!dead && litK > 0.35) o += line(p, s, 1, [[x - rr * 0.5, v + rr * 0.35], [x + rr * 0.1, v + rr * 0.6]], mixc(col, '#c8dcd0', 0.35), 0.012);
  }
  return o;
}

const FLAT = { loaf: () => '', bowl: () => '', tankard: () => '', jug: () => '', cloak: () => '', traveller: () => '', barrel: () => '', anvil: () => '', oak: () => '', herb: () => '', monk: () => '', yew, mule, cat, hen, crow, sack, basket, onions, jar, bottle, cheese, candles, roll, hanging };
const OUT = { bind };
for (const [k, fn] of Object.entries(FLAT)) OUT[k] = (...a) => (SPRITE[k] && SPRITE[k](...a)) || fn(...a);
module.exports = OUT;

'use strict';
// The ground the bespoke stops stand on (the hidden cache, the shrine). Cole, 2026-12-16: these stops can look the same
// in every world "as long as we make the background ambiguous ... make sure the background is not tied to any specific
// world". So no world's room painting behind them: open dark ground under a night with no sky to speak of, a low mist
// along a horizon of indistinct mounds (nothing that names a place: no buildings, trees, water or ice), the ground
// running toward us in earth and grit with stones that grow as they come near. Lit only by what the screen lays on it
// (the company's lantern from the upper left), so it is drawn dim and even.
//   PARTY=/tmp/party node tools/art/stage/ground.js   -> build/stage/ground.png; then python3 tools/art/stage/install.py
const fs = require('fs'), path = require('path');
const SB = require('../cache/strongbox');
const { SO, INK, f1, add, pd, sm, rng, svgOf, fillP, ln, stone } = SB.kit;
const W = 2560, H = 1600, HZ = 820;   // the stage at 1.6x; the horizon a little above half way
const ROOT = path.resolve(__dirname, '../../..'), OUT = path.join(ROOT, 'build/stage');
const canvas = seed => ({ o: { seed }, defs: [], body: [], r: rng(seed), raw(s) { this.body.push(s); return this; } });

function ground() {
  const f = canvas(61), r = f.r;
  // the dark above: almost black, a breath warmer toward the horizon
  f.defs.push(`<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0908"/><stop offset="1" stop-color="#1e1a16"/></linearGradient>`);
  f.raw(`<rect x="0" y="0" width="${W}" height="${HZ + 40}" fill="url(#sky)"/>`);
  // the horizon: low, rounded mounds one behind another, softened by distance (shapes that could be earth or spoil or
  // fallen stone anywhere), the farthest palest
  f.defs.push(`<filter id="far" x="-10%" y="-50%" width="120%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>`);
  for (const [base, h, col, k] of [[HZ + 10, 90, '#3a332c', 0], [HZ + 30, 64, '#2e2924', 1], [HZ + 50, 44, '#25211d', 2]]) {
    const pts = [[-20, base + 60]]; let x = -20; while (x < W + 40) { x += 60 + r() * 140; pts.push([x, base - h * (0.2 + r() * 0.8) * (0.6 + 0.4 * Math.sin(x / 300 + k))]); } pts.push([W + 40, base + 60]);
    f.raw(`<path d="${sm(pts)}" fill="${col}" filter="url(#far)"/>`);
  }
  // the ground running toward us: dark earth, a little lighter where it lies flat in the middle distance
  f.defs.push(`<linearGradient id="earth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#342d26"/><stop offset="0.35" stop-color="#463c32"/><stop offset="1" stop-color="#2e2620"/></linearGradient>`);
  f.raw(`<rect x="0" y="${HZ + 40}" width="${W}" height="${H - HZ - 40}" fill="url(#earth)"/>`);
  // its texture: a fine mottle of soil, ruts and shallow hollows lying along the ground (flattened by perspective)
  f.defs.push(`<filter id="soil" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.018" numOctaves="4" seed="9"/><feColorMatrix values="0 0 0 0 0.06  0 0 0 0 0.045  0 0 0 0 0.03  0 0 0 2.2 -0.95"/></filter>`);
  f.raw(`<rect x="0" y="${HZ + 40}" width="${W}" height="${H - HZ - 40}" filter="url(#soil)" opacity="0.5"/>`);
  for (let i = 0; i < 14; i++) { const y = HZ + 80 + Math.pow(r(), 1.2) * (H - HZ - 100), d = (y - HZ) / (H - HZ), x = r() * W, l = 30 + d * 120;
    ln(f, [[x - l, y + 3 * d], [x - l * 0.3, y], [x + l * 0.4, y + 4 * d], [x + l, y + 1]], 1.2 + d * 2.4, '#0e0b09', 0.4, false); }
  // grit and pebbles: many, tiny far off, larger near, each a speck with a lit top and a shadow below it
  for (let i = 0; i < 900; i++) { const t = Math.pow(r(), 1.7), y = HZ + 50 + t * (H - HZ - 50), d = (y - HZ) / (H - HZ), x = r() * W, s = 1 + d * 6 * (0.5 + r());
    f.raw(`<ellipse cx="${f1(x + s * 0.3)}" cy="${f1(y + s * 0.4)}" rx="${f1(s)}" ry="${f1(s * 0.5)}" fill="#090706" opacity="0.6"/><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(s * 0.9)}" ry="${f1(s * 0.45)}" fill="${r() < 0.5 ? '#4a443c' : '#3a352f'}"/>`); }
  // a few stones near the front edges, framing the middle where the stop's own object stands
  for (const [x, y, s] of [[120, 1480, 60], [300, 1560, 44], [2380, 1500, 66], [2220, 1570, 40], [520, 1300, 30], [2040, 1290, 34], [80, 1180, 26], [2490, 1200, 30]]) stone(f, [x, y], s, { col: '#3e3a34' });
  // mist lying along the horizon and thinning toward us
  f.defs.push(`<filter id="mist" x="-10%" y="-60%" width="120%" height="220%"><feTurbulence type="fractalNoise" baseFrequency="0.0025 0.02" numOctaves="3" seed="3"/><feColorMatrix values="0 0 0 0 0.62  0 0 0 0 0.6  0 0 0 0 0.56  0 0 0 1.6 -0.55"/><feGaussianBlur stdDeviation="8"/></filter>`);
  // (each band feathered top and bottom by a mask, so no edge shows)
  f.defs.push(`<linearGradient id="feather" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset="0.5" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="fm" maskContentUnits="objectBoundingBox"><rect x="0" y="0" width="1" height="1" fill="url(#feather)"/></mask>`);
  for (const [y, h, op] of [[HZ - 110, 240, 0.32], [HZ + 60, 220, 0.12]]) f.raw(`<g mask="url(#fm)"><rect x="-200" y="${y}" width="${W + 400}" height="${h}" filter="url(#mist)" opacity="${op}"/></g>`);
  return f;
}

if (require.main === module) {
  fs.mkdirSync(OUT, { recursive: true });
  const svg = svgOf(ground(), [0, 0, W, H]);
  fs.writeFileSync(path.join(OUT, 'ground.svg'), svg);
  (async () => {
    const { chromium } = require('playwright');
    const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: H } });
    await pg.setContent(`<html><body style="margin:0;background:#000">${svg}</body></html>`);
    await pg.screenshot({ path: path.join(OUT, 'ground.png'), clip: { x: 0, y: 0, width: W, height: H } });
    await b.close(); console.log('ground');
  })();
}

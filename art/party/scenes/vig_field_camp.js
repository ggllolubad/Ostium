// Field Camp (`field_camp`, 600 x 300): the picture on the field camp's story page (2026-12-04). A night's camp in
// the open: a small fire of split logs in a ring of stones, a pot on an iron tripod over it, bedrolls and packs round
// it, a cloak hung on a planted spear, a sword stuck in the ground; beyond, a low dark rise under a night sky with a
// few stars and the smoke going up. No people (the company is shown under the picture). Engraving style, double-ruled
// border like the crypt offer's. Usage: node scenes/vig_field_camp.js <out.svg>
'use strict';
const fs = require('fs');
const W = 600, H = 300;
const S = require('./lik')({ W, H, HZ: -40, E: 2.2, FL: 300, CX: 300, seed: 5521, wob: { f: 0.15, s: 0.6 }, gritF: 2.0, minInk: 0.6, minHeavy: 1.0, gaps: [1.8, 2.2, 2.6, 3.2, 4], minHatchW: 0.5, minBand: 0.9, shadowTint: '#1c1610' });
const { INK, raw, layer, cel, mix, glow } = S;
const BK = require('./battle_li')(S), G = require('./battle_kit_g1')(S, BK);
const C = require('./crypt_kit')(S, G);
const { MURK, AMBER } = C;
const R = require('../engine').rng(5521);

const FX = 300, FY = 236;   // the fire
const warm = (x, y, r = 260) => Math.max(0, 1 - Math.hypot(x - FX, (y - FY) * 1.4) / r);
const lit = (col, x, y, k = 1.2, r) => C.lit(col, Math.pow(warm(x, y, r), 1.1) * k, 0);

layer('far');
// ---- the night sky: deep blue-black, lighter at the horizon, a scatter of stars
{
  const g = S.id('sky');
  raw(`<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0e16"/><stop offset="0.7" stop-color="#1a1e26"/><stop offset="1" stop-color="#2a2a2a"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${g})"/>`);
  for (let i = 0; i < 46; i++) { const x = 14 + R() * (W - 28), y = 14 + Math.pow(R(), 1.6) * 130, r = 0.6 + R() * 1.1; raw(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#e8e0c8" opacity="${(0.35 + R() * 0.5).toFixed(2)}"/>`); }
}
// ---- the land: a far rise with a ruin on it, then the near ground the camp sits on
{
  raw(`<path d="M0,176 C80,160 140,150 220,162 C300,174 360,150 440,146 C520,142 560,158 600,152 L600,${H} L0,${H} Z" fill="#14120f"/>`);
  // a broken tower on the far rise, black against the sky
  raw(`<path d="M470,146 L470,104 L478,98 L482,108 L490,100 L494,146 Z" fill="#0f0d0b"/>`);
  raw(`<path d="M0,206 C90,196 200,200 300,204 C420,208 520,198 600,204 L600,${H} L0,${H} Z" fill="#221c15"/>`);
  raw(glow(FX, FY + 10, 300, 90, AMBER, 0.3));
  // grass tufts in ink, lit near the fire
  for (let i = 0; i < 60; i++) { const x = R() * W, y = 208 + R() * 84; const c = lit('#3a3020', x, y, 1.4); raw(C.pl([[x, y], [x - 2 + R() * 4, y - 5 - R() * 6]], 1, c, 0.8)); }
}
// ---- the smoke going up from the fire, leaning with the wind
raw(`<path d="M${FX},${FY - 40} C${FX - 6},${FY - 80} ${FX + 20},${FY - 120} ${FX + 10},${FY - 170} C${FX + 4},${FY - 200} ${FX + 30},${FY - 220} ${FX + 40},${FY - 236}" stroke="#4a4844" stroke-width="22" fill="none" opacity="0.22" stroke-linecap="round"/>`);
// ---- the gear round the fire: bedrolls left and right, packs, a cloak on a planted spear, a sword in the ground
{
  // bedroll left: a long rolled blanket, its spiral end toward us
  const bl = [[120, 244], [216, 236], [222, 258], [124, 268]];
  raw(cel(bl, { Z: 2, fill: lit('#5a3a2a', 170, 252), band: 3, tex: 'url(#mottle)', texOp: 0.4 }));
  raw(`<ellipse cx="219" cy="247" rx="7" ry="11" fill="${lit('#6e4a34', 219, 247)}" stroke="${INK}" stroke-width="1.4"/><path d="M219,240 Q224,247 219,254 Q215,247 219,243" stroke="${INK}" stroke-width="0.9" fill="none"/>`);
  for (const t of [0.3, 0.42, 0.7]) { const x0 = 120 + 96 * t, x1 = x0 + 4; raw(C.pl([[x0, 244 - 8 * t], [x1, 266 - 8 * t]], t === 0.42 ? 1.4 : 3, t === 0.42 ? '#c8a060' : '#2a1a12', 0.85)); }   // a woven stripe and two straps
  raw(C.inkS(bl, 1.6));
  // bedroll right, open: a blanket thrown back
  const br = [[384, 248], [500, 240], [512, 262], [392, 274]];
  raw(cel(br, { Z: 2, fill: lit('#3e4a3a', 440, 258), band: 3, tex: 'url(#mottle)', texOp: 0.4 }));
  raw(`<path d="M384,248 Q420,256 452,246 L462,262 Q424,270 392,274 Z" fill="${lit('#4e5a46', 420, 260)}" stroke="${INK}" stroke-width="1.2"/>`);
  for (const x of [404, 416]) raw(C.pl([[x, 251], [x + 4, 272]], 1.6, '#b89a5a', 0.8));   // the blanket's woven border
  raw(C.inkS(br, 1.6));
  // packs: a satchel and a sack by the left roll
  raw(cel([[92, 236], [116, 230], [122, 258], [96, 262]], { Z: 2, fill: lit('#4a3826', 106, 248), band: 2 }) + C.inkS([[92, 236], [116, 230], [122, 258], [96, 262]], 1.4));
  raw(`<path d="M520,262 C516,236 534,226 548,236 C560,246 556,262 548,268 Z" fill="${lit('#6a5a40', 536, 250)}" stroke="${INK}" stroke-width="1.5"/><path d="M532,232 L540,226" stroke="${INK}" stroke-width="1.4"/>`);
  // a spear planted upright at the left with a cloak hung on it
  raw(C.pl([[64, 270], [72, 120]], 3, '#2a2016') + `<path d="M72,120 L68,104 L76,104 Z" fill="#8a8a86" stroke="${INK}" stroke-width="1"/>`);
  raw(`<path d="M58,136 Q72,128 86,136 L92,214 Q76,222 58,212 Z" fill="${lit('#3a2e3a', 72, 180, 1.0)}" stroke="${INK}" stroke-width="1.5"/>`);
  raw(`<path d="M66,140 L64,210 M78,140 L80,214" stroke="${INK}" stroke-width="0.9" opacity="0.5"/>`);
  raw(`<path d="M86,138 L91,212" stroke="#e08a3a" stroke-width="2" opacity="0.6"/><path d="M60,212 Q76,220 92,214" stroke="#e08a3a" stroke-width="1.6" fill="none" opacity="0.5"/>`);   // the fire on its edge
  // a sword stuck point down at the right, its blade catching the fire
  raw(C.pl([[452, 262], [456, 186]], 3.6, lit('#9a9a92', 454, 220, 1.3)) + C.pl([[440, 192], [470, 190]], 3, '#3a3026') + C.pl([[456, 190], [457, 170]], 3, '#3a2a1c') + `<circle cx="457" cy="167" r="3.5" fill="#6a5a3a" stroke="${INK}" stroke-width="0.8"/>`);
}
// ---- the fire: a ring of stones, split logs, the flames, a pot on an iron tripod over them, sparks
{
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (0.05 + 0.9 * i / 8), x = FX + Math.cos(a) * 44, y = FY + 10 + Math.sin(a) * 12;
    raw(`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="9" ry="6" fill="${lit('#6a6254', x, y - 10, 1.4)}" stroke="${INK}" stroke-width="1.2"/>`);
  }
  for (const [x0, y0, x1, y1] of [[270, 240, 326, 228], [278, 228, 332, 242], [286, 236, 314, 220]]) raw(C.pl([[x0, y0], [x1, y1]], 7, '#2a1a10') + C.pl([[x0, y0 - 2], [x1, y1 - 2]], 2, '#e07a2a', 0.8));
  raw(C.flame(FX - 10, FY - 4, 44, 26, { lean: -0.1, gop: 0.6 }) + C.flame(FX + 12, FY - 2, 34, 20, { lean: 0.15, glow: false }) + C.flame(FX, FY - 2, 56, 22, { lean: 0.05, glow: false }));
  // tripod and pot
  raw(C.pl([[FX - 40, FY + 14], [FX, FY - 96]], 2.6, '#1a1612') + C.pl([[FX + 40, FY + 14], [FX, FY - 96]], 2.6, '#1a1612') + C.pl([[FX + 4, FY + 18], [FX, FY - 96]], 2.2, '#1a1612'));
  raw(C.pl([[FX, FY - 96], [FX, FY - 62]], 1.4, '#2a2622'));
  raw(`<path d="M${FX - 20},${FY - 62} L${FX + 20},${FY - 62} Q${FX + 22},${FY - 36} ${FX},${FY - 32} Q${FX - 22},${FY - 36} ${FX - 20},${FY - 62} Z" fill="${lit('#2e2a26', FX, FY - 40, 1.6)}" stroke="${INK}" stroke-width="1.6"/>`);
  raw(`<ellipse cx="${FX}" cy="${FY - 62}" rx="20" ry="4" fill="#1a1612" stroke="${INK}" stroke-width="1.2"/>`);
  raw(C.pl([[FX - 16, FY - 40], [FX + 16, FY - 40]], 2, '#e0802a', 0.55));   // firelight on the pot's belly
  for (let i = 0; i < 12; i++) { const x = FX - 20 + R() * 40, y = FY - 70 - R() * 90; raw(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.8 + R()).toFixed(2)}" fill="#ffb84a" opacity="${(0.4 + R() * 0.5).toFixed(2)}"/>`); }
}
// ---- the edges fall to dark
{
  const lg = S.id('vg');
  raw(`<defs><radialGradient id="${lg}" cx="${FX}" cy="${FY - 20}" r="380" gradientUnits="userSpaceOnUse"><stop offset="0.4" stop-color="${MURK}" stop-opacity="0"/><stop offset="0.8" stop-color="${MURK}" stop-opacity="0.5"/><stop offset="1" stop-color="${MURK}" stop-opacity="0.85"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#${lg})"/>`);
}
raw(`<rect x="7" y="7" width="${W - 14}" height="${H - 14}" fill="none" stroke="${INK}" stroke-width="2.4"/><rect x="12" y="12" width="${W - 24}" height="${H - 24}" fill="none" stroke="${INK}" stroke-width="0.9"/>`);
for (const [x, y] of [[7, 7], [W - 7, 7], [7, H - 7], [W - 7, H - 7]]) raw(`<circle cx="${x}" cy="${y}" r="3.4" fill="#83321f" stroke="${INK}" stroke-width="0.8"/>`);
fs.writeFileSync(process.argv[2] || 'field_camp.svg', S.svgLayer('far'));
console.log('field_camp written');

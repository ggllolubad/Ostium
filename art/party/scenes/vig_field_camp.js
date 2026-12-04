// Field Camp (`field_camp`, 600 x 300): the picture on the field camp's story page (2026-12-04; redrawn the same day
// with depth and detail after "still feels flat"). A night's camp in the open: a fire on a bed of embers in a ring of
// blackened stones, a pot on an iron tripod with steam over it; round it a fallen log for a seat, bedrolls, a satchel,
// a waterskin, a round shield against a rock, a lantern; a cloak on a planted spear and a sword stuck in the ground,
// every one throwing its shadow away from the fire. Beyond: layered hills, bare trees and a ruined tower under a
// moonlit, clouded sky with the smoke going up. No people (the company is shown under the picture). Engraving style,
// double-ruled border like the crypt offer's. Usage: node scenes/vig_field_camp.js <out.svg>
'use strict';
const fs = require('fs');
const W = 600, H = 300;
const S = require('./lik')({ W, H, HZ: -40, E: 2.2, FL: 300, CX: 300, seed: 5521, wob: { f: 0.15, s: 0.6 }, gritF: 2.0, minInk: 0.6, minHeavy: 1.0, gaps: [1.8, 2.2, 2.6, 3.2, 4], minHatchW: 0.5, minBand: 0.9, shadowTint: '#1c1610' });
const { INK, raw, layer, cel, glow } = S;
const BK = require('./battle_li')(S), G = require('./battle_kit_g1')(S, BK);
const C = require('./crypt_kit')(S, G);
const { MURK, AMBER } = C;
const R = require('../engine').rng(5521);

const FX = 300, FY = 238;   // the fire
const warm = (x, y, r = 250) => Math.max(0, 1 - Math.hypot(x - FX, (y - FY) * 1.5) / r);
const lit = (col, x, y, k = 1.25, r) => C.lit(col, Math.pow(warm(x, y, r), 1.1) * k, 0);
const P = (pts) => S.p2(pts);
const hatch = (pts, op = 0.5, z = 2) => `<path d="${P(pts)}" fill="${S.hatchA(z)}" opacity="${op}"/>`;
const SOFT = S.id('soft');
// a shadow thrown away from the fire: from the object's foot (x, y) along the line out from the fire, long and soft
const castFrom = (x, y, w, len, op = 0.55) => {
  const dx = x - FX, dy = (y - FY) * 2.2, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const pts = [[x + nx * w, y + ny * w * 0.3], [x - nx * w, y - ny * w * 0.3], [x - nx * w * 1.6 + ux * len, y - ny * w * 0.5 + uy * len * 0.35], [x + nx * w * 1.6 + ux * len, y + ny * w * 0.5 + uy * len * 0.35]];
  return `<path d="${P(pts)}" fill="#0a0705" opacity="${op}" filter="url(#${SOFT})"/>`;
};

layer('far');
raw(`<defs><filter id="${SOFT}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2"/></filter></defs>`);
// ---- the sky: deep blue-black at the top, a cold moonlit band low down, stars, a few clouds with lit edges, the moon
{
  const g = S.id('sky');
  raw(`<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070a12"/><stop offset="0.55" stop-color="#141a26"/><stop offset="0.85" stop-color="#252a33"/><stop offset="1" stop-color="#2c2c2e"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${g})"/>`);
  raw(glow(470, 46, 160, 90, '#c8d0dc', 0.16));
  raw(`<circle cx="470" cy="46" r="15" fill="#e6e2d2"/><circle cx="476" cy="42" r="15" fill="#11161f" opacity="0.92"/>`);   // a thin old moon
  for (let i = 0; i < 70; i++) { const x = 14 + R() * (W - 28), y = 14 + Math.pow(R(), 1.5) * 128, r = 0.5 + R() * 1.0; raw(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#e8e0c8" opacity="${(0.25 + R() * 0.55).toFixed(2)}"/>`); }
  for (const [cx, cy, w] of [[120, 52, 150], [300, 34, 110], [540, 88, 120], [400, 70, 90]]) {
    const cl = `M${cx - w / 2},${cy + 6} C${cx - w / 2 + 10},${cy - 8} ${cx - w / 6},${cy - 12} ${cx},${cy - 6} C${cx + w / 6},${cy - 14} ${cx + w / 2 - 6},${cy - 6} ${cx + w / 2},${cy + 6} Z`;
    raw(`<path d="${cl}" fill="#1a1f2a" opacity="0.9"/><path d="M${cx - w / 2 + 6},${cy + 1} C${cx - w / 4},${cy - 8} ${cx},${cy - 9} ${cx + w / 4},${cy - 8}" stroke="#7a8496" stroke-width="1" fill="none" opacity="0.55"/>`);
  }
}
// ---- the land behind: two ranges of hills, a little lighter in the moon haze; bare trees and a ruined tower
{
  raw(`<path d="M0,164 C60,150 130,146 200,154 C270,162 330,140 400,136 C470,132 540,146 600,140 L600,${H} L0,${H} Z" fill="#1d1f24"/>`);
  raw(`<path d="M0,180 C80,170 150,166 230,174 C320,184 390,164 470,162 C530,160 570,170 600,168 L600,${H} L0,${H} Z" fill="#17161a"/>`);
  raw(`<path d="M462,138 L462,92 L468,86 L472,94 L478,84 L484,96 L490,90 L492,138 Z" fill="#121216" stroke="#2c2e36" stroke-width="1"/>`);
  for (let y = 98; y < 136; y += 7) raw(C.pl([[463, y], [491, y]], 0.6, '#262832', 0.8));
  raw(`<path d="M474,106 L474,114 L480,114 L480,106 Q477,102 474,106 Z" fill="#06070a"/>`);
  const tree = (x, y, h, lean) => {
    let s = C.pl([[x, y], [x + lean * 0.3, y - h * 0.5], [x + lean, y - h]], 2.2, '#0e0d10');
    for (const [t, a, l] of [[0.45, -1, 0.45], [0.6, 1, 0.4], [0.75, -1, 0.32], [0.85, 1, 0.25]]) {
      const bx = x + lean * t, by = y - h * t;
      s += C.pl([[bx, by], [bx + a * h * l * 0.6, by - h * l * 0.5], [bx + a * h * l * 0.9, by - h * l * 0.62]], 1.1, '#0e0d10');
    }
    return s;
  };
  raw(tree(150, 172, 44, -6) + tree(176, 170, 30, 4) + tree(408, 166, 38, 5) + tree(560, 168, 26, -3));
  raw(`<rect x="0" y="176" width="${W}" height="22" fill="#3a3c44" opacity="0.18" filter="url(#${SOFT})"/>`);   // ground mist
}
// ---- the near ground: dark earth hatched, a broad pool of firelight, dead grass, pebbles and twigs
{
  const near = `M0,200 C90,192 200,196 300,198 C420,201 520,194 600,198 L600,${H} L0,${H} Z`;
  raw(`<path d="${near}" fill="#1f1912"/><path d="${near}" fill="url(#mottle)" opacity="0.5"/><path d="${near}" fill="${S.hatchA(2.6)}" opacity="0.4"/>`);
  raw(glow(FX, FY + 6, 280, 74, AMBER, 0.36) + glow(FX, FY + 2, 120, 36, '#ffcf7a', 0.25));
  for (let i = 0; i < 90; i++) {
    const x = R() * W, y = 204 + R() * 88; if (Math.hypot(x - FX, (y - FY) * 1.5) < 60) continue;
    const c = lit('#4a3e28', x, y, 1.6);
    raw(C.pl([[x, y], [x - 3, y - 6 - R() * 4]], 0.9, c, 0.85) + C.pl([[x + 1, y], [x + 1, y - 7 - R() * 5]], 0.9, c, 0.85) + C.pl([[x + 2, y], [x + 5, y - 5 - R() * 4]], 0.9, c, 0.85));
  }
  for (let i = 0; i < 26; i++) { const x = 40 + R() * 520, y = 214 + R() * 74, r = 1.4 + R() * 2.4; raw(`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${r.toFixed(1)}" ry="${(r * 0.6).toFixed(1)}" fill="${lit('#5a5244', x, y, 1.6)}" stroke="${INK}" stroke-width="0.6"/>`); }
  for (let i = 0; i < 9; i++) { const x = 180 + R() * 240, y = 250 + R() * 36, a = R() * Math.PI; raw(C.pl([[x, y], [x + Math.cos(a) * 12, y + Math.sin(a) * 3]], 1.4, lit('#3a2a1a', x, y, 1.4), 0.9)); }
}
// ---- the smoke going up from the fire, leaning with the wind, catching the moon
raw(`<path d="M${FX},${FY - 46} C${FX - 8},${FY - 86} ${FX + 22},${FY - 124} ${FX + 12},${FY - 168} C${FX + 6},${FY - 196} ${FX + 34},${FY - 218} ${FX + 46},${FY - 234}" stroke="#5a5a5e" stroke-width="20" fill="none" opacity="0.2" stroke-linecap="round" filter="url(#${SOFT})"/>`);
raw(`<path d="M${FX + 2},${FY - 60} C${FX - 4},${FY - 96} ${FX + 20},${FY - 130} ${FX + 14},${FY - 170}" stroke="#8a8a90" stroke-width="3" fill="none" opacity="0.25"/>`);
// ---- shadows first, so everything stands on them
raw(castFrom(150, 262, 26, 120, 0.5) + castFrom(450, 266, 30, 120, 0.5) + castFrom(70, 268, 6, 70, 0.55) + castFrom(368, 252, 3, 60, 0.6)
  + castFrom(530, 262, 16, 60, 0.5) + castFrom(96, 258, 12, 50, 0.5) + castFrom(206, 214, 28, 60, 0.45) + castFrom(424, 214, 10, 50, 0.45));
// ---- behind the fire: a fallen log for a seat, the shield against a rock, a lantern
{
  const log = [[160, 214], [252, 206], [256, 222], [162, 230]];
  raw(cel(log, { Z: 2, fill: lit('#4a3524', 206, 216, 1.4), band: 3, tex: 'url(#mottle)', texOp: 0.5 }) + hatch([[160, 222], [254, 214], [256, 222], [162, 230]], 0.6));
  for (const x of [178, 200, 226]) raw(C.pl([[x, 212 - (x - 160) * 0.08], [x + 14, 211 - (x - 160) * 0.08]], 0.9, INK, 0.6));
  raw(`<ellipse cx="254" cy="214" rx="5" ry="8" fill="${lit('#8a6a48', 254, 214, 1.5)}" stroke="${INK}" stroke-width="1.2"/>`);
  for (const r of [2, 4]) raw(`<ellipse cx="254" cy="214" rx="${r * 0.6}" ry="${r}" fill="none" stroke="${INK}" stroke-width="0.6" opacity="0.7"/>`);
  raw(C.inkS(log, 1.6));
  raw(`<path d="M404,214 C404,198 420,190 436,194 C448,198 452,210 448,218 Z" fill="${lit('#4a4640', 428, 208, 1.4)}" stroke="${INK}" stroke-width="1.4"/>` + hatch([[404, 214], [404, 204], [416, 194], [420, 216]], 0.6));
  raw(`<ellipse cx="420" cy="204" rx="17" ry="20" fill="${lit('#5a2a20', 420, 204, 1.5)}" stroke="${INK}" stroke-width="1.6"/>`);
  raw(`<ellipse cx="420" cy="204" rx="17" ry="20" fill="none" stroke="${lit('#8a7a5a', 420, 204, 1.5)}" stroke-width="2.4"/>`);
  raw(`<path d="M406,198 L434,210 M408,212 L432,196" stroke="${lit('#c8a060', 420, 204, 1.3)}" stroke-width="2" opacity="0.7"/>`);
  raw(`<circle cx="420" cy="204" r="4" fill="${lit('#9a9a92', 420, 204, 1.6)}" stroke="${INK}" stroke-width="1"/>`);
  raw(`<path d="M228,206 L240,206 L238,192 L230,192 Z" fill="#2a2620" stroke="${INK}" stroke-width="1.2"/><path d="M231,193 L237,193 L237,204 L231,204 Z" fill="${lit('#6a5a40', 234, 198, 1.5)}" opacity="0.8"/><path d="M230,192 Q234,184 238,192" stroke="${INK}" stroke-width="1" fill="none"/>`);
}
// ---- the cloak on the planted spear at the left
{
  raw(`<path d="M72,120 L67,102 L77,102 Z" fill="#b0aca0" stroke="${INK}" stroke-width="1"/>`);
  raw(C.pl([[72, 120], [70, 136]], 3, '#5a4630') + C.pl([[52, 136], [92, 134]], 2.4, '#5a4630'));
  const cloak = [[54, 136], [90, 134], [95, 170], [94, 206], [88, 212], [84, 204], [78, 214], [72, 206], [66, 215], [60, 206], [56, 210], [51, 170]];
  raw(cel(cloak, { Z: 2, fill: lit('#4a3a44', 72, 180, 1.4), band: 3, tex: 'url(#mottle)', texOp: 0.5 }) + hatch([[54, 136], [66, 136], [64, 210], [56, 210], [51, 170]], 0.7));
  for (const x of [62, 70, 80, 88]) raw(C.pl([[x, 140], [x + (x - 72) * 0.12, 206]], 1, INK, 0.45));
  raw(`<path d="M91,140 Q96,172 94,206" stroke="#e08a3a" stroke-width="2" fill="none" opacity="0.6"/>`);
  raw(C.inkS(cloak, 1.5) + C.pl([[67, 212], [64, 270]], 3, '#5a4630'));
}
// ---- bedrolls: the left one rolled tight and strapped, the right one opened and thrown back
{
  const bl = [[120, 248], [214, 238], [220, 262], [124, 272]];
  raw(cel(bl, { Z: 2, fill: lit('#5a3a2a', 170, 252, 1.4), band: 4, tex: 'url(#mottle)', texOp: 0.5 }) + hatch([[122, 262], [218, 252], [220, 262], [124, 272]], 0.6));
  for (const t of [0.2, 0.5, 0.78]) { const x0 = 120 + 96 * t; raw(C.pl([[x0, 246 - 10 * t], [x0 + 4, 270 - 10 * t]], 1.2, INK, 0.5)); }
  for (const t of [0.32, 0.66]) { const x0 = 120 + 96 * t; raw(C.pl([[x0, 244 - 10 * t], [x0 + 4, 270 - 10 * t]], 3.2, '#2a1a12', 0.9) + `<rect x="${x0 + 0.5}" y="${255 - 10 * t}" width="4" height="4" fill="none" stroke="#9a8a6a" stroke-width="1"/>`); }
  raw(`<ellipse cx="217" cy="250" rx="7" ry="12" fill="${lit('#6e4a34', 217, 250, 1.5)}" stroke="${INK}" stroke-width="1.4"/><path d="M217,242 Q223,250 217,258 Q212,250 217,245" stroke="${INK}" stroke-width="0.9" fill="none"/>`);
  raw(C.inkS(bl, 1.6));
  const br = [[384, 252], [500, 244], [512, 266], [392, 278]];
  raw(cel(br, { Z: 2, fill: lit('#3e4a3a', 440, 262, 1.4), band: 4, tex: 'url(#mottle)', texOp: 0.5 }));
  raw(`<path d="M384,252 Q420,262 452,250 L462,266 Q424,274 392,278 Z" fill="${lit('#56624c', 420, 264, 1.4)}" stroke="${INK}" stroke-width="1.2"/>`);
  for (const x of [400, 408]) raw(C.pl([[x, 255], [x + 4, 276]], 1.6, '#b89a5a', 0.8));
  raw(hatch([[462, 266], [512, 266], [500, 244], [480, 246]], 0.5) + C.pl([[470, 250], [476, 266]], 1, INK, 0.4) + C.pl([[488, 248], [494, 264]], 1, INK, 0.4));
  raw(C.inkS(br, 1.6));
}
// ---- packs: a satchel with its strap by the left roll, a waterskin; a sack by the right roll
{
  const sat = [[90, 240], [116, 234], [122, 260], [96, 264]];
  raw(cel(sat, { Z: 2, fill: lit('#5a4430', 106, 250, 1.4), band: 3, tex: 'url(#mottle)', texOp: 0.5 }) + `<path d="M90,240 L116,234 L114,244 L92,250 Z" fill="${lit('#6a5038', 104, 240, 1.4)}" stroke="${INK}" stroke-width="1"/>`);
  raw(`<path d="M94,242 Q80,214 112,236" stroke="#3a2a1c" stroke-width="2" fill="none"/><circle cx="104" cy="245" r="2" fill="#9a8a6a"/>` + C.inkS(sat, 1.4));
  raw(`<path d="M126,268 C122,256 132,250 140,256 C146,262 142,272 134,274 Z" fill="${lit('#7a5a3a', 134, 264, 1.4)}" stroke="${INK}" stroke-width="1.3"/><path d="M138,252 L142,246" stroke="#3a2a1c" stroke-width="2"/>`);
  raw(`<path d="M520,266 C516,240 534,230 548,240 C560,250 556,266 548,272 Z" fill="${lit('#6a5a40', 536, 254, 1.4)}" stroke="${INK}" stroke-width="1.5"/>` + hatch([[520, 266], [524, 246], [534, 236], [532, 270]], 0.5));
  raw(`<path d="M530,238 L546,236 M534,236 L540,228" stroke="${INK}" stroke-width="1.4"/>` + C.pl([[536, 244], [540, 266]], 0.9, INK, 0.5));
}
// ---- the sword stuck point down between the fire and the right bedroll, its blade catching the fire
raw(C.pl([[366, 252], [369, 184]], 3.8, lit('#9a9a92', 368, 220, 1.4)) + C.pl([[367.5, 250], [370, 186]], 1, '#ffd08a', 0.7)
  + C.pl([[355, 188], [383, 186]], 3, '#3a3026') + C.pl([[369, 186], [370, 168]], 3, '#3a2a1c') + `<circle cx="370" cy="165" r="3.5" fill="#6a5a3a" stroke="${INK}" stroke-width="0.8"/>`);
// ---- the fire: blackened ring stones, a bed of embers, split logs charred at the ends, the flames, the pot, sparks
{
  raw(`<ellipse cx="${FX}" cy="${FY + 8}" rx="40" ry="11" fill="#2a1208"/><ellipse cx="${FX}" cy="${FY + 7}" rx="30" ry="7" fill="#c8501a" opacity="0.75"/><ellipse cx="${FX}" cy="${FY + 6}" rx="16" ry="4" fill="#ffb84a" opacity="0.8"/>`);
  for (let i = 0; i < 14; i++) { const x = FX - 28 + R() * 56, y = FY + 4 + R() * 8; raw(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.8 + R() * 1.2).toFixed(2)}" fill="${R() < 0.5 ? '#ffd27a' : '#7a2a10'}"/>`); }
  for (let i = 0; i < 12; i++) {
    const a = Math.PI * (-0.08 + 1.16 * i / 11), x = FX + Math.cos(a) * 46, y = FY + 9 + Math.sin(a) * 13, front = Math.sin(a) > 0.2;
    raw(`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${front ? 9 : 7}" ry="${front ? 6 : 4.5}" fill="${front ? lit('#6a6254', x, y - 12, 1.5) : '#2a2420'}" stroke="${INK}" stroke-width="1.2"/>`);
    if (front) raw(`<ellipse cx="${x.toFixed(1)}" cy="${(y - 3).toFixed(1)}" rx="5" ry="1.6" fill="#ffcf7a" opacity="0.45"/>`);
  }
  for (const [x0, y0, x1, y1] of [[268, 244, 326, 230], [276, 230, 334, 246], [288, 240, 314, 222]]) {
    raw(C.pl([[x0, y0], [x1, y1]], 7.5, '#2a1a10') + C.pl([[x0, y0 - 2.5], [x1, y1 - 2.5]], 2, '#e07a2a', 0.85));
    raw(`<circle cx="${x0}" cy="${y0}" r="3.6" fill="#120a06"/><circle cx="${x1}" cy="${y1}" r="3.6" fill="#120a06"/>`);
  }
  raw(C.flame(FX - 12, FY - 4, 46, 26, { lean: -0.12, gop: 0.6 }) + C.flame(FX + 14, FY - 2, 36, 20, { lean: 0.16, glow: false }) + C.flame(FX, FY - 2, 60, 22, { lean: 0.05, glow: false }) + C.flame(FX - 24, FY + 2, 22, 12, { lean: -0.2, glow: false }));
  for (const [x, y] of [[FX - 42, FY + 16], [FX + 42, FY + 16], [FX + 6, FY + 22]]) raw(C.pl([[x, y], [FX, FY - 98]], 2.8, '#16120e') + C.pl([[x + 0.6, y], [FX + 0.6, FY - 98]], 0.8, '#e08a3a', 0.4));
  raw(`<circle cx="${FX}" cy="${FY - 98}" r="3" fill="#16120e"/>`);
  for (let y = FY - 94; y < FY - 70; y += 4) raw(`<ellipse cx="${FX}" cy="${y}" rx="1.4" ry="2" fill="none" stroke="#3a342c" stroke-width="1"/>`);
  raw(`<path d="M${FX - 16},${FY - 64} Q${FX},${FY - 84} ${FX + 16},${FY - 64}" stroke="#2a2622" stroke-width="1.6" fill="none"/>`);
  raw(`<path d="M${FX - 21},${FY - 64} L${FX + 21},${FY - 64} Q${FX + 24},${FY - 36} ${FX},${FY - 31} Q${FX - 24},${FY - 36} ${FX - 21},${FY - 64} Z" fill="${lit('#2e2a26', FX, FY - 40, 1.7)}" stroke="${INK}" stroke-width="1.7"/>`);
  raw(`<path d="M${FX - 20},${FY - 50} Q${FX},${FY - 30} ${FX + 20},${FY - 50} L${FX + 18},${FY - 40} Q${FX},${FY - 31} ${FX - 18},${FY - 40} Z" fill="#e0802a" opacity="0.45"/>`);
  raw(`<ellipse cx="${FX}" cy="${FY - 64}" rx="21" ry="4.4" fill="#1a1612" stroke="${INK}" stroke-width="1.2"/><ellipse cx="${FX}" cy="${FY - 64}" rx="16" ry="2.6" fill="#4a3a26"/>`);
  raw(`<path d="M${FX - 6},${FY - 70} C${FX - 10},${FY - 84} ${FX + 2},${FY - 92} ${FX - 2},${FY - 106}" stroke="#c8c4bc" stroke-width="3" fill="none" opacity="0.3" stroke-linecap="round"/><path d="M${FX + 7},${FY - 70} C${FX + 12},${FY - 82} ${FX + 4},${FY - 92} ${FX + 9},${FY - 104}" stroke="#c8c4bc" stroke-width="2.4" fill="none" opacity="0.25" stroke-linecap="round"/>`);
  for (let i = 0; i < 18; i++) { const x = FX - 24 + R() * 48, y = FY - 70 - R() * 110; raw(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.6 + R()).toFixed(2)}" fill="#ffb84a" opacity="${(0.35 + R() * 0.55).toFixed(2)}"/>`); }
}
// ---- the edges fall to dark
{
  const lg = S.id('vg');
  raw(`<defs><radialGradient id="${lg}" cx="${FX}" cy="${FY - 24}" r="390" gradientUnits="userSpaceOnUse"><stop offset="0.42" stop-color="${MURK}" stop-opacity="0"/><stop offset="0.8" stop-color="${MURK}" stop-opacity="0.45"/><stop offset="1" stop-color="${MURK}" stop-opacity="0.82"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#${lg})"/>`);
}
raw(`<rect x="7" y="7" width="${W - 14}" height="${H - 14}" fill="none" stroke="${INK}" stroke-width="2.4"/><rect x="12" y="12" width="${W - 24}" height="${H - 24}" fill="none" stroke="${INK}" stroke-width="0.9"/>`);
for (const [x, y] of [[7, 7], [W - 7, 7], [7, H - 7], [W - 7, H - 7]]) raw(`<circle cx="${x}" cy="${y}" r="3.4" fill="#83321f" stroke="${INK}" stroke-width="0.8"/>`);
fs.writeFileSync(process.argv[2] || 'field_camp.svg', S.svgLayer('far'));
console.log('field_camp written');

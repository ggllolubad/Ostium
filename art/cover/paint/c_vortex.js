// Cover: The Vortex (Cole, 2026-12-05: our own take on the crowded, explosive layout of the Slay the Spire 2 capsule).
// The great door of the Abbey stands in the middle of a storm of worlds, blazing white; the sky round it is torn into a
// whirl of fire, cards of the party's deck whirl out of it; the party bursts in from the lower left (the Bulwark huge in
// the corner, shield up), the rulers loom in from the right and top (the Anvil Titan swinging, the Shattered God, the
// Choir of Eyes). The title is set in the middle afterwards (title.py layout "vortex").
// The figures are the game's own vector rigs (art/party), drawn at full resolution and rim-lit by the storm; the
// background, door, cards and storm are new. Usage: node art/cover/paint/c_vortex.js <out.svg>
'use strict';
const K = require('./kit')(6060);
const { W, H, R, raw, cel, mix, fill, ink, line, lin, rad, blur, motes, vignette, rimmed, card, glow, smooth, f1, INK, DEFS } = K;
const P = K.P;
const PARTY = require('path').join(__dirname, '../../party');

// ---- a figure from the game's rigs, its ids made unique, placed with its feet (or centre) at x, y, h px tall
let nfig = 0;
function figure(mod, key, x, y, h, o = {}) {
  const D = require(PARTY + '/' + mod);
  const e = D.heroes.find(q => q.key === key);
  const fw = e.w || 600, fh = e.h || 820;
  const s = e.build().svg();
  const tag = 'f' + (nfig++) + '_';
  const fix = t => t.replace(/id="([^"]+)"/g, `id="${tag}$1"`).replace(/url\(#([^)]+)\)/g, `url(#${tag}$1)`).replace(/href="#([^"]+)"/g, `href="#${tag}$1"`);
  DEFS.push(fix(s.defs));
  const flip = (e.flip ? -1 : 1) * (o.flip ? -1 : 1);
  const sc = h / fh;
  const body = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${o.rot || 0}) scale(${f1(sc * flip * 1000) / 1000} ${f1(sc * 1000) / 1000}) translate(${-fw / 2} ${-fh * (o.anchor ?? 1)})">${fix(s.body)}</g>`;
  return rimmed(body, { lx: o.lx ?? 1, ly: o.ly ?? -0.4, col: o.rim || '#ffb060', w: o.rimW || 2.2, soft: 0.7, op: 0.95 });
}

// ---- the storm: deep violet at the corners, fire round the door, bands of cloud whirling about it
const CX = 330, CY = 200;
raw(`<rect width="${W}" height="${H}" fill="${rad(CX, CY, 520, [[0, '#ffe9b0'], [0.12, '#ffb24a'], [0.3, '#e0582a'], [0.55, '#7a1e3a'], [0.8, '#2a1238'], [1, '#120a1c']])}"/>`);
raw(`<g filter="${blur(2.2)}">`);
for (let i = 0; i < 140; i++) {   // whirling bands: arcs round the door, thick and soft
  const r = 40 + Math.pow(R(), 0.8) * 420, a0 = R() * Math.PI * 2, len = 0.4 + R() * 1.1, w = 4 + R() * 18 * (r / 300);
  const pts = []; for (let k = 0; k <= 12; k++) { const a = a0 + len * k / 12, rr = r * (1 - 0.18 * k / 12); pts.push([CX + Math.cos(a) * rr * 1.25, CY + Math.sin(a) * rr * 0.8]); }
  const t = r / 460, col = mix(mix('#fff0c0', '#ff8a3a', Math.min(1, t * 2.2)), mix('#a02a3a', '#3a1a4a', Math.max(0, t * 1.6 - 0.6)), Math.min(1, t * 1.4));
  raw(`<path d="${smooth(pts, false, 0.8)}" stroke="${R() < 0.45 ? mix(col, '#1a0818', 0.6) : mix(col, '#fff4d0', 0.25)}" stroke-width="${f1(w * 1.4)}" fill="none" stroke-linecap="round" opacity="${f1(0.45 + R() * 0.45)}"/>`);
}
raw(`</g>`);
// ink lines over the cloud, the game's hatching, whirling too
for (let i = 0; i < 70; i++) {
  const r = 70 + R() * 380, a0 = R() * Math.PI * 2, len = 0.15 + R() * 0.4;
  const pts = []; for (let k = 0; k <= 6; k++) { const a = a0 + len * k / 6; pts.push([CX + Math.cos(a) * r * 1.25, CY + Math.sin(a) * r * 0.8]); }
  raw(`<path d="${smooth(pts, false, 0.8)}" stroke="${INK}" stroke-width="${f1(0.8 + R() * 1.2)}" fill="none" opacity="${f1(0.25 + R() * 0.3)}" stroke-linecap="round"/>`);
}

// ---- the great door: a tall pointed arch of the Abbey's stone, standing open on a blinding light
const dw = 58, dSpr = 190, dApex = 60, dFoot = 520;
const outer = [[CX - dw - 22, dFoot], ...K.pointed(CX, dSpr, dw + 22, dApex - 26), [CX + dw + 22, dFoot]];
const inner = [[CX - dw, dFoot], ...K.pointed(CX, dSpr, dw, dApex), [CX + dw, dFoot]];
raw(glow(CX, CY, 200, 260, '#fff2c8', 0.6));
raw(`<path d="${P(outer)}" fill="${lin(CX - dw - 22, 0, CX + dw + 22, 0, [[0, '#3a2a30'], [0.5, '#6a5048'], [1, '#2a1e26']])}" stroke="${INK}" stroke-width="2.4"/>`);
{ const o = K.pointed(CX, dSpr, dw + 22, dApex - 26), n = K.pointed(CX, dSpr, dw, dApex); raw(K.ring(o, n, 15, (x, y, k) => mix(k % 2 ? '#5a4440' : '#6e5650', '#ffb070', 0.25))); }
for (const sd of [-1, 1]) for (let y = dSpr + 10; y < H; y += 26) raw(cel([[CX + sd * dw, y], [CX + sd * (dw + 22), y + 2], [CX + sd * (dw + 22), y + 24], [CX + sd * dw, y + 24]], { Z: 3, fill: mix('#5a4440', '#ffb070', 0.2), band: 2 }));
raw(`<path d="${P(inner)}" fill="${rad(CX, CY + 20, 160, [[0, '#ffffff'], [0.4, '#fff6dc'], [1, '#ffd890']])}"/>`);
// the leaves thrown open, blown back by the light
for (const sd of [-1, 1]) { const xj = CX + sd * dw, xg = CX + sd * (dw - 18);
  raw(cel([[xj, dApex + 40], [xg, dApex + 64], [xg, H], [xj, H]], { Z: 3, fill: '#2a1a10', band: 2 }));
  raw(line([xg, dApex + 64], [xg, H], 2.4, '#fff0c8', 0.9)); }
raw(K.rays(CX, CY + 10, 0, Math.PI * 2, 40, 560, '#fff4d0', 0.1));

// ---- the deck, whirling out of the door
const cards = [[150, 70, 44, -38, 'blade'], [96, 190, 38, 24, 'shield'], [520, 60, 46, 32, 'flame'], [470, 170, 32, -18, 'eye'], [214, 150, 30, 58, 'needle'], [600, 250, 36, -50, 'blade'], [250, 30, 28, -12, 'flame'], [404, 40, 26, 70, 'shield'], [36, 90, 30, -60, 'eye']];
for (const [x, y, w, r, em] of cards) raw(card(x, y, w, r, em, { glow: '#ffd27a', ground: ['#4a3a30', '#3a2418', '#2a2238'][Math.floor(R() * 3)] }));
// shards of stone and embers whirling with them
for (let i = 0; i < 40; i++) { const a = R() * Math.PI * 2, r = 60 + R() * 300, x = CX + Math.cos(a) * r * 1.25, y = CY + Math.sin(a) * r * 0.8, s = 3 + R() * 7;
  raw(`<path d="M${f1(x)} ${f1(y - s)} L${f1(x + s * 0.8)} ${f1(y)} L${f1(x + s * 0.2)} ${f1(y + s * 0.7)} L${f1(x - s * 0.7)} ${f1(y + s * 0.1)} Z" fill="#3a2a2a" stroke="${INK}" stroke-width="0.8" transform="rotate(${f1(R() * 360)} ${f1(x)} ${f1(y)})"/>`); }
raw(motes(160, 0, 0, W, H, '#ffd890', 1.6, 0.85));

// ---- the rulers, looming in from the right and the top
raw(figure('worlds/world_XV', 'shattered_god', 552, 340, 330, { lx: -1, ly: 0.3, rim: '#ffb060', rimW: 2.4, rot: -4 }));   // the Shattered God rising behind the right side
raw(figure('worlds/world_XV', 'choir_of_eyes', 96, 196, 210, { lx: 1, ly: 0.3, rim: '#ff9a50', rot: 8 }));
raw(figure('worlds/world_V', 'anvil_titan', 566, 560, 350, { lx: -1, ly: -0.2, rim: '#ffc070', rimW: 3, rot: -4 }));

// ---- the party, bursting in from the lower left
raw(figure('dirAC', 'elementalist', 282, 566, 290, { lx: 1, ly: -0.5, rim: '#ffd090' }));
raw(figure('dirAC', 'duelist', 392, 574, 260, { lx: 1, ly: -0.4, rim: '#ffd090' }));
raw(figure('dirAC', 'bulwark', 44, 640, 520, { lx: 1, ly: -0.3, rim: '#ffd090', rimW: 3.2 }));

raw(figure('dirAC2', 'hexweaver', 214, 536, 220, { lx: 1, ly: -0.5, rim: '#ffd090' }));
// ---- fire at the edges of the frame, dark corners, a pool of shadow behind the title
raw(`<ellipse cx="${CX}" cy="236" rx="210" ry="80" fill="#0a0508" opacity="0.4" filter="${blur(26)}"/>`);
raw(`<rect y="${H - 120}" width="${W}" height="120" fill="${lin(0, H - 120, 0, H, [[0, '#140814', 0], [1, '#140814', 0.55]])}"/>`);
raw(vignette(0.55, 0.42));
K.write(process.argv[2]);

// Cover: The Vortex (Cole, 2026-12-05: our own take on the crowded, explosive layout of the Slay the Spire 2 capsule).
// The great door of the Abbey stands in the middle of a storm of worlds, blazing white; the sky round it is torn into a
// whirl of fire, cards of the party's deck whirl out of it; the party bursts in from the lower left (the Bulwark huge in
// the corner, shield up), the rulers loom in from the right and top (the Anvil Titan swinging, the Shattered God, the
// Choir of Eyes). The title is set in the middle afterwards (title.py layout "vortex").
// This script paints the storm and the door; vortex.py poses the game's own rigs from their motion keys, lays them and
// real cards (tests/card_shots.gd) over it, and sets the title. Usage: node art/cover/paint/c_vortex.js <out.svg>
'use strict';
const K = require('./kit')(6060);
const { W, H, R, raw, cel, mix, fill, ink, line, lin, rad, blur, motes, vignette, rimmed, card, glow, smooth, f1, INK, DEFS } = K;
const P = K.P;
const PARTY = require('path').join(__dirname, '../../party');

// ---- the storm: deep violet at the corners, fire round the door, bands of cloud whirling about it
const CX = 330, CY = 200;
// the storm's palette (Cole, 2026-12-05: options for the sky's colour): the ramp from the door's light out to the
// corners, the two band colours near and far, the dark of the bands, the frame's foot
const PALETTES = {
  ember: { ramp: ['#ffe9b0', '#ffb24a', '#e0582a', '#7a1e3a', '#2a1238', '#120a1c'], near: ['#fff0c0', '#ff8a3a'], far: ['#a02a3a', '#3a1a4a'], dark: '#1a0818', foot: '#140814' },
  dusk: { ramp: ['#fff0c8', '#f4c060', '#b8702a', '#3e3a3a', '#1a2430', '#0a0e14'], near: ['#fff4d0', '#f0a040'], far: ['#5a4a3a', '#1e2a36'], dark: '#0a0e14', foot: '#0a0c10' },
  storm: { ramp: ['#f4f8ff', '#c8daf0', '#6a8ab0', '#2a3a5a', '#141c30', '#080a14'], near: ['#ffffff', '#a8c4e8'], far: ['#3a5070', '#161e36'], dark: '#080a18', foot: '#080a14' },
  venom: { ramp: ['#f8ffd0', '#d8e080', '#7a9a3a', '#2a3a22', '#141c14', '#080a08'], near: ['#fcffe0', '#c8d860'], far: ['#3a5a2a', '#1a2a1e'], dark: '#0a120a', foot: '#080c08' },
  ink: { ramp: ['#fff4dc', '#e8c890', '#9a7448', '#4a3424', '#22180e', '#0c0806'], near: ['#fff6e0', '#d8a868'], far: ['#5a4030', '#2a1c12'], dark: '#120a06', foot: '#0c0806' },
};
const PAL = PALETTES[process.env.PALETTE || 'ember'];
raw(`<rect width="${W}" height="${H}" fill="${rad(CX, CY, 520, [0, 0.12, 0.3, 0.55, 0.8, 1].map((o, i) => [o, PAL.ramp[i]]))}"/>`);
raw(`<g filter="${blur(2.2)}">`);
for (let i = 0; i < 140; i++) {   // whirling bands: arcs round the door, thick and soft
  const r = 40 + Math.pow(R(), 0.8) * 420, a0 = R() * Math.PI * 2, len = 0.4 + R() * 1.1, w = 4 + R() * 18 * (r / 300);
  const pts = []; for (let k = 0; k <= 12; k++) { const a = a0 + len * k / 12, rr = r * (1 - 0.18 * k / 12); pts.push([CX + Math.cos(a) * rr * 1.25, CY + Math.sin(a) * rr * 0.8]); }
  const t = r / 460, col = mix(mix(PAL.near[0], PAL.near[1], Math.min(1, t * 2.2)), mix(PAL.far[0], PAL.far[1], Math.max(0, t * 1.6 - 0.6)), Math.min(1, t * 1.4));
  raw(`<path d="${smooth(pts, false, 0.8)}" stroke="${R() < 0.45 ? mix(col, PAL.dark, 0.6) : mix(col, '#fff4d0', 0.25)}" stroke-width="${f1(w * 1.4)}" fill="none" stroke-linecap="round" opacity="${f1(0.45 + R() * 0.45)}"/>`);
}
raw(`</g>`);
// ink lines over the cloud, the game's hatching, whirling too
for (let i = 0; i < 70; i++) {
  const r = 70 + R() * 380, a0 = R() * Math.PI * 2, len = 0.15 + R() * 0.4;
  const pts = []; for (let k = 0; k <= 6; k++) { const a = a0 + len * k / 6; pts.push([CX + Math.cos(a) * r * 1.25, CY + Math.sin(a) * r * 0.8]); }
  raw(`<path d="${smooth(pts, false, 0.8)}" stroke="${INK}" stroke-width="${f1(0.8 + R() * 1.2)}" fill="none" opacity="${f1(0.25 + R() * 0.3)}" stroke-linecap="round"/>`);
}

// ---- the great door: a tall pointed arch of the Abbey's stone, standing open on a blinding light
const dw = 104, dSpr = 214, dApex = 40, dFoot = 520;   // (2026-12-05: wider, it read as too slight)
const outer = [[CX - dw - 22, dFoot], ...K.pointed(CX, dSpr, dw + 22, dApex - 26), [CX + dw + 22, dFoot]];
const inner = [[CX - dw, dFoot], ...K.pointed(CX, dSpr, dw, dApex), [CX + dw, dFoot]];
raw(glow(CX, CY, 200, 260, '#fff2c8', 0.6));
raw(`<path d="${P(outer)}" fill="${lin(CX - dw - 22, 0, CX + dw + 22, 0, [[0, '#3a2a30'], [0.5, '#6a5048'], [1, '#2a1e26']])}" stroke="${INK}" stroke-width="2.4"/>`);
{ const o = K.pointed(CX, dSpr, dw + 22, dApex - 26), n = K.pointed(CX, dSpr, dw, dApex); raw(K.ring(o, n, 15, (x, y, k) => mix(k % 2 ? '#5a4440' : '#6e5650', '#ffb070', 0.25))); }
for (const sd of [-1, 1]) for (let y = dSpr + 10; y < H; y += 26) raw(cel([[CX + sd * dw, y], [CX + sd * (dw + 22), y + 2], [CX + sd * (dw + 22), y + 24], [CX + sd * dw, y + 24]], { Z: 3, fill: mix('#5a4440', '#ffb070', 0.2), band: 2 }));
raw(`<path d="${P(inner)}" fill="${rad(CX, CY + 20, 160, [[0, '#ffffff'], [0.4, '#fff6dc'], [1, '#ffd890']])}"/>`);
// the leaves thrown open, blown back by the light
for (const sd of [-1, 1]) { const xj = CX + sd * dw, xg = CX + sd * (dw - 30);
  raw(cel([[xj, dApex + 40], [xg, dApex + 64], [xg, H], [xj, H]], { Z: 3, fill: '#2a1a10', band: 2 }));
  raw(line([xg, dApex + 64], [xg, H], 2.4, '#fff0c8', 0.9)); }
raw(K.rays(CX, CY + 10, 0, Math.PI * 2, 40, 560, '#fff4d0', 0.1));

// shards of stone and embers whirling with them
for (let i = 0; i < 40; i++) { const a = R() * Math.PI * 2, r = 60 + R() * 300, x = CX + Math.cos(a) * r * 1.25, y = CY + Math.sin(a) * r * 0.8, s = 3 + R() * 7;
  raw(`<path d="M${f1(x)} ${f1(y - s)} L${f1(x + s * 0.8)} ${f1(y)} L${f1(x + s * 0.2)} ${f1(y + s * 0.7)} L${f1(x - s * 0.7)} ${f1(y + s * 0.1)} Z" fill="#3a2a2a" stroke="${INK}" stroke-width="0.8" transform="rotate(${f1(R() * 360)} ${f1(x)} ${f1(y)})"/>`); }
raw(motes(160, 0, 0, W, H, '#ffd890', 1.6, 0.85));

// ---- fire at the edges of the frame, dark corners, a pool of shadow behind the title
// (the figures and the real cards are laid on in vortex.py)
raw(`<rect y="${H - 120}" width="${W}" height="120" fill="${lin(0, H - 120, 0, H, [[0, PAL.foot, 0], [1, PAL.foot, 0.55]])}"/>`);
raw(vignette(0.55, 0.42));
K.write(process.argv[2]);

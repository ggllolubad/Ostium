// Cover: The Hall of Doors. Down a long vaulted nave, door after door stands open on both sides, each burning in the
// colour of its own world (ember, rime, venom, void, storm, tide); at the far end the last door blazes white. The party,
// small, walks the middle of the floor through the pools of coloured light. Usage: node art/cover/paint/c_hall.js <out.svg>
'use strict';
const K = require('./kit')(4141);
const { W, H, R, raw, cel, mix, fill, ink, line, lin, rad, blur, motes, vignette, hero, castShadow, glow, smooth, f1, INK } = K;
const S = K.S, P = S.P, KZ = S.K;   // camera: P(X, Y, Z) metres to screen, KZ(Z) px per metre
const HW = 3, HT = 7.5, ZF = 26;    // nave half width, wall height, far wall

const shade = (col, Z) => mix(col, '#0a0806', Math.min(0.85, Z / ZF * 0.9));
const pp = pts => K.P(pts.map(p => P(...p)));

// ---- the shell: walls, floor, vault
raw(`<rect width="${W}" height="${H}" fill="#0a0807"/>`);
const far = [P(-HW, 0, ZF), P(HW, 0, ZF), P(HW, HT, ZF), P(-HW, HT, ZF)];
for (const sd of [-1, 1]) raw(`<path d="${pp([[sd * HW, 0, 1.2], [sd * HW, 0, ZF], [sd * HW, HT, ZF], [sd * HW, HT, 1.2]])}" fill="${lin(P(sd * HW, 0, 1.2)[0], 0, P(sd * HW, 0, ZF)[0], 0, [[0, '#2a221a'], [1, '#100c0a']])}"/>`);
raw(`<path d="${pp([[-HW, 0, 1.2], [HW, 0, 1.2], [HW, 0, ZF], [-HW, 0, ZF]])}" fill="${lin(0, H, 0, P(0, 0, ZF)[1], [[0, '#2a2420'], [1, '#0e0b09']])}"/>`);
raw(`<path d="${pp([[-HW, HT, 1.2], [HW, HT, 1.2], [HW, HT, ZF], [-HW, HT, ZF]])}" fill="#0c0a09"/>`);
// floor flags: courses across the nave and joints running down it
for (let z = 1.2; z < ZF; z += 0.9) raw(`<path d="M${pp([[-HW, 0, z], [HW, 0, z]]).slice(1, -2)}" stroke="${INK}" stroke-width="${f1(Math.max(0.5, KZ(z) * 0.012))}" opacity="0.7"/>`);
for (let x = -HW; x <= HW + 0.01; x += 0.75) raw(line(P(x, 0, 1.2), P(x, 0, ZF), 0.8, INK, 0.6));
// wall courses
for (const sd of [-1, 1]) { for (let y = 0.5; y < HT; y += 0.5) raw(line(P(sd * HW, y, 1.2), P(sd * HW, y, ZF), 0.7, INK, 0.45)); }

// ---- the doors: pointed openings in both walls, each a world's light
const WORLDS = [['#ff8a3a', '#ffd27a'], ['#7ac8e8', '#e0f4ff'], ['#8ad04a', '#e0ff9a'], ['#a46ae8', '#e8d0ff'], ['#ffd040', '#fff4b0'], ['#3ac8b0', '#c0fff0'], ['#e84a3a', '#ffb090'], ['#c8a0e0', '#fff0ff']];
const doors = [];
for (let i = 0; i < 8; i++) { const sd = i % 2 ? 1 : -1, z0 = 2.4 + Math.floor(i / 2) * 5.2 + (sd > 0 ? 2.2 : 0); doors.push({ sd, z0, z1: z0 + 1.7, col: WORLDS[i] }); }
// the pools of light each door throws across the floor, drawn first so the figures stand in them
for (const d of doors) {
  const zc = (d.z0 + d.z1) / 2, reach = 3.4;
  raw(`<path d="${pp([[d.sd * HW, 0, d.z0 - 0.3], [d.sd * HW, 0, d.z1 + 0.3], [d.sd * (HW - reach), 0, d.z1 + 1.6], [d.sd * (HW - reach), 0, d.z0 - 1.2]])}" fill="${lin(P(d.sd * HW, 0, zc)[0], 0, P(d.sd * (HW - reach), 0, zc)[0], 0, [[0, d.col[0], 0.55], [1, d.col[0], 0]])}"/>`);
}
for (const d of doors) {
  const X = d.sd * HW, hh = 3.2, ah = 1.4, zm = (d.z0 + d.z1) / 2;
  const arch = []; for (let k = 0; k <= 16; k++) { const t = k / 16, a = t * Math.PI; const zz = zm - Math.cos(a) * (d.z1 - d.z0) / 2, yy = hh + Math.pow(Math.sin(a), 0.7) * ah; arch.push([X, yy, zz]); }
  const opening = [[X, 0, d.z0], ...arch, [X, 0, d.z1]];
  // the world inside: its light, a horizon, a glare at the threshold
  raw(`<path d="${pp(opening)}" fill="${lin(0, P(X, hh + ah, zm)[1], 0, P(X, 0, zm)[1], [[0, d.col[0]], [0.7, d.col[1]], [1, '#ffffff']])}"/>`);
  // the frame: a moulded surround of three rings stepping out, in the wall's stone
  for (let k = 3; k >= 1; k--) {
    const g = 0.12 * k, ring = [[X, 0, d.z0 - g], ...arch.map(([x, y, z]) => [x, y + g * Math.sin(Math.PI * (z - d.z0) / (d.z1 - d.z0)), zm + (z - zm) * (1 + g * 1.6 / (d.z1 - d.z0))]), [X, 0, d.z1 + g]];
    raw(`<path d="${pp(ring)} ${pp(opening)}" fill-rule="evenodd" fill="${shade(['#5a4e40', '#4a4036', '#3e352c'][k - 1], zm)}" stroke="${INK}" stroke-width="${f1(Math.max(0.6, KZ(zm) * 0.02))}"/>`);
  }
  raw(`<path d="${pp(opening)}" fill="none" stroke="${d.col[1]}" stroke-width="${f1(Math.max(0.6, KZ(zm) * 0.03))}" opacity="0.8"/>`);
  // the glow it casts on the wall round it and into the air
  const c = P(X, hh * 0.6, zm); raw(glow(c[0], c[1], KZ(zm) * 2.6, KZ(zm) * 3.2, d.col[0], 0.4));
}
// piers between the doors, with candles on their bases
for (let z = 2; z < ZF; z += 2.6) for (const sd of [-1, 1]) {
  const X = sd * (HW - 0.01), w = 0.4;
  if (doors.some(d => d.sd === sd && z + w > d.z0 - 0.4 && z < d.z1 + 0.4)) continue;
  raw(`<path d="${pp([[X, 0, z], [X, 0, z + w], [X, HT, z + w], [X, HT, z]])}" fill="${shade('#3a3128', z)}" stroke="${INK}" stroke-width="${f1(Math.max(0.6, KZ(z) * 0.015))}"/>`);
}
// ---- the vault: transverse ribs, the far door
for (let z = 2; z < ZF; z += 2.6) { const pts = []; for (let k = 0; k <= 20; k++) { const a = Math.PI * k / 20; pts.push(P(-Math.cos(a) * HW, HT + Math.sin(a) * 2.6, z)); } raw(`<path d="M${pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L')}" stroke="${shade('#4a4036', z)}" stroke-width="${f1(KZ(z) * 0.22)}" fill="none"/><path d="M${pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L')}" stroke="${INK}" stroke-width="${f1(Math.max(0.5, KZ(z) * 0.02))}" fill="none"/>`); }
raw(`<path d="${K.P(far)}" fill="#14100c"/>`);
const FD = [[-1.2, 0, ZF], [-1.2, 3.6, ZF], [0, 5.4, ZF], [1.2, 3.6, ZF], [1.2, 0, ZF]].map(p => P(...p));
const fc = P(0, 2.4, ZF);
raw(glow(fc[0], fc[1], 160, 130, '#fff4d8', 0.6));
raw(`<path d="${smooth([FD[0], [FD[1][0], FD[1][1], 1], FD[2], [FD[3][0], FD[3][1], 1], FD[4]], false, 0.5)} Z" fill="#fffaf0"/>`);
raw(K.rays(fc[0], fc[1] + 8, -2.9, -0.24, 14, 300, '#fff2d8', 0.06));

// ---- the party, walking down the middle of the nave
const party = [['bulwark', -1.05, 6.4], ['duelist', 0.75, 6.8], ['elementalist', -0.35, 8.4], ['hexweaver', 1.35, 8.9]];
for (const [k, X, Z] of party) { const [x, y] = P(X, 0, Z), h = KZ(Z) * 1.75; raw(castShadow(x, y, h, h * 0.3, -X * 0.05, 0.25, 0.7)); }
for (const [k, X, Z] of party.slice().reverse()) { const [x, y] = P(X, 0, Z); raw(hero(k, x, y, KZ(Z) * 1.75, { lx: 0, ly: -1, rim: '#fff4e0', rimW: 1.6 })); }
raw(motes(80, 60, 60, 570, 460, '#ffeccc', 1.1, 0.6));

raw(`<rect width="${W}" height="150" fill="${lin(0, 0, 0, 150, [[0, '#060403', 0.85], [1, '#060403', 0]])}"/>`);
raw(vignette(0.8, 0.55));
K.write(process.argv[2]);

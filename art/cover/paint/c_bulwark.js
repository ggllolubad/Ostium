// Cover: The Bulwark. A close study of the party's shield-bearer: the flat-topped great helm turned three-quarters, a
// cross of iron over the eye-slit with the eyes just catching the fire, scored and blood-flecked; the plate shoulders
// under it; at his side the door he carries for a shield, its planks, strap hinges and keyhole, and the tally of kills
// cut into it; the flanged mace over his shoulder. Fire to the right, cold dark to the left.
// After the rig in assets/art/rigs_li/bulwark. Usage: node art/cover/paint/c_bulwark.js <out.svg>
'use strict';
const K = require('./kit')(1212);
const { W, H, R, raw, cel, mix, fill, ink, line, lin, rad, blur, motes, vignette, rimmed, glow, smooth, f1, INK } = K;
const FIRE = '#ff9a48', STEEL = '#8a8e96', STEEL_D = '#4e525a', COLD = '#3a4a6a';
const P = K.P;

// ---- the dark, warm on the right where the fire is
raw(`<rect width="${W}" height="${H}" fill="${lin(0, 0, W, 0, [[0, '#0a0b10'], [0.55, '#140f0d'], [1, '#2a160c']])}"/>`);
raw(glow(620, 300, 300, 320, FIRE, 0.4) + glow(40, 140, 220, 220, COLD, 0.35));
raw(motes(70, 300, 0, W, H, '#ffc07a', 1.4, 0.8));
// smoke drifting across behind him, lit from the fire
for (let i = 0; i < 9; i++) { const y = 40 + i * 52 + R() * 20, x = R() * 200; raw(`<path d="M${f1(x - 100)} ${f1(y)} C${f1(x + 80)} ${f1(y - 30)} ${f1(x + 260)} ${f1(y + 20)} ${f1(x + 520)} ${f1(y - 10)}" stroke="${i % 2 ? '#3a2a22' : '#2a2230'}" stroke-width="${f1(14 + R() * 20)}" fill="none" opacity="0.2" stroke-linecap="round" filter="${blur(9)}"/>`); }
// sparks streaking up past him
for (let i = 0; i < 26; i++) { const x = 360 + R() * 280, y = 40 + R() * 440, l = 6 + R() * 14; raw(`<path d="M${f1(x)} ${f1(y)} l${f1(-l * 0.3)} ${f1(-l)}" stroke="#ffcf8a" stroke-width="${f1(0.8 + R())}" stroke-linecap="round" opacity="${f1(0.4 + R() * 0.6)}"/>`); }
raw(`<g transform="translate(-26 -4) scale(1.12)">`);

// ---- the mace over his shoulder: a thick ash haft, a flanged iron head
{ const A = [404, 308], B = [168, 74], ux = (B[0] - A[0]) / Math.hypot(B[0] - A[0], B[1] - A[1]), uy = (B[1] - A[1]) / Math.hypot(B[0] - A[0], B[1] - A[1]), vx = -uy, vy = ux;
  const hw = 6, q = [[A[0] + vx * hw, A[1] + vy * hw], [B[0] + vx * hw, B[1] + vy * hw], [B[0] - vx * hw, B[1] - vy * hw], [A[0] - vx * hw, A[1] - vy * hw]];
  raw(`<path d="${K.P(q)}" fill="${lin(q[0][0], q[0][1], q[3][0], q[3][1], [[0, '#6a4a2e'], [1, '#22160e']])}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`);
  for (let i = 0; i < 6; i++) { const t = 0.12 + i * 0.035, x = A[0] + (B[0] - A[0]) * t, y = A[1] + (B[1] - A[1]) * t; raw(line([x + vx * hw, y + vy * hw], [x - vx * hw, y - vy * hw], 2.6, '#2a1a10')); }
  // the head: a collar, six flanges (three to each side, the middle pair toward us), a knob
  const at = (t, k) => [B[0] + ux * t + vx * k, B[1] + uy * t + vy * k];
  const fl = (side, t0, t1, out, col) => { const pts = [at(t0, side * 7), at(t0 + 6, side * out), at(t1 - 2, side * (out + 2)), at(t1, side * 7)]; return `<path d="${K.P(pts)}" fill="${col}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`; };
  raw(fl(1, -4, 44, 20, '#3a3c42') + fl(-1, -4, 44, 20, '#5a5e66'));
  raw(`<path d="${K.P([at(-6, 9), at(48, 9), at(48, -9), at(-6, -9)])}" fill="${lin(...at(0, 9), ...at(0, -9), [[0, '#2a2c32'], [0.5, '#8a8e96'], [1, '#4a4e56']])}" stroke="${INK}" stroke-width="1.8"/>`);
  raw(fl(1, 2, 40, 14, '#6a6e76') + fl(-1, 2, 40, 14, '#9a9ea6'));
  raw(`<path d="${K.P([at(-8, 10), at(-2, 10), at(-2, -10), at(-8, -10)])}" fill="#2a2c32" stroke="${INK}" stroke-width="1.4"/>`);
  const [kx, ky] = at(54, 0); raw(`<circle cx="${f1(kx)}" cy="${f1(ky)}" r="8" fill="${rad(kx - 2, ky - 2, 9, [[0, '#b8bcc4'], [1, '#2a2c32']])}" stroke="${INK}" stroke-width="1.6"/>`); }

// ---- the bedroll strapped high on his back, behind the left shoulder
raw(`<path d="M62 300 L80 246 L190 238 L206 286 L186 310 L80 316 Z" fill="${lin(0, 238, 0, 316, [[0, '#a88e62'], [0.5, '#7a6440'], [1, '#3a2e1e']])}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`);
for (const x of [100, 122, 144, 166]) raw(`<path d="M${x} 246 Q${x - 5} 278 ${x} 312" stroke="${INK}" stroke-width="1" fill="none" opacity="0.55"/>`);
raw(`<ellipse cx="72" cy="282" rx="11" ry="19" fill="#b89a6a" stroke="${INK}" stroke-width="1.6"/><path d="M72 268 C82 274 82 290 72 296 C66 290 66 280 74 278" stroke="${INK}" stroke-width="1" fill="none"/>`);
raw(`<path d="M112 242 L124 241 L122 316 L110 316 Z" fill="#2a1c12" stroke="${INK}" stroke-width="1.2"/>`);

// ---- the shoulder: four lames of plate overlapping down the arm, each riveted; the chest under it
const lame = (y0, w, k) => { const top = [[24 + k * 4, y0 + 44], [60, y0 + 10], [130, y0 - 6], [200, y0 + 2], [238, y0 + 24]], bot = top.map(([x, y]) => [x + 4, y + w]).reverse();
  const pts = top.concat(bot);
  return `<path d="${smooth(pts, true, 0.5)}" fill="${lin(0, y0 - 6, 0, y0 + w + 40, [[0, '#9a9ea6'], [0.25, '#6a6e76'], [0.8, '#34373e'], [1, '#22242a']])}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
    `<path d="${smooth(top.map(([x, y]) => [x + 2, y + 3]), false, 0.5)}" stroke="#d8dce4" stroke-width="1.4" fill="none" opacity="0.6"/>` +
    top.slice(1, 4).map(([x, y]) => `<circle cx="${x + 2}" cy="${y + w * 0.55}" r="2.8" fill="#b8bcc4" stroke="${INK}" stroke-width="0.9"/>`).join('');
};
const chest = [[200, 340], [290, 318], [400, 330], [430, 400], [440, 520], [190, 520], [214, 430], [232, 382]];
raw(`<path d="${K.P(chest)}" fill="${lin(190, 0, 440, 0, [[0, '#2a2c32'], [0.55, '#4a4e56'], [0.8, '#6a6e76'], [1, '#3a3020']])}" stroke="${INK}" stroke-width="2"/>`);
raw(`<path d="M310 340 C318 400 318 460 312 520" stroke="${INK}" stroke-width="1.8" fill="none"/><path d="M316 344 C324 400 324 460 318 520" stroke="#c8ccd4" stroke-width="1.4" fill="none" opacity="0.5"/>`);
raw(`<path d="M246 420 L288 452 M252 412 L296 446" stroke="${INK}" stroke-width="1.2" opacity="0.8"/>`);
for (const [y0, w, k] of [[396, 60, 3], [370, 56, 2], [346, 52, 1], [322, 50, 0]]) raw(lame(y0, w, k));
raw(`<path d="M30 340 L60 330" stroke="#6a7aa0" stroke-width="2" opacity="0.5"/>`);
// mail at the throat
raw(`<path d="M214 296 L346 296 L370 330 L300 344 L214 336 Z" fill="#26282e" stroke="${INK}" stroke-width="1.6"/>`);
for (let y = 302; y < 340; y += 5) for (let x = 218 + ((y / 5) % 2) * 2.5; x < 362; x += 5) raw(`<circle cx="${x}" cy="${y}" r="1.9" fill="none" stroke="${x > 300 ? '#8a7a6a' : '#4e525a'}" stroke-width="0.9"/>`);

// ---- the great helm: an iron bucket, its front two plates meeting in a keel, turned three-quarters to the fire
const side = [[174, 108], [236, 94], [232, 298], [178, 282]];
const front = [[236, 94], [296, 92], [356, 102], [350, 292], [294, 300], [232, 298]];
const top = [[174, 108], [236, 94], [296, 92], [356, 102], [352, 90], [296, 78], [238, 80], [178, 96]];
raw(`<path d="${K.P(side)}" fill="${lin(174, 0, 236, 0, [[0, '#3a4a66'], [0.18, '#2a2e36'], [1, '#1c1e24']])}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`);
raw(`<path d="${K.P(side)}" fill="${K.S.hatchA(3)}" opacity="0.5"/>`);
raw(`<path d="M${236} 94 L${296} 92 L${294} 300 L${232} 298 Z" fill="${lin(236, 0, 296, 0, [[0, '#34373e'], [0.7, '#5a5e66'], [0.94, '#b8bcc4'], [1, '#e8ecf0']])}"/>`);
raw(`<path d="M${296} 92 L${356} 102 L${350} 292 L${294} 300 Z" fill="${lin(296, 0, 356, 0, [[0, '#9a9ea6'], [0.12, '#6a6e76'], [0.6, '#7a6a5e'], [0.92, '#c88a58'], [1, '#ffd0a0']])}"/>`);
raw(`<path d="${K.P(front)}" fill="url(#mottle)" opacity="0.55"/>`);
raw(`<path d="${K.P(front)}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`);
raw(`<path d="${K.P(top)}" fill="${lin(0, 78, 0, 108, [[0, '#c8ccd4'], [1, '#5a5e66']])}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`);
raw(line([296, 92], [294, 300], 1.8, INK) + line([299, 94], [297, 298], 1.2, '#f0f4f8', 0.8));
for (let k = 0; k < 10; k++) { const t = k / 9, x = 238 + t * 114, y = 110 + t * 6 - Math.sin(t * Math.PI) * 4; raw(`<circle cx="${f1(x)}" cy="${f1(y)}" r="2.6" fill="${x > 296 ? '#e0c0a0' : '#8a8e96'}" stroke="${INK}" stroke-width="0.9"/><circle cx="${f1(x - 0.8)}" cy="${f1(y - 0.8)}" r="0.9" fill="#fff" opacity="0.7"/>`); }
raw(`<path d="M178 282 L232 298 L294 300 L350 292 L352 306 L294 314 L232 312 L176 296 Z" fill="${lin(176, 0, 352, 0, [[0, '#1c1e24'], [0.6, '#4a4e56'], [1, '#a87a58']])}" stroke="${INK}" stroke-width="1.8"/>`);
// the eye-slit, deep, the eyes in it catching the fire; the cross of iron riveted over it
raw(`<path d="M180 170 L236 162 L296 160 L352 168 L352 184 L296 178 L236 180 L180 188 Z" fill="#040406" stroke="${INK}" stroke-width="1.8"/>`);
raw(`<path d="M236 181 L296 179 L352 185" stroke="#9a9ea6" stroke-width="1.4" fill="none" opacity="0.7"/>`);
raw(glow(268, 172, 22, 9, FIRE, 0.55) + glow(324, 173, 22, 9, FIRE, 0.6));
raw(`<ellipse cx="268" cy="172" rx="2.6" ry="1.6" fill="#ffd8a0"/><ellipse cx="324" cy="173" rx="2.6" ry="1.6" fill="#ffe0b0"/>`);
const bar = (pts, l) => `<path d="${K.P(pts)}" fill="${lin(pts[0][0], 0, pts[1][0], 0, [[0, '#4a4e56'], [0.5, '#8a8e96'], [1, l]])}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`;
raw(bar([[238, 150], [352, 156], [352, 144], [238, 138]], '#e8c098'));
raw(bar([[288, 120], [304, 120], [302, 266], [286, 268]], '#e8c098'));
for (const [x, y] of [[296, 128], [295, 196], [294, 258], [246, 144], [344, 150]]) raw(`<circle cx="${x}" cy="${y}" r="3" fill="#c8ccd4" stroke="${INK}" stroke-width="0.9"/><circle cx="${x - 1}" cy="${y - 1}" r="1" fill="#fff"/>`);
// breaths in the right cheek, glowing faintly from within
for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) raw(`<path d="M${312 + c * 11} ${214 + r * 12} l7 -1" stroke="#040406" stroke-width="3" stroke-linecap="round"/>`);
// claw scores over the brow and down the side; old blood in the cheek
for (let i = 0; i < 3; i++) raw(`<path d="M${186 + i * 10} ${120 + i * 4} C${214 + i * 10} ${134 + i * 4} ${244 + i * 10} ${140 + i * 6} ${268 + i * 10} ${138 + i * 8}" stroke="${INK}" stroke-width="1.8" fill="none"/><path d="M${187 + i * 10} ${122.5 + i * 4} C${215 + i * 10} ${136.5 + i * 4} ${245 + i * 10} ${142.5 + i * 6} ${269 + i * 10} ${140.5 + i * 8}" stroke="#e8ecf0" stroke-width="0.9" fill="none" opacity="0.75"/>`);
raw(`<path d="M332 198 C336 214 333 232 338 250 C341 236 343 220 338 202 Z" fill="#7a140e" opacity="0.9"/><circle cx="339" cy="256" r="2" fill="#7a140e"/>`);
raw(`<path d="M176 110 L178 280" stroke="#6a7aa8" stroke-width="2" opacity="0.6"/>`);   // cold light on the far edge
raw(`<path d="M354 104 L349 290" stroke="#ffd8a8" stroke-width="2.6" opacity="0.9"/>`);   // fire on the near one

// ---- the door he carries for a shield, raised beside him, half in the firelight
const door = [[388, 36], [604, 58], [596, 540], [380, 530]];
raw(cel(door, { Z: 2, fill: '#6a4426', band: 8, tex: 'url(#grain)', texOp: 0.6, inkW: 2, heavy: 3.4 }));
for (const t of [0.25, 0.5, 0.75]) raw(line([388 + (604 - 388) * t, 36 + 22 * t], [380 + (596 - 380) * t, 530 + 10 * t], 1.6, INK, 0.9));
raw(`<path d="${K.P(door)}" fill="${lin(388, 0, 604, 0, [[0, '#000', 0.35], [0.5, '#000', 0], [1, FIRE, 0.25]])}"/>`);
for (let pl = 0; pl < 4; pl++) for (let g = 0; g < 5; g++) { const t = (pl + 0.12 + g * 0.17) / 4, x0 = 388 + 216 * t, x1 = 380 + 216 * t; let d = `M${f1(x0)} ${f1(36 + 22 * t)}`; for (let y = 60; y <= 530; y += 40) d += ` Q${f1(x0 + (x1 - x0) * y / 530 + (R() - 0.5) * 6)} ${y - 20} ${f1(x0 + (x1 - x0) * y / 530)} ${y}`; raw(`<path d="${d}" stroke="#3a2412" stroke-width="0.8" fill="none" opacity="0.55"/>`); }
// knots and grain
for (const [x, y] of [[430, 150], [520, 380], [560, 210]]) raw(`<ellipse cx="${x}" cy="${y}" rx="6" ry="9" fill="none" stroke="${INK}" stroke-width="1" opacity="0.7"/><ellipse cx="${x}" cy="${y}" rx="2" ry="4" fill="${INK}" opacity="0.6"/>`);
// iron strap hinges with their nails
for (const y of [110, 290, 460]) {
  const q = [[384, y], [600, y + 18], [600, y + 34], [384, y + 16]];
  raw(cel(q, { Z: 2, fill: '#3a3a40', band: 2.4, inkW: 1.4, heavy: 2 }));
  raw(`<circle cx="388" cy="${y + 8}" r="9" fill="#3a3a40" stroke="${INK}" stroke-width="1.4"/>`);
  for (let k = 0; k < 6; k++) raw(`<circle cx="${404 + k * 34}" cy="${f1(y + 8 + k * 34 * 18 / 216)}" r="2.6" fill="#8a8e96" stroke="${INK}" stroke-width="0.8"/>`);
}
// the keyhole plate
raw(cel([[548, 330], [572, 332], [571, 382], [547, 380]], { Z: 2, fill: '#2e2e34', band: 2 }));
raw(`<circle cx="559" cy="348" r="4" fill="#06060a"/><path d="M557 350 L561 350 L562 364 L556 364 Z" fill="#06060a"/>`);
// the tally of kills, cut into the wood
for (let i = 0; i < 5; i++) raw(`<path d="M${452 + i * 12} 170 L${448 + i * 12} 214" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M${453 + i * 12} 171 L${449 + i * 12} 213" stroke="#c89a68" stroke-width="1" opacity="0.8"/>`);
raw(`<path d="M442 204 L514 178" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M443 203 L513 179" stroke="#c89a68" stroke-width="1" opacity="0.8"/>`);
raw(`<path d="M528 172 L524 214" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`);
// blood smeared down the boards, and the red rag knotted to the top corner
raw(`<path d="M470 250 C476 290 468 320 478 360 C482 330 488 300 482 254 Z" fill="#7a140e" opacity="0.85"/><circle cx="476" cy="372" r="3" fill="#7a140e"/>`);
raw(cel([[590, 64], [612, 72], [624, 160], [614, 240], [600, 236], [606, 150]], { Z: 2, fill: '#a82a1e', band: 3, inkW: 1.4, heavy: 2 }));
// the gauntlet gripping the door's edge
raw(cel([[366, 300], [398, 292], [406, 340], [372, 350]], { Z: 2, fill: '#5e626a', band: 3, inkW: 1.4, heavy: 2.2 }));
for (let k = 0; k < 3; k++) raw(line([378 + k * 8, 296], [382 + k * 8, 346], 1, INK, 0.8));

raw(`</g>`);
// ---- dark along the foot for the title, the edges falling into shadow
raw(`<rect y="${H - 150}" width="${W}" height="150" fill="${lin(0, H - 150, 0, H, [[0, '#060403', 0], [0.55, '#060403', 0.75], [1, '#060403', 0.92]])}"/>`);
raw(vignette(0.6, 0.45));
K.write(process.argv[2]);

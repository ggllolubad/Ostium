// Cover: The Hand. Seen through the eyes of the party: a gauntleted hand holds a fan of cards up in the foreground, one
// lifted to play; across the crypt three enemies wait, and over each burns the sign of what it will do next (a blow, a
// guard, a curse). The game's whole turn in one picture. Usage: node art/cover/paint/c_hand.js <out.svg>
'use strict';
const K = require('./kit')(9071);
const { W, H, R, raw, cel, mix, fill, ink, line, lin, rad, blur, motes, vignette, rimmed, card, glow, smooth, f1, INK } = K;
const FLOOR = 300;

// ---- the crypt: a vault of round arches lit by candles, the floor going off into the dark
raw(`<rect width="${W}" height="${H}" fill="${lin(0, 0, 0, H, [[0, '#0e0c0c'], [0.55, '#1c1612'], [1, '#0a0807']])}"/>`);
raw(`<rect width="${W}" height="${H}" fill="#0c0a09"/><g transform="translate(0 30)">`);
for (let i = 0; i < 5; i++) {
  const cx = 63 + i * 126, sp = 150, hw = 48;
  raw(`<path d="M${cx - hw} ${FLOOR} L${cx - hw} ${sp} A${hw} ${hw} 0 0 1 ${cx + hw} ${sp} L${cx + hw} ${FLOOR} Z" fill="#080606"/>`);
  const o = K.round(cx, sp, hw + 14), n = K.round(cx, sp, hw);
  raw(K.ring(o, n, 9, (x, y, k) => mix(mix('#3a3028', '#2a221a', (k % 2) * 0.4), '#ffb060', 0.12)));
  raw(cel([[cx + hw, sp], [cx + 126 - hw - 14, sp], [cx + 126 - hw - 14, FLOOR], [cx + hw, FLOOR]], { Z: 4, fill: '#2e261e', band: 2, tex: 'url(#mottle)', texOp: 0.5 }));
}
raw(`<rect x="0" y="0" width="${W}" height="96" fill="#0c0a09"/>`);
raw(`<path d="M0 ${FLOOR} L${W} ${FLOOR} L${W} ${H} L0 ${H} Z" fill="${lin(0, FLOOR, 0, H, [[0, '#2a221a'], [1, '#0e0b09']])}"/>`);
for (let k = 0, y = FLOOR + 4; y < H; k++, y += 5 + k * 4) raw(line([0, y], [W, y], 0.9, INK, 0.6));
for (let i = -10; i <= 10; i++) raw(line([315 + i * 40, FLOOR], [315 + i * 150, H], 0.9, INK, 0.5));
// candles along the back wall's foot
for (const x of [40, 104, 222, 410, 528, 596]) { raw(glow(x, FLOOR - 12, 40, 30, '#ffb050', 0.4) + `<rect x="${x - 2.5}" y="${FLOOR - 16}" width="5" height="16" fill="#e0d2ac" stroke="${INK}" stroke-width="0.8"/><path d="M${x} ${FLOOR - 24} C${x - 3} ${FLOOR - 19} ${x - 1} ${FLOOR - 16} ${x} ${FLOOR - 16} C${x + 1} ${FLOOR - 16} ${x + 3} ${FLOOR - 19} ${x} ${FLOOR - 24} Z" fill="#ffd27a"/>`); }

// ---- the enemies, standing across the floor, rim-lit cold from the vault behind them
const RIM = '#b8c8e8', DARK = '#151112';
const rim = s => rimmed(s, { lx: 0.4, ly: -1, col: RIM, w: 2, soft: 0.6 });
// the weeping nun: tall, veiled, a hand bell raised
raw(rim(`<path d="${smooth([[120, 312], [128, 250], [134, 196], [140, 164], [152, 140], [164, 136], [176, 142], [184, 166], [190, 200], [196, 252], [206, 312]], true, 0.8)}" fill="${DARK}"/><path d="M186 196 C200 186 210 176 214 162 L218 164 C216 180 206 194 190 206 Z" fill="${DARK}"/><path d="M210 150 C208 140 224 140 222 150 L226 166 L206 166 Z" fill="${DARK}"/>`));
raw(`<path d="M150 150 C156 160 172 160 176 150" stroke="#d8d0c0" stroke-width="1.2" fill="none" opacity="0.5"/>` + `<path d="M156 162 L156 176 M168 162 L168 178" stroke="#a8c8e8" stroke-width="1.2" opacity="0.6"/>`);
// the anchor brute: hunched, a small head sunk in its shoulders, a great anchor over its back
raw(rim(`<path d="${smooth([[256, 318], [262, 270], [252, 230], [262, 192], [290, 170], [326, 166], [360, 178], [384, 204], [390, 244], [378, 280], [384, 318]], true, 0.8)}" fill="${DARK}"/><path d="${smooth([[306, 180], [310, 160], [326, 154], [340, 162], [338, 182]], true, 0.8)}" fill="${DARK}"/><path d="M262 244 C246 262 240 286 244 306 L256 304 C254 284 260 266 270 254 Z" fill="${DARK}"/><path d="M380 236 C398 254 404 278 400 302 L388 300 C390 280 386 262 374 250 Z" fill="${DARK}"/>`));
raw(`<path d="M350 104 L356 104 L346 250 L340 250 Z" fill="#3a3632" stroke="${INK}" stroke-width="1.2"/><path d="M308 236 C316 262 368 266 378 236 L370 240 C362 254 324 254 316 240 Z" fill="#3a3632" stroke="${INK}" stroke-width="1.2"/><circle cx="353" cy="100" r="8" fill="none" stroke="${INK}" stroke-width="5"/><circle cx="353" cy="100" r="8" fill="none" stroke="#3a3632" stroke-width="3"/><path d="M336 124 L370 124" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M336 124 L370 124" stroke="#3a3632" stroke-width="3.6" stroke-linecap="round"/>`);
for (const [x, y] of [[318, 170], [332, 170]]) raw(`<circle cx="${x}" cy="${y}" r="2.2" fill="#ff7a3a"/>` + glow(x, y, 8, 6, '#ff5a2a', 0.6));
// the barnacle crab: wide, low, one claw raised, eyes on stalks
raw(rim(`<path d="${smooth([[444, 300], [452, 270], [480, 252], [520, 248], [556, 256], [578, 276], [584, 300], [560, 306], [470, 306]], true, 0.8)}" fill="${DARK}"/>` +
  `<path d="M556 262 C574 236 586 210 584 186 L592 186 C596 212 586 242 566 270 Z" fill="${DARK}"/><path d="${smooth([[566, 186], [576, 158], [598, 150], [612, 164], [604, 178], [590, 172], [586, 186]], true, 0.6)}" fill="${DARK}"/>` +
  [[452, 296, 430, 318], [462, 302, 446, 322], [574, 298, 596, 318], [566, 304, 584, 322]].map(([a, b, c, d]) => `<path d="M${a} ${b} L${c} ${d}" stroke="${DARK}" stroke-width="5" stroke-linecap="round"/>`).join('') +
  `<path d="M500 252 L496 230 M520 250 L522 228" stroke="${DARK}" stroke-width="3"/>`));
for (const [x, y] of [[496, 228], [522, 226]]) raw(`<circle cx="${x}" cy="${y}" r="3.2" fill="#e8ff9a"/>` + glow(x, y, 9, 9, '#d0ff6a', 0.6));
for (let i = 0; i < 10; i++) { const x = 470 + R() * 100, y = 262 + R() * 34; raw(`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(1.5 + R() * 2)}" fill="#4a4844" stroke="${INK}" stroke-width="0.6"/>`); }

// ---- the signs of what each will do, burning over their heads (numbers set with the title)
const sign = (x, y, col, glyph) => glow(x, y, 46, 34, col, 0.45) + `<circle cx="${x}" cy="${y}" r="19" fill="#1a120c" stroke="${col}" stroke-width="2.6"/><g transform="translate(${x} ${y})" stroke="${col}" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${glyph}</g>`;
const CLAW = `<path d="M-9 9 C-7 1 -4 -5 -1 -11 M-2 9 C0 1 3 -5 6 -11 M5 9 C7 3 9 -2 11 -6"/>`;
const GUARD = `<path d="M-8 -9 L8 -9 L8 0 C8 5 4 8 0 10 C-4 8 -8 5 -8 0 Z"/>`;
const CURSE = `<path d="M-10 0 C-5 -7 5 -7 10 0 C5 7 -5 7 -10 0 Z"/><circle r="3" fill="#c8a0ff"/>`;
raw(sign(160, 104, '#c8a0ff', CURSE) + sign(320, 64, '#ffcf6a', CLAW) + sign(524, 196, '#8ac8ff', GUARD));

raw(`</g>`);
// ---- the hand: five cards fanned up from the bottom, the middle one lifted and burning; a gauntlet's thumb over them
const PX = 315, PY = 770, RAD = 400;
const fan = [['needle', -16, '#2a1a20'], ['shield', -8, '#4a4a52'], ['blade', 0, '#4a3a30'], ['flame', 8, '#3a2418'], ['eye', 16, '#2a2238']];
raw(glow(PX, PY - RAD - 40, 130, 120, '#ffd27a', 0.3));
[0, 1, 3, 4, 2].forEach(i => { const [em, a, gr] = fan[i];
  const up = i === 2 ? 50 : 0, t = a * Math.PI / 180, x = PX + Math.sin(t) * (RAD + up), y = PY - Math.cos(t) * (RAD + up);
  raw(card(x, y, 104, a, em, { glow: i === 2 ? '#ffd27a' : '#000', ground: gr, gem: ['#4a7ac8', '#4a7ac8', '#c84a2a', '#c84a2a', '#8a4ac8'][i] }));
});
raw(motes(40, 0, 90, W, 320, '#ffe0b0', 1, 0.5));
raw(`<rect width="${W}" height="70" fill="${lin(0, 0, 0, 70, [[0, '#060403', 0.85], [1, '#060403', 0]])}"/>`);
raw(vignette(0.65, 0.5));
K.write(process.argv[2]);

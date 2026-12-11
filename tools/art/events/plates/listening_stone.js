'use strict';
// The Listening Stone (White Silence): "A standing stone with an ear carved in it. The silence here is complete." A tall
// weathered menhir sunk deep in the snow, off to the left, lichen on it, the snow drifted up round its foot; cut into
// its face a great ear in deep relief. Behind it the rest of the row runs off small toward the horizon. The snow that
// is falling has stopped in the air and hangs there.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('listening_stone', { room: 'silence_tundra', crop: { cx: 0.1, zoom: 1.3, cy: 0.45, dim: 0.65 }, light: '#f0f0ee' });
  T.darkSky(C, 640, { col: '#20242c', op: 0.6 });
  T.snowGround(C, 640, { col: '#c4c8ce' });
  // the rest of the row, small and grey toward the horizon at the right
  for (const [x, h, w] of [[760, 130, 40], [880, 96, 30], [980, 70, 22], [1060, 50, 16], [1120, 36, 12]]) { const y = 650 + (1120 - x) * 0.03, st = [[x - w, y], [x - w * 0.8, y - h], [x + w * 0.2, y - h * 1.08], [x + w, y - h * 0.8], [x + w * 0.9, y]];
    C.cel(smooth(st, true, 0.5), '#6a6c70', { w: 3.5, shadow: F.crescent(st, w * 0.4), hatch: 0.2 }); C.raw(`<ellipse cx="${x}" cy="${y}" rx="${w * 1.6}" ry="${w * 0.3}" fill="#d8dce0"/>`); }
  // the stone: tall, leaning a little, rounded by weather, its foot buried
  const S = [420, 960];
  const st = [[S[0] - 190, S[1]], [S[0] - 232, S[1] - 210], [S[0] - 196, S[1] - 430], [S[0] - 172, S[1] - 640], [S[0] - 96, S[1] - 790], [S[0] - 20, S[1] - 826], [S[0] + 44, S[1] - 784], [S[0] + 112, S[1] - 660], [S[0] + 128, S[1] - 480], [S[0] + 176, S[1] - 300], [S[0] + 204, S[1]]];
  C.cel(smooth(st, true, 0.4), '#7a7a74', { w: 7, shadow: F.crescent(st, 110), hatch: 0.3, rim: [-5, -4], rimW: 8 });
  // weathering: pits, a few long cracks, lichen in grey-green and rust
  for (let i = 0; i < 26; i++) C.raw(`<ellipse cx="${f(S[0] - 160 + C.r() * 320)}" cy="${f(S[1] - 760 + C.r() * 720)}" rx="${f(3 + C.r() * 6)}" ry="${f(2 + C.r() * 4)}" fill="#3a3a36" opacity="0.6"/>`);
  for (const [x, y, r, c] of [[S[0] - 120, S[1] - 640, 40, '#8a9a6a'], [S[0] + 90, S[1] - 300, 50, '#9a7a4a'], [S[0] - 140, S[1] - 200, 46, '#8a9a6a'], [S[0] + 40, S[1] - 720, 30, '#9a7a4a']]) {
    let d = ''; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, rr = r * (0.6 + C.r() * 0.5); d += (i ? 'L' : 'M') + f(x + Math.cos(a) * rr) + ',' + f(y + Math.sin(a) * rr * 0.7); } C.raw(`<path d="${d}Z" fill="${c}" opacity="0.6"/>`); }
  C.line(`M${S[0] + 30},${S[1] - 790}l-20,120l16,80l-12,90`, { w: 3.5, op: 0.7 });
  // the ear, carved deep: the rim of the helix standing out, the bowl hollowed, the canal a dark hole, the lobe; lit
  // from the upper left so its upper inner edges are in shadow and its lower outer edges catch the light
  const E = [S[0] - 10, S[1] - 450], k = 1.6;
  const P = (x, y) => [E[0] + x * k, E[1] + y * k];
  const outer = [P(-40, -120), P(30, -140), P(80, -100), P(96, -20), P(80, 50), P(50, 90), P(30, 140), P(-10, 150), P(-40, 120), P(-30, 80), P(-10, 50), P(0, 20)];
  C.raw(`<path d="${smooth(outer, true, 0.7)}" fill="#5a5a56" stroke="${INK}" stroke-width="6"/>`);
  const bowl = [P(-20, -96), P(30, -110), P(64, -80), P(72, -20), P(56, 40), P(30, 70), P(10, 60), P(16, 20), P(30, -10), P(20, -50), P(-6, -66)];
  C.raw(`<path d="${smooth(bowl, true, 0.7)}" fill="#3a3a36" stroke="${INK}" stroke-width="4"/>`);
  C.raw(`<path d="${smooth(bowl, true, 0.7)}" fill="none" stroke="#1a1a18" stroke-width="10" opacity="0.6" transform="translate(4 6)"/>`);
  // the antihelix ridge inside the bowl, and the dark canal
  C.raw(`<path d="M${f(P(36, -84)[0])},${f(P(36, -84)[1])}Q${f(P(56, -30)[0])},${f(P(56, -30)[1])} ${f(P(40, 30)[0])},${f(P(40, 30)[1])}" stroke="#8a8a84" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M${f(P(36, -84)[0])},${f(P(36, -84)[1])}Q${f(P(56, -30)[0])},${f(P(56, -30)[1])} ${f(P(40, 30)[0])},${f(P(40, 30)[1])}" stroke="${INK}" stroke-width="3" fill="none" transform="translate(4 4)"/>`);
  C.raw(`<ellipse cx="${f(P(4, 0)[0])}" cy="${f(P(4, 0)[1])}" rx="${f(16 * k)}" ry="${f(22 * k)}" fill="#0a0a08" stroke="${INK}" stroke-width="4"/>`);
  C.raw(`<path d="${smooth(outer, false, 0.7)}" fill="none" stroke="#c8c8c0" stroke-width="5" opacity="0.7" transform="translate(-4 -4)"/>`);
  // snow drifted up round the stone's foot and lying on its shoulders
  C.raw(`<path d="M${S[0] - 300},${S[1] + 20}Q${S[0] - 200},${S[1] - 70} ${S[0] - 90},${S[1] - 40}Q${S[0]},${S[1] - 80} ${S[0] + 120},${S[1] - 50}Q${S[0] + 260},${S[1] - 40} ${S[0] + 340},${S[1] + 20}Z" fill="#dce0e4" stroke="${INK}" stroke-width="4"/>`);
  C.raw(`<path d="M${S[0] - 96},${S[1] - 786}Q${S[0] - 30},${S[1] - 830} ${S[0] + 44},${S[1] - 780}Q${S[0] - 10},${S[1] - 770} ${S[0] - 96},${S[1] - 770}Z" fill="#eef2f4" stroke="${INK}" stroke-width="3"/>`);
  C.shadowAt(S[0] + 160, S[1] - 10, 260, 30, 0.4);
  // the snow that was falling, stopped in the air: flakes hanging in place, no streaks, each with its own faint shadow
  // on the ground far below
  for (let i = 0; i < 70; i++) { const x = C.r() * 1200, y = C.r() * 860, r = 2 + C.r() * 4; C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#f4f6f8" stroke="#6a6e74" stroke-width="1"/>`); }
  C.safe('ear', E[0], E[1]);
  return C.svg();
};

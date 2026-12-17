'use strict';
// Stroke of Twelve (exhaust set; Chronomancer; Wake: a heavy hit, more on a Delayed foe). The name drawn literally: the
// clock strikes twelve and she strikes. Chain: both hands of the clock on her chest stand straight up -> the
// Chronomancer lunges in across the ash of what has burnt (Wake) and brings the great hourglass down by its frame,
// her far fist round its post, her near arm flung back -> its bottom cap comes down on the foe's near shoulder with the full
// swing behind it -> the blow lands: a flash and strokes thrown off ahead of it, chips of ash off the cloak,
// the foe reeling back under it.
// Anchor: the bottom cap's striking edge (trace/ex__or_hourglass.json: its traced lower edge), placed FROM her far fist
// along the swing (the fist solved high and forward of her shoulder; the glass pinned so its traced post grip lies in
// the fist). The foe is placed FROM the strike point: its near shoulder under the cap (hy.foeAt, feet on the floor line), so its
// eyes stay clear above the blow.
// Layers: ash floor -> the foe -> her -> the hourglass (chain cut away) -> her far fist again
// round the post -> the dial at twelve -> the knock at the strike (a small flash and strokes thrown ahead of the blow) and the chips.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), X = require('../parts_ex'), CK = require('../../card_kit'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const C = hy.card('or_stroke_of_twelve', { land: [700, 240] }); P.inkDefs(C); const r = C.r;
  // ---- the ash floor; its top polyline is the floor line
  const yF = 566, top = []; { const lm = S.lumps(r, 60, 3); for (let i = 0; i <= 56; i++) { const x = -20 + i * 21; top.push([x, yF + Math.sin(x / 140) * 6 + (lm[i] - 0.5) * 10]); } }
  const yAt = x => { for (let i = 1; i < top.length; i++) if (top[i][0] >= x) { const a = top[i - 1], b = top[i], t = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * t; } return yF; };
  // ---- her: lunging in, far arm high and forward with the glass, near arm flung back
  const cls = 'oracle_chronomancer', o = { at: [300, 0], scale: 0.9, hide: ['staff', 'hourglass', 'robe_front'] }, base = { torso: 18, head: 8, hand_n: 0, hand_f: 0 };
  { const R0 = X.fig(C, cls, base, o), sb = R0.bbox('skirt'); o.at = [o.at[0], yAt(300) + 6 - (sb[3] - o.at[1])]; }
  const R1 = X.fig(C, cls, base, o), shF = R1.J('upperarm_f'), shN = R1.J('upperarm_n');
  const bf = X.reach2(cls, base, o, 'f', [shF[0] + 84, shF[1] - 112], { ua: [-170, 90], fa: [-160, 160] });
  const bn = X.reach2(cls, bf.pose, o, 'n', [shN[0] - 140, shN[1] + 30], { ua: [-170, 130], fa: [-150, 150] });
  const R = X.fig(C, cls, bn.pose, o), ff = R.fist('f');
  // ---- the hourglass from that fist: its traced post grip in the fist, its striking edge along the swing, down and
  // forward
  const id = 'or_hourglass', TR = X.TRX(id), gI = TR.points.grip, eI = TR.lines.bottom.reduce((b, q) => (Math.abs(q[0] - 380) < Math.abs(b[0] - 380) ? q : b)), s = 0.28;
  const L = Math.hypot(eI[0] - gI[0], eI[1] - gI[1]) * s, sw = 52, su = [Math.cos(sw * Math.PI / 180), Math.sin(sw * Math.PI / 180)], strike = [ff[0] + su[0] * L, ff[1] + su[1] * L];
  const aImg = Math.atan2(eI[1] - gI[1], eI[0] - gI[0]) * 180 / Math.PI, a = sw - aImg, pl = X.at(gI, ff, a, s);
  console.error('  stroke: fist', ff.map(Math.round), bf.d.toFixed(1), 'near err', bn.d.toFixed(1), 'strike', strike.map(Math.round));
  X.ashGround(C, top, { live: 3, shade: 26, ridges: 2, fleck: 60, liveIn: [0, 500] });
  // ---- the foe, from the strike point: its hood's top under the striking edge, its feet on the floor line, reeling
  const F = hy.foeAt(C, 'recoil', 'shoulder', [strike[0] + 10, strike[1] + 6], { h: 420, feet: yAt(strike[0] + 60) + 4, fit: true });
  R.draw();
  // the clock on her chest at twelve: both hands straight up
  X.clockDial(C, X.chestClock(R, cls), 0, 0);
  // ---- the great hourglass, its chain cut away (she holds it by the frame)
  K.lit(C, () => X.pinPart(C, id, gI, ff, a, s, [[0, 268], [505, 268], [505, 1118], [0, 1118]]));
  R.over(['hand_f']);
  // ---- the blow: the burst where the cap meets the hood, chips of ash thrown off it
  X.knock(C, [strike[0] + 4, strike[1] + 4], [su[0], su[1]], 58, { sp: 42 });
  for (const [dx, dy, z] of [[46, -20, 4], [64, 6, 3.2], [30, -40, 3], [70, -34, 2.6]]) C.raw(`<path d="${X.D(CK.blob(r, [strike[0] + dx, strike[1] + dy], z, 6, 0.5, 0.8), true)}" fill="#9a9da2" stroke="#1a1410" stroke-width="1"/>`);
  C._R = R; return C.svg();
};

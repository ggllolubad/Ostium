'use strict';
// Stopped Clock (or_stopped_clock, Chronomancer). Chain: the great clock's pendulum swings -> the Chronomancer's arm comes
// in from the frame and her fist closes round its rod at the top of its swing -> the pendulum hangs stopped, tilted, its
// swing's wake dying behind it -> beyond, the foe is caught mid-blow, its cleaver up and held (Delay; it meant to attack).
// Anchor: her fist (the rig's near arm, pose chosen so the fist's grip axis lies along the rod, tilted 30 degrees): the rod
// is the line through the fist along that grip axis, the pivot off the top of the frame up that line, the bob's neck down
// it. The bob (library cut-out, patched, clipped to its traced outline) is pinned with its traced neck on the rod's end
// and its traced centre further down the same line.
// Layers: sky -> floor shadows -> foe -> the swing's wake -> rod -> bob -> her arm (shoulder off the frame's left edge)
// with the fist over the rod.
const K = require('../r2kit'), P = require('../r2parts'), O = require('../parts_or'), { hy, f, smooth } = K;
module.exports = () => {
  const id = 'or_stopped_clock', C = hy.card(id, { land: [300, 330] }); P.inkDefs(C);
  const floor = 604, cls = 'oracle_chronomancer';
  // ---- the arm: near arm, forearm 30 degrees down, grip axis (0.5, -0.86): the rod runs 30 degrees off plumb
  const pose = { torso: 0, head: 0, upperarm_n: -40, forearm_n: 88 }, sc = 2.5;
  const R0 = O.hero(C, pose, { cls, at: [0, 0], scale: sc }), q0 = R0.fist('n'), target = [350, 262];
  const o = { cls, at: [target[0] - q0[0], target[1] - q0[1]], scale: sc, hide: ['hourglass', 'staff', 'robe_front'] };
  const R = O.hero(C, pose, o), fist = R.fist('n'), up = R.gripAxis('n'), dn = [-up[0], -up[1]];
  const pivot = [fist[0] + up[0] * 320, fist[1] + up[1] * 320], top = pivot;   // the pivot is the dial's centre
  // ---- the bob: its traced neck at the rod's lower end, its traced centre on down the line
  const id2 = 'or_stopped_clock', neckI = O.traced(id2, 'neck'), cI = O.traced(id2, 'c'), bs = 0.74;
  const neck = [fist[0] + dn[0] * 100, fist[1] + dn[1] * 100], Lnc = Math.hypot(cI[0] - neckI[0], cI[1] - neckI[1]) * bs;
  const H = O.along(id2, neckI, cI, neck, Math.atan2(dn[1], dn[0]) * 180 / Math.PI, Lnc), bc = H.at(cI), Rl = Math.hypot(bc[0] - pivot[0], bc[1] - pivot[1]);
  // ---- floor shadows and the foe at right, frozen in its blow
  const fat = [858, floor];
  P.ground(C, fat[0], 190, floor + 2, 0.55);
  const F = hy.foe(C, 'strike', { at: fat, h: 440 });
  // ---- swing lines: three short arcs round the pivot on the side the bob came from (the right), behind its edge, each
  // fading out away from it: the pendulum was swinging and is now held at the top of its swing
  const a0 = Math.atan2(bc[1] - pivot[1], bc[0] - pivot[0]), rb = bs * require(`${'/home/claude/cardart_cm'}/trace/or__or_stopped_clock.json`).r;
  [[-0.62, 0.30], [0, 0.42], [0.62, 0.30]].forEach(([k, len]) => { const rr = Rl + k * rb, t0 = a0 - (rb * 1.1) / rr, pts = [];
    for (let j = 0; j <= 16; j++) { const t = t0 - j / 16 * len; pts.push([pivot[0] + Math.cos(t) * rr, pivot[1] + Math.sin(t) * rr]); }
    for (let j = 0; j < 16; j++) C.raw(`<path d="${O.D([pts[j], pts[j + 1]])}" stroke="#f0d890" stroke-width="${f(3.2 * (1 - j / 16) + 0.6)}" stroke-linecap="round" opacity="${f(0.75 * Math.pow(1 - j / 16, 1.2))}"/>`); });
  // ---- rod (from off the frame's top) and bob
  O.litG(C, () => O.rod(C, top, neck, 10));
  // ---- the clock's dial over the rod's top (the pendulum hangs from the movement behind it), cut by the frame's top,
  // its hands stopped
  // the case: an oak hood board behind the dial, running off the frame's top, its lower edge moulded, the pendulum
  // coming out under it
  O.litG(C, () => { const [x, y] = pivot, w = 178, b = y + 166;
    C.raw(`<path d="${O.D([[x - w, -40], [x + w, -40], [x + w, b - 14], [x + w - 10, b], [x - w + 10, b], [x - w, b - 14]], true)}" fill="#5a3a20" stroke="#120a04" stroke-width="3" stroke-linejoin="round"/>`
      + `<path d="${O.D([[x - w + 10, b - 3], [x + w - 10, b - 3]])}" stroke="#2a180a" stroke-width="7" opacity="0.7"/><path d="${O.D([[x - w + 6, b - 18], [x + w - 6, b - 18]])}" stroke="#a07848" stroke-width="2.4" opacity="0.8"/>`
      + `<path d="${O.D([[x + w - 4, -40], [x + w - 4, b - 16]])}" stroke="#b08858" stroke-width="2.4" opacity="0.7"/><path d="${O.D([[x - w + 5, -40], [x - w + 5, b - 16]])}" stroke="#24140a" stroke-width="6" opacity="0.6"/>`);
    for (let k = 0; k < 7; k++) { const xx = x - w + 22 + k * 52 + (k % 2) * 7; C.raw(`<path d="M${f(xx)},-40 C${f(xx + 6)},${f(b * 0.4)} ${f(xx - 5)},${f(b * 0.7)} ${f(xx + 3)},${f(b - 22)}" fill="none" stroke="#3a2412" stroke-width="1.4" opacity="0.55"/>`); }
    O.dial(C, pivot, 150, { hour: 128, minute: 64 }); });
  O.drawLit(C, H, { clip: O.traced(id2, 'bob') });
  // ---- her arm and fist over the rod
  R.over(['upperarm_n', 'forearm_n', 'hand_n'], true);
  if (process.env.OR_DBG) console.error(JSON.stringify({ fist, up, sh: R.J('upperarm_n'), el: R.J('forearm_n'), bc, pivot, foe: F && F.head }));
  return C.svg();
};

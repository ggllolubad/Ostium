// THE FOUR AT SUPPER IN THE GUESTHOUSE AND THE TWO BROTHERS IN THE SCRIPTORIUM, drawn again to sit AT the table (2026-12-24, Cole: "guests in guest house not interacting
// with table/ floating"). Heads, clothes and gear are keeper_seated.js's; the pose is planned in space first: seats.json holds each
// one's joints on this canvas, worked out by art/abbey_mock/ink3/seats.py from the bench, the table and the room's own camera
// (run it after any change there). Layers, in this order, and how the room lays them (room_guesthouse.py guests()):
//   legs   lap, shins, shoes: hidden by the table      far    the far sleeve, behind what stands on the wood
//   body   trunk, near upper arm, head                 near   the near forearm, lying on the wood in front of all
// The hands, cup and bread are NOT here: they are solids in the room (seated_hands.py), so they touch the wood and shade it.
'use strict';
const Q = require('./kit_brethren'), J_ = require('./seats.json'), { shell } = require('./keeper_seated');
const { K, E, B, INK, P, T, T2, KK, V2, SK, cloth, face, neck, locks, crop, stubble, digit, plate, cord, split, side, clipDraw } = Q;
const { add, sub, mul, lerp, rot, mix, ell, Fig, smooth, norm, limb } = E;
const [W, H_] = K.TIERS.human, GX = 300;
// ---------------------------------------------------------------- what is under the board
function lower(f, c, o) {
  f.joint('legs', [300, 630]); f.bone('legs');
  const d = V2.dye(c), kx = o.kx || 0;
  for (const far of [true, false]) {
    const dx = far ? 20 : 0, dy = far ? -16 : 7, col = V2.dye(far ? mix(o.hose, '#120c10', 0.35) : o.hose), Kn = [434 + dx + kx, 634 + dy], A = [(far ? (o.robe ? 408 : 446) : o.robe ? 418 : 420) + kx, 752];
    const shin = [[Kn[0] - 25, 626 + dy], [Kn[0] + 14, 612 + dy], [Kn[0] + 27, 628 + dy], [Kn[0] + 24, 656], [A[0] + 26, 700], [A[0] + 17, 750], [A[0] + 16, 766], [A[0] - 16, 766], [A[0] - 16, 744], [A[0] - 22, 700], [Kn[0] - 27, 660]];
    const sh = f.part(shin, { fill: col.c, tex: T(f, 'weave'), texOp: 0.4, shade: 0.36, maxShade: 11, inkHeavy: 3.2 });
    clipDraw(f, sh, () => { V2.plane(f, [[Kn[0] + 4, 630], [Kn[0] + 18, 636], [A[0] + 16, 690], [A[0] + 8, 740], [A[0] - 2, 690]], col, 0.3); V2.fold(f, [[Kn[0] - 24, 650], [Kn[0], 660], [Kn[0] + 24, 646]], 8, col, { grow: 0 }); for (const y of [728, 742]) V2.fold(f, [[A[0] - 24, y], [A[0], y + 6], [A[0] + 24, y - 2]], 6, col, { grow: 0 }); if (o.wrap) for (let y = 664; y < 750; y += 13) { f.line([[A[0] - 34, y + 9], [A[0] + 34, y - 7]], 2.6, INK, { op: 0.75 }); f.line([[A[0] - 34, y + 6.6], [A[0] + 34, y - 9.4]], 1.1, col.l, { op: 0.6 }); } });
    Q.shoe(f, [A[0], 754], 45, far ? mix(o.shoe, '#120c10', 0.3) : o.shoe, o.robe ? { gy: o.gy[far ? 1 : 0] } : {});
    if (o.robe) continue;
    const th = cloth(f, [[280 + dx, 600 + dy], [330 + dx, 598 + dy], [400 + dx, 604 + dy], [Kn[0] + 20, 610 + dy], [Kn[0] + 28, 628 + dy], [Kn[0] + 22, 654 + dy], [Kn[0] - 6, 660 + dy], [390 + dx, 664 + dy], [330 + dx, 666 + dy], [276 + dx, 660 + dy]], far ? V2.dye(mix(c, '#120c10', 0.35)) : d, {}, h => { h.F([[300 + dx, 606], [350 + dx, 628], [400 + dx, 640]], 11, { op: 0.8 }); h.F([[420 + dx, 606], [410 + dx, 632], [416 + dx, 660]], 11, { op: 0.8 }); h.lit([[330 + dx, 604 + dy], [410 + dx, 608 + dy], [430 + dx, 618 + dy], [390 + dx, 622 + dy]], 0.3); });
  }
  if (o.robe) o.robe(() => robeSkirt(f, d));
}// a habit's skirt over lap and shins. Drawn with the legs, and once more, up to the desk's edge, with the body, so that the body
// can run into it with no seam
function robeSkirt(f, d) {
  cloth(f, [[258, 584], [330, 590], [400, 597], [452, 604], [470, 622], [468, 660], [460, 710], [456, 748, 1], [430, 754], [404, 748], [380, 756], [354, 750], [326, 757], [296, 750, 1], [286, 706], [270, 662], [258, 626]], d, {}, h => {
    h.lit([[330, 602], [420, 606], [450, 620], [400, 624]], 0.3); for (const [x, l, k] of [[282, 60, 4], [310, 44, 10], [348, 52, 16], [374, 30, 20]]) h.F([[x, 588], [x + k * 0.4, 588 + l * 0.5], [x + k, 588 + l]], 8, { op: 0.8, grow: -0.5 }); h.F([[440, 612], [444, 670], [440, 750]], 14, { open: 1 }); h.F([[394, 606], [408, 672], [398, 750]], 15, { open: 1 }); h.F([[336, 606], [356, 690], [346, 752]], 14, { open: 1 }); h.F([[296, 610], [312, 690], [314, 752]], 12, { open: 1, op: 0.8 }); h.hem([[298, 742], [326, 749], [354, 742], [380, 748], [404, 740], [430, 746], [454, 740]]); });
}
// a monk's hood up over a bowed head: the near side, from brow to shoulder
function hood(f, hf, col, k) {
  cloth(f, hf([[0.22, -0.54], [0.08, -0.66], [-0.14, -0.72], [-0.4, -0.64], [-0.6, -0.4], [-0.68, -0.06], [-0.72, 0.26], [-0.86, 0.5], [-0.98, 0.66], [-0.8, 0.86], [-0.5, 0.92], [-0.2, 0.9], [0.04, 0.8], [0.14, 0.64], [0.02, 0.5], [-0.08, 0.3], [-0.12, 0.06], [-0.1, -0.16], [-0.02, -0.34], [0.1, -0.46]]), col, { look: { maxShade: 14 } }, h => {
    h.lit(hf([[-0.12, -0.64], [0.06, -0.58], [-0.12, -0.42], [-0.3, -0.16], [-0.42, -0.16], [-0.3, -0.5]]), 0.26); h.F(hf([[0.08, -0.58], [-0.22, -0.46], [-0.42, -0.14], [-0.5, 0.24]]), 11 * k, { op: 0.8 }); h.F(hf([[-0.04, -0.4], [-0.24, -0.12], [-0.3, 0.2], [-0.22, 0.5]]), 10 * k); h.F(hf([[-0.5, 0.24], [-0.6, 0.5], [-0.72, 0.8]]), 10 * k, { open: 1 }); h.F(hf([[-0.26, 0.4], [-0.32, 0.64], [-0.36, 0.88]]), 11 * k, { open: 1 }); h.hem(hf([[0.18, -0.52], [0.06, -0.42], [-0.06, -0.3], [-0.15, -0.13], [-0.165, 0.06], [-0.13, 0.3], [-0.03, 0.52]]), 0.9); });
  f.stroke(hf([[0.23, -0.55], [0.09, -0.47], [-0.03, -0.34], [-0.11, -0.16], [-0.125, 0.06], [-0.085, 0.3], [0.02, 0.5], [0.14, 0.64]]), 3.4, INK);
}
// the mouth of a wide habit sleeve, dark inside, seen from beside the hand
function wide(f, a, w, r, c) { const u = norm(sub(w, a)), n = [-u[1], u[0]], X = (x, y) => add(w, add(mul(u, x), mul(n, y))); f.part([X(-7, -r), X(2, -r + 1), X(7, -r * 0.3), X(6, r * 0.5), X(1, r), X(-8, r), X(-3, 0)], { fill: c, shade: 0.4, inkW: 1.4, inkHeavy: 2.4 }); }
// ---------------------------------------------------------------- the trunk, the far arm, the near arm
const torsoPts = o => { const l = o.lean, b = o.broad || 0; if (o.robe) return [[322 + l, 400], [296 + l * 0.8 - b, 412], [272 + l * 0.5 - b, 446], [262 + l * 0.3 - b, 496], [259 + l * 0.1, 550], [256, 580], [260, 588], [290, 594], [340, 596], [380, 588], [390, 580], [396 + o.belly, 570], [394 + l * 0.4 + o.belly, 530], [396 + l * 0.7 + b, 480], [390 + l + b, 436], [372 + l, 408], [348 + l, 398]]; return [[322 + l, 400], [296 + l * 0.8 - b, 412], [272 + l * 0.5 - b, 446], [262 + l * 0.3 - b, 496], [260 + l * 0.1, 550], [254, 604], [262, 642], [300, 650], [352, 648], [392, 640], [402, 610], [396 + o.belly, 570], [394 + l * 0.4 + o.belly, 530], [396 + l * 0.7 + b, 480], [390 + l + b, 436], [372 + l, 408], [348 + l, 398]]; };
function trunk(f, col, o) {
  const tp = torsoPts(o), op = o.robe ? { look: { shade: 0, cast: false, hatch: false }, edges: [[tp.slice(0, 6), 3.8], [tp.slice(9, 17), 2.6]] } : {};
  if (o.robe) clipDraw(f, 'M0 0H448V820H0Z', () => robeSkirt(f, col));
  cloth(f, tp, col, op, h => {
    const l = o.lean; h.F([[338 + l, 410], [330 + l, 460], [344 + l * 0.6, 520]], 12, { op: 0.75 }); h.F([[378 + l, 430], [374 + l, 480], [360 + l * 0.4, 530]], 11, { op: 0.85 });
    h.dark([[374 + l, 420], [410 + l, 440], [410, 560], [386, 580], [376 + l * 0.6, 500]], 0.36);
    for (const [x, w] of [[284, 9], [312, 7], [338, 9], [366, 7]]) { const up = w === 9 ? 34 : 6; h.F([[x + (x < 300 ? -6 : 14), 540 - up], [x + 3, 562 - up * 0.4], [x, 590]], w, { op: 0.75, open: 1 }); if (!o.robe) h.F([[x, 590], [x + 6, 612], [x + 16, 636]], w, { op: 0.75, grow: -0.5 }); }
    if (o.robe) h.dark([[tp[1][0] - 6, 420], [tp[2][0] + 6, 450], [tp[3][0] + 12, 500], [272, 560], [262, 616], [240, 616], [240, 500]], 0.34);
    if (o.inside) o.inside(h);
  });
}
// a cloak hung from the shoulders down his back, over the bench, to near the floor
function cloak(f, col, o) {
  const l = o.lean, b = o.broad || 0; cloth(f, [[330 + l, 398], [298 + l * 0.8 - b, 408], [270 + l * 0.5 - b, 440], [254 + l * 0.3 - b, 494], [244, 560], [232, 630], [216, 690], [206, 730, 1], [226, 738], [246, 731], [266, 738], [284, 730, 1], [290, 680], [292, 620], [290, 560], [296 + l * 0.4, 500], [312 + l * 0.8, 450], [338 + l, 418]], col, {}, h => {
    h.lit([[282 + l * 0.5, 440], [300 + l * 0.6, 430], [280 + l * 0.2, 500], [266, 580], [250, 660], [244, 620], [258, 520]], 0.26); h.F([[318 + l, 410], [276 + l * 0.3, 500], [258, 620], [232, 736]], 15, { open: 1 }); h.F([[326 + l, 420], [292 + l * 0.3, 510], [280, 620], [264, 734]], 13, { open: 1, op: 0.9 }); h.F([[286 + l * 0.5, 424], [258 + l * 0.2, 510], [238, 640]], 10, { op: 0.7 }); h.hem([[210, 722], [226, 730], [246, 723], [266, 730], [282, 722]]); h.mud(206, 290, 738, 26, 14); });
}
const LT = { light: [0.5, -0.85], keyTint: '#ffcf90', shadowTint: '#221618', rim: '#ff9a50', rimDir: [-1, -0.3] };
// what was drawn upright leans over the table: above the hips (y 600) it is sheared forward and lowered, below them stretched to the
// near side of the bench. o0: the lean the old drawing had; the shoulders come to rest where seats.json has them
function bend(f, w, o0, draw, low = 1.2) {
  const J = J_[w], old = [343 + o0.lean, 435 + (o0.dy || 0)], now = lerp(J.shN, J.shF, 0.5), t = (now[0] - old[0]) / (600 - old[1]), k = (600 - now[1]) / (600 - old[1]), i0 = f.out.length; draw();
  const body = f.out.splice(i0).join('\n'), a = f.id('bu'), b = f.id('bl'); f.defs.push(`<clipPath id="${a}"><rect x="-200" y="-200" width="1000" height="800.4"/></clipPath><clipPath id="${b}"><rect x="-200" y="600" width="1000" height="400"/></clipPath>`);
  f.raw(`<g clip-path="url(#${a})"><g transform="matrix(1,0,${(-t).toFixed(4)},${k.toFixed(4)},${(600 * t).toFixed(2)},${(600 * (1 - k)).toFixed(2)})">${body}</g></g><g clip-path="url(#${b})"><g transform="matrix(1,0,0,${low},0,${(600 * (1 - low)).toFixed(1)})">${body}</g></g>`);
}
// what hangs below the seat (y 600), longer or shorter; above it as drawn
function drape(f, low, draw) {
  const i0 = f.out.length; draw(); const body = f.out.splice(i0).join('\n'), a = f.id('du'), b = f.id('dl'); f.defs.push(`<clipPath id="${a}"><rect x="-200" y="-200" width="1000" height="800.4"/></clipPath><clipPath id="${b}"><rect x="-200" y="600" width="1000" height="400"/></clipPath>`);
  f.raw(`<g clip-path="url(#${a})">${body}</g><g clip-path="url(#${b})"><g transform="matrix(1,0,0,${low},0,${(600 * (1 - low)).toFixed(1)})">${body}</g></g>`);
}
// the near thigh on the bench (its underside at y 682: seats.py, where the near leg lies on the wood), from the hip forward and under the table
function thigh(f, c) {
  const d = V2.dye(c); cloth(f, [[252, 612], [290, 598], [350, 600], [420, 606], [470, 616], [482, 640], [470, 668], [420, 679], [350, 683], [300, 683], [264, 678], [250, 654]], d, {}, h => {
    h.lit([[276, 616], [330, 610], [400, 614], [440, 626], [380, 632], [300, 634]], 0.34); h.F([[262, 624], [292, 646], [330, 656]], 13, { open: 1 }); h.F([[272, 672], [300, 658], [322, 636]], 11, { op: 0.9 }); h.F([[340, 612], [350, 640], [342, 676]], 10, { op: 0.7 }); h.dark([[250, 664], [300, 670], [400, 668], [480, 654], [480, 690], [250, 690]], 0.3); });
}
function farArm(f, J, c, ws, o = {}) { f.joint('far', J.shF); f.bone('far'); T2.setSleeve(f, J.shF, J.elF, J.wrF, ws, mix(c, '#120c10', 0.24), ['far', 'far'], split, side, Object.assign({ full: 0.35 }, o)); }
// the near sleeve: the upper arm belongs to the trunk, the forearm to the layer that lies on the wood
function nearArm(f, J, c, ws, o = {}, up = 'body') { f.joint('near', J.elN); T2.setSleeve(f, J.shN, J.elN, J.wrN, ws, c, [up, 'near'], split, side, Object.assign({ full: 0.45 }, o)); }
function band(f, a, w, r, c) { const u = norm(sub(w, a)), n = [-u[1], u[0]], X = (x, y) => add(w, add(mul(u, x), mul(n, y))); f.part([X(-6, -r), X(3, -r + 1), X(5, 0), X(3, r - 1), X(-6, r), X(-3, 0)], { fill: c, shade: 0.35, inkW: 1.3, inkHeavy: 2.2, cast: false, tex: T(f, 'weave'), texOp: 0.4 }); }
const LS = { light: [0.6, -0.7], keyTint: '#ffcf90', shadowTint: '#1e1a22', rim: '#8fa4d0', rimDir: [-1, -0.3] };

const SEAT = [
  // ---------------------------------------------------------------- 0. the old pilgrim
  f => {
    const o = { lean: 6, belly: 2 }, J = J_.pilgrim, BD = d => bend(f, 'pilgrim', o, d), s = { tone: 'old', lid: 0.66, gaunt: 0.5, age: 0.95, brow: 0.008, nose: { l: 0.014, b: 0.03, d: 0.014 }, mouth: 'slack', browCol: '#cdc6b6', browW: 1.3, noMouth: true, look: [0.6, 0.8] };
    const cl = V2.dye('#5e4e36'), tu = V2.dye('#75654c'), HC = J.head, N = J.neck, H = 90, hA = 0.3;
    lower(f, '#6a5a44', { hose: '#5a4e40', shoe: '#3a2a1c', wrap: true });
    farArm(f, J, tu.c, [42, 40, 34, 34, 25]); band(f, J.elF, J.wrF, 13, '#7a6e58'); f.joint('body', [300, 620]); f.bone('body');
    BD(() => { trunk(f, tu, o); cord(f, [[258, 578], [300, 586], [350, 584], [396, 572]], 5.4, '#8a7850', { knot: [370, 581], tails: [[-2, -2, 34], [4, 4, 26]] });
    cloak(f, cl, o); });
    nearArm(f, J, tu.c, [52, 50, 42, 42, 29]); f.bone('near'); band(f, J.elN, J.wrN, 15, '#a89a7c'); f.bone('body');
    // the pilgrim's cape over the shoulders, a lead badge and a shell sewn to it
    BD(() => { cloth(f, [[330, 398], [302, 408], [282, 430], [272, 464], [276, 486], [296, 480], [318, 492], [344, 486], [368, 494], [392, 482], [408, 466], [404, 438], [388, 412], [364, 400]], cl, {}, h => { h.F([[320, 410], [300, 446], [292, 482]], 11, { open: 1 }); h.F([[342, 414], [336, 450], [332, 488]], 11, { open: 1, op: 0.9 }); h.F([[372, 412], [382, 446], [382, 486]], 11, { open: 1, op: 0.9 }); h.lit([[300, 422], [322, 414], [320, 440], [298, 466], [286, 460]], 0.26); h.hem([[280, 478], [296, 472], [318, 484], [344, 478], [368, 486], [390, 474]]); });
    shell(f, [362, 456], 11, 0.1); });
    f.bone('body'); neck(f, N, HC, H, hA, s, 36);
    const hf = face(f, HC, H, hA, s), k = H / 98;
    // his beard: washed once a year, divided by the wind
    locks(f, hf, [[-0.16, 0.12], [-0.08, 0.24], [0.04, 0.27], [0.16, 0.25], [0.26, 0.24], [0.325, 0.25]], [[-0.24, 0.44], [-0.12, 0.72], [0.06, 0.88], [0.2, 0.9], [0.32, 0.76], [0.4, 0.56]], 34, '#cbc5b8', { k, w: 0.055, jit: 0.3, curl: 0.12 });
    locks(f, hf, [[0.21, 0.205], [0.26, 0.19], [0.32, 0.19]], [[0.12, 0.33], [0.22, 0.36], [0.35, 0.33]], 9, '#d8d2c6', { k, w: 0.05, jit: 0.2, ground: false }); f.stroke(hf([[0.2, 0.298], [0.26, 0.304], [0.318, 0.29]]), 2.4 * k, '#3a1e18', { op: 0.8 });
    locks(f, hf, [[-0.06, -0.3], [-0.2, -0.32], [-0.36, -0.26], [-0.46, -0.14]], [[-0.12, 0.08], [-0.26, 0.24], [-0.4, 0.34], [-0.54, 0.32]], 18, '#c4bdae', { k, w: 0.05, jit: 0.3 }); Q.ear(f, hf, Object.assign({}, SK.old, s), k);
    // the hat: felt gone soft, brim up before and down behind, held by its cord
    const ft = V2.dye('#4e4234');
    // the back of the brim, let down against the rain; the round crown; the front of the brim turned up on it and pinned with the shell
    cloth(f, hf([[-0.2, -0.36], [-0.44, -0.36], [-0.66, -0.24], [-0.84, -0.04], [-0.9, 0.1], [-0.8, 0.12], [-0.62, 0.0], [-0.42, -0.12], [-0.2, -0.2], [0.1, -0.26], [0.36, -0.29], [0.3, -0.4]]), V2.dye('#42382c'), { look: { tex: T(f, 'mottle'), texOp: 0.4, maxShade: 6 } }, h => { h.F(hf([[-0.3, -0.26], [-0.56, -0.18], [-0.8, 0.02]]), 8 * k, { grow: 0 }); h.F(hf([[-0.2, -0.32], [-0.46, -0.3], [-0.7, -0.14]]), 6 * k, { grow: 0, op: 0.7 }); });
    cloth(f, hf([[-0.42, -0.26], [-0.43, -0.44], [-0.36, -0.62], [-0.2, -0.735], [-0.02, -0.76], [0.16, -0.72], [0.28, -0.6], [0.33, -0.44], [0.33, -0.32], [0.1, -0.3], [-0.2, -0.24]]), ft, { look: { tex: T(f, 'mottle'), texOp: 0.4 } }, h => { h.F(hf([[-0.3, -0.62], [-0.32, -0.46], [-0.24, -0.3]]), 9 * k, { op: 0.8 }); h.F(hf([[-0.04, -0.74], [-0.16, -0.6], [-0.14, -0.4]]), 7 * k, { op: 0.6 }); h.lit(hf([[0.02, -0.7], [0.16, -0.66], [0.24, -0.54], [0.1, -0.56]]), 0.3); });
    cloth(f, hf([[-0.3, -0.24], [-0.16, -0.36], [0.02, -0.46], [0.2, -0.54], [0.36, -0.56], [0.46, -0.5], [0.46, -0.38], [0.38, -0.28], [0.2, -0.24], [-0.04, -0.21]]), ft, { look: { tex: T(f, 'mottle'), texOp: 0.4, maxShade: 6 } }, h => { h.F(hf([[-0.2, -0.27], [0.08, -0.4], [0.4, -0.48]]), 7 * k, { grow: 0, op: 0.8 }); h.lit(hf([[0.1, -0.44], [0.32, -0.52], [0.42, -0.46], [0.26, -0.4]]), 0.34); h.hem(hf([[-0.24, -0.28], [-0.08, -0.38], [0.18, -0.505], [0.36, -0.53], [0.43, -0.47]]), 0.9); });
    shell(f, hf([[0.27, -0.39]])[0], 9, hA - 0.2);
  },
  // ---------------------------------------------------------------- 1. the woman of the road
  f => {
    const o = { lean: 14, belly: -4 }, J = J_.woman, BD = d => bend(f, 'woman', o, d), s = { tone: 'pale', lid: 0.42, gaunt: 0.45, age: 0.4, brow: -0.004, chin: -0.01, jaw: -0.006, nose: { l: -0.012, h: 0.006 }, mouth: 'firm', browCol: '#3e2c20', browW: 0.7, iris: '#5a6248', ear: false, look: [1, -0.2] };
    const cl = V2.dye('#3f4d36'), tu = V2.dye('#5e5242'), HC = J.head, N = J.neck, H = 88, hA = 0.14;
    lower(f, '#54493a', { hose: '#4a4238', shoe: '#32251a' });
    farArm(f, J, tu.c, [38, 36, 31, 31, 22]); f.joint('body', [300, 620]); f.bone('body');
    BD(() => { trunk(f, tu, o); { const b = [[258, 572], [300, 582], [350, 580], [389, 570], [390, 580], [350, 591], [300, 593], [258, 583]]; f.part(b, { fill: '#46321f', shade: 0.35, inkW: 1.4, inkHeavy: 2.6, tex: T(f, 'mottle'), texOp: 0.4 }); f.line([[332, 579], [346, 578], [347, 594], [333, 595], [332, 579]], 2.4, '#8e8a80'); }
    f.part([[290, 588], [299, 587], [302, 632], [297, 650, 1], [291, 634]], { fill: '#3a2718', shade: 0.4, inkW: 1.3, inkHeavy: 2.2 }); f.part([[291, 566], [298, 565], [300, 589], [290, 590]], { fill: '#9a8a66', shade: 0.4, inkW: 1.2, cast: false });   // a knife she eats with, among other things
    cloak(f, cl, o); }); nearArm(f, J, tu.c, [46, 44, 38, 36, 25]); f.bone('near'); band(f, J.elN, J.wrN, 13, '#8e8266'); f.bone('body');
    neck(f, N, HC, H, hA, s, 32);
    // hood: its far side first, then the face, then the near side coming round the cheek onto the shoulders
    const hf = E.frame(HC, hA, H), k = H / 98; f.part(hf([[0.1, -0.6], [0.36, -0.52], [0.46, -0.3], [0.44, -0.06], [0.3, -0.2], [0.1, -0.4]]), { fill: mix(cl.c, '#120c10', 0.45), shade: 0.4, inkW: 1.5, inkHeavy: 2.6 });
    face(f, HC, H, hA, s);
    locks(f, hf, [[0.2, -0.46], [0.06, -0.5], [-0.1, -0.46], [-0.2, -0.36]], [[0.16, -0.3], [0.05, -0.24], [-0.06, -0.06], [-0.1, 0.2]], 14, '#4a3524', { k, w: 0.05, curl: 0.18, jit: 0.2 });
    f.stroke(hf([[0.1, -0.32], [0.13, -0.16], [0.08, 0.04], [0.12, 0.2]]), 2.4 * k, '#4a3524'); 
    cloth(f, hf([[0.24, -0.5], [0.12, -0.63], [-0.12, -0.7], [-0.38, -0.62], [-0.58, -0.36], [-0.62, -0.02], [-0.56, 0.32], [-0.62, 0.6], [-0.74, 0.84], [-0.5, 0.98], [-0.2, 1.02], [0.1, 1.06], [0.34, 0.98], [0.42, 0.84], [0.3, 0.7], [0.12, 0.6], [-0.02, 0.44], [-0.1, 0.2], [-0.12, -0.06], [-0.06, -0.28], [0.06, -0.42]]), cl, { look: { maxShade: 14 } }, h => {
      h.lit(hf([[-0.1, -0.62], [0.08, -0.56], [-0.08, -0.42], [-0.26, -0.2], [-0.36, -0.2], [-0.26, -0.5]]), 0.3); h.F(hf([[0.1, -0.56], [-0.2, -0.44], [-0.36, -0.1], [-0.36, 0.3]]), 11 * k, { op: 0.8 }); h.F(hf([[-0.02, -0.4], [-0.22, -0.1], [-0.24, 0.24], [-0.14, 0.5]]), 9 * k); h.F(hf([[-0.4, 0.3], [-0.46, 0.6], [-0.56, 0.9]]), 10 * k, { open: 1 }); h.F(hf([[-0.2, 0.44], [-0.22, 0.7], [-0.26, 1.0]]), 11 * k, { open: 1 }); h.F(hf([[0.0, 0.56], [0.08, 0.8], [0.1, 1.04]]), 9 * k, { open: 1 }); h.hem(hf([[0.2, -0.47], [0.02, -0.38], [-0.09, -0.26], [-0.155, -0.05], [-0.13, 0.2], [-0.05, 0.45], [0.1, 0.62]]), 0.9); });
    f.stroke(hf([[0.26, -0.51], [0.06, -0.43], [-0.07, -0.28], [-0.125, -0.05], [-0.105, 0.2], [-0.02, 0.45], [0.13, 0.61]]), 3.4, INK);
    f.part(hf([[0.2, 0.66], [0.27, 0.64], [0.3, 0.7], [0.25, 0.75], [0.19, 0.73]]), { fill: '#7e7a72', light: '#c8c2b4', shade: 0.4, inkW: 1.3, cast: false });   // a bone toggle
  },
  // ---------------------------------------------------------------- 2. the soldier
  f => {
    const o = { lean: 4, belly: 6, broad: 10, dy: 2 }, J = J_.soldier, BD = d => bend(f, 'soldier', o, d), s = { tone: 'brown', lid: 0.5, gaunt: 0.2, age: 0.55, brow: 0.014, jaw: 0.02, jowl: 0.2, nose: { l: 0.004, h: 0.018, b: 0.02 }, mouth: 'firm', browCol: '#1e1612', browW: 1.3, look: [0.8, 0.5], noMouth: false };
    const cl = V2.dye('#6a3226', { d: '#3a1a18', l: '#b8705a', dd: '#1e0c0e' }), jk = V2.dye('#6e4c2e'), HC = J.head, N = J.neck, H = 96, hA = 0.3, sk = SK.brown;
    lower(f, '#54402c', { hose: '#4a4036', shoe: '#33241a', wrap: true });
    farArm(f, J, '#5a5e66', [48, 46, 40, 40, 28], { tex: 'mail', texOp: 0.8 }); band(f, J.elF, J.wrF, 14, '#4a3222'); f.joint('body', [300, 620]); f.bone('body'); thigh(f, '#a08e72');
    // mail to the elbow and below the jerkin's skirt; the jerkin quilted, laced at the side, its edges gone to felt
    const ml = Object.assign({}, V2.dye('#5e626a')); BD(() => { trunk(f, ml, Object.assign({}, o, { inside: h => { f.flat([[240, 390], [440, 390], [440, 660], [240, 660]], `url(#mail${f.o.seed})`, { op: 0.8 }); } }));
    cloth(f, [[330, 404], [304, 412], [280, 440], [266, 494], [262, 550], [260, 606], [300, 614], [350, 612], [392, 604], [398, 560], [404, 500], [404, 450], [392, 420], [372, 406]], jk, { look: { tex: T(f, 'mottle'), texOp: 0.4 } }, h => {
      for (const [a, b] of [[298, 290], [322, 318], [346, 346], [370, 374]]) { f.stroke([[a, 414], [(a + b) / 2, 500], [b, 612]], 3.4, jk.dd, { op: 0.8 }); f.line([[a - 2.6, 414], [(a + b) / 2 - 2.6, 500], [b - 2.6, 612]], 1.2, jk.l, { op: 0.6 }); } h.lit([[326, 430], [346, 430], [350, 500], [330, 510]], 0.26); h.lit([[374, 440], [392, 450], [394, 510], [378, 510]], 0.22); h.F([[270, 540], [320, 560], [390, 552]], 10, { op: 0.7, grow: 0 }); h.C([[276, 556], [310, 566], [340, 564]], 2.4); f.scratches([350, 480], 30, 9, '#b08a60', 0.9, 0.8); h.dark([[384, 420], [410, 440], [406, 600], [388, 600], [392, 500]], 0.4); });
    { const b = [[260, 576], [300, 586], [352, 584], [400, 572], [399, 586], [352, 599], [300, 600], [260, 590]]; f.part(b, { fill: '#3a271a', shade: 0.35, inkW: 1.5, inkHeavy: 3, tex: T(f, 'mottle'), texOp: 0.4 }); f.part([[356, 579], [374, 577], [375, 600], [357, 602]].map(q => [...q, 1]), { fill: '#6e6a66', light: '#c0bab0', shade: 0.4, inkW: 1.4 }); f.flat([[361, 584], [370, 583], [370.6, 595], [361.6, 596]].map(q => [...q, 1]), '#1e140e'); }
    }, 0.86); f.joint('cloak', [300, 500]); f.bone('cloak'); bend(f, 'soldier', o, () => cloak(f, cl, o), 1.42); f.joint('top', [340, 420]); f.bone('top');
    nearArm(f, J, '#5a5e66', [62, 60, 50, 48, 33], { tex: 'mail', texOp: 0.85, full: 0.2 }, 'top'); f.bone('near'); band(f, J.elN, J.wrN, 17, '#5a3e28'); f.bone('top');
    BD(() => { cloth(f, [[340, 400], [306, 400], [278, 414], [262, 444], [258, 480], [270, 492], [286, 470], [304, 444], [330, 424], [366, 420], [388, 416], [376, 404]], cl, {}, h => { h.F([[330, 408], [296, 430], [272, 480]], 12, { op: 0.9 }); h.F([[360, 410], [320, 416], [290, 446]], 9, { op: 0.8, grow: 0 }); h.lit([[286, 422], [312, 410], [330, 410], [296, 432], [276, 462]], 0.3); }); f.part(ell([374, 412], 7, 6, 0, 10), { fill: '#7a766e', light: '#d0cabc', shade: 0.4, inkW: 1.4, inkHeavy: 2.2 }); f.line([[368, 416], [380, 408]], 1.6, INK); });
    // the cloak's standing collar: its far half, behind the neck, then the neck, then the near half round it
    f.part([[-40, 0], [-42, -16], [-34, -31], [-16, -36], [8, -32], [26, -20], [32, -6], [20, 4], [-20, 6]].map(q => add(N, q)), { fill: '#3a1a18', shade: 0.4, inkW: 1.6, inkHeavy: 2.8, tex: T(f, 'weave'), texOp: 0.35 });
    neck(f, N, HC, H, hA, s, 44);
    // the collar before the neck: from the nape round under the chin, both ends going back behind it
    { const U = [[-41, -20], [-34, -4], [-19, 10], [3, 15], [22, 6], [30, -8]].map(q => add(N, q)), ws = [2, 11, 20, 21, 16, 11]; f.flat(V2.band(U.slice(1).map(q => add(q, [0, 6])), ws.slice(1)), '#0e0a0c', { op: 0.35 }); cloth(f, V2.band(U, ws), cl, { look: { maxShade: 8, inkHeavy: 2.6 } }, h => { h.C([add(N, [-26, -4]), add(N, [-22, 8]), add(N, [-24, 18])], 2); h.C([add(N, [-6, 5]), add(N, [-4, 16]), add(N, [-8, 25])], 2); h.C([add(N, [14, 3]), add(N, [15, 13]), add(N, [12, 21])], 2); h.lit([add(N, [-28, -2]), add(N, [-14, 7]), add(N, [4, 9]), add(N, [18, 3]), add(N, [6, 14]), add(N, [-16, 13])], 0.26); }); }
    s.over = (FL, LN, ST) => { ST([[0.02, -0.26], [0.0, -0.1], [-0.03, 0.06], [0.02, 0.2]], 4, '#c89a7a', 0.8); ST([[0.026, -0.26], [0.008, -0.1], [-0.022, 0.06], [0.028, 0.2]], 1.4, '#5a2a22', 0.85); for (const [x, y] of [[0.006, -0.16], [-0.014, -0.02], [-0.014, 0.1]]) LN([[x - 0.028, y + 0.012], [x + 0.03, y - 0.012]], 1.1, '#5a2a22', 0.7); };
    const hf = face(f, HC, H, hA, s), k = H / 98;
    locks(f, hf, [[-0.17, 0.06], [-0.1, 0.22], [0.02, 0.28], [0.13, 0.3], [0.24, 0.33], [0.318, 0.33]], [[-0.18, 0.34], [-0.06, 0.52], [0.08, 0.62], [0.2, 0.66], [0.32, 0.6], [0.37, 0.48]], 30, '#2e221a', { k, w: 0.05, jit: 0.25, curl: 0.14 });
    locks(f, hf, [[0.2, 0.21], [0.26, 0.195], [0.33, 0.2]], [[0.13, 0.31], [0.22, 0.275], [0.36, 0.27]], 9, '#33261c', { k, w: 0.045, jit: 0.2, ground: false });
    locks(f, hf, [[0.25, -0.42], [0.1, -0.54], [-0.1, -0.58], [-0.3, -0.52], [-0.45, -0.34], [-0.48, -0.1]], [[0.24, -0.34], [0.1, -0.33], [-0.02, -0.24], [-0.1, -0.02], [-0.26, 0.16], [-0.42, 0.24]], 26, '#2a1f18', { k, w: 0.06, jit: 0.3, curl: 0.2, ink: [[0.255, -0.4], [0.1, -0.545], [-0.1, -0.59], [-0.3, -0.53], [-0.46, -0.35], [-0.49, -0.1], [-0.44, 0.16]] }); Q.ear(f, hf, Object.assign({}, sk, s), k);
  },
  // ---------------------------------------------------------------- 3. the boy asleep
  f => {
    const s = { tone: 'ruddy', lid: 1, gaunt: 0.1, age: 0.05, brow: -0.008, chin: -0.03, chinL: -0.022, jaw: -0.03, jowl: 0.34, nose: { l: -0.034, b: -0.012, h: -0.006 }, mouth: 'slack', browCol: '#7a5a34', browW: 0.8, ear: false };
    const cl = V2.dye('#3c4254'), tu = V2.dye('#54493c'), J = J_.boy, HC = J.head, H = 88, hA = 0.98, sk = SK.ruddy;
    lower(f, '#4a4036', { hose: '#54483a', shoe: '#3a2a1e' });
    // slumped forward from the bench: back a long low curve, breast against the table's edge, shoulders nearly on the board
    farArm(f, J, tu.c, [46, 44, 38, 38, 26], { calm: true }); f.joint('body', [300, 620]); f.bone('body'); thigh(f, '#9c8a6e');
    cloth(f, [[440, 470], [412, 456], [376, 456], [336, 472], [300, 500], [272, 540], [256, 590], [255, 632], [300, 641], [360, 640], [398, 630], [404, 606], [420, 574], [446, 546], [466, 524], [462, 492]], tu, {}, h => { h.F([[440, 500], [400, 530], [372, 580]], 12, { op: 0.8 }); h.F([[420, 480], [360, 520], [320, 580]], 12, { op: 0.7 }); h.dark([[440, 530], [420, 580], [402, 640], [370, 640], [390, 570], [420, 530]], 0.45); for (const x of [290, 320, 350, 376]) h.F([[x + 10, 580], [x, 600], [x + 6, 634]], 8, { op: 0.8, grow: -0.4 }); });
    cord(f, [[256, 592], [300, 602], [350, 600], [402, 588]], 5, '#7a6a48', { knot: [330, 603], tails: [[-2, -4, 30], [4, 4, 36]] });
    f.joint('cloak', [300, 500]); f.bone('cloak'); drape(f, 1.42, () => cloth(f, [[462, 458], [430, 444], [392, 442], [346, 456], [304, 484], [272, 524], [252, 574], [240, 630], [222, 690], [204, 732, 1], [226, 742], [248, 734], [270, 742], [292, 732, 1], [300, 690], [306, 640], [316, 596], [340, 556], [376, 526], [418, 504], [454, 490], [470, 474]], cl, {}, h => { h.lit([[330, 474], [384, 454], [424, 456], [380, 476], [330, 506], [292, 556], [280, 548], [300, 506]], 0.3); h.F([[440, 456], [360, 486], [304, 550], [270, 660], [246, 736]], 16, { open: 1 }); h.F([[454, 474], [380, 510], [326, 566], [298, 660], [276, 736]], 13, { open: 1, op: 0.9 }); h.F([[380, 450], [320, 480], [276, 550], [250, 650], [226, 738]], 12, { open: 1, op: 0.8 }); h.hem([[208, 724], [226, 733], [248, 726], [270, 733], [290, 724]]); h.mud(206, 294, 742, 26, 14); })); f.joint('top', [440, 480]); f.bone('top');
    // hood pushed off, bunched between shoulder and nape
    cloth(f, [[470, 452], [446, 436], [416, 434], [400, 450], [408, 474], [434, 490], [462, 488], [480, 472]], cl, {}, h => { h.F([[466, 458], [436, 452], [412, 462]], 10, { grow: 0 }); h.F([[470, 472], [440, 470], [420, 480]], 9, { grow: 0 }); h.lit([[420, 442], [446, 442], [458, 450], [436, 450], [418, 454]], 0.3); });
    f.part([[430, 470], [456, 440], [490, 470], [478, 516], [440, 510]], { fill: sk.skin, shadow: sk.shade, shade: 0.45, inkW: 1.4, inkHeavy: 2.6, cast: false, tex: T(f, 'mottle'), texOp: 0.3 });
    const hf = face(f, HC, H, hA, s), k = H / 98;
    locks(f, hf, [[0.27, -0.4], [0.12, -0.54], [-0.08, -0.6], [-0.3, -0.54], [-0.46, -0.36], [-0.5, -0.1]], [[0.26, -0.22], [0.12, -0.18], [-0.04, -0.12], [-0.12, 0.08], [-0.24, 0.24], [-0.44, 0.3]], 26, '#8c6a3c', { k, w: 0.075, jit: 0.4, curl: 0.24, cross: 0.1, ink: [[0.27, -0.39], [0.12, -0.55], [-0.08, -0.61], [-0.3, -0.55], [-0.47, -0.37], [-0.51, -0.1], [-0.45, 0.2]] });
    nearArm(f, J, tu.c, [58, 56, 46, 44, 28], { calm: true }, 'top'); f.bone('near'); band(f, J.elN, J.wrN, 14, '#8e8266');
  },  // ---------------------------------------------------------------- 4. the brother writing (scriptorium)
  f => {
    const o = { lean: 34, belly: -8 }, J = J_.writer, BD = d => bend(f, 'writer', o, d), s = { tone: 'pale', lid: 0.7, gaunt: 0.3, age: 0.3, brow: 0.0, chin: 0.0, nose: { l: 0.004 }, mouth: 'press', browCol: '#3a2c20', ear: false, look: [0.4, 1.4] };
    const hb = V2.dye('#38353c', { d: '#1c1a20', l: '#8a8490', dd: '#0f0d12' }), HC = J.head, N = J.neck, H = 88, hA = 0.72, sk = SK.pale;
    lower(f, hb.c, { hose: '#3a3430', shoe: '#2a2018', robe: BD, gy: [J.footN[1], J.footF[1]] });
    farArm(f, J, hb.c, [44, 44, 40, 42, 34], { full: 0.5 }); wide(f, J.elF, J.wrF, 16, mix(hb.c, '#000', 0.4)); f.joint('body', [300, 620]); f.bone('body');
    BD(() => { trunk(f, hb, Object.assign({ robe: true }, o)); cord(f, [[258, 578], [300, 588], [350, 586], [387, 576]], 5.4, '#8a7850', { knot: [360, 584], tails: [[-2, -2, 40], [4, 4, 30]] }); });
    neck(f, N, HC, H, hA, s, 32);
    const hf = E.frame(HC, hA, H), k = H / 98; f.part(hf([[0.08, -0.62], [0.32, -0.56], [0.44, -0.36], [0.42, -0.12], [0.28, -0.24], [0.08, -0.42]]), { fill: '#18161c', shade: 0.4, inkW: 1.5, inkHeavy: 2.4 });
    face(f, HC, H, hA, s); crop(f, hf, '#4a3a2c', { k, n: 120, cap: [[0.24, -0.42], [0.08, -0.5], [-0.1, -0.5], [-0.2, -0.3], [-0.14, -0.1], [-0.08, -0.14], [-0.06, -0.26], [0.04, -0.34], [0.16, -0.36]] });
    hood(f, hf, hb, k);
    nearArm(f, J, hb.c, [54, 54, 46, 46, 36], { full: 0.6 }); f.bone('near'); wide(f, J.elN, J.wrN, 18, mix(hb.c, '#000', 0.3));
  },
  // ---------------------------------------------------------------- 5. the old one reading (scriptorium)
  f => {
    const o = { lean: 30, belly: 4, broad: 2 }, J = J_.reader, BD = d => bend(f, 'reader', o, d), s = { tone: 'old', lid: 0.68, gaunt: 0.55, age: 1, brow: 0.01, jowl: 0.5, chin: 0.012, nose: { l: 0.02, b: 0.03, d: 0.02 }, mouth: 'slack', browCol: '#a8a294', browW: 1.3, browLift: 0.6, look: [0.4, 1.3], ear: false };
    const hb = V2.dye('#6a6861'), HC = J.head, N = J.neck, H = 92, hA = 0.62, sk = SK.old;
    lower(f, hb.c, { hose: '#4a4238', shoe: '#33271c', robe: BD, gy: [J.footN[1], J.footF[1]] });
    farArm(f, J, hb.c, [46, 46, 42, 44, 34], { full: 0.5 }); wide(f, J.elF, J.wrF, 16, mix(hb.c, '#000', 0.4)); f.joint('body', [300, 620]); f.bone('body');
    BD(() => { trunk(f, hb, Object.assign({ robe: true }, o)); cord(f, [[258, 578], [300, 588], [350, 586], [396, 574]], 5.4, '#8a7850', { knot: [360, 584], tails: [[-2, -2, 40], [4, 4, 30]] }); });
    // the hood down in rolls on a bent back
    BD(() => cloth(f, [[384, 418], [356, 398], [322, 396], [296, 412], [286, 440], [298, 466], [328, 474], [358, 466], [384, 446]], V2.dye('#5e5c55'), {}, h => { h.F([[376, 414], [334, 412], [300, 434]], 12, { grow: 0 }); h.F([[380, 432], [340, 434], [312, 460]], 11, { grow: 0 }); h.lit([[316, 404], [346, 402], [364, 410], [330, 416], [306, 424]], 0.3); }));
    neck(f, N, HC, H, hA, s, 36);
    const hf = face(f, HC, H, hA, s), k = H / 98; f.stroke(hf([[-0.18, -0.5], [0.0, -0.52], [0.12, -0.48]]), 5, sk.light, { op: 0.4 });
    locks(f, hf, [[0.26, -0.39], [0.14, -0.42], [-0.02, -0.42], [-0.2, -0.38], [-0.38, -0.3], [-0.48, -0.16]], [[0.24, -0.33], [0.13, -0.34], [0.02, -0.3], [-0.1, -0.06], [-0.26, 0.16], [-0.44, 0.22]], 28, '#aaa498', { k, w: 0.05, jit: 0.4, curl: 0.2, cross: 0.1, ink: [[-0.3, -0.36], [-0.42, -0.28], [-0.5, -0.14], [-0.48, 0.05], [-0.44, 0.22]] }); Q.ear(f, hf, Object.assign({}, sk, s), k); stubble(f, hf, '#b0aa9e', { k, n: 110, op: 0.5 });
    BD(() => { const U = [[352, 420], [362, 430], [380, 434], [398, 428], [406, 416]], ws = [12, 16, 18, 15, 10]; cloth(f, V2.band(U, ws), hb, { look: { maxShade: 6, inkHeavy: 2.6 } }, h => { h.C([[368, 424], [372, 434], [370, 442]], 2); h.hem([[354, 428], [364, 438], [382, 442], [400, 434]], 0.7); }); });
    nearArm(f, J, hb.c, [56, 56, 48, 48, 36], { full: 0.6 }); f.bone('near'); wide(f, J.elN, J.wrN, 18, mix(hb.c, '#000', 0.24));
  },
];
const KEYS = ['pilgrim', 'woman', 'soldier', 'boy', 'writer', 'reader'];
const build = v => { const f = new Fig(K.base(1820 + v * 7, Object.assign({ grimeY: null }, v > 3 ? LS : LT))); SEAT[v](f); f.marks = f.marks.filter((m, i, a) => !i || m.bone !== a[i - 1].bone); return f; };
module.exports = { build, bend, heroes: KEYS.map((k, v) => ({ key: k, name: v > 3 ? 'A brother at his carrel' : 'A traveller at the guesthouse table', tier: 'human', w: W, h: H_, build: () => build(v) })) };

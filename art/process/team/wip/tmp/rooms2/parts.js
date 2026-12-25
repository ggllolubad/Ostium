// THE FOUR AT SUPPER IN THE GUESTHOUSE, drawn again to sit AT the table (2026-12-24, Cole: "guests in guest house not interacting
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
//LOW
// ---------------------------------------------------------------- what is under the board
function lower(f, c, o) {
  f.joint('legs', [300, 630]); f.bone('legs');
  const d = V2.dye(c), kx = o.kx || 0;
  for (const far of [true, false]) {
    const dx = far ? 20 : 0, dy = far ? -16 : 7, col = V2.dye(far ? mix(o.hose, '#120c10', 0.35) : o.hose), Kn = [434 + dx + kx, 634 + dy], A = [(far ? 446 : 420) + kx, 752];
    const shin = [[Kn[0] - 25, 626 + dy], [Kn[0] + 14, 612 + dy], [Kn[0] + 27, 628 + dy], [Kn[0] + 24, 656], [A[0] + 26, 700], [A[0] + 17, 750], [A[0] + 16, 766], [A[0] - 16, 766], [A[0] - 16, 744], [A[0] - 22, 700], [Kn[0] - 27, 660]];
    const sh = f.part(shin, { fill: col.c, tex: T(f, 'weave'), texOp: 0.4, shade: 0.36, maxShade: 11, inkHeavy: 3.2 });
    clipDraw(f, sh, () => { V2.plane(f, [[Kn[0] + 4, 630], [Kn[0] + 18, 636], [A[0] + 16, 690], [A[0] + 8, 740], [A[0] - 2, 690]], col, 0.3); V2.fold(f, [[Kn[0] - 24, 650], [Kn[0], 660], [Kn[0] + 24, 646]], 8, col, { grow: 0 }); for (const y of [728, 742]) V2.fold(f, [[A[0] - 24, y], [A[0], y + 6], [A[0] + 24, y - 2]], 6, col, { grow: 0 }); if (o.wrap) for (let y = 664; y < 750; y += 13) { f.line([[A[0] - 34, y + 9], [A[0] + 34, y - 7]], 2.6, INK, { op: 0.75 }); f.line([[A[0] - 34, y + 6.6], [A[0] + 34, y - 9.4]], 1.1, col.l, { op: 0.6 }); } });
    Q.shoe(f, [A[0], 754], 45, far ? mix(o.shoe, '#120c10', 0.3) : o.shoe, {});
    const th = cloth(f, [[280 + dx, 600 + dy], [330 + dx, 598 + dy], [400 + dx, 604 + dy], [Kn[0] + 20, 610 + dy], [Kn[0] + 28, 628 + dy], [Kn[0] + 22, 654 + dy], [Kn[0] - 6, 660 + dy], [390 + dx, 664 + dy], [330 + dx, 666 + dy], [276 + dx, 660 + dy]], far ? V2.dye(mix(c, '#120c10', 0.35)) : d, {}, h => { h.F([[300 + dx, 606], [350 + dx, 628], [400 + dx, 640]], 11, { op: 0.8 }); h.F([[420 + dx, 606], [410 + dx, 632], [416 + dx, 660]], 11, { op: 0.8 }); h.lit([[330 + dx, 604 + dy], [410 + dx, 608 + dy], [430 + dx, 618 + dy], [390 + dx, 622 + dy]], 0.3); });
  }
}//TR
// ---------------------------------------------------------------- the trunk, the far arm, the near arm
const torsoPts = o => { const l = o.lean, b = o.broad || 0; return [[322 + l, 400], [296 + l * 0.8 - b, 412], [272 + l * 0.5 - b, 446], [262 + l * 0.3 - b, 496], [260 + l * 0.1, 550], [254, 604], [262, 642], [300, 650], [352, 648], [392, 640], [402, 610], [396 + o.belly, 570], [394 + l * 0.4 + o.belly, 530], [396 + l * 0.7 + b, 480], [390 + l + b, 436], [372 + l, 408], [348 + l, 398]]; };
function trunk(f, col, o) {
  const tp = torsoPts(o), op = o.robe ? { look: { shade: 0, cast: false, hatch: false }, edges: [[tp.slice(0, 6), 3.8], [tp.slice(9, 17), 2.6]] } : {};
  if (o.robe) clipDraw(f, 'M0 0H448V820H0Z', () => robeSkirt(f, col));
  cloth(f, tp, col, op, h => {
    const l = o.lean; h.F([[338 + l, 410], [330 + l, 460], [344 + l * 0.6, 520]], 12, { op: 0.75 }); h.F([[378 + l, 430], [374 + l, 480], [360 + l * 0.4, 530]], 11, { op: 0.85 });
    h.dark([[374 + l, 420], [410 + l, 440], [410, 560], [386, 580], [376 + l * 0.6, 500]], 0.36);
    for (const [x, w] of [[284, 9], [312, 7], [338, 9], [366, 7]]) { const up = w === 9 ? 34 : 6; h.F([[x + (x < 300 ? -6 : 14), 540 - up], [x + 3, 562 - up * 0.4], [x, 590]], w, { op: 0.75, open: 1 }); if (!o.robe) h.F([[x, 590], [x + 6, 612], [x + 16, 636]], w, { op: 0.75, grow: -0.5 }); }
    if (o.robe) { h.dark([[tp[1][0] - 6, 420], [tp[2][0] + 6, 450], [tp[3][0] + 12, 500], [272, 560], [262, 616], [240, 616], [240, 500]], 0.34); }
    if (o.inside) o.inside(h);
  });
}
const JN = o => ({ SN: [318 + o.lean + (o.ds || 0), 440 + (o.dy || 0)], EN: o.EN || [398 + o.lean * 0.5, 526], WN: o.WN || [496, 531], SF: [368 + o.lean, 430 + (o.dy || 0)], EF: o.EF || [430 + o.lean * 0.4, 520], WF: o.WF || [514, 526] });
function farArm(f, J, c, ws = [44, 42, 36, 36, 26]) { T2.setSleeve(f, J.SF, J.EF, J.WF, ws, mix(c, '#120c10', 0.24), ['body', 'body'], split, side, { full: 0.4 }); }
function nearArm(f, J, c, ws = [52, 50, 42, 42, 28], o = {}) { T2.setSleeve(f, J.SN, J.EN, J.WN, ws, c, ['body', 'body'], split, side, Object.assign({ full: 0.5 }, o)); }
function cuff(f, w, r, c) { f.part([add(w, [-5, -r]), add(w, [4, -r + 1]), add(w, [6, 0]), add(w, [4, r]), add(w, [-5, r + 1]), add(w, [-2, 0])], { fill: c, shade: 0.35, inkW: 1.3, inkHeavy: 2.2, cast: false, tex: T(f, 'weave'), texOp: 0.4 }); }
// a cloak hung from the shoulders down his back, over the bench, to near the floor
function cloak(f, col, o) {
  const l = o.lean, b = o.broad || 0; cloth(f, [[330 + l, 398], [298 + l * 0.8 - b, 408], [270 + l * 0.5 - b, 440], [254 + l * 0.3 - b, 494], [244, 560], [232, 630], [216, 690], [206, 730, 1], [226, 738], [246, 731], [266, 738], [284, 730, 1], [290, 680], [292, 620], [290, 560], [296 + l * 0.4, 500], [312 + l * 0.8, 450], [338 + l, 418]], col, {}, h => {
    h.lit([[282 + l * 0.5, 440], [300 + l * 0.6, 430], [280 + l * 0.2, 500], [266, 580], [250, 660], [244, 620], [258, 520]], 0.26); h.F([[318 + l, 410], [276 + l * 0.3, 500], [258, 620], [232, 736]], 15, { open: 1 }); h.F([[326 + l, 420], [292 + l * 0.3, 510], [280, 620], [264, 734]], 13, { open: 1, op: 0.9 }); h.F([[286 + l * 0.5, 424], [258 + l * 0.2, 510], [238, 640]], 10, { op: 0.7 }); h.hem([[210, 722], [226, 730], [246, 723], [266, 730], [282, 722]]); h.mud(206, 290, 738, 26, 14); });
}
const LT = { light: [0.5, -0.85], keyTint: '#ffcf90', shadowTint: '#221618', rim: '#ff9a50', rimDir: [-1, -0.3] };
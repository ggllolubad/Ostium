'use strict';
// Clapper. Chain: the Hexweaver holds the passing bell up by its ring in her far fist -> with her near fist she hauls
// the knotted cord tied to its clapper: one stroke -> the clapper swings across the mouth and strikes the lip on her
// side -> the toll goes out over the foes, each one marked with her Hex (a knotted cord tied round its neck); they look
// up at it (every foe with Hex gains Doom: "One stroke for each of you").
// Anchors: the bell hangs FROM her far fist (its ring, trace point 'ring', is pinned on the fist); the clapper is drawn
// in the bell's own frame, its ball against the left end of the traced mouth (trace/hx__ring_the_bell.json: mouthE); the
// cord runs from the ball to her near fist, which is solved to a point down and back from the ball; each Hex cord is
// laid across its foe from one real edge of the foe to the other.
// Layers: foes, their cords -> bell -> clapper rod (clipped to the mouth) -> ball -> hero (far fist over the ring) ->
// pull cord -> her near fist again, over the cord -> the toll.
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), S = require('../surf'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('ring_the_bell', { land: [640, 260] }); P.inkDefs(C);
  const sc = 1.14, o = { at: [206, 404], scale: sc, rot: 0, hide: ['pin', 'poppet'] };
  // the foes, hexed, looking up toward the bell
  const Fs = [hy.foe(C, 'stand', { at: [1040, 612], h: 400, back: true }), hy.foe(C, 'recoil', { at: [930, 614], h: 470 }), hy.foe(C, 'stand', { at: [800, 616], h: 380 })];
  Fs.forEach((F, i) => X.hexCord(C, F, { w: i ? 7 : 5.5, knots: 1 }));
  // her far arm, up and forward: the fist that holds the ring
  const base = { torso: -22, head: -24, thigh_f: 28, shin_f: -28, thigh_n: 8, shin_n: -8 };
  const far = X.reach(base, o, 'f', [476, 92], { sh: [-30, 80], el: [-92, 20] }), Ff = far.c;
  // the bell, from that fist; swung a little toward the foes
  const id = 'ring_the_bell', T = X.feats(id), bs = 0.33, rot = -13;
  const bell = X.pinPlan(id, T.points.ring, Ff, rot, bs);
  bell.put(C);
  // the clapper in the bell's own frame: from its hanging point inside the crown to a ball against the lip on her side
  const mE = T.regions.mouthE, mc = X.centroid(mE), xl = Math.min(...mE.map(q => q[0])), ball0 = [xl + 112, mc[1] + 6], hang = [mc[0], mc[1] - 760], rb = 62;
  const cm = 'bm' + C.id_(); C.def(`<clipPath id="${cm}"><path d="${X.D(mE, true)}"/></clipPath>`);
  X.lit(C, () => X.inPin(C, bell, C2 => { C2.raw(`<g clip-path="url(#${cm})">`); X.clapperRod(C2, hang, ball0, 22); C2.raw('</g>'); X.clapperBall(C2, ball0, rb); }));
  const ball = bell.at(ball0);
  // her near fist: up and back from the ball, in front of her belly, hauling
  const near = X.reach(far.pose, o, 'n', [ball[0] - 118, ball[1] - 58], { sh: [-60, 60], el: [-60, 85] }), Fn = near.c, pose = near.pose;
  X.draw(C, pose, o);
  // the pull cord: tied round the rod just above the ball, taut to her near fist, knotted along its length; its loose
  // end hangs out of the bottom of her fist
  const tie = bell.at([ball0[0] + 12, ball0[1] - rb - 10]), u = X.norm([Fn[0] - tie[0], Fn[1] - tie[1]]), CORD = { col: '#c4a878', dark: '#5a4024', lite: '#f0dcae' };
  const tail = [[Fn[0] - 2, Fn[1] + 10], [Fn[0] - 8, Fn[1] + 48], [Fn[0] - 1, Fn[1] + 86]];
  S.rope(C, tail, 6.5, CORD); X.fray(C, tail[2], 95, 12);
  S.rope(C, [tie, X.lerp(tie, Fn, 0.5), [Fn[0] + u[0] * 4, Fn[1] + u[1] * 4]], 6.5, CORD);
  for (const t of [0.3, 0.62]) X.knot(C, X.lerp(tie, Fn, t), 9.5, X.deg(u));
  X.knot(C, tie, 9, X.deg(u) + 55);
  X.draw(C, pose, o, { only: ['hand_n'] });
  // the toll: the struck bell shivering, the sound leaving its lip on the foes' side in close brushed crescents that
  // follow the lip's own curve (centred on the traced mouth)
  const mouthC = bell.at(mc), lipR = bell.at([Math.max(...mE.map(q => q[0])), mc[1]]), rr = Math.hypot(lipR[0] - mouthC[0], lipR[1] - mouthC[1]);
  X.toll(C, mouthC, [Math.cos(-0.22), Math.sin(-0.22)], { n: 3, r0: rr + 30, dr: 26, spread: 0.5, w: 9, op: 0.72 });
  if (process.env.HXDBG) console.warn('  HY ring_the_bell: ' + ['far', far.a, far.b, far.d.toFixed(1), 'near', near.a, near.b, near.d.toFixed(1), 'ball', ball.map(Math.round), 'Fn', Fn.map(Math.round)].join(' '));
  return C.svg();
};

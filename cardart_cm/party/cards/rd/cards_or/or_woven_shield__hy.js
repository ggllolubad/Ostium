'use strict';
// Woven Shield. Chain: a foe brings its cleaver down on the company -> the Oracle, braced back, takes it on a shield
// whose face is not wood but red thread, warp and weft woven tight inside the iron rim -> the blade bites into the weave
// and stops: the threads round the bite are dragged toward the edge and hold it (every hero gains Block, more for every
// Prime spent: every thread pulled tight is a thread that holds).
// Anchor: the shield (trace/or__or_woven_shield.json: the face inside its iron rim, traced from the plank and chevron
// paint). Its centre is on her far fist (held from behind by the strap, so the fist is hidden by it), tilted toward the
// blow. The weave is laid in the shield's own image frame and clipped to the traced face; the bite is an image point on
// the face's upper right, and the foe's cleaver arm is solved so the middle of its cleaver's edge lands on it (O.foeBladeAt, edge). The threads
// near the bite are displaced toward it, and the two nearest are drawn again over the blade (it is caught in them).
// Layers: the Oracle -> shield (iron rim) -> dark behind the weave -> warp -> weft over and under -> the dimple of the
// bite -> the foe, its arm and cleaver over the shield, the edge in the bite -> the threads drawn over the blade.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), CK = require('../../card_kit'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('or_woven_shield', { land: [780, 220] }); P.inkDefs(C);
  const id = 'or_woven_shield', F = O.feats(id), TH = { col: '#b0201c', dark: '#4e0a0a', lite: '#f08a78' };
  const face = F.regions.face, sc = 0.25, tilt = 8;
  // the Oracle at the left, leaning back against the blow, her far arm forward at chest height under the shield
  const o = { at: [210, 420], scale: 1.18, hide: ['hourglass', 'robe_front'], hand: 'hand_f' }, base = { torso: -10, head: -8, upperarm_n: 34, forearm_n: 74, hand_n: 0, hand_f: 0 };
  const R0 = O.hero(C, base, o), sF = R0.J('upperarm_f'), tF = [sF[0] + 150, sF[1] + 50];
  const bf = O.reach(C, base, 'f', tF, o), R = O.hero(C, bf.pose, o), ff = R.fist('f');
  // the shield's strap centre (image) on her fist
  const H = O.place(id, [460, 470], ff, tilt, sc);
  // the bite: on the face, upper right
  const biteI = [640, 300], bite = H.at(biteI);
  const Fm = O.foeBladeAt(C, 'hack', [800, 640], 500, bite, { elbow: [-150, -590], measure: true, edge: true });
  R.put();
  O.drawLit(C, H);
  // the weave, in the shield's image frame, clipped to the traced face
  O.inImg(C, H, C2 => { const cid = 'wf' + C.id_(); C2.def(`<clipPath id="${cid}"><path d="${O.D(face, true)}"/></clipPath>`);
    const xs = face.map(q => q[0]), ys = face.map(q => q[1]), x0 = Math.min(...xs) - 20, x1 = Math.max(...xs) + 20, y0 = Math.min(...ys) - 20, y1 = Math.max(...ys) + 20, sp = 44, tw = 22;
    const pull = q => { const d = Math.hypot(q[0] - biteI[0], q[1] - biteI[1]), k = 0.42 * Math.exp(-d * d / (150 * 150)); return [q[0] + (biteI[0] - q[0]) * k, q[1] + (biteI[1] - q[1]) * k]; };
    const line = (a, b, n = 24) => Array.from({ length: n + 1 }, (_, i) => pull(O.lerp(a, b, i / n)));
    C2.raw(`<g clip-path="url(#${cid})"><path d="${O.D(face, true)}" fill="#1c0a0a"/>`);
    const W = [], Hs = []; for (let x = x0; x <= x1; x += sp) W.push(x); for (let y = y0; y <= y1; y += sp) Hs.push(y);
    // the warp, whole; the weft in pieces, over every other crossing (where it goes under, the warp shows)
    W.forEach(x => O.thread(C2, line([x, y0], [x, y1]), tw, TH));
    Hs.forEach((y, j) => { for (let i = (j % 2); i < W.length - 1; i += 2) O.thread(C2, line([W[i] - sp * 0.62, y], [W[i] + sp * 0.62, y], 6), tw, TH); });
    // the shade of the bite: the weave pulled into a dark dimple round it
    C2.raw(`<circle cx="${biteI[0]}" cy="${biteI[1]}" r="70" fill="#000" opacity="0.35" filter="url(#soft)"/></g>`); });
  // the foe strikes the shield's face: it and its arm are drawn over the shield, its blade's edge in the bite; then the
  // two threads it is caught in, over the blade
  const Fo = hy.foe(C, 'hack', { at: [800, 640], h: 500, F: Fm.F });
  P.ground(C, 800, 120, 640, 0.45);
  O.inImg(C, H, C2 => { for (const dy of [-18, 26]) { const a = [biteI[0] - 70, biteI[1] + dy], b = [biteI[0] + 70, biteI[1] + dy * 0.6]; O.thread(C2, [a, [biteI[0] - 10, biteI[1] + dy * 0.3], [biteI[0] + 20, biteI[1] + dy * 0.2], b], 22, TH); } });
  C._R = R; return C.svg();
};

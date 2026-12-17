'use strict';
// Shared Pot. Seen wide, knees up: the elementalist at the left, his near palm steadying the pot's shoulder, his far
// fist lifting the ladle out over its mouth; the alchemist at the right facing him, holding his flask out over the pot.
// Chain: the lid is off the pot and set on the floor beside it; the pot is full of a hot amber brew, steaming -> the
// elementalist ladles a measure out -> and pours it into the flask the alchemist holds out over the mouth, the spill
// dripping back into the pot (every hero gains Focus: the pot is shared out among the company).
// Anchors: the pot stands on the floor by its base (image point); the brew fills the traced mouth ellipse
// (trace/el__el_shared_pot.json: mouthE), and the lid is the cut-out's own cone, cut off above the traced rim and set
// down on the floor; the alchemist is solved so his flask's mouth is over the pot's mouth; the ladle's bowl is placed
// above the flask's mouth and the elementalist's far fist solved so the ladle's handle runs along its axis to the bowl;
// his near palm is solved onto the pot's shoulder.
// Layers: floor shadows; lid on the floor; pot; brew and rim; steam; alchemist; elementalist; ladle; pour; fists over
// the handle and flask.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), S = require('../surf'), { hy, f, poly, smooth } = K;
const CK = require('../../card_kit');
module.exports = () => {
  const id = 'el_shared_pot', C = hy.card(id, { land: [560, 260], course: 'fire' });
  P.inkDefs(C);
  const floor = 588, s = 0.29, baseI = [430, 1088], baseC = [548, floor], T = q => P.pinAt(baseI, baseC, 0, s, q);
  const TR = S.feats('el__' + id), mE = TR.mouthE, mouthAt = (k, u = 1, v = 1) => { const t = mE.tilt * Math.PI / 180, x = mE.a * u * Math.cos(k), y = mE.b * v * Math.sin(k); return T([mE.cx + x * Math.cos(t) - y * Math.sin(t), mE.cy + x * Math.sin(t) + y * Math.cos(t)]); };
  const ell = (u, v, n = 48) => Array.from({ length: n }, (_, i) => mouthAt(2 * Math.PI * i / n, u, v)), mc = mouthAt(0, 0, 0);
  // floor: contact shadows of the pot and of the lid
  C.raw(`<ellipse cx="${f(baseC[0])}" cy="${f(floor - 2)}" rx="${f(380 * s * 1.1)}" ry="16" fill="#000" opacity="0.55" filter="url(#soft)"/>`);
  P.ground(C, 560, 560, floor + 4);
  // the pot
  EL.pin(C, id, baseI, baseC, 0, s, { filter: 'url(#fig)' });
  // the open mouth: the cone painted out; the brew inside the rim, amber, its far edge in the rim's shadow, a sheen,
  // a few bubbles; the rim itself a thick glazed lip round it
  const rimO = ell(1.0, 1.0), brew = ell(0.93, 0.86), bid = 'bw' + C.id_();
  C.raw(`<path d="${smooth(rimO, true, 0.3)}" fill="#3a2c20"/>`);
  C.def(`<clipPath id="${bid}"><path d="${smooth(brew, true, 0.3)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${bid})"><path d="${smooth(brew, true, 0.3)}" fill="#a8641c"/><path d="${smooth(ell(0.93, 0.86).map(q => [q[0], q[1] - 10]), true, 0.3)}" fill="#4a2a0c" opacity="0.6" transform="translate(0,-8)"/>`);
  C.raw(`<ellipse cx="${f(mc[0] - 20)}" cy="${f(mc[1] + 8)}" rx="${f(mE.a * s * 0.55)}" ry="${f(mE.b * s * 0.3)}" fill="#e8a848" opacity="0.6"/><path d="M${f(mc[0] - 60)},${f(mc[1] + 6)}q30,-8 64,-2" stroke="#fff0c0" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.75"/>`);
  for (const [dx, dy, r] of [[34, 4, 4], [52, 10, 2.6], [-80, 12, 3.2], [10, 14, 2.2]]) C.raw(`<circle cx="${f(mc[0] + dx)}" cy="${f(mc[1] + dy)}" r="${r}" fill="none" stroke="#ffe0a0" stroke-width="1.4" opacity="0.8"/>`);
  C.raw('</g>');
  // the glazed lip: lit along the front, in shade at the back
  const lipF = ell(0.965, 0.93).filter((q, i) => i <= 24), lipB = ell(0.965, 0.93).filter((q, i) => i >= 24).concat([ell(0.965, 0.93)[0]]);
  C.raw(`<path d="${smooth(lipB, false, 0.3)}" fill="none" stroke="#1a120a" stroke-width="13"/><path d="${smooth(lipB, false, 0.3)}" fill="none" stroke="#8a8274" stroke-width="7"/>`);
  C.raw(`<path d="${smooth(lipF, false, 0.3)}" fill="none" stroke="#1a120a" stroke-width="13"/><path d="${smooth(lipF, false, 0.3)}" fill="none" stroke="#e8e0cc" stroke-width="7"/><path d="${smooth(lipF.slice(3, 14), false, 0.3)}" fill="none" stroke="#ffffff" stroke-width="2" transform="translate(0,-2)" opacity="0.8"/>`);
  // steam off the brew
  for (const [k, dx] of [[0, -50], [1, 10], [2, 60]]) { const b = [mc[0] + dx, mc[1] - 4]; P.dry(C, [b, [b[0] - 10, b[1] - 40], [b[0] + 8, b[1] - 80], [b[0] - 6, b[1] - 120]], 14, '#e8e0d4', { dry: 1, op: 0.35, bristles: 4, body: false, profile: t => Math.sin(Math.PI * t) }); }
  // the alchemist, facing left, his flask put away: he holds a turned wooden cup by its stem in his far fist, upright,
  // out over the pot's mouth (a little toward him), to be filled
  const ao = { mirror: true, hide: ['flask'] }, asc = 1.06, aat = [890, 524], CUP = 46;
  const cupT = [mc[0] + 60, mc[1] - 54];
  const fistC = A => { const b = A.bbox('hand_f'); return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; };   // the alchemist's fist, measured from its own drawing
  let apose = { torso: 4, head: 2, hand_f: 0, upperarm_n: 12, forearm_n: 40 };
  for (let it = 0; it < 3; it++) { apose = EL.reachAlly(C, 'alchemist', apose, aat, asc, ao, '_f', fistC, [cupT[0], cupT[1] + CUP], { sh: [-150, 30], el: [0, 110] }).pose; }
  const AL = EL.ally(C, 'alchemist', apose, aat, asc, ao), ag = fistC(AL), up = [0, -1];
  const fm = [ag[0] + up[0] * CUP, ag[1] + up[1] * CUP];   // the cup's mouth (its centre), straight up from his fist
  // the elementalist: near palm on the pot's left shoulder, far fist lifting the ladle so its bowl is over the flask
  const o = { hide: ['sign', 'book'] }, sc = 1.12, at = [258, 524];
  const shoulder = T([60, 420]), bowlC = [fm[0] - 28, fm[1] - 34], Lh = 150, ang = -34;
  let pose = { torso: 6, head: 4, thigh_n: -8, shin_n: 8, thigh_f: 10, hand_n: 70 };
  pose = EL.reachFine(C, pose, at, sc, o, '_n', R0 => R0.palm(), [shoulder[0] - 6, shoulder[1]], { sh: [-90, 40], el: [0, 130] }).pose;
  const H = EL.holdTo(C, pose, at, sc, o, bowlC, Lh, ang); pose = H.pose;
  const R = H.R, g = H.g;
  console.warn('ladle aim off ' + Math.round(H.aimOff) + ' grip off ' + Math.round(H.off) + ' cup ' + fm.map(Math.round) + ' target ' + cupT.map(Math.round) + ' cup axis ' + up.map(v => v.toFixed(2)));
  AL.put();
  // the cup: a turned wooden beaker on a short stem, the stem in his fist, its mouth an ellipse with brew already in
  { const nn2 = [-up[1], up[0]], at2 = (k, w) => [ag[0] + up[0] * k + nn2[0] * w, ag[1] + up[1] * k + nn2[1] * w];
    C.cel(poly([at2(-22, 6), at2(-22, -6), at2(14, -5), at2(14, 5)]), '#6a4426', { w: 2.4, tone: 0.3, hatch: 0, rough: false });
    C.cel(smooth([at2(12, 8), at2(14, -8), at2(CUP, -21), at2(CUP + 2, 0), at2(CUP, 21)], true, 0.3), '#8a5a32', { w: 3, tone: 0.35, hatch: 0, shadow: poly([at2(0, 0), at2(0, 30), at2(60, 30), at2(60, 0)]) });
    const me = []; for (let i = 0; i < 20; i++) { const k = 2 * Math.PI * i / 20; me.push(at2(CUP + Math.sin(k) * 5, Math.cos(k) * 21)); }
    C.raw(`<path d="${smooth(me, true, 0.3)}" fill="#a8641c" stroke="#1a0e06" stroke-width="2.4"/><path d="${CK.pathD([at2(CUP - 2, -14), at2(CUP + 2, 0), at2(CUP - 2, 14)], false)}" stroke="#ffe0a0" stroke-width="1.8" fill="none" opacity="0.8"/>`);
    C.raw(`<path d="${CK.pathD([at2(20, -9), at2(CUP - 6, -18)], false)}" stroke="#c89a68" stroke-width="2.2" opacity="0.7"/>`); }
  R.put();
  // the lid, lifted off: the cut-out's cone above the rim, laid leaning against the pot's right foot
  const lidI = []; for (let i = 0; i <= 32; i++) { const k = Math.PI * (1 - i / 32), t = mE.tilt * Math.PI / 180, x = mE.a * 1.03 * Math.cos(k), y = mE.b * 1.03 * Math.sin(k); lidI.push([mE.cx + x * Math.cos(t) - y * Math.sin(t), mE.cy + x * Math.sin(t) + y * Math.cos(t)]); }
  // the lid: its rim's middle (image) on the floor to the right of the pot, standing on its rim
  const lidC = [baseC[0] + 168, floor + 2], lidRot = -4, ls = s * 0.86;
  C.raw(`<ellipse cx="${f(lidC[0] + 6)}" cy="${f(floor + 8)}" rx="70" ry="9" fill="#000" opacity="0.5" filter="url(#soft)"/>`);
  EL.pinPart(C, id, [mE.cx, mE.cy], lidC, lidRot, ls, [...lidI, [800, -10], [40, -10]]);
  // the ladle: a turned handle through his fist, a deep copper bowl at its end, tipped toward the flask; the brew
  // pours off its lip in a thin twisting run into the flask's mouth, a drop falling past into the pot
  const ax = [(bowlC[0] - g[0]) / Math.hypot(bowlC[0] - g[0], bowlC[1] - g[1]), (bowlC[1] - g[1]) / Math.hypot(bowlC[0] - g[0], bowlC[1] - g[1])], nn = [-ax[1], ax[0]], hA = [g[0] - ax[0] * 34, g[1] - ax[1] * 34], hB = [bowlC[0] - ax[0] * 18, bowlC[1] - ax[1] * 18];
  C.cel(poly([[hA[0] + nn[0] * 4.5, hA[1] + nn[1] * 4.5], [hB[0] + nn[0] * 3.5, hB[1] + nn[1] * 3.5], [hB[0] - nn[0] * 3.5, hB[1] - nn[1] * 3.5], [hA[0] - nn[0] * 4.5, hA[1] - nn[1] * 4.5]]), '#7a5230', { w: 2.6, tone: 0.3, hatch: 0, rough: false });
  C.raw(`<path d="M${f(hA[0] - nn[0] * 1.5)},${f(hA[1] - nn[1] * 1.5)}L${f(hB[0] - nn[0] * 1.2)},${f(hB[1] - nn[1] * 1.2)}" stroke="#d0a070" stroke-width="1.6" opacity="0.8"/>`);
  // the bowl: a cup seen from the side, its mouth tipped toward the flask (right and down), copper with a lit rim
  const br = 22, tipA = 32 * Math.PI / 180, cup = [];
  for (let i = 0; i <= 16; i++) { const k = Math.PI * i / 16; cup.push([bowlC[0] + Math.cos(k) * br, bowlC[1] + Math.sin(k) * br * 0.95]); }
  const rot = (q, c, a) => [c[0] + (q[0] - c[0]) * Math.cos(a) - (q[1] - c[1]) * Math.sin(a), c[1] + (q[0] - c[0]) * Math.sin(a) + (q[1] - c[1]) * Math.cos(a)];
  const cupR = cup.map(q => rot(q, bowlC, tipA)), mouthE = []; for (let i = 0; i < 24; i++) { const k = 2 * Math.PI * i / 24; mouthE.push(rot([bowlC[0] + Math.cos(k) * br, bowlC[1] + Math.sin(k) * br * 0.32], bowlC, tipA)); }
  C.cel(smooth(cupR, true, 0.3), '#b06a34', { w: 3, tone: 0.35, hatch: 0, shadow: poly([[bowlC[0] - 40, bowlC[1] + 6], [bowlC[0] + 40, bowlC[1] + 6], [bowlC[0] + 40, bowlC[1] + 40], [bowlC[0] - 40, bowlC[1] + 40]]) });
  C.raw(`<path d="${smooth(mouthE, true, 0.3)}" fill="#a8641c" stroke="#1a0e06" stroke-width="2.4"/><path d="${smooth(mouthE.slice(14, 22), false, 0.3)}" fill="none" stroke="#ffe0a0" stroke-width="2" opacity="0.9"/>`);
  const lip = mouthE.reduce((a, q) => (q[0] + q[1] * 0.3 > a[0] + a[1] * 0.3 ? q : a));
  EL.ribbon(C, [lip, [lip[0] + 6, lip[1] + 10], [(lip[0] + fm[0]) / 2 + 3, (lip[1] + fm[1]) / 2 + 4], [fm[0] + 1, fm[1] + 2]], t => 4.2 * (1 - 0.45 * Math.min(1, t / 0.5)) + 0.6 * Math.sin(t * 12), { body: '#a8641c', lit: '#ffd890', dark: '#3a1e08' }, { seed: 4, ends: 'none', streaks: 1, edge: 1.4, twist: [0.55] });
  EL.drop(C, [fm[0] + 10, (fm[1] + mc[1]) / 2], 3.2, { body: '#a8641c', lit: '#ffd890', dark: '#3a1e08' }, [0, 1]);
  R.over(['hand_f']);
  AL.put(['hand_f']);
  return C.svg();
};

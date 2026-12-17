'use strict';
// Superheat (al_superheat). Chain: the alchemist has heated a sealed glass flask of water until the glass glows -> he
// holds it in long iron tongs, cocked back over his shoulder to throw (stance WINDUP: near arm drawn back and up
// behind his head, far arm low and forward for balance, leaning back) -> the water inside boils white and hard, held
// above its boiling by the glass alone, the stopper wired down -> his target, the foe at the right, already steams and
// smoulders (Fire and Water on it), and the flask is about to double both (Double the Fire and Water on the target).
// Anchors: the near fist is solved onto a point up and behind his head (from the rig's head box); the tongs run from
// that fist back and up along the forearm's line; the flask hangs from the jaws by its neck (its mouth at the jaws);
// the foe's steam rises from points on its drawn edge (A.frontAt) and its flames sit on its front edge.
// Layers: the foe -> its embers and flames on its front -> steam rising off it -> eyes -> the glow of the flask (it
// lights him) -> the alchemist -> the tongs -> the flask (glowing glass, the boiling water, the wired stopper) ->
// the near fist over the tongs' handles -> heat shimmer strokes above the flask.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, INK, smooth } = K;
module.exports = () => {
  const C = hy.card('al_superheat', { land: [800, 300] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r;
  // the foe at the right, steaming and smouldering
  const F = hy.foe(C, 'stand', { at: [890, 612], h: 470 });
  { const a = A.frontAt(F, F.chest[1] + 60), b = A.frontAt(F, F.chest[1] + 170);
    A.fireO(C, [a.p[0] + 6, a.p[1] + 10], 40, 70, { n: 2, smoke: 0, embers: 2 }); A.fireO(C, [b.p[0] + 4, b.p[1] + 8], 34, 56, { n: 2, smoke: 0, embers: 2 });
    for (const q of [A.frontAt(F, F.head[1] + 40, true).p, A.frontAt(F, F.chest[1] - 20).p, A.frontAt(F, F.chest[1] - 40, true).p]) P.puffs(C, [q[0], q[1] - 6], 110, { n: 4, w: 34, op: 0.75, drift: 0.2 }); }
  A.foeEyes(C, F);
  // the alchemist from the thighs up, leaning back, the throwing arm cocked behind his head
  const scale = 1.25, at = [380, 640], base = { torso: -10, head: -2 }, o = { at, scale, hide: ['flask'], hand: 'hand_n' };
  const R0 = A.hero(C, base, o), hb = R0.bbox('head'), hip = R0.J('pelvis');
  const bf = A.reach(C, base, 'f', [hip[0] + 130, hip[1] - 60], o, { ua: [-120, 180, 4], fa: [-150, 60, 4] });
  const bn = A.reach(C, bf.pose, 'n', [hb[0] - 70, hb[1] + 40], Object.assign({ bend: [-170, 0] }, o), { ua: [-180, 180, 4], fa: [-170, 60, 4] });
  const R = A.hero(C, bn.pose, o), nf = R.fist('n'), fa = R.fa('n') * Math.PI / 180;
  // the tongs: from the fist, back and up past the head; the flask hangs from the jaws
  const td = [Math.cos(fa) * 0.3 - 0.75, Math.sin(fa) * 0.3 - 0.6], tl = Math.hypot(td[0], td[1]), tu = [td[0] / tl, td[1] / tl], jaw = [nf[0] + tu[0] * 150, nf[1] + tu[1] * 150];
  const k = 1.35, fmouth = [jaw[0], jaw[1] + 6], fc = [fmouth[0], fmouth[1] + 70 * k];
  C.glow(fc[0], fc[1], 240, '#ff9a40', 0.55);
  R.put();
  const IRON = { lx: 1, col: '#4a4a50', dark: '#121214', lite: '#a8a8b0', spec: '#f0f0f4' }, tn = [-tu[1], tu[0]];
  for (const sd of [-1, 1]) A.tube(C, [[nf[0] - tu[0] * 24 + tn[0] * sd * 5, nf[1] - tu[1] * 24 + tn[1] * sd * 5], [nf[0] + tu[0] * 80 + tn[0] * sd * 6, nf[1] + tu[1] * 80 + tn[1] * sd * 6], [jaw[0] + tn[0] * sd * 13, jaw[1] + tn[1] * sd * 13]], 8, 6, IRON);
  // the flask: round glass glowing orange-white from the heat, the water inside boiling white, the stopper wired down
  { const body = A.lathe(C, [fc[0], fc[1] + 50 * k], [[0, 22 * k], [8 * k, 38 * k], [30 * k, 50 * k], [54 * k, 42 * k], [70 * k, 22 * k], [80 * k, 12 * k], [104 * k, 12 * k], [110 * k, 15 * k]], { lx: 1, e: 0.2, col: '#ff8a2a', dark: '#a83008', lite: '#fff4b0', spec: '#ffffff', w: 3, ks: 1, sp: 12, amb: 0.35 });
    // the water: boiling hard, white, bubbles of uneven size crowding up through it
    C.raw(`<g clip-path="${body.clip}">`);
    const lv = fc[1] + 4;
    C.raw(`<rect x="${f(fc[0] - 60)}" y="${f(lv)}" width="120" height="90" fill="#fff6dc" opacity="0.55"/>`);
    for (let i = 0; i < 16; i++) { const q = [fc[0] + (r() - 0.5) * 80 * k, lv + 6 + r() * 60 * k], rr = 2.5 + r() * 6; C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${f(rr)}" fill="#fffbee" stroke="#c86a20" stroke-width="1.2" opacity="0.9"/>`); }
    C.raw(`<path d="M${f(fc[0] - 48)},${f(lv)}q12,-8 24,0t24,0t24,0t24,0" stroke="#fffbee" stroke-width="3" fill="none"/></g>`);
    // the stopper, wired down over the lip, and the tongs' jaws closed on the neck
    const nk = body.at(104 * k, 0); C.raw(`<path d="M${f(nk[0] - 11)},${f(nk[1] - 8)}L${f(nk[0] - 9)},${f(nk[1] - 24)}L${f(nk[0] + 9)},${f(nk[1] - 24)}L${f(nk[0] + 11)},${f(nk[1] - 8)}Z" fill="#7a4a2a" stroke="${INK}" stroke-width="2"/><path d="M${f(nk[0] - 13)},${f(nk[1] - 2)}L${f(nk[0] - 8)},${f(nk[1] - 22)}L${f(nk[0] + 8)},${f(nk[1] - 22)}L${f(nk[0] + 13)},${f(nk[1] - 2)}" stroke="#c8c8d0" stroke-width="1.8" fill="none"/>`);
    for (const sd of [-1, 1]) { const j = [nk[0] + sd * 16, nk[1] + 10]; C.raw(`<path d="M${f(jaw[0] + tn[0] * sd * 13)},${f(jaw[1] + tn[1] * sd * 13)}Q${f(j[0] + sd * 8)},${f(j[1] - 18)} ${f(j[0])},${f(j[1])}" stroke="${INK}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M${f(jaw[0] + tn[0] * sd * 13)},${f(jaw[1] + tn[1] * sd * 13)}Q${f(j[0] + sd * 8)},${f(j[1] - 18)} ${f(j[0])},${f(j[1])}" stroke="#5a5a60" stroke-width="5" fill="none" stroke-linecap="round"/>`); }
    // heat shimmer: short wavering strokes rising off the hot glass
    let sh = ''; for (let i = 0; i < 4; i++) { const x = fc[0] - 36 + i * 24, y = fc[1] - 60 - (i % 2) * 14; sh += `M${f(x)},${f(y)}q6,-10 0,-20t0,-20`; }
    C.raw(`<path d="${sh}" stroke="#ffd8a0" stroke-width="2.2" fill="none" opacity="0.6" stroke-linecap="round"/>`); }
  R.over(['hand_n']);
  require('fs').appendFileSync(dbg, `superheat bf ${bf.d.toFixed(1)} bn ${bn.d.toFixed(1)} nf ${nf.map(Math.round)} jaw ${jaw.map(Math.round)} head ${hb.map(Math.round)}\n`);
  return C.svg();
};

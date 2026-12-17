'use strict';
// Gold Ampoule (al_elixir_of_life). Chain: the duelist lies slumped back at Death's Door, head lolling, eyes shut ->
// the alchemist bends over him from the left and tips a slim glass ampoule of liquid gold to his lips -> a thread of
// the gold runs from the ampoule's neck into his mouth, its glow lighting his face (A hero gains Grit and heals).
// Stance DOSE (new): close two-shot; the alchemist bent forward over the hero, near arm forward and down tipping the
// ampoule, far arm low behind him; the duelist half lying at the right, facing up-left.
// Anchors: the duelist's mouth is measured off a gridded render of the duelist rig (48.3, -237.3) from the pelvis in
// rig units, mapped through his own pose (head bone), scale, tilt and mirror; the ampoule's neck tip sits just above
// that mouth, its body along a chosen tip angle; the alchemist is placed FROM the ampoule: his near fist is solved
// onto its bulb.
// Layers: the duelist (his far side, body, head) -> the alchemist -> the ampoule -> his near fist over it -> the
// thread of gold into the mouth -> its glow on the face.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, INK, smooth } = K;
module.exports = () => {
  const C = hy.card('al_elixir_of_life', { land: [600, 260] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r;
  // the duelist, at Death's Door: half lying at the right, slumped back, head lolled back toward us and the left
  const dpose = { torso: -34, head: -30, upperarm_n: 30, forearm_n: 20, upperarm_f: 20, forearm_f: 10 }, dsc = 1.7;
  const D = A.hero(C, dpose, { cls: 'duelist', mirror: true, at: [560, 740], scale: dsc, hide: ['rapier', 'sword', 'weapon'] });
  const pv = D.h.joint('pelvis'), mouth = D.P('head', [pv[0] + 48.3, pv[1] - 237.3]);
  D.put();
  // the ampoule: slim glass, a round bulb and a long drawn neck, tipped so the neck's tip is just over his lips
  const ta = 38 * Math.PI / 180, u = [-Math.cos(ta), -Math.sin(ta)];          // from the tip back up to the bulb
  const AS = 1.5, tip = [mouth[0] - 8, mouth[1] - 10], neckL = 62 * AS, bulbC = [tip[0] + u[0] * (neckL + 30 * AS), tip[1] + u[1] * (neckL + 30 * AS)];
  // the alchemist, placed from the ampoule: his near fist round its bulb
  const scale = 1.6, base = { torso: 20, head: 26 }, oP = { scale, hide: ['flask'], hand: 'hand_n' };
  const sh00 = A.hero(C, base, Object.assign({ at: [0, 0] }, oP)).J('upperarm_n'), at0 = [bulbC[0] - 200 - sh00[0], bulbC[1] - 40 - sh00[1]], o = Object.assign({ at: at0 }, oP);
  const bf = A.reach(C, base, 'f', [at0[0] + 40, at0[1] - 120], o, { ua: [-120, 180, 4], fa: [-150, 60, 4] });
  const bn = A.reach(C, bf.pose, 'n', [bulbC[0] + u[0] * 44 * AS, bulbC[1] + u[1] * 44 * AS + 2], Object.assign({ bend: [-160, 0] }, o), { ua: [-180, 180, 3], fa: [-170, 60, 3] });
  const R = A.hero(C, bn.pose, o), nf = R.fist('n');
  R.put();
  // the ampoule (glass, gold inside), drawn in its own frame: x along the neck toward the tip
  { const nn = [-u[1], u[0]], Q = (x0, y0) => { const x = x0 * AS, y = y0 * AS; return [bulbC[0] - u[0] * x + nn[0] * y, bulbC[1] - u[1] * x + nn[1] * y]; };
    // a teardrop of thin glass: a full round rear drawing out smoothly into a long fine neck, sealed at its tip
    const NL = neckL / AS, wid = x => x < -18 ? Math.sqrt(Math.max(0, 1 - Math.pow((x + 18) / 14, 2))) * 26 : 26 * Math.pow(Math.max(0, 1 - (x + 18) / (NL + 48)), 1.6) + 2;
    const xsL = Array.from({ length: 30 }, (_, i) => -32 + (NL + 64) * i / 29), top = xsL.map(x => Q(x, -wid(x))), bot = xsL.map(x => Q(x, wid(x)));
    const out = [...top, ...bot.reverse()];
    const gid = 'au' + C.id_(); C.def(`<radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="${f(bulbC[0] - 6)}" cy="${f(bulbC[1] - 8)}" r="60"><stop offset="0" stop-color="#fff2b0"/><stop offset="0.5" stop-color="#f0b830"/><stop offset="1" stop-color="#8a5a0a"/></radialGradient>`);
    C.glow(bulbC[0], bulbC[1], 150, '#ffd060', 0.7);
    C.raw(`<path d="${smooth(out, true, 0.4)}" fill="#e8f0ec" fill-opacity="0.35" stroke="${INK}" stroke-width="2.6"/>`);
    // the gold in it: the bulb's low half (it runs toward the tipped neck) and the neck full
    const lt = xsL.filter(x => x < NL + 26).map(x => Q(x, -wid(x) * 0.78 + (x < -10 ? 4 : 0))), lb = xsL.filter(x => x < NL + 26).map(x => Q(x, wid(x) * 0.82));
    const liq = [...lt, ...lb.reverse()];
    C.raw(`<path d="${smooth(liq, true, 0.4)}" fill="url(#${gid})"/><path d="${smooth([Q(-24, -10), Q(-10, -17), Q(8, -14), Q(30, -8)], false, 0.6)}" stroke="#ffffff" stroke-width="3" fill="none" opacity="0.85" stroke-linecap="round"/>`); }
  R.over(['hand_n']);
  // the thread of gold from the neck's tip into his mouth, a bead on his lip
  A.ribbon(C, [[tip[0] + 2, tip[1] + 2], [tip[0] + 6, tip[1] + 7], [mouth[0] - 2, mouth[1] - 1]], 7, 4.5, { body: '#e8a820', core: '#fff4c0', shade: '#6a4208' });
  A.bead(C, [mouth[0] + 2, mouth[1] + 4], 3.6, [0.3, 1], { body: '#e8a820', core: '#fff4c0', shade: '#6a4208' });
  C.glow(mouth[0], mouth[1], 70, '#ffd060', 0.4);
  require('fs').appendFileSync(dbg, `ampoule bf ${bf.d.toFixed(1)} bn ${bn.d.toFixed(1)} nf ${nf.map(Math.round)} mouth ${mouth.map(Math.round)} bulb ${bulbC.map(Math.round)}\n`);
  return C.svg();
};

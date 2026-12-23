'use strict';
// Let the Fever Out, "Purge" (restaged 2026-12-22, round 3). A stable yard at first light. A wooden pail stands in the middle. At the right the Alchemist kneels to it, both hands on its rim, and is sick -> at the left the duelist has gone down on one knee across from them, heads level: one hand steadies their shoulder, the other holds out the cup of physic. Nobody is behind anybody.
// Anchor: the stream between them, thinning, twisting, breaking into drops over the pail. Layers: yard -> duelist -> pail's inside -> Alchemist, far sleeve -> steadying hand -> stream -> pail's front -> gloves.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), O = require('../parts_or2'), X1 = require('../parts_fix1'), F3 = require('../parts_fix3'), D9 = require('../parts_du9'), B4 = require('../parts_bm4'), { hy, smooth } = K;
module.exports = () => {
  const C = hy.card('du_let_the_fever_out', { land: [420, 300] }), lit = '#ffecc4', body = '#3a4a1c'; U.stableYard(C); PV.halo(C, [520, 320], 260, 0.6, '#fff0cc');
  F3.soft(C, 760, 594, 170, 12, 0.6); F3.soft(C, 330, 600, 170, 11, 0.6);
  const lo = { dx: -6, dy: 4, rim: lit }, ao = { at: [752, 432], scale: 1.04, mirror: true, hide: ['flask', 'apron', 'still', 'hose', 'pipe'] }, aa = { n: [628, 434], f: [604, 420], feet: { n: [840, 568], f: [808, 560] }, heel: { n: 50, f: 50 } }, ap = () => ({ torso: 30, head: 26 });
  const R = U.fit(C, 'alchemist', ap(), ao, aa), R1 = U.fit(C, 'alchemist', ap(), { ...ao, hide: [...ao.hide, 'upperarm_n', 'forearm_n', 'upperarm_f', 'forearm_f', 'hand_n', 'hand_f'] }, aa), m = R.mouth(), J = b => R.J(b);
  const H = U.fit(C, 'duelist', { torso: 8, head: 4, cape: 2 }, { at: [352, 452], scale: 1.08, hide: ['rapier', 'dagger', 'hand_n'] }, { n: [598, 278], f: [490, 356], feet: { n: [206, 584], f: [414, 562] }, heel: { n: 62 } });
  const pc = [560, 436], B = F3.bucket(C, pc, 70, 144); B.back(); K.lit(C, () => H.draw(), { dx: 6, dy: 4, rim: lit });
  const sleeve = (s, k, o) => D9.coatSleeve(C, J('upperarm_' + s), J('forearm_' + s), U.L2(J('forearm_' + s), J('hand_' + s), 0.86), { k, r: [30, 25, 18], col: '#8a8172', lit, dx: -5, dy: 4, ...o });
  sleeve('f', 1, { col: '#5c5449' });
  K.lit(C, () => F3.figWithout(C, 'M654,110H688V196H654ZM807,420L850,410L850,502H807Z', () => R1.draw()), lo); sleeve('n', 1.04, { dx: -2, dy: 2 }); K.lit(C, () => B4.inside(C, 'M560,150H800V282L640,262Z', () => R.top(['upperarm_n'])), { dx: -2, dy: 2, rim: lit });
  // the cup, the steadying hand
  const fs = H.fist('f'); X1.hornCup(C, [fs[0] + 5, fs[1] + 2], 0.86); H.top(['hand_f']);
  { const e = H.J('forearm_n'), h = H.J('hand_n'), a = U.ang(e, h); D9.under(C, R1, ['head'], () => O.palm(C, [h[0] - Math.cos(a * U.D2) * 10, h[1] - Math.sin(a * U.D2) * 10], a, 1.05, { skin: '#6a5240', spread: 0.3, curl: 0.2 })); }
  D9.spurt(C, [m[0] - 2, m[1] + 2], [-10, 70], 122, 26, { seed: 11, t0: 0.66, root: 0.12 });
  C.raw(`<path d="${smooth([[-50, 8], [-28, -4], [-6, -8], [18, -4], [48, 8], [20, 14], [-24, 14]].map(p => [pc[0] + p[0], pc[1] + p[1]]), true, 0.6)}" fill="${body}" stroke="#0c1004" stroke-width="3"/>`); B.front(); R.top(['hand_f', 'hand_n']); U.LOG('fever3 ' + m.map(Math.round) + ' duel ' + H.bbox('head').map(Math.round) + ' alch ' + R.bbox('head').map(Math.round));
  return C.svg();
};

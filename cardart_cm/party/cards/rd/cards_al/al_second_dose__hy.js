'use strict';
// Spoonful (al_second_dose). Refill 1 flask. Dosed: refill 1 more.
// Chain: the alchemist, behind his pot on the fire -> lifts a brimming spoonful of the brew out on a long iron spoon
// -> tips it over the open neck of an empty flask standing on the hearth -> a thin pour runs from the spoon's lip into
// the flask, which is filling; beside it a second flask, already refilled and corked (the dose that comes again).
// One idea: a spoonful going back into a flask. Not Elixir (no patient) and not Dram (no measure at the eye).
// Stance CHURN (1): waist up behind the pot (it hides him from the belt down); near fist at the chest on the spoon's
// handle, elbow down; far arm low behind the pot (hidden).
// Anchor: the floor/hearth line (592); the flasks stand on it; the spoon's bowl is placed over the empty flask's
// measured mouth; the near fist is solved to the handle's end, so the handle runs from the fist to the bowl; the pour
// runs from the bowl's measured lip to the flask's mouth.
// Layers: hearth -> embers under the pot -> the alchemist -> the pot (hides him below the belt), its brew, steam ->
// the flasks on the hearth (the empty one's liquid rising) -> the spoon's handle from his fist -> his fist again ->
// the spoon's bowl and its brimming brew -> the pour into the flask -> drips on the pot's rim.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, f, INK, smooth, poly } = K;
module.exports = () => {
  const C = hy.card('al_second_dose', { land: [660, 380] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r, floorY = 592;
  const BREW = { body: '#c0582a', core: '#ffc890', shade: '#5a1a08' };
  // ---- the hearth: a low stone step with both its ends in view (a step, not a floor edge: Cole, 2026-12-17), lit by the fire
  S.slab(C, 150, 1000, floorY - 4, floorY + 8, { col: '#5e5850', inset: 8, bottom: 612 });
  // ---- the flasks on the hearth at the right: the empty one under the spoon, a full one beside it
  const fk = 1.25, fm = [690, floorY - 108 * fk];   // the empty flask's mouth
  // ---- the spoon: its bowl over that mouth, tipped; the handle runs back up-left to his fist
  const bowl = [fm[0] - 44, fm[1] - 84];
  // ---- the alchemist, waist up at the left, behind the pot
  const scale = 1.3, base = { torso: 4, head: 16 }, o = { at: [300, 560], scale, hide: ['flask'], hand: 'hand_n' };
  const R00 = A.hero(C, base, o), pel = R00.J('pelvis');
  const bf = A.reach(C, base, 'f', [pel[0] + 30, pel[1] + 20], Object.assign({ bend: [-90, 0] }, o), { ua: [-180, 180, 6], fa: [-150, 150, 6] });
  const shN = A.hero(C, bf.pose, o).J('upperarm_n'), nT = [shN[0] + 120, shN[1] + 52];   // the fist low at the chest, elbow down
  const bn = A.reach(C, bf.pose, 'n', nT, Object.assign({ bend: [-160, -40] }, o), { ua: [-180, 180, 4], fa: [-170, 170, 4] });
  const R = A.hero(C, bn.pose, o), nf = R.fist('n');
  require('fs').appendFileSync(dbg, `spoon nT ${nT.map(Math.round)} nf ${nf.map(Math.round)} bn ${bn.d.toFixed(1)} bf ${bf.d.toFixed(1)}\n`);
  // the handle as drawn runs from the measured fist to the bowl
  const hA = [nf[0] + (nf[0] - bowl[0]) / Math.hypot(nf[0] - bowl[0], nf[1] - bowl[1]) * 22, nf[1] + (nf[1] - bowl[1]) / Math.hypot(nf[0] - bowl[0], nf[1] - bowl[1]) * 22];
  // ---- the fire under the pot
  const potC = [372, floorY - 30];
  A.fireO(C, [potC[0] - 40, floorY - 4], 120, 60); A.fireO(C, [potC[0] + 50, floorY - 4], 100, 50);
  R.put();
  // ---- the pot: a squat black iron pot, wide mouth, on the fire; the brew inside simmering
  const pprof = [[0, 70], [18, 118], [60, 148], [110, 144], [142, 128], [150, 132]];
  for (const dx of [-96, 6, 100]) C.raw(`<path d="${poly([[potC[0] + dx - 12, floorY - 40], [potC[0] + dx + 12, floorY - 40], [potC[0] + dx + 8, floorY + 2], [potC[0] + dx - 10, floorY + 2]])}" fill="#1e1c1a" stroke="${INK}" stroke-width="3"/>`);
  const Lp = A.lathe(C, [potC[0], floorY - 30], pprof, { e: 0.26, col: '#3a3634', dark: '#0e0c0c', lite: '#8a8078', spec: '#d0c0b0', bounce: '#e07a30', kb: 0.6, lx: 1, top: 'open', inside: '#1a0c06' });
  { const t = Lp.top; C.raw(`<ellipse cx="${f(t.c[0])}" cy="${f(t.c[1] + 8)}" rx="${f(t.rx * 0.88)}" ry="${f(t.ry * 0.78)}" fill="${BREW.body}"/><ellipse cx="${f(t.c[0] - 20)}" cy="${f(t.c[1] + 6)}" rx="${f(t.rx * 0.5)}" ry="${f(t.ry * 0.36)}" fill="#e08a4a" opacity="0.7"/>`);
    for (let i = 0; i < 6; i++) { const u = (r() - 0.5) * 1.4, q = [t.c[0] + u * t.rx * 0.8, t.c[1] + 8 + (r() - 0.5) * t.ry * 0.8], rr = 3 + r() * 4; C.raw(`<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${f(rr)}" ry="${f(rr * 0.6)}" fill="#e07a40" stroke="#5a1a08" stroke-width="1.2"/><circle cx="${f(q[0] - rr * 0.3)}" cy="${f(q[1] - rr * 0.2)}" r="1.4" fill="#fff0d0"/>`); }
    // the near rim over the brew
    C.raw(`<path d="M${f(t.c[0] - t.rx)},${f(t.c[1])}A${f(t.rx)},${f(t.ry)} 0 0 0 ${f(t.c[0] + t.rx)},${f(t.c[1])}" fill="none" stroke="${INK}" stroke-width="10"/><path d="M${f(t.c[0] - t.rx)},${f(t.c[1])}A${f(t.rx)},${f(t.ry)} 0 0 0 ${f(t.c[0] + t.rx)},${f(t.c[1])}" fill="none" stroke="#6a625a" stroke-width="5"/>`);
    P.puffs(C, [t.c[0] + 70, t.c[1] - 6], 120, { n: 4, w: 56, op: 0.42, drift: 0.3 }); }
  // ---- the flasks: the full one corked, the empty one open and filling
  const ff0 = [fm[0] + 150, fm[1] + 6];
  P.ground(C, fm[0] + 70, 260, floorY + 2, 0.5);
  A.flask(C, ff0, fk * 0.96, { liq: BREW.body, level: ff0[1] + 40 * fk, cork: true });
  const fill = fm[1] + 80 * fk;   // the brew has risen to here in the empty flask
  A.flask(C, fm, fk, { liq: BREW.body, level: fill, cork: false });
  // ---- the spoon: a long iron handle from his fist to the bowl, then the bowl tipped toward the flask
  A.tube(C, [hA, [(hA[0] + bowl[0]) / 2, (hA[1] + bowl[1]) / 2 - 6], [bowl[0] - 36, bowl[1] - 10]], 12, 9, { col: '#5a5652', dark: '#16140f', lite: '#b0a89c', spec: '#ffffff', lx: 1 });
  C.raw(`<circle cx="${f(hA[0] - 10)}" cy="${f(hA[1] - 4)}" r="9" fill="#5a5652" stroke="${INK}" stroke-width="3"/>`);
  R.over(['hand_n']);
  // the bowl: an iron spoon's deep oval bowl seen from the side and a little above, tipped forward; the brew in it
  { const bw = 46, bh = 22, tip = 16;
    C.raw(`<g transform="rotate(${tip} ${f(bowl[0])} ${f(bowl[1])})"><path d="M${f(bowl[0] - bw)},${f(bowl[1])}Q${f(bowl[0] - bw * 0.8)},${f(bowl[1] + bh * 1.5)} ${f(bowl[0])},${f(bowl[1] + bh * 1.4)}Q${f(bowl[0] + bw * 0.9)},${f(bowl[1] + bh * 1.4)} ${f(bowl[0] + bw)},${f(bowl[1])}Z" fill="#4a4642" stroke="${INK}" stroke-width="3.4"/>`);
    C.raw(`<path d="M${f(bowl[0] - bw * 0.6)},${f(bowl[1] + bh * 0.9)}Q${f(bowl[0])},${f(bowl[1] + bh * 1.25)} ${f(bowl[0] + bw * 0.6)},${f(bowl[1] + bh * 0.9)}" stroke="#b0a89c" stroke-width="3" fill="none"/>`);
    C.raw(`<ellipse cx="${f(bowl[0])}" cy="${f(bowl[1])}" rx="${bw}" ry="${f(bh * 0.55)}" fill="${BREW.body}" stroke="${INK}" stroke-width="2.6"/><ellipse cx="${f(bowl[0] - 10)}" cy="${f(bowl[1] - 2)}" rx="${f(bw * 0.5)}" ry="${f(bh * 0.2)}" fill="#f0a060"/></g>`); }
  // the pour: from the bowl's low lip (tipped forward) down into the flask's mouth, thin, twisting, a bead below
  { const a = 16 * Math.PI / 180, lip = [bowl[0] + 46 * Math.cos(a) + 2, bowl[1] + 46 * Math.sin(a) + 2];
    A.ribbon(C, [lip, [lip[0] + 8, lip[1] + 10], [(lip[0] + fm[0]) / 2 + 4, (lip[1] + fm[1]) / 2], [fm[0] + 1, fm[1] + 10]], 7, 4, BREW);
    require('fs').appendFileSync(dbg, `spoon lip ${lip.map(Math.round)} mouth ${fm.map(Math.round)}\n`); }
  // drips it shed crossing from the pot, on the hearth
  for (const x of [560, 610]) A.puddle(C, [x, floorY + 2], 10, 3, { body: '#6a2a10', lit: '#c06a3a', glint: '#ffd0a0' });
  return C.svg();
};

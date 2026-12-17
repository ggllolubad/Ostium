// Dram (al_measured_dose). A hero gains 5 Block. Dosed: a Fire Pot into their next hand.
// Chain (redo; close two-shot, cropped at the waist): the bulwark stands at the right behind his raised door, facing
// the foes (the Block), waiting for his dram -> the alchemist, at the left and nearer, holds the little pewter measure up level with his eye, gripped round its stem, checking that the
// amber spirit stands exactly at the brim before he hands it over: exactly a dram.
// Stance SIGHT (unchanged, 1): far fist raised before his face at eye level, elbow low; near arm out of frame.
// Anchors: his eye (rig head frame); the far fist is solved to a point ahead of and below the eye; the measure's stem
// runs through that measured fist (foot below it, bowl above); the bulwark at rest, his door before him.
// Layers: the bulwark and his door (further) -> the alchemist (nearer) -> the
// measure -> the far fist again round its stem -> the spirit at the brim -> the bead under the lip.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), S = require('../surf'), { hy, f, INK, smooth, poly } = K;
module.exports = () => {
  const C = hy.card('al_measured_dose', { land: [640, 250] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null', r = C.r;
  const scale = 1.55, base = { newRest: true, torso: 2, head: 4 }, o00 = { at: [0, 0], scale, hide: ['flask'], hand: 'hand_f' };
  const e0 = A.hero(C, base, o00).eye(), o = Object.assign({}, o00, { at: [300 - e0[0], 236 - e0[1]] });
  const R00 = A.hero(C, base, o), eye = R00.eye();
  const fT = [eye[0] + 150, eye[1] + 96];
  const bf = A.reach(C, base, 'f', fT, Object.assign({ bend: [-150, -20] }, o), { ua: [-180, 180, 4], fa: [-150, 150, 4] });
  const R0 = A.hero(C, bf.pose, o), ff = R0.fist('f');
  const R = R0, ff2 = ff;
  // ---- the bulwark at the right, facing the foes behind his raised door; his near hand reaching back for the dram
  const bo = { cls: 'bulwark', at: [800, 650], scale: 1.25, hide: ['mace'] };
  // (his near arm cannot reach back across to the measure: the rig's reach fails by 140 px, so it rests at his belt)
  const bn = { d: 0 }, B = A.hero(C, {}, bo);
  { const gg = 'dg' + C.id_(); C.def(`<radialGradient id="${gg}" gradientUnits="userSpaceOnUse" cx="${ff2[0] + 40}" cy="${ff2[1] - 40}" r="260"><stop offset="0" stop-color="#ffd9a0" stop-opacity="0.35"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></radialGradient>`);
    C.raw(`<ellipse cx="${ff2[0] + 40}" cy="${ff2[1] - 40}" rx="300" ry="300" fill="url(#${gg})"/>`); }
  B.put();
  require('fs').appendFileSync(dbg, `dram eye ${eye.map(Math.round)} ff ${ff2.map(Math.round)} bf ${bf.d.toFixed(1)} bn ${bn.d.toFixed(1)} bfist ${B.fist('n').map(Math.round)}\n`);
  R.put();
  // ---- the dram measure: a small pewter cup, flared lip, a waist and a round foot, its stem in his fist
  const mBase = [ff2[0] + 2, ff2[1] + 30];   // the foot below the fist, the stem through it, the bowl above
  const mprof = [[0, 18], [8, 20], [14, 10], [24, 9], [30, 16], [70, 26], [76, 30]].map(([h, q]) => [h * 1.3, q * 1.3]);
  const Lm = A.lathe(C, mBase, mprof, { e: 0.2, col: '#62686e', dark: '#16191c', lite: '#b8c0c6', spec: '#ffffff', sp: 40, ks: 1.0, lx: 1, top: 'none' });
  // the scored line round the inside of the lip (the dram mark) shows as a fine ring just under the brim
  C.raw(`<path d="${smooth(Lm.ring(88, -0.95, 0.95, 20), false, 0.6)}" fill="none" stroke="#2a2e34" stroke-width="1.6" opacity="0.8"/>`);
  for (const [h, w2, c2] of [[26, 5, '#2a2e32'], [27, 2, '#d0d6da']]) C.raw(`<path d="${smooth(Lm.ring(h, -0.98, 0.98, 20), false, 0.6)}" fill="none" stroke="${c2}" stroke-width="${w2}"/>`);
  // pewter's soft sheen: a long catch-light down the lit side, a dark reflected band beside it
  C.raw(`<path d="${smooth([Lm.at(46, 0.5), Lm.at(70, 0.62), Lm.at(92, 0.7)], false, 0.6)}" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity="0.75"/><path d="${smooth([Lm.at(48, 0.22), Lm.at(70, 0.3), Lm.at(92, 0.36)], false, 0.6)}" fill="none" stroke="#1e2226" stroke-width="6" stroke-linecap="round" opacity="0.4"/>`);
  R.over(['hand_f']);
  // the spirit filling it to the brim: amber, its surface standing a hair proud of the lip (the meniscus)
  { const t = Lm.top; C.raw(`<ellipse cx="${f(t.c[0])}" cy="${f(t.c[1])}" rx="${f(t.rx)}" ry="${f(t.ry)}" fill="#a8641c" stroke="${INK}" stroke-width="2.6"/>`);
    C.raw(`<path d="M${f(t.c[0] - t.rx + 2)},${f(t.c[1])}Q${f(t.c[0])},${f(t.c[1] - t.ry - 7)} ${f(t.c[0] + t.rx - 2)},${f(t.c[1])}" fill="#d08a30" stroke="#6a3a0c" stroke-width="1.6"/>`);
    C.raw(`<path d="M${f(t.c[0] - t.rx * 0.5)},${f(t.c[1] - 3)}q${f(t.rx * 0.3)},-4 ${f(t.rx * 0.6)},-2" stroke="#ffe0a0" stroke-width="2.4" fill="none" stroke-linecap="round"/>`);
    // the rim's lit lip over it
    C.raw(`<path d="M${f(t.c[0] - t.rx)},${f(t.c[1])}A${f(t.rx)},${f(t.ry)} 0 0 0 ${f(t.c[0] + t.rx)},${f(t.c[1])}" fill="none" stroke="#e8ecf0" stroke-width="3"/>`); }
  // a bead of it swelling over the lip on the lit side and clinging under it
  { const q = Lm.at(96, 0.62); A.bead(C, [q[0] + 4, q[1] + 10], 5, [0.2, 1], { body: '#c07a28', core: '#ffe0a0', shade: '#5a3008' }); }
  // the measure's glow on his face (the spirit catches the light)
  { const t = Lm.top; C.glow(t.c[0], t.c[1] - 10, 120, '#ffb860', 0.35); }
  return C.svg();
};

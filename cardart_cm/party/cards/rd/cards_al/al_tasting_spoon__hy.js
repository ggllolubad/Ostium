'use strict';
// Tasting Spoon. Chain (close, from the chest up): the alchemist has dipped a long horn spoon in a used flask -> he
// brings it to his mouth held LEVEL in his near fist, forearm across his chest, the long handle running from the bowl
// at his lips through his fist and out past it; the bowl is seen from a little above, a shallow oval with the last
// dark dregs lying in it -> he tastes, and grimaces: brows knotted down, eye screwed narrow, his mouth dropped open
// and sour with the tongue pushed out over the bowl's tip (Draw 2 more cards next round; Dosed: 1 more). His far
// fist holds the used flask low at his belly, uncorked, its dregs low in it.
// Anchors: the mouth is the rig's own head point (parts_al hero().mouth); the near fist is solved onto a point level
// with the mouth and in front of it; the spoon is placed FROM that fist: its handle runs from the fist's centre back to
// the lips, the bowl's tip under the tongue's tip; the far fist is solved onto a point low in front of the belly
// and the flask hangs from it by its neck. The grimace marks are set from the rig's own eye, nose and mouth points.
// Layers: the alchemist -> the grimace marks on his face -> the flask -> far fist over its neck -> the spoon (handle,
// bowl, the dregs in it) -> near fist over the handle.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, INK, smooth } = K;
module.exports = () => {
  const C = hy.card('al_tasting_spoon', { land: [640, 220] });
  P.inkDefs(C);
  const dbg = process.env.AL_DBG || '/dev/null';
  const scale = 1.65, at = [470, 640], base = { torso: -4, head: 4 }, o = { at, scale, hide: ['flask'], hand: 'hand_n' };
  const R0 = A.hero(C, base, o), mouth = R0.mouth(), hip = R0.J('pelvis');
  // the far fist low at his belly with the flask; the near fist level in front of the mouth with the spoon
  const bf = A.reach(C, base, 'f', [hip[0] + 90, hip[1] - 120], o, { ua: [-120, 180, 4], fa: [-150, 60, 4] });
  // elbow kept down at his side (the upper arm hanging), so the forearm rises to the mouth: not an arm held out
  const hang = R2 => { const sh = R2.J('upperarm_n'), e = R2.J('forearm_n'); return Math.abs(Math.atan2(e[0] - sh[0], e[1] - sh[1]) * 180 / Math.PI - 20) * 0.9; };
  const bn = A.reach(C, bf.pose, 'n', [mouth[0] + 156, mouth[1] + 18], Object.assign({ bend: [-170, 0] }, o), { ua: [-180, 60, 4], fa: [-170, 40, 4], score: R2 => hang(R2) * 0.5 });
  const R = A.hero(C, bn.pose, o), ff = R.fist('f'), nf = R.fist('n'), m2 = R.mouth(), eye = R.eye(), nose = R.nose();
  R.put();
  // the grimace, on the rig's own face (head-frame points, so they turn with the head): the brow knotted down toward
  // the nose with a furrow above it, the eye screwed narrow under a heavy lid, the fold from nose to mouth deepened,
  // and the mouth dropped open
  { const H = q => R.P('head', q), D = pp => A.DL(pp.map(H), false), sk = '#2a160c';
    C.raw(`<path d="${smooth([[304, 203], [318, 201], [331, 207], [340, 215]].map(H), false, 0.6)}" fill="none" stroke="${sk}" stroke-width="10" stroke-linecap="round"/>`);
    C.raw(`<path d="${D([[334, 196], [338, 206]])}${D([[340, 199], [343, 208]])}" stroke="${sk}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.8"/>`);
    C.raw(`<path d="${smooth([[314, 216], [324, 213], [334, 218]].map(H), false, 0.6)}" fill="none" stroke="${sk}" stroke-width="5.5" stroke-linecap="round"/><path d="${smooth([[316, 223], [325, 224], [333, 221]].map(H), false, 0.6)}" fill="none" stroke="${sk}" stroke-width="2" stroke-linecap="round" opacity="0.8"/>`);
    C.raw(`<path d="${smooth([[351, 232], [344, 240], [337, 247]].map(H), false, 0.6)}" fill="none" stroke="${sk}" stroke-width="2.6" stroke-linecap="round" opacity="0.85"/>`);
    // the mouth: dropped open in a sour, down-turned shape under the moustache, the tongue pushed out over the lower
    // lip (the taste being got rid of)
    const M0 = [[331, 252], [337, 246], [346, 244], [355, 246], [358, 252], [352, 257], [342, 258], [334, 256]].map(H);
    C.raw(`<path d="${smooth(M0, true, 0.5)}" fill="#2a0c08" stroke="#140604" stroke-width="2.2"/>`);
    const TG = [[338, 254], [344, 252], [352, 253], [357, 258], [356, 266], [350, 270], [343, 267], [339, 260]].map(H);
    C.raw(`<path d="${smooth(TG, true, 0.6)}" fill="#c0545a" stroke="#3a0c0c" stroke-width="2"/><path d="${D([[347, 255], [348, 264]])}" stroke="#7a2228" stroke-width="1.6" fill="none"/><path d="${smooth([[341, 257], [343, 261]].map(H), false)}" stroke="#f0a0a0" stroke-width="1.6" fill="none" stroke-linecap="round"/>`);
    C.raw(`<path d="${smooth([[328, 249], [331, 253], [328, 258]].map(H), false, 0.6)}" fill="none" stroke="#1a0c06" stroke-width="2.6" stroke-linecap="round"/>`); }
  // the used flask hanging from the far fist by its neck, low at his belly: uncorked, its dregs low in it
  { const k = 0.82, fm = [ff[0] + 2, ff[1] + 2];
    A.flask(C, fm, k, { liq: '#5a2a10', level: fm[1] + 92 * k, cork: false, tint: '#dce8e2' });
    R.over(['hand_f']); }
  // the spoon, held LEVEL: horn, its handle from the fist back to the lips and out past the fist; the bowl seen from a
  // little above, a shallow oval, its tip under the tongue, the dark dregs pooled toward the tip
  const HORN = { lx: 1, col: '#a8743a', dark: '#3a1e08', lite: '#f2cc94', spec: '#fff4dc' };
  const lipP = R.P('head', [357, 268]), du = [lipP[0] - nf[0], lipP[1] - nf[1]], dl = Math.hypot(du[0], du[1]), u = [du[0] / dl, du[1] / dl], n = [-u[1], u[0]];
  const Lb = 46, Wb = 36, bowlC = [lipP[0] - u[0] * Lb * 0.92, lipP[1] - u[1] * Lb * 0.92 - 2], hEnd = [nf[0] - u[0] * 62, nf[1] - u[1] * 62], hTop = [bowlC[0] - u[0] * Lb * 0.86, bowlC[1] - u[1] * Lb * 0.86];
  A.tube(C, [hEnd, A.lerp2(hEnd, hTop, 0.5), hTop], 15, 9, HORN);
  C.raw(`<circle cx="${f(hEnd[0] - u[0] * 3)}" cy="${f(hEnd[1] - u[1] * 3)}" r="7.5" fill="#8a5a2a" stroke="${INK}" stroke-width="2"/><circle cx="${f(hEnd[0] - u[0] * 3 + 2)}" cy="${f(hEnd[1] - u[1] * 3 - 3)}" r="2.2" fill="#f2cc94"/>`);
  { // the bowl in the spoon's own frame (x toward the lips along u, y across along n, squashed: seen from a little
    // above): an egg, round at its tip, narrowing into the neck; the hollow shaded toward its far wall; the dregs a pool
    // hugging the tip (the spoon is level, the last of them run to the front); a glint on them
    const sq = 0.5, egg = (k, dx = 0, dy = 0, kx = 1) => Array.from({ length: 28 }, (_, i) => { const t = i / 28 * Math.PI * 2, x = Math.cos(t), y = Math.sin(t) * (0.72 + 0.28 * x);
      return [bowlC[0] + u[0] * (x * Lb * k * kx + dx) + n[0] * (y * Wb * k * sq + dy), bowlC[1] + u[1] * (x * Lb * k * kx + dx) + n[1] * (y * Wb * k * sq + dy)]; });
    const cid = 'sb' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${smooth(egg(0.86, 1, 0.6), true, 0.9)}"/></clipPath>`);
    C.raw(`<path d="${smooth(egg(1, 0, 4), true, 0.9)}" fill="#4a2a0e" stroke="${INK}" stroke-width="2.4"/><path d="${smooth(egg(1), true, 0.9)}" fill="#e0b070" stroke="${INK}" stroke-width="2.4"/>`);
    C.raw(`<path d="${smooth(egg(0.86, 1, 0.6), true, 0.9)}" fill="#b07a3c"/><g clip-path="url(#${cid})"><path d="${smooth(egg(0.9, -2, -5), true, 0.9)}" fill="#6a3e16" opacity="0.8" filter="${A.blurF(C, 3)}"/>`);
    C.raw(`<path d="${smooth(egg(0.62, Lb * 0.5, 1.5, 0.75), true, 0.9)}" fill="#2a1004"/><path d="${smooth(egg(0.62, Lb * 0.5, 1.5, 0.75).slice(9, 19), false, 0.9)}" stroke="#a86a30" stroke-width="1.4" fill="none" opacity="0.8"/></g>`);
    const gl = egg(0.14, Lb * 0.5, -1.5); C.raw(`<path d="${smooth(gl, true, 0.9)}" fill="#ffe8c0" opacity="0.9"/>`);
    const rimHi = egg(0.97).slice(15, 25); C.raw(`<path d="${A.DL(rimHi, false)}" stroke="#fff0cc" stroke-width="2" fill="none" opacity="0.9"/>`); }
  R.over(['hand_n']);
  require('fs').appendFileSync(dbg, `spoon bf ${bf.d.toFixed(1)} bn ${bn.d.toFixed(1)} ff ${ff.map(Math.round)} nf ${nf.map(Math.round)} mouth ${m2.map(Math.round)} eye ${eye.map(Math.round)} nose ${nose.map(Math.round)} head ${R.bbox('head').map(Math.round)}\n`);
  return C.svg();
};

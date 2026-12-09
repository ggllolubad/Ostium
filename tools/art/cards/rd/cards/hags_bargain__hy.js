'use strict';
// The Hag's Bargain (hybrid, legendary): the pactbound holds up a hag-stone, a stone with a hole worn through it, and
// presses her cut palm to it; every foe in the line flinches as if the blood were theirs. The blood runs from the palm
// down the stone; the foes' flinch is all the same moment.
const hy = require('../hy');
const S = require('../scene2');
const { smooth, f } = require('../kit');
module.exports = () => {
  const C = hy.card('hags_bargain', { land: [440, 170] });
  const RIG = 'hexweaver_pactbound', O = { at: [250, 430], scale: 0.9, hide: ['dagger', 'knife', 'pin'] };
  const ST = [440, 190];   // the stone, held up before her
  let pose = { torso: -6, head: -16, thigh_n: -20, shin_n: 14, thigh_f: 18, shin_f: 2 };
  pose = S.ik(C, RIG, pose, O, 'f', [ST[0] - 20, ST[1] + 60]);
  pose = S.ik(C, RIG, pose, O, 'n', [ST[0] - 34, ST[1] + 4]);
  const R = hy.heroProbe(C, RIG, pose, O);
  const F = S.foes(C, [{ pose: 'recoil', x: 640, h: 420 }, { pose: 'recoil', x: 800, h: 440 }, { pose: 'recoil', x: 960, h: 420 }]);
  for (const q of F) { const h = q.head; C.raw(`<path d="M${h[0] - 50},${h[1] - 30}q-10,30 0,60 M${h[0] - 62},${h[1] - 20}q-8,20 0,40" stroke="${C.pal[3]}" stroke-width="3" fill="none" opacity="0.8"/>`); }
  R.draw();
  // the hag-stone: a grey river stone with its hole, blood run down from where her palm presses
  C.raw('<g filter="url(#fig)">');
  C.cel(smooth([[ST[0] - 50, ST[1]], [ST[0] - 36, ST[1] - 46], [ST[0] + 10, ST[1] - 60], [ST[0] + 52, ST[1] - 30], [ST[0] + 56, ST[1] + 22], [ST[0] + 20, ST[1] + 56], [ST[0] - 30, ST[1] + 50]], true, 0.75), '#7a7a74', { w: 4.5, rough: false, light: smooth([[ST[0] - 30, ST[1] - 30], [ST[0] + 6, ST[1] - 48], [ST[0] + 20, ST[1] - 40], [ST[0] - 10, ST[1] - 24]], true, 0.6), li: 'rgba(255,255,255,0.4)' });
  C.raw(`<ellipse cx="${ST[0] + 10}" cy="${ST[1] - 4}" rx="16" ry="12" fill="#0a0810" stroke="#16120e" stroke-width="3"/>`);
  C.raw('</g>');
  for (const [dx, dy, l, b] of [[-34, 10, 56, 6], [-16, 24, 84, -8], [6, 30, 34, 5]]) { const x = ST[0] + dx, y = ST[1] + dy; C.raw(`<path d="M${x},${y}c${b},${l * 0.35} ${-b},${l * 0.65} ${b * 0.5},${l}" stroke="#140604" stroke-width="6.5" fill="none" stroke-linecap="round"/><path d="M${x},${y}c${b},${l * 0.35} ${-b},${l * 0.65} ${b * 0.5},${l}" stroke="#a8160e" stroke-width="3.2" fill="none" stroke-linecap="round"/><circle cx="${x + b * 0.5}" cy="${y + l + 3}" r="4.5" fill="#a8160e" stroke="#140604" stroke-width="2"/>`); }
  // the bargain struck: a faint dark ripple out from the stone toward the line
  for (const r of [120, 220, 330]) C.raw(`<path d="M${ST[0] + r * 0.9},${ST[1] - r * 0.5}A${r},${r} 0 0,1 ${ST[0] + r * 0.9},${ST[1] + r * 0.6}" stroke="${C.pal[3]}" stroke-width="3" fill="none" opacity="${0.7 - r / 600}"/>`);
  return C.svg();
};

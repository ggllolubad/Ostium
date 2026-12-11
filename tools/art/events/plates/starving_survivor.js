'use strict';
// A Survivor (anywhere): "A starving man in a dry alcove begs for food. His eyes keep going to your throats."
// He sits in an arched recess cut in the wall, all bone under rags, one thin hand out, palm up, toward us; the other
// is behind his back on a sharpened bone. His face is lost in the hood, turned up at us. Gnawed bones in the straw and
// an empty bowl say how long he has been hungry and what he has been eating.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props'), F = require('../figure');
module.exports = () => {
  const C = plate('starving_survivor', { room: 'ossuary', crop: { cx: 0.3, zoom: 1.4, cy: 0.45, dim: 0.45 }, light: '#d8c8a0' });
  T.blockWall(C, -10, -10, 1210, 1090, { col: '#2a2622', course: 96 });
  // the alcove, set left of centre and seen a little from the side: its far jamb in light, the recess deep
  C.raw(`<path d="M90,930L90,400Q90,150 420,140Q760,150 760,400L760,930Z" fill="#0c0908" stroke="${INK}" stroke-width="10"/>`);
  C.raw(`<path d="M760,930L760,400Q760,150 420,140L452,170Q730,186 730,410L730,930Z" fill="#4a4034" stroke="${INK}" stroke-width="5"/>`);
  C.raw(`<path d="M108,930L108,404Q108,170 420,160" fill="none" stroke="#3a3228" stroke-width="10"/>`);
  // the floor: straw in the recess, flags outside it
  C.raw(`<path d="M-10,930L1210,930L1210,1090L-10,1090Z" fill="#1c1814" stroke="${INK}" stroke-width="4"/>`);
  for (let i = 0; i < 6; i++) C.raw(`<path d="M${-10 + i * 230},930L${-60 + i * 260},1090" stroke="#0c0a08" stroke-width="4" opacity="0.7"/>`);
  C.raw(`<path d="M100,936Q300,900 740,930L760,980Q400,996 80,984Z" fill="#5a4a2c" stroke="${INK}" stroke-width="4"/>`);
  for (let i = 0; i < 60; i++) C.raw(`<path d="M${f(100 + C.r() * 660)},${f(930 + C.r() * 50)}l${f((C.r() - 0.5) * 60)},${f(-4 - C.r() * 12)}" stroke="${C.r() < 0.5 ? '#b09a5e' : '#7a6838'}" stroke-width="2.6"/>`);
  // our light from the front left, his alcove dark behind him
  C.lightPool(620, 760, 520, '#d8c090', 0.35);
  // gnawed bones in the straw: long bones split for the marrow
  const bone = (a, b, w = 14) => { C.raw(`<path d="M${a[0]},${a[1]}L${b[0]},${b[1]}" stroke="${INK}" stroke-width="${w + 8}" stroke-linecap="round"/><path d="M${a[0]},${a[1]}L${b[0]},${b[1]}" stroke="#cfc4a6" stroke-width="${w}" stroke-linecap="round"/>`);
    for (const p of [a, b]) C.raw(`<circle cx="${p[0]}" cy="${p[1]}" r="${w * 0.9}" fill="#cfc4a6" stroke="${INK}" stroke-width="4"/>`); };
  bone([150, 960], [270, 940]); bone([560, 975], [690, 950], 12); bone([210, 985], [250, 945], 10);
  // the man: sitting against the recess's back wall, knees up, gaunt, the near arm out toward us
  const J = F.pose('slump', [230, 950], 800, { mod: { kn: [-170, -200], ft: [-260, -40], head: [50, -30], el1: [120, 90], ha1: [330, -30], el0: [-90, -10], ha0: [-170, 30] } });
  F.fig(C, J, { top: '#5a4c3a', robe: { hem: 0.45, ragged: 30 }, cloak: { col: '#4a3e30', len: 0.9, ragged: 30 }, gaunt: 0.85, hands: ['grip', 'beg'], skin: '#b8a68c', bareFeet: true });
  // the sharpened bone in the hand he keeps behind him, its point catching the light
  C.raw(`<path d="M${f(J.ha[0][0] - 20)},${f(J.ha[0][1] + 10)}L${f(J.ha[0][0] - 120)},${f(J.ha[0][1] + 60)}" stroke="${INK}" stroke-width="18" stroke-linecap="round"/><path d="M${f(J.ha[0][0] - 20)},${f(J.ha[0][1] + 10)}L${f(J.ha[0][0] - 120)},${f(J.ha[0][1] + 60)}" stroke="#ddd2b4" stroke-width="9" stroke-linecap="round"/>`);
  // the empty bowl he has set out, licked clean
  T.bowl(C, [860, 960], 86, 50, { col: '#5a4a3a', inner: '#2a2018' });
  C.shadowAt(860, 1000, 120, 16, 0.6);
  C.safe('hand', J.ha[1][0], J.ha[1][1]); C.safe('head', J.head[0], J.head[1]);
  return C.svg();
};

'use strict';
// A Survivor (anywhere): a starving man huddled in a dry alcove, all bones under his rags, one thin hand held out to beg;
// his face lost in the shadow of his hood, turned up toward you.
const { plate, smooth, poly, f, INK } = require('../plate');
const T = require('../props');
module.exports = () => {
  const C = plate('starving_survivor', { room: 'ossuary', crop: { cx: 0.3, zoom: 1.4, cy: 0.45, dim: 0.5 }, light: '#c8c0a8' });
  T.blockWall(C, -10, -10, 1210, 1090, { col: '#2a2622', course: 96 });
  // the alcove: an arched recess cut into the wall, dry, a little straw in it
  C.raw(`<path d="M260,980L260,420Q260,170 560,160Q860,170 860,420L860,980Z" fill="#100c0a" stroke="${INK}" stroke-width="10"/><path d="M280,980L280,424Q280,196 560,186Q840,196 840,424L840,980" fill="none" stroke="#4a4036" stroke-width="12"/>`);
  C.raw(`<path d="M290,980L830,980L830,940L290,940Z" fill="#4a3e28"/>`);
  for (let i = 0; i < 30; i++) C.raw(`<path d="M${f(300 + C.r() * 520)},${f(940 + C.r() * 40)}l${f((C.r() - 0.5) * 50)},${f(-4 - C.r() * 10)}" stroke="#a8925a" stroke-width="2.5"/>`);
  C.raw(`<path d="M-10,980L1210,980L1210,1090L-10,1090Z" fill="#1a1612" stroke="${INK}" stroke-width="4"/>`);
  C.lightPool(560, 700, 360, '#c8b890', 0.3);
  // the man: knees drawn up, rags hanging off sharp shoulders, the hood lifted toward us with the face in its dark
  C.cel(smooth([[380, 960], [360, 800], [400, 640], [480, 560], [640, 560], [720, 640], [750, 800], [740, 960]], true, 0.6), '#4a4236', { w: 6, shadow: T.shR([580, 560]), rim: [-4, -4], rimW: 7 });
  for (let i = 0; i < 6; i++) C.raw(`<path d="M${400 + i * 60},${940}l${(i % 2 ? 10 : -10)},${30 + (i % 3) * 10}l${(i % 2 ? 10 : -6)},-${20 + (i % 3) * 6}" stroke="${INK}" stroke-width="4" fill="#4a4236"/>`);
  C.cel(smooth([[440, 760], [520, 690], [600, 700], [610, 780], [540, 820], [450, 820]], true, 0.6), '#3a342a', { w: 5 });
  T.hood(C, [560, 500], 130, { col: '#4a4236', turn: 0, tilt: 0 });
  C.raw(`<ellipse cx="560" cy="512" rx="36" ry="44" fill="#080606"/><path d="M536,548q24,10 48,0" stroke="#2a2420" stroke-width="3" fill="none"/>`);
  // the hand held out, palm up, all knuckle and tendon
  T.arm(C, [640, 640], [820, 700], { el: [760, 740], w: 26, col: '#4a4236', skin: '#a8987e' });
  C.raw(`<path d="M790,690l20,-6M796,704l22,-4" stroke="#6a5a48" stroke-width="2"/>`);
  C.safe('hand', 820, 700);
  return C.svg();
};

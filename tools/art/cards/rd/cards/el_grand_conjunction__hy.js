'use strict';
// Grand Conjunction (hybrid, legendary): six inks wheel in the air above the foes like planets in an orrery; where two
// cross, the whole sky flashes white and every foe flinches. The flash is the brightest point; the foes are lit from
// above. Attuned: the field takes the hero's course; the six inks are always all six.
const hy = require('../hy');
const S = require('../scene2');
const E = require('../elem');
const { f } = require('../kit');
module.exports = course => {
  const C = hy.card('el_grand_conjunction', { land: [600, 150], course });
  const O = [600, 176], orbits = [[380, 70, -8], [290, 52, 10], [200, 36, -4]];
  const F = S.foes(C, [{ pose: 'cower', x: 380, h: 400 }, { pose: 'recoil', x: 560, h: 420 }, { pose: 'recoil', x: 740, h: 410 }, { pose: 'cower', x: 910, h: 390 }]);
  for (const q of F) C.raw(`<path d="M${q.top[0] - 40},${q.top[1] + 14}Q${q.top[0]},${q.top[1] - 16} ${q.top[0] + 40},${q.top[1] + 14}" stroke="#ffffff" stroke-width="5" fill="none" opacity="0.7"/>`);
  // the orbits, fine ink rings tilted about one centre
  for (const [a, b, r] of orbits) C.raw(`<ellipse cx="${O[0]}" cy="${O[1]}" rx="${a}" ry="${b}" transform="rotate(${r} ${O[0]} ${O[1]})" fill="none" stroke="#120c08" stroke-width="5"/><ellipse cx="${O[0]}" cy="${O[1]}" rx="${a}" ry="${b}" transform="rotate(${r} ${O[0]} ${O[1]})" fill="none" stroke="${C.pal[3]}" stroke-width="2" opacity="0.8"/>`);
  const on = ([a, b, r], t) => { const x = Math.cos(t) * a, y = Math.sin(t) * b, rr = r * Math.PI / 180; return [O[0] + x * Math.cos(rr) - y * Math.sin(rr), O[1] + x * Math.sin(rr) + y * Math.cos(rr)]; };
  // the six inks on their rings; two of them meet at the front of the middle ring
  const flash = on(orbits[1], 1.9);
  const orbs = [['fire', orbits[0], 0.3], ['frost', orbits[0], 3.6], ['lightning', orbits[1], 1.9], ['toxin', orbits[2], 0.9], ['void', orbits[2], 4.1], ['water', orbits[1], 1.9]];
  for (const [el, orb, t] of orbs) { const c = E.col(el), p = on(orb, t), q = el === 'water' ? [p[0] + 24, p[1] - 10] : el === 'lightning' ? [p[0] - 24, p[1] + 8] : p;
    C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="32" fill="${c.outer}" stroke="${c.ink}" stroke-width="4.5"/><circle cx="${f(q[0] - 8)}" cy="${f(q[1] - 8)}" r="13" fill="${c.mid}"/><circle cx="${f(q[0] - 10)}" cy="${f(q[1] - 10)}" r="4" fill="${c.hot}"/>`);
    C.raw(`<path d="M${f(q[0])},${f(q[1])}m-26,0a26,26 0 0,1 26,-26" stroke="${c.core}" stroke-width="3" fill="none" opacity="0.6"/>`); }
  // the flash where they meet: white over everything
  S.glow(C, flash, 170, '#ffffff', 0.5);
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r0 = 40, r1 = i % 2 ? 150 : 100; C.line(`M${f(flash[0] + Math.cos(a) * r0)},${f(flash[1] + Math.sin(a) * r0)}L${f(flash[0] + Math.cos(a) * r1)},${f(flash[1] + Math.sin(a) * r1)}`, { w: i % 2 ? 4 : 2.5, col: '#ffffff', op: 0.9 }); }
  C.raw(`<circle cx="${f(flash[0])}" cy="${f(flash[1])}" r="30" fill="#ffffff"/>`);
  return C.svg();
};
module.exports.courses = true;

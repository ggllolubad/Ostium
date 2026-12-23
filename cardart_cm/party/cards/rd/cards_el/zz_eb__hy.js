'use strict';
const P = require('../parts_el8'), { hy, smooth, M, E4, E5, E6, V3, PV, CC } = P;
module.exports = (course = 'fire') => { const C = hy.card('el_spark', { land: [560, 300], course }); C.raw('<rect x="-10" y="-10" width="1140" height="640" fill="#2a2018"/>');
  P.pour8(C, course, [[120, 60], [116, 200], [100, 420]], [[330, 60], [340, 200], [370, 430]], {});
  P.pour8(C, course, [[500, 150], [600, 130], [660, 220], [670, 360]], [[500, 90], [660, 60], [760, 180], [790, 380]], { k: 0.8 });
  P.pour8(C, course, [[940, 60], [930, 200], [900, 520]], [[970, 60], [980, 200], [1030, 520]], { k: 0.7 });
  return C.svg(); };
module.exports.courses = true;

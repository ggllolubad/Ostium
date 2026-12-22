'use strict';
const K = require('../r2kit'), { hy } = K, L = q => require('../parts_' + q);
const P = { hedgeGap: 'x1', autumnField: 'hx3', smithyYard: 'al2', gateHall: 'bw3', gateRoom: 'pv3', millFord: 'x2', belfry: 'x1', snowGate: 'x2', stableYard: 'du2', burningField: 'bw4', curfewStreet: 'hx3', marketStreet: 'hx3', wheelYard: 'bw4', farmYard: 'hx3', threshBarn: 'x1', bridgehead: 'pv3', waterStairs: 'du3', lists: 'du3', cloisterWalk: 'or3', gorgeDay: 'x2', rainBreach: 'bw3', steepLane: 'x2', postRoad: 'x2', siegeField: 'bw3', courtSteps: 'x2', slaughterhouse: 'du2', granary: 'du4', orchard: 've3', riverFord: 'pv3', cornNoon: 'or3' };
module.exports = () => { const n = process.env.PL, C = hy.card('bm_thrust', { land: [600, 260] }); L(P[n])[n](C, n === 'curfewStreet' ? () => false : {}); C.raw(`<text x="20" y="60" font-size="60" fill="#fff" stroke="#000" stroke-width="2">${n}</text>`); return C.svg(); };
module.exports.P = P;

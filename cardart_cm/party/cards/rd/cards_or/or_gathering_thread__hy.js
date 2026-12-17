'use strict';
// Spindle. Chain: the Fatebinder spins: a distaff dressed with raw red wool is tucked under her near arm, rising past her
// face -> her far fist, raised to the foot of the wool, draws the fibre out -> the new thread runs down through her near
// fist at the waist -> to a drop spindle twirling low by her knee, its cop of red yarn growing on the whorl (Prime, more
// for each hero who acted before: the yarn gathers).
// Anchor: the rig. Her near fist (O.reach) at the waist; the distaff's foot sits in her belt under the near forearm
// and its head leans out ahead of her face; the far fist is solved (O.reach) to the wool's measured
// foot (distaff().draft). The spindle hangs plumb a thread's length below the near fist (its hook straight under the
// fist's centre).
// Layers: sky -> floor shadow -> the Fatebinder (robe front hidden: the raised far arm) -> the distaff and its wool -> the drafted fibre from the wool's foot to the far fist -> her far fist
// again -> the thread from the far fist to the near fist -> her near forearm and fist again -> the thread from the near
// fist to the spindle's hook -> the spindle -> the spin's wake round the whorl.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), O = require('../parts_or'), CK = require('../../card_kit'), { hy, f, smooth } = K;
module.exports = () => {
  const id = 'or_gathering_thread';
  const C = hy.card(id, { land: [600, 180] }); P.inkDefs(C);
  const sc = 1.36, o = { cls: 'oracle_fatebinder', at: [350, 420], scale: sc, hide: ['hourglass', 'quill', 'robe_front'], hand: 'hand_n' };
  const base = { torso: 4, head: 20, hand_n: 0, hand_f: 0, upperarm_f: -40, forearm_f: -60 };
  // the near fist forward at the waist
  const tN = [538, 332], bn = O.reach(C, base, 'n', tN, o, { ua: [-60, 70], fa: [-20, 100] });
  const R0 = O.hero(C, bn.pose, o), arm = R0.bbox('upperarm_n');
  // the distaff: its foot thrust into her rope belt at the front, under her near forearm; it leans out away from her so
  // the wool rides ahead of her face
  const foot = [448, 398], head = [724, 30];
  // measure the wool first (drawn later) to aim the far fist at its foot
  const Cm = hy.card(id, { land: [600, 180] }), Dm = O.distaff(Cm, foot, head);
  const tF = [Dm.draft[0] - 4, Dm.draft[1] + 24], bf = O.reach(C, bn.pose, 'f', tF, o, { ua: [-170, 20], fa: [-150, 20] });
  const R = O.hero(C, bf.pose, o), fN = R.fist('n'), fF = R.fist('f');
  P.ground(C, 380, 150, 612, 0.5);
  R.put();
  const Dd = O.distaff(C, foot, head);
  // fibre drafted from the wool's foot: a fan of fibre narrowing into the far fist
  for (let k = 0; k < 7; k++) { const s = (k / 6 - 0.5) * 30, p0 = Dd.pt(0.57, s); O.thread(C, [p0, O.lerp(p0, fF, 0.55), fF], 1.4 + (k % 3) * 0.4); }
  R.over(['hand_f'], true);
  // the thread from the far fist to the near fist, and on down to the spindle
  O.thread(C, [[fF[0] + 2, fF[1] + 10], O.lerp(fF, fN, 0.5), [fN[0] + 1, fN[1] - 8]], 3);
  R.over(['forearm_n', 'hand_n'], true);
  const top = [fN[0] + 1, fN[1] + 42];
  O.thread(C, [[fN[0] + 1, fN[1] + 10], O.lerp([fN[0] + 1, fN[1] + 10], top, 0.5), top], 3);
  let SP; O.litG(C, () => { SP = O.spindle(C, top, 214, { wr: 50, wAt: 0.76, copH: 0.44, copW: 0.5 }); });
  // the spin: a wake running round the whorl's rim, and a fainter one round the cop
  { const w = SP.whorl, trk = []; for (let k = 0; k <= 12; k++) { const a = (15 + k * 12) * Math.PI / 180; trk.push([w.c[0] + Math.cos(a) * (w.rx + 10), w.c[1] + w.t * 0.5 + Math.sin(a) * (w.ry + 8)]); } O.wake(C, trk, 16, '#efe2d4', { lines: 3, op: 0.7, lite: '#fffaf4' }); }
  { const w = SP.whorl, ch = SP.copTop; for (const [y, r, op] of [[w.c[1] - (w.c[1] - ch[1]) * 0.35, 40, 0.45], [w.c[1] - (w.c[1] - ch[1]) * 0.6, 30, 0.35]]) for (const sd of [-1, 1]) {
    const pp = []; for (let k = 0; k <= 6; k++) { const a = (sd > 0 ? -30 : 150) + k * 10; pp.push([w.c[0] + Math.cos(a * Math.PI / 180) * r * 1.1, y + Math.sin(a * Math.PI / 180) * r * 0.34]); }
    C.raw(`<path d="${O.D(pp)}" fill="none" stroke="#f4e6dc" stroke-width="2.2" stroke-linecap="round" opacity="${op}"/>`); } }
  if (process.env.OR_DBG) require('fs').writeFileSync('/tmp/claude-0/-home-claude/468462dd-895a-51d0-ac72-374b4b2146de/scratchpad/orx/dbg_gt.txt', JSON.stringify({ fN, fF, tN, tF, dN: bn.d, dF: bf.d, foot, arm, draft: Dd.draft, sp: SP }));
  C._R = R; return C.svg();
};

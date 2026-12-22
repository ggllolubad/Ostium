'use strict';
// Midnight Oil (file id or_borrowed_time; redrawn with the Chronomancer's present figure, 2026-12-22). A bare stone study, the wall clock at twelve and the moon in the window. She is still at her desk, her head propped on her far fist, and
// writes on in the open book -> by an oil lamp that has burnt almost dry, the dark line of where its oil stood at dusk high on the glass, its flame small and smoking.
// Anchor: her chin on her fist, the elbow on the desk. Layers: wall, window, clock -> lamp glow -> her -> desk -> book -> arms -> lamp -> quill, fist.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), X = require('../parts_ex'), PV = require('../parts_pv'), O = require('../parts_or2'), X1 = require('../parts_x1'), Z = require('../parts_pv3'), T = require('../parts_tu'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('or_borrowed_time', { land: [800, 260] }), lit = '#ffd08a', L = [800, 270]; P.inkDefs(C);
  T.nightStudy(C, { L });
  const g = [506, 436], chin = [392, 366], o = { at: [240, 596], scale: 1.36 }, R = O.orac(C, 'oracle_chronomancer', { torso: 13, head: 16 }, o, { n: g, f: chin, off: [54, 6] });
  PV.log('or_borrowed_time', 'head ' + R.bbox('head').map(Math.round) + ' elbow n ' + R.J('forearm_n').map(Math.round) + ' f ' + R.F.J('forearm_n').map(Math.round));
  K.lit(C, () => R.draw({ far: false, near: false }), { dx: 5, dy: 3, rim: lit });
  const wd = { col: '#7a5434', dark: '#20120a', lite: '#ffcf90', w: 5, r: 8 }, yF = 456, yN = 574; X1.body(C, `M150,${yF}H1140V${yN}H110Z`, wd); X1.body(C, `M110,${yN}H1140V640H110Z`, { ...wd, col: '#5a3c26' }); for (let i = 0; i < 6; i++) X1.line(C, [[170 + i * 9, yF + 12 + i * 19], [640, yF + 14 + i * 19], [1130, yF + 12 + i * 19]], 2, '#2c180c', 0.5); X1.line(C, [[112, yN + 2], [1130, yN + 2]], 4, '#ffd8a0', 0.7); for (const x of [420, 800]) X1.line(C, [[x, yN + 6], [x, 640]], 4, '#1a0e06', 0.8);
  C.raw(`<ellipse cx="800" cy="490" rx="260" ry="32" fill="#ffc070" opacity="0.4" filter="url(#soft2)"/>`);
  const B = Z.book3(C, [486, 502], [104, 6], [16, -42], [0, -13], { bow: 0.8, cover: '#4a2c20' }); for (const sd of [-1, 1]) Z.script(C, (u, v) => sd < 0 ? B(-1, 1 - u, v) : B(1, u, v), { rows: sd < 0 ? 6 : 3, seed: 5 + sd, u0: 0.12, u1: 0.9, v0: 0.12, v1: sd < 0 ? 0.9 : 0.5, h: 0.05, step: 0.022, w: 1.6, col: '#2c1a10' });
  K.lit(C, () => { R.topF(); }, { dx: 5, dy: 3, rim: lit }); K.lit(C, () => R.top(['head']), { dx: 5, dy: 3, rim: lit }); K.lit(C, () => R.F.top(['hand_n']), { dx: 4, dy: 3, rim: lit });
  // the lamp
  const Lm = X.oilLamp(C, [806, 502], 1.5, { oil: 0.13 }); PV.halo(C, Lm.flame, 150, 0.7, '#ffc070'); S.smoke(C, [[Lm.top[0] + 2, Lm.top[1] - 6], [Lm.top[0] - 8, Lm.top[1] - 40], [Lm.top[0] + 10, Lm.top[1] - 80]], 16, { op: 0.4 });
  // quill, then the near arm over it
  const h = [g[0] + 4, g[1] - 2], nib = [h[0] - 26, h[1] + 34]   /* leans away from her face, toward the lamp */, u = [(h[0] - nib[0]), (h[1] - nib[1])], l = Math.hypot(...u), tp = [h[0] + u[0] / l * 104, h[1] + u[1] / l * 104]; X1.line(C, [nib, h], 7, INK); X1.line(C, [nib, h], 3.6, '#e8dcc0'); O.feather(C, h, Math.atan2(tp[1] - h[1], tp[0] - h[0]) * 180 / Math.PI, 128, 24, '#d8cdb6', { op: 0.6 }); for (const t of [30, 52, 74, 96]) X1.line(C, [[h[0] + u[0] / l * t, h[1] + u[1] / l * t], [h[0] + u[0] / l * (t + 15) + 9, h[1] + u[1] / l * (t + 15) + 7]], 1.8, INK, 0.7);
  K.lit(C, () => R.topN(), { dx: 5, dy: 3, rim: lit });
  C._R = R; return C.svg();
};

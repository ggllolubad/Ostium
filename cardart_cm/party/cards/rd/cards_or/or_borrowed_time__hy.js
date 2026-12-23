'use strict';
// Midnight Oil (file id or_borrowed_time; OS, 2026-12-23). A bare stone study, the wall clock at twelve and the moon in the window. The Chronomancer is still at her desk, her head propped on her far fist, that elbow on the wood, and writes on in the open book, which lies turned to her
// -> by an oil lamp that has burnt almost dry, the dark line of where its oil stood at dusk high on the glass, its flame small and smoking.
// Anchor: her chin on her fist. Layers: wall, window, clock -> lamp glow -> her -> desk -> book -> far forearm, chin -> lamp -> quill, near arm.
const { K, PV, X, Q, N, hy, armOver, LOG, P2, line, body } = require('../parts_ors'), P = require('../r2parts'), S2 = require('../surf'), XE = require('../parts_ex'), T = require('../parts_tu'), A3 = require('../parts_al3');
module.exports = () => {
  const C = hy.card('or_borrowed_time', { land: [800, 260] }), lit = '#ffd08a', L = [800, 270]; P.inkDefs(C); T.nightStudy(C, { L });
  const yF = 456, yN = 574, pg = N.deskPage({ hy: 250, vx: 560, h: 0.62, F: 760 }, [444, 528], -70), W0 = 0.34, H0 = 0.46, xh = 0.0155, LN = ['ad matutinum', 'nox media est', 'oleum deficit', 'et scribo'], v = i => H0 - 0.08 - i * 0.088, u0 = 0.045, uE = u0 + xh * N.scriptW(LN[3]) + 0.008;
  const nib0 = pg(uE, v(3), 0.05), qa = 118, g = [nib0[0] - Math.cos(qa / 57.3) * 40, nib0[1] - Math.sin(qa / 57.3) * 40], chin = [404, 352];
  const lt = { dx: 5, dy: 3, rim: lit }, R = Q.seer(C, { cls: 'oracle_chronomancer', at: [236, 600], scale: 1.36, torso: 13, head: 16, lit: lt }, { n: { to: g, hand: 'pinch', abs: 14, dir: [-0.2, 1] }, f: { to: chin, hand: 'fist', abs: -112, e: [446, 500] } });
  LOG(`oil nib ${P2(nib0)} g ${P2(g)} nS ${P2(R.n.S)} nE ${P2(R.n.E)} nW ${P2(R.n.W)} fS ${P2(R.f.S)} fE ${P2(R.f.E)} head ${P2(R.R.bbox('head'))}`); R.draw();
  const wd = { col: '#7a5434', dark: '#20120a', lite: '#ffcf90', w: 5, r: 8 }; body(C, `M150,${yF}H1140V${yN}H110Z`, wd); body(C, `M110,${yN}H1140V640H110Z`, { ...wd, col: '#5a3c26' }); for (let i = 0; i < 6; i++) line(C, [[170 + i * 9, yF + 12 + i * 19], [640, yF + 14 + i * 19], [1130, yF + 12 + i * 19]], 2, '#2c180c', 0.5); line(C, [[112, yN + 2], [1130, yN + 2]], 4, '#ffd8a0', 0.7); for (const x of [420, 800]) line(C, [[x, yN + 6], [x, 640]], 4, '#1a0e06', 0.8);
  C.raw(`<ellipse cx="800" cy="490" rx="260" ry="32" fill="#ffc070" opacity="0.4" filter="url(#soft2)"/>`);
  const G = N.readersBook(C, pg, W0, H0); LN.forEach((t, i) => N.writeOn(C, G, t, u0, v(i), xh, { nib: 0.22, col: '#2c1c10', tall: 1.5 })); ['cum lumine', 'et labore', 'hora prima', 'hora sexta', 'hora nona'].forEach((t, i) => N.writeOn(C, G, t, -W0 + 0.03, v(i), xh, { nib: 0.22, col: '#5a4430', tall: 1.5 }));
  lt.dx = 2; lt.dy = 2; armOver(C, R, 'f', 'M372,300H560V640H372Z');
  const Lm = XE.oilLamp(C, [856, 502], 1.5, { oil: 0.13 }); { const t = Lm.top, b = [Lm.top[0], Lm.flame[1] + 26]; for (const s of [-1, 1]) line(C, [[t[0] + s * 24, t[1]], [t[0] + s * 25, (t[1] * 0.6 + b[1] * 0.4)], [t[0] + s * 34, b[1] - 32], [t[0] + s * 27, b[1]]], 3, '#e8dcc0', 0.75); line(C, [[t[0] - 15, t[1] + 12], [t[0] - 16, (t[1] + b[1]) / 2], [t[0] - 22, b[1] - 34]], 5, '#ffffff', 0.35); } PV.halo(C, Lm.flame, 150, 0.7, '#ffc070'); S2.smoke(C, [[Lm.top[0] + 2, Lm.top[1] - 6], [Lm.top[0] - 8, Lm.top[1] - 40], [Lm.top[0] + 10, Lm.top[1] - 80]], 16, { op: 0.4 });
  const nib = G(uE, v(3)); A3.fallingQuill(C, nib, qa, 160, { ink: 0 }); armOver(C, R, 'n', `M${R.n.S[0] + 24},0H1120V640H0V458H${R.n.S[0] + 24}Z`);
  return C.svg();
};

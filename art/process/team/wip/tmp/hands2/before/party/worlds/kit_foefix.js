// Repairs shared by the foes gone over on 2026-12-23 (day). New functions only.
//   THE CUT AT A BENT JOINT: side(J, d, r) ends a bone's piece in a half round of radius r past the joint. r must be half the
//   limb's width there (1.0 to 1.1 of it). Larger (limb2 uses 1.5) and the limb's own straight sides show before the round begins:
//   that is the notch with two square corners at a bent elbow.
//   limbR   kit_flesh3's limb2 with that cut. o.root n: the first n outline points at the shoulder or hip are
//                       left soft (the limb grows out of the body instead of lying on it like a sticker). o.r: the round's size.
'use strict';
const D = require('./kit_flesh3');
const { E, INK, clip, plane, hatch, flesh, split, side } = D;
const { add, sub, mul, lerp, norm } = E;

function limbR(f, S, J, W, ws, p, bones, o = {}) {
  const u = norm(sub(S, J)), v = norm(sub(W, J)), bi = Math.abs(u[0] * v[1] - u[1] * v[0]) < 0.08 ? (o.out ? mul(o.out, -1) : [u[1], -u[0]]) : norm(add(u, v)), out = mul(bi, -1), h = ws.map(x => x / 2), leg = !!o.leg;
  const nu = [-u[1], u[0]], nv = [-v[1], v[0]], su = nu[0] * out[0] + nu[1] * out[1] > 0 ? 1 : -1, sv = nv[0] * out[0] + nv[1] * out[1] > 0 ? 1 : -1;
  const pu = (t, k) => add(lerp(S, J, t), mul(nu, su * k)), pv = (t, k) => add(lerp(J, W, t), mul(nv, sv * k)), bl = (a, k) => add(J, add(mul(out, h[2] * k), mul(a, h[2] * 0.55)));
  const L = norm(f.o.light), au = (nu[0] * L[0] + nu[1] * L[1]) * su > 0 ? -1 : 1, av = (nv[0] * L[0] + nv[1] * L[1]) * sv > 0 ? -1 : 1;   // the side of each half that turns from the light
  const hd = E.len(sub(J, S)), cz = -h[0] * 0.8 / hd;   // the round head of the limb, so it can turn at its root
  const O = [pu(cz, 0), pu(cz * 0.82, h[0] * 0.56), pu(cz * 0.3, h[0] * 0.94), pu(0.06, h[0] * 1.03), pu(0.2, h[0] * 0.97), pu(0.36, h[1] * 0.88), pu(0.54, h[1] * 0.98), pu(0.72, h[1] * 0.84), pu(0.88, h[2] * 0.94), bl(u, 1.05), bl(v, 1.02), pv(0.15, h[3] * 0.96), pv(0.3, h[3] * 1.04), pv(0.52, h[3] * 0.88), pv(0.78, h[4] * 1.14), pv(1.02, h[4])];
  // a sharply bent arm: its two inner edges meet well before the joint, so the outline turns there and does not loop across the arm
  const ha = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))) / 2, hm = (h[1] + h[3]) / 2, dX = hm / Math.tan(Math.max(0.12, ha)), tV = dX / E.len(sub(W, J)), tU = 1 - dX / E.len(sub(J, S)), X = dX > h[2] * 1.5 || tV > 0.3 || tU < 0.66 ? [...add(J, mul(bi, hm / Math.sin(Math.max(0.12, ha)))), 1] : null;
  const vi = [[0.58, -h[3] * 0.88], [0.36, -h[3] * 1.14], [0.18, -h[3] * 1.02]].filter(q => !X || q[0] > tV + 0.06).map(q => pv(...q)), ui = [[0.74, -h[1] * 0.86], [0.52, -h[1] * 1.12], [0.34, -h[1] * 1.1]].filter(q => !X || q[0] < tU - 0.06).map(q => pu(...q));
  const I = [pv(1.02, -h[4]), pv(0.8, -h[4] * 1.1), ...vi, X || [...add(J, mul(bi, h[2] * 0.98)), 1], ...ui, pu(0.18, -h[0] * 0.9), pu(0.04, -h[0] * 0.98), pu(cz * 0.36, -h[0] * 0.92), pu(cz * 0.84, -h[0] * 0.54)];
  const poly = [...O, ...I], r = h[2] * 1.5, dd = p.dd;
  split(f, () => {
    f.part(poly, flesh(f, p, { shade: 0, inkW: 0, inkHeavy: 0, hatch: false, hi: 0, texOp: o.texOp ?? 0.14, castOp: 0.3 }));
    clip(f, poly, () => {
      // the dark side: one long plane with an edge that swells over each muscle, hatched across the form
      const eU = [pu(-0.12, au * h[0] * 0.2), pu(0.1, au * h[0] * 0.42), pu(0.3, au * h[1] * 0.3), pu(0.54, au * h[1] * 0.44), pu(0.8, au * h[2] * 0.3), pu(1.02, au * h[2] * 0.25)], eV = [pv(-0.02, av * h[2] * 0.25), pv(0.14, av * h[3] * 0.26), pv(0.34, av * h[3] * 0.42), pv(0.62, av * h[3] * 0.24), pv(1.03, av * h[4] * 0.2)];
      const xU = [pu(-0.14, au * h[0] * 1.5), pu(0.5, au * h[1] * 1.5), pu(1.04, au * h[2] * 1.5)], xV = [pv(-0.04, av * h[2] * 1.5), pv(0.5, av * h[3] * 1.5), pv(1.04, av * h[4] * 1.6)];
      plane(f, [...eU, ...xU.slice().reverse()], p.d, 0.86); plane(f, [...eV, ...xV.slice().reverse()], p.d, 0.86);
      const cU = eU.map((q, i) => lerp(q, pu([-0.12, 0.1, 0.3, 0.54, 0.8, 1.02][i], au * h[1] * 1.2), 0.5)), cV = eV.map((q, i) => lerp(q, pv([-0.02, 0.14, 0.34, 0.62, 1.03][i], av * h[3] * 1.2), 0.5));
      plane(f, [...cU, ...xU.slice().reverse()], dd, 0.34); plane(f, [...cV, ...xV.slice().reverse()], dd, 0.34);
      const nU = Math.round(E.len(sub(J, S)) / 6), nV = Math.round(E.len(sub(W, J)) / 6); hatch(f, eU, xU, nU, { op: 0.42, lean: 0.06, bow: au * su * 2 }); hatch(f, eV, xV, nV, { op: 0.42, lean: 0.06, bow: av * sv * 2 });
      // the lit planes: over the shoulder's cap or thigh, over the long muscle, down the bone of the second half
      const lU = au < 0 ? 1 : -1, lV = av < 0 ? 1 : -1;
      if (!leg) plane(f, [pu(-0.02, lU * h[0] * 0.2), pu(0.06, lU * h[0] * 0.8), pu(0.24, lU * h[0] * 0.74), pu(0.33, lU * h[1] * 0.5), pu(0.18, lU * h[0] * 0.12)], p.l, 0.6);
      plane(f, [pu(0.38, lU * h[1] * 0.3), pu(0.46, lU * h[1] * 0.78), pu(0.7, lU * h[1] * 0.66), pu(0.84, lU * h[2] * 0.42), pu(0.6, lU * h[1] * 0.2)], p.l, 0.5);
      plane(f, [pv(0.12, lV * h[3] * 0.24), pv(0.24, lV * h[3] * 0.78), pv(0.5, lV * h[3] * 0.7), pv(0.86, lV * h[4] * 0.62), pv(0.9, lV * h[4] * 0.2), pv(0.5, lV * h[3] * 0.22)], p.l, 0.52);
      // the bone at the joint and the crease in the bend
      if (leg) { f.stroke([pu(0.8, h[2] * 0.1), pu(0.92, h[2] * 0.3), add(J, mul(out, h[2] * 0.2)), pv(0.12, h[2] * 0.36)], 2, dd, { op: 0.7 }); plane(f, [pu(0.86, h[2] * 0.95), pu(0.9, h[2] * 0.4), add(J, mul(out, h[2] * 0.34)), pv(0.1, h[2] * 0.5), pv(0.08, h[2] * 0.95)], p.l, 0.45); }
      else { f.stroke([pu(0.2, h[0] * 0.98), pu(0.33, h[1] * 0.45), pu(0.35, -h[1] * 0.1), pu(0.27, -h[1] * 0.62)], 2.1, dd, { op: 0.75 }); f.stroke([pu(0.36, -h[1] * 0.1), pu(0.58, h[1] * 0.1), pu(0.82, -h[2] * 0.25)], 2, dd, { op: 0.6 }); plane(f, [bl(u, 0.96), add(J, mul(out, h[2] * 0.55)), bl(v, 0.96), add(J, mul(out, h[2] * 1.1))], p.l, 0.6); f.stroke([add(bl(u, 0.5), mul(u, 2)), add(J, mul(out, h[2] * 0.42)), add(bl(v, 0.5), mul(v, 3))], 1.7, dd, { op: 0.7 }); }
      if (X) f.stroke([X, lerp(X, J, 0.45), lerp(X, J, 0.72)], 2.8, dd, { op: 0.9 }); else f.stroke([add(J, mul(bi, h[2] * 1.0)), add(J, mul(bi, h[2] * 0.4)), add(J, add(mul(bi, h[2] * 0.15), mul(v, 5)))], 2.6, dd, { op: 0.9 }); f.stroke([add(J, add(mul(bi, h[2] * 0.95), mul(v, 5))), add(J, add(mul(bi, h[2] * 0.5), mul(v, 7)))], 1.6, dd, { op: 0.7 });
      f.stroke([pv(0.16, -h[3] * 0.16), pv(0.42, h[3] * 0.1), pv(0.72, h[4] * 0.1)], 1.7, dd, { op: 0.6 }); f.line([pv(0.6, -h[4] * 0.3), pv(0.98, -h[4] * 0.34)], 1.1, dd, { op: 0.55 });
      if (o.after) o.after({ pu, pv, h });
    });
    const k = o.root || 0, wO = au > 0 ? 3.1 : 1.7, wI = au > 0 ? 1.7 : 3.1;   // o.root: outline points at the root left soft, where the limb grows out of the body
    if (k) { f.stroke(O.slice(1, k + 2), wO * 1.5, dd, { op: 0.55, taper: 'start' }); f.stroke(I.slice(-(k + 2), -1).reverse(), wI * 1.5, dd, { op: 0.55, taper: 'start' }); }
    f.line(O.slice(k), wO, INK); f.line(I.slice(0, I.length - k), wI, INK);
  }, [[bones[0], side(J, norm(sub(u, v)), h[2] * (o.r ?? 1.06))], [bones[1], side(J, norm(sub(v, u)), h[2] * (o.r ?? 1.06))]]);   // cut across the bend itself, so a sharply bent arm's halves do not cover each other
  return { pu, pv, h, O, I };
}
module.exports = { limbR };

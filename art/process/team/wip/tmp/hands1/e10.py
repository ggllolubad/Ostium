from ed import *
ed('kit_fist',("P = grasp0(f, W, c, ha, s, C, o); ending(f, n0, W, c, s, o); return P; }","P = grasp0(f, W, c, ha, s, C, o); ending(f, n0, E.len(sub(c, W)) < 0.45 * s && dot(sub(P.w, W), sub(P.w, c)) > 0 ? P.w : W, c, s, o); return P; }"),
 ("    if (o.thumb !== false) { const r0 = lerp(w, [0.3, -0.4], 0.62)","    if (o.thumb !== false) { const r0 = lerp(w, [0.3, -0.4], 0.62)"),
 ("  return P;\n}\n// an open hand","  P.w = P(w[0], w[1]); return P;\n}\n// an open hand"))
for k,n in [('icewed_captain','captain f'),('icewed_captain','captain n'),('stopped_pilgrim','pilgrim n'),('horologist','horologist f'),('horologist','horologist n'),('firstbreaker','firstbreaker n'),('firstbreaker','firstbreaker f'),('mead_bearer','mead n'),('drum_seer','drum_seer f')]:
    ed(k,("name: '%s'"%n,"name: '%s', fade: 0"%n))

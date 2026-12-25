from ed import *
KF="require('./kit_fist')"
s=open(W+'kit_fist.js').read()
a="const openArm = (a, l = 78, o = {}) => (f, W, t) => openBack("; assert a in s
i=s.index(a); e=s.index("fade: 0.14 }, o));",i)+len("fade: 0.14 }, o));"); L=s[i:e]
L=L.replace("(f, W, t) => openBack(","(f, W, t) => { openBack(").replace("sq: 0.8, curls: [0.35, 0.4, 0.45, 0.55], cdir: 1, spread: 0.1, thumb: [-0.8, 0.3], nails: '#4f4a68', fade: 0.14 }, o));","sq: 1.02, curls: [0.35, 0.4, 0.45, 0.55], cdir: 1, spread: 0.1, thumb: [-0.8, 0.3], nails: '#4f4a68' }, o)); aside(f, () => require('./kit_foefixD').seam(f, W, [Math.cos(a), Math.sin(a)], l * 0.24, [l * 0.19, l * 0.15, l * 0.135], t, { step: 2.2 }), 0); };")
s=s[:i]+L+s[e:]; open(W+'kit_fist.js','w').write(s)
ed('the_broadside',("a = [1590, 653], e = [1428, 766]","a = [1580, 647], e = [1428, 753]"),("[1465, 748] : [1553, 687]","[1465, 736] : [1553, 675]"),("WN = X(-30, -166)","WN = X(-30, -178)"),("WF = X(78, -220)","WF = X(78, -232)"),
 ("name: 'broadside b ' + s });","name: 'broadside b ' + s, fade: s === 'n' ? 0 : 0.3 }); if (s === 'n') "+KF+".recuff(f, 'b_forearm_n', lerp(El, W_, 0.84), sub(W_, El), 27, 14, t);"))

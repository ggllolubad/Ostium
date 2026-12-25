R='/home/claude/ostium/'
def sub(f, L):
    s=open(R+f).read()
    for a,b in L:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(R+f,'w').write(s)
D='art/abbey_mock/ink3/'
sub(D+'table_infirmarium_lay.py',[
("board=dict(rect=[14, 192, 338, 498], head=[40, 200, 290, 28], x=216,","board=dict(rect=[14, 192, 382, 498], head=[84, 200, 290, 28], x=256,"),
("own=57, slip=-104","own=80, slip=-104"),
("text=[x - 160, 865, 320, 48]","text=[x - 118, 864, 236, 50]"),
("dict(at=[216, 445]","dict(at=[256, 445]"),("dict(at=[57, 445]","dict(at=[80, 445]"),
("'hand_duelist': .9, 'hand_vessel': .80, 'hand_alchemist': .82}","'hand_duelist': .82, 'hand_vessel': .80, 'hand_alchemist': .82}"),
("k={'hand_duelist': 1.2, 'hand_billman': 1.15}))})","k={'hand_duelist': 1.2, 'hand_billman': 1.15, 'hand_alchemist': .86, 'hand_vessel': .92}))})"),
("json.dump(J, open(OUT","J['places']['room_theirs']['k'] = dict(J['places']['room_theirs']['k'], hand_alchemist=.62, hand_vessel=.72)      # seen from the door they stand up to her head\njson.dump(J, open(OUT"),
])
f=D+'table_infirmarium.py'; s=open(R+f).read()
# stout instruments, side by side in loops
i=s.index("    # the saw, a bow of iron with its blade;"); j=s.index("    # her basin of vinegar")
s=s[:i]+'''    # side by side, handles toward her hand's side: the long knife, a hook, the cautery with its burnt end, the forceps, the saw; one strap over them, sewn down between
    bone_ = ('#a8966e', '#766440'); hw = ('#6b4529', '#432a18'); X_ = [x + 48, x + 104, x + 158, x + 216, x + 292]; yc = y + 100; an = (91, 86, 93, 89, 87)
    def grip(k, l=.092, r_=.0118, bone=False):
        m = lathe([(.0001, 0), (r_ * .80, .002), (r_ * 1.05, l * .16), (r_ * .82, l * .42), (r_ * 1.0, l * .72), (r_ * .70, l * .97), (.0001, l)], 16, wear=.0008, seed=k).rot('z', 90).move(-.012, 0, 0); m = pl(m, X_[k], yc, an[k]); (S.add(m, 'hide', *bone_, shine=.35) if bone else pr.wood(S, m, hw, 2., shine=.3)); ir(pl(tube([(-.018, 0, 0), (-.008, 0, 0)], r_ * .86, 12), X_[k], yc, an[k]))
    grip(0); ir(pl(plate([(-.010, -.0070), (.060, -.0115), (.105, -.0090), (.134, .0060), (.120, .0120), (.080, .0105), (-.010, .0070)], .0030, .0010).rot('x', 90), X_[0], yc, an[0]))
    grip(1, bone=True); ir(pl(tube(smooth_path([(-.012, 0, 0), (.070, 0, 0), (.104, .001, -.002), (.122, .002, .010), (.116, .003, .026), (.100, .002, .028)], 6), np.linspace(.0062, .0030, 31), 9), X_[1], yc, an[1]))
    grip(2); ir(pl(tube([(-.012, 0, 0), (.084, 0, 0)], .0062, 9), X_[2], yc, an[2])); S.add(pl(rbox(.040, .012, .026, .004, (2, 1, 2), .001, 3).move(.100, 0, 0), X_[2], yc, an[2]), 'iron', '#34353e', '#6a3420', (.35, 6, .3), shine=.4)
    for s in (-1, 1): ir(pl(tube(smooth_path([(-.092, 0, s * .020), (-.050, 0, s * .016), (.020, .002 * s, s * .004), (.044, .002 * s, -s * .009), (.090, 0, -s * .008), (.112, 0, -s * .001)], 6), np.linspace(.0062, .0046, 31), 9), X_[3], yc, an[3])); ir(pl(tube([(-.104 - .013 * np.cos(a), 0, s * .026 + .012 * np.sin(a)) for a in np.linspace(0, 6.283, 17)[:-1]], .0046, 7, closed=True), X_[3], yc, an[3]))
    ir(pl(ball(.0085, .0072, .0085, 10).move(.026, .002, 0), X_[3], yc, an[3]))
    bl = [(-.006 + .128 * i / 20, -.0190 - .0050 * (i % 2)) for i in range(21)]; ir(pl(plate(bl + [(.122, -.0040), (-.006, -.0040)], .0026, .0008).rot('x', 90), X_[4], yc, an[4])); ir(pl(tube(smooth_path([(-.010, 0, .012), (-.012, .002, -.024), (.000, .003, -.040), (.112, .003, -.040), (.126, .002, -.026), (.124, 0, .012)], 5), .0058, 9), X_[4], yc, an[4])); grip(4, .086, .0135)
    q0, q1 = at(x + 14, yc + 14), at(x + w - 14, yc + 10); bz = lambda a: q0[1] + (q1[1] - q0[1]) * (a - q0[0]) / (q1[0] - q0[0]); cx_ = [at(v, yc + 12)[0] for v in X_]; wd = (.017, .015, .016, .030, .026)
    lift = lambda a, b: .0195 * np.max([np.exp(-(np.abs(a - c) / k) ** 3.2) for c, k in zip(cx_, wd)], 0); q = [(q0[0], q0[1] + .012), (q1[0], q1[1] + .012), (q1[0], q1[1] - .012), (q0[0], q0[1] - .012)]
    S.add(tk.sheet(tk.ragged(q, .008, .0005, 3), TOP + .0085, .0030, lift, .006, 3), 'leather', '#40281b', '#281710', shine=.2); mid = [q0[0] + .010] + [(a + b) / 2 for a, b in zip(cx_, cx_[1:])] + [q1[0] - .010]
    S.add(add([tube([(m - .0045, TOP + .0125, bz(m) - s * .009), (m + .0045, TOP + .0125, bz(m) - s * .004)], .0013, 5) for m in mid for s in (-1, 1)]), 'straw', '#a08a5a', '#6e5c38', ink=.4)
'''+s[j:]
open(R+f,'w').write(s)
sub(f,[
("sh, SK, (.0300, .0470, .0510, .0600)); one_skin(S, h0);","sh, SK, (.0330, .0600, .0640, .0720)); one_skin(S, h0, cords(out)); veins(S, out);"),
("; fk.forearm(S, w, e,","; out = fk.forearm(S, w, e,"),
("def one_skin(S, i):","""def cords(out):
    \"\"\"the sinews that stand out on a wrist that has held men down: they run up from the back of the hand into the muscle\"\"\"
    return [tube(smooth_path([out(t, a0 + a1 * t, -.0030 - .0100 * max(0, t - .34)) for t in np.linspace(-.02, .52, 12)], 3), np.linspace(.0052, .0036, 34), 9) for a0, a1 in ((-.34, .5), (.10, -.2), (.46, -.7))]


def veins(S, out):
    \"\"\"a forked vein on either side, blue under the skin; old brown splashes that vinegar did not lift\"\"\"
    L = [[(.10, .75), (.24, .52), (.38, .66), (.56, .42), (.74, .52)], [(.38, .66), (.52, .86), (.70, .92)], [(.14, -.70), (.30, -.46), (.48, -.62), (.70, -.40)], [(.30, -.46), (.44, -.22), (.62, -.16)]]
    S.add(add([tube(smooth_path([out(t, a, -.0006) for t, a in q], 6), np.linspace(.0030, .0018, 6 * (len(q) - 1) + 1), 7) for q in L]), 'skin', '#8a6f70', '#67525a', ink=0, shine=.12, shadow=False)
    for t, a, r_ in ((.30, .10, .020), (.36, .22, .010), (.22, -.16, .011), (.60, -.20, .026)): S.stains.append((*out(t, a), r_, .75, '#6a3426'))


def one_skin(S, i, more=()):"""),
("(add([m, S.meshes.pop()[0]]).one(), o, sh, see)","(add([m, S.meshes.pop()[0], *more]).one(), o, sh, see)"),
("import supplies as su, ward, hands ","import kit as kit_, supplies as su, ward, hands "),
("NAME = 'infirmarium';","for k_ in ('hand_alchemist', 'hand_vessel'): kit_.MODELS[k_]['lean'] = 5      # here one looks down on them: upright, their shoulders and rims are seen\nNAME = 'infirmarium';"),
])
sub('scripts/table_infirmarium.gd',[
("var fs := 20\n	while fs > 14","var fs := 20\n	while fs > 15"),
("c.position = o + Vector2(0, 27)","c.position = o + Vector2(0, 25)"),
])
s=open(R+'scripts/table_infirmarium.gd').read(); i=s.index("	var bar := 62.0"); j=s.index("func _over(b: Button")
s=s[:i]+'''	var bar := 62.0
	c.draw_rect(Rect2(0, 5, bar, 12), Color(1, 0.95, 0.8, 0.28))
	c.draw_rect(Rect2(0, 5, bar * clampf(st / 200.0, 0.0, 1.0), 12), Color(red, 0.85 if st >= 100 else 0.6))
	c.draw_polyline(PackedVector2Array([Vector2(0, 3), Vector2(0, 17), Vector2(bar, 17), Vector2(bar, 3)]), ink, 1.6, true)
	c.draw_line(Vector2(bar / 2.0, 17), Vector2(bar / 2.0, 9), ink, 1.4, true)
	c.draw_string(f, Vector2(bar + 5, 18), str(st), HORIZONTAL_ALIGNMENT_LEFT, -1, 20, red if st >= 100 else ink)
	var x := bar + 44.0
	var step := 17.0 if hurts < 4 else 12.0
	for i in hurts:                    # a gash drawn together with three stitches
		c.draw_line(Vector2(x, 19), Vector2(x + 11, 3), red, 3.2, true)
		for q in 3:
			var m := Vector2(x, 19).lerp(Vector2(x + 11, 3), 0.2 + 0.3 * q)
			c.draw_line(m + Vector2(-4.4, -3.0), m + Vector2(4.4, 3.0), ink, 1.6, true)
		x += step
	if dr > 0:
		x += 5.0
		var shown := mini(dr, 2 if hurts < 3 else 1)
		for i in shown:
			var p := PackedVector2Array()
			for v in [[4, 1], [7.4, 8], [8, 11.5], [6.4, 14.6], [4, 15.6], [1.6, 14.6], [0, 11.5], [0.6, 8]]:
				p.append(Vector2(x + v[0] * 1.25, v[1] * 1.25))
			c.draw_colored_polygon(p, Color("0c070c"))
			x += 13.0
		if dr > shown:
			c.draw_string(f, Vector2(x, 18), str(dr), HORIZONTAL_ALIGNMENT_LEFT, -1, 18, ink)

'''+s[j:]
open(R+'scripts/table_infirmarium.gd','w').write(s)

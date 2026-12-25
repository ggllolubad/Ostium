R='/home/claude/ostium/'
def sub(f, L):
    s=open(R+f).read()
    for a,b in L:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(R+f,'w').write(s)
G='scripts/table_infirmarium.gd'
s=open(R+G).read()
i=s.index("## A patient's slip bears their face"); j=s.index("func _over(b: Button")
s=s[:i]+'''## A patient's slip bears their name, and what ails them in Wenna's signs: her measure of the stress, a stitched gash for every injury, a black drop for
## every Dread; the signs go up with it. The words for them are in the tip.
func _aim(b: Button, w: Dictionary) -> void:
	super._aim(b, w)
	if not w.has("hero"):
		return
	var h := Abbey.hero(w.hero)
	var B: Dictionary = kit.J.board
	var o: Vector2 = Vector2(w.at.x + B.slip + 40, w.at.y - 25) - b.position
	var wd: float = B.w - 52.0
	if not Abbey.can_descend(h):
		var t := UiStyle.font_it.get_string_size("Shattered", HORIZONTAL_ALIGNMENT_LEFT, -1, 16).x + 2.0
		var sl := _lbl("Shattered", o + Vector2(wd - t, 4), Vector2(t, 22), 16, UiStyle.font_it, RUBRIC, HORIZONTAL_ALIGNMENT_RIGHT, b)
		sl.set_meta("rubric", true)
		wd -= t + 6.0
	var fs := 20
	while fs > 14 and UiStyle.font_sc.get_string_size(h.name, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x > wd:
		fs -= 1
	_lbl(h.name, o + Vector2(0, 1), Vector2(wd, 25), fs, UiStyle.font_sc, TAG_INK, HORIZONTAL_ALIGNMENT_LEFT, b).clip_text = true
	var c := Control.new()
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.position = o + Vector2(0, 27)
	c.size = Vector2(B.w - 52.0, 20)
	var st := int(h.stress)
	var hurts: int = h.injuries.size()
	var dr := Run.dread_count(h.deck)
	c.draw.connect(func(): _signs(c, st, hurts, dr))
	b.add_child(c)

static func _signs(c: Control, st: int, hurts: int, dr: int) -> void:
	var ink := Color("3a2010")
	var red := Color(0.58, 0.07, 0.04)
	var f := UiStyle.font_sc
	var bar := 62.0
	c.draw_rect(Rect2(0, 5, bar, 9), Color(1, 0.95, 0.8, 0.28))
	c.draw_rect(Rect2(0, 5, bar * clampf(st / 200.0, 0.0, 1.0), 9), Color(red, 0.85 if st >= 100 else 0.6))
	c.draw_polyline(PackedVector2Array([Vector2(0, 3), Vector2(0, 14), Vector2(bar, 14), Vector2(bar, 3)]), ink, 1.4, true)
	c.draw_line(Vector2(bar / 2.0, 14), Vector2(bar / 2.0, 8), ink, 1.2, true)
	c.draw_string(f, Vector2(bar + 5, 15), str(st), HORIZONTAL_ALIGNMENT_LEFT, -1, 16, red if st >= 100 else ink)
	var x := bar + 42.0
	for i in hurts:                    # a gash drawn together with three stitches
		c.draw_line(Vector2(x, 15), Vector2(x + 9, 3), red, 2.6, true)
		for q in 3:
			var m := Vector2(x, 15).lerp(Vector2(x + 9, 3), 0.2 + 0.3 * q)
			c.draw_line(m + Vector2(-3.4, -2.4), m + Vector2(3.4, 2.4), ink, 1.3, true)
		x += 13.0
	if dr > 0:
		x += 6.0
		for i in mini(dr, 2):
			c.draw_colored_polygon(PackedVector2Array([Vector2(x + 4, 1), Vector2(x + 7.4, 8), Vector2(x + 8, 11.5), Vector2(x + 6.4, 14.6), Vector2(x + 4, 15.6), Vector2(x + 1.6, 14.6), Vector2(x, 11.5), Vector2(x + 0.6, 8)]), Color("0c070c"))
			x += 11.0
		if dr > 2:
			c.draw_string(f, Vector2(x + 1, 15), str(dr), HORIZONTAL_ALIGNMENT_LEFT, -1, 16, ink)

'''+s[j:]
open(R+G,'w').write(s)
sub(G,[
('''## Sister Wenna's treatment table. At your left her patients, a slip of vellum for each, the worst off first; in the middle''','''## Sister Wenna's treatment table. At your left her patients, the worst off first: what each had on them when they were carried in, and a slip with
## their name; what the chosen one carries is laid on their sheet. In the middle'''),
('''		var on := int(l[i].id) == pick
		var at := Vector2(B.x + (13 if on else 0) - 1.2 * (i - q0), B.y + (i - q0) * B.row)''','''		var on := int(l[i].id) == pick
		var y: float = B.y + (i - q0) * B.row
		var at := Vector2(B.x + (8 if on else 0) - 1.2 * (i - q0), y)'''),
('''			"rect": Rect2(at - Vector2(B.w / 2.0 + 4, B.row / 2.0), Vector2(B.w + 8, B.row)), "hero": int(l[i].id)})
	return out
''','''			"rect": Rect2(B.own - 34.0, y - B.row / 2.0, B.x + 132.0 - B.own + 34.0, B.row), "hero": int(l[i].id)})
		if not on:
			out.append({"key": "own:%d" % int(l[i].id), "place": "own", "id": own_of(l[i]), "at": Vector2(B.own - 1.2 * (i - q0), y)})
	for h in l:
		if int(h.id) == pick:
			var t := Vector2(J.theirs[0], J.theirs[1])
			out.append({"key": "own:%d" % pick, "place": "theirs", "id": own_of(h), "at": t, "rect": Rect2(t - Vector2(86, 80), Vector2(172, 160)), "theirs": pick})
	return out

## What their calling carries (tools/art/items3d/hands.py): the same thing lies before their cards in a fight.
static func own_of(h: Dictionary) -> String:
	return "hand_" + HandThing.thing_of(h)
'''),
('''	for w in out:
		var h := Abbey.hero(w.hero)
''','''	for w in out:
		if w.has("theirs"):
			w.tip = "What %s had on them when they were carried in. Wenna keeps it by their sheet." % Abbey.hero(w.theirs).name
		if not w.has("hero"):
			continue
		var h := Abbey.hero(w.hero)
'''),
('''"%s\\n%s\\n%s" % [h.name, _hero_line(h), "Their''','''"%s\\n%s\\n%s.\\n%s" % [h.name, _hero_line(h), _marks_of(h).capitalize() if false else _first_up(_marks_of(h)), "Their'''),
('''	super._over(b, on)
''','''	super._over(b, on)
	for l in b.find_children("*", "Label", true, false) if b != null else []:
		if l.has_meta("rubric"):
			l.add_theme_color_override("font_color", RUBRIC)
'''),
('''			_burn(k.get_slice(":", 1), on)
''','''			_burn(k.get_slice(":", 1), on)
		elif k.begins_with("patient:"):          # their own thing comes up with their slip
			for p in pieces:
				if p.key == "own:" + k.get_slice(":", 1) and p.place == "own":
					p.raise(on and going == 0)
'''),
('''## Where a hurt is written:''','''static func _first_up(t: String) -> String:
	return t.left(1).to_upper() + t.substr(1)

## Where a hurt is written:'''),
])
s=open(R+G).read().replace("_marks_of(h).capitalize() if false else _first_up(_marks_of(h))","_first_up(_marks_of(h))"); open(R+G,'w').write(s)

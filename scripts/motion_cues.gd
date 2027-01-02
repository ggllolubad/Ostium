class_name MotionCues
extends RefCounted
## What a figure's own movement does to the room while a clip runs (2026-12-31): a hoof that strikes sparks, coal that falls off a shovel, steam out of a seam, the floor that answers a
## stamp. Before, a clip could only say when its blow lands; all else that a big move ought to throw up had to be written in main.gd, so nothing did. A clip says it itself:
##   "cues": [{"t": 0.42, "do": "dust", "on": "foot_n", "size": 260}, {"t": 0.5, "till": 0.7, "every": 0.05, "do": "steam", "on": "valve", "at": [210, 90], "way": [0.4, -1]}]
## t, till: parts of the clip. on: a bone, or "floor" (between its feet) or "foe" (under whoever it strikes). at: where, in the rig's own px as drawn (on a bone; left out: its pivot), or for
## the floor and the foe how far from there, forward and down ("body": from the middle of it, not its feet). way: written as if it looked to the right.
## Things that cross the room ("send") leave from there and reach everyone the move is aimed at after "for" seconds: tools/anim/revamp_rulers.py works out when they must leave to arrive with the
## blow. What it takes: "what" (fire frost water venom void lightning | tether: a chain, rope or root that catches and hauls (scripts/tether_fx.gd) | hurl: pieces of "col" | along: something running over the floor, "of" dust fire ice water roots | gust: "of" steam cold
## fume smoke dust), and "last": true for the last of the line only.

const Tether := preload("res://scripts/tether_fx.gd")
const Molten := preload("res://scripts/molten_fx.gd")
const Clang := preload("res://scripts/clang_fx.gd")
const Breaker := preload("res://scripts/breaker_fx.gd")
const Fissure := preload("res://scripts/fissure_fx.gd")

static func at(v: UiUnit, c: Dictionary, foe: UiUnit = null) -> Vector2:
	var on := String(c.get("on", "floor"))
	var q: Array = c.get("at", [])
	var by := Vector2(float(q[0]) * v.facing, float(q[1])) * v.bone.ds if q.size() == 2 else Vector2.ZERO
	if on == "foe":
		return foe.position + (foe.body_point() if c.get("body", false) else foe.floor_point()) + by if foe != null and is_instance_valid(foe) else Vector2.INF
	var B: Dictionary = v.bone.bones()
	if on == "floor":
		return v.position + v.floor_point() + Vector2(v.bone.offset.x - v.bone.base_offset.x, 0.0) + by
	if on == "root" and not B.has("root") and q.size() == 2:      # a place of the picture that no bone carries: its frame, its ground (the sparks down the Storm Catcher's cable had never been drawn, 2026-12-31)
		return v.position + v.sprite.position + v.bone._root() * Vector2(q[0], q[1])
	if not B.has(on):
		return Vector2.INF      # a path's figure that does not carry it
	var p := Vector2(q[0], q[1]) if q.size() == 2 else Vector2(B[on].pivot[0], B[on].pivot[1])
	return v.position + v.sprite.position + v.bone._root() * v.bone.bone_xform(on, {}) * p

## Those it is aimed at, the nearest first.
static func aimed(v: UiUnit) -> Array:
	var out := v.aimed.filter(func(t): return is_instance_valid(t) and t != v)
	out.sort_custom(func(a, b): return absf(a.position.x - v.position.x) < absf(b.position.x - v.position.x))
	return out

## Who stands between it and the one it is meant for: what is thrown goes over them, what is stretched passes behind them (six rulers' chains and bolts went through the front rank, 2026-12-31).
static func _between(v: UiUnit, t: UiUnit) -> Array:
	return v.main.unit_views.values().filter(func(q): return is_instance_valid(q) and q.visible and q.side == t.side and q != t and absf(q.position.x - v.position.x) < absf(t.position.x - v.position.x) - 20.0)

static func _over(v: UiUnit, t: UiUnit, from: Vector2, to: Vector2) -> Vector2:      # the highest point of its way, or INF where nobody is in it
	var who := _between(v, t)
	if who.is_empty():
		return Vector2.INF
	var top := minf(from.y, to.y)
	for q in who:
		top = minf(top, q.position.y + q.body_point().y - 120.0)
	return Vector2(lerpf(from.x, to.x, 0.62), top - 46.0)

static func _behind_row(v: UiUnit, side: String, L: Node, last := 5.0) -> Node:
	var row: Array = v.main.unit_views.values().filter(func(q): return is_instance_valid(q) and q.side == side)
	if row.is_empty():
		return L
	var par: Node = row[0].get_parent()
	var first := 1 << 20
	for q in row:
		if q.get_parent() == par:
			first = mini(first, q.get_index())
	var n := Node2D.new()
	par.add_child(n)
	par.move_child(n, first)
	n.global_transform = (L as CanvasItem).get_global_transform()
	n.get_tree().create_timer(last).timeout.connect(func(): if is_instance_valid(n): n.queue_free())
	return n

static func fire(v: UiUnit, c: Dictionary) -> void:
	if String(c.do) == "send":
		send(v, c)
	elif String(c.get("on", "")) == "foe":
		for t in aimed(v):
			_do(v, c, at(v, c, t), t)
	else:
		_do(v, c, at(v, c), null)

## A place to draw in that ends at a line across the figure ("rim": y, rig px): what burns in a shaft or a vat is hidden by its near wall, and only what rises over the rim is seen (2026-12-31).
static func _inside(v: UiUnit, L: Node, rim: float) -> Node:
	var y := at(v, {"on": "floor", "at": [0, 0]}).y - (v.bone.ground() - rim) * v.bone.ds
	var wall := Control.new()
	wall.clip_contents = true
	wall.mouse_filter = Control.MOUSE_FILTER_IGNORE
	wall.position = Vector2(-2000, -3000)
	wall.size = Vector2(8000, 3000 + y)
	L.add_child(wall)
	var in_ := Node2D.new()
	in_.position = Vector2(2000, 3000)
	wall.add_child(in_)
	wall.get_tree().create_timer(4.0).timeout.connect(func(): if is_instance_valid(wall): wall.queue_free())
	return in_

## A place to draw in behind the whole figure ("behind": true), in the room's own px: what comes up out of the ground at his back (the Firstbreaker's shaft).
static func _behind(v: UiUnit, L: Node) -> Node:
	# beside the group the figure is drawn into, never in it: that group gives all it holds the figure's own hard edge, and steam and fire were torn paper in it (2026-12-31)
	var drawn: Node = v.body if v.body != null else v.bone
	var at_ := drawn.get_parent()
	var n := Node2D.new()
	at_.add_child(n)
	at_.move_child(n, drawn.get_index())
	n.global_transform = (L as CanvasItem).get_global_transform()
	n.get_tree().create_timer(4.0).timeout.connect(func(): if is_instance_valid(n): n.queue_free())
	return n

static func _do(v: UiUnit, c: Dictionary, p: Vector2, foe: UiUnit) -> void:
	var L: Node = v.main.fx_layer
	if not is_instance_valid(L) or p == Vector2.INF:
		return
	if c.has("rim"):
		L = _inside(v, L, float(c.rim))
	elif c.get("behind", false):
		L = _behind(v, L)
	var sz := float(c.get("size", 100.0))
	var n := int(c.get("n", 8))
	var w: Array = c.get("way", [0.0, -1.0])
	var way := Vector2(float(w[0]) * v.facing, float(w[1]))
	var fy := (v.position + v.floor_point()).y if foe == null else (foe.position + foe.floor_point()).y
	var foot := Vector2(p.x, fy)
	var hard := float(c.get("hard", 1.0))
	match String(c.do):
		"dust":      # off the stones, both ways
			BlowFx.dust(L, foot, sz, Color(String(c.get("col", "a08c6c"))))
		"stamp":      # a weight comes down: dust, grit, and the floor is felt
			BlowFx.dust(L, foot, sz)
			ElemFx.shards(L, foot + Vector2(0, -6), Color(String(c.get("col", "6b5a47"))), n, {"dir": -PI / 2, "spread": 1.1, "vmin": 110.0 * hard, "vmax": 330.0 * hard, "smin": 3.0, "smax": 7.0})
			Vfx.shake(v.main.field, 3.0 + sz * 0.012, 0.18)
		"shake":
			Vfx.shake(v.main.field, float(c.get("size", 5.0)), float(c.get("for", 0.2)))
		"sparks":      # iron on iron or on stone
			Elements.sparks(L, p, n, fy + 8.0, hard, way.normalized(), Color(String(c.get("col", "ffd48a"))))
		"shards":      # bits of whatever it is made of: "col"
			ElemFx.shards(L, p, Color(String(c.get("col", "6b5a47"))), n, {"dir": way.angle(), "spread": float(c.get("spread", 0.9)), "vmin": 80.0 * hard, "vmax": 300.0 * hard, "smin": 3.0, "smax": float(c.get("big", 7.0))})
		"smoke", "steam", "cold", "fume", "breath", "ash":
			var k: Color = {"smoke": Elements.SOOT, "steam": Color(0.80, 0.82, 0.83, 0.62), "cold": Elements.COLD, "fume": Elements.FUME, "breath": Color(0.74, 0.80, 0.82, 0.30), "ash": Color(0.46, 0.43, 0.41, 0.55)}[String(c.do)]
			if c.has("col"):
				k = Color(String(c.col), k.a)
			# one after another out of the same hole they stood on each other and made a black ball of it (2026-12-31): each a little aside, its own size, its own way
			var many := c.has("every")
			var off := Vector2(randf_range(-0.22, 0.22), randf_range(-0.18, 0.18)) * sz if many else Vector2.ZERO
			var thick := (0.40 if many else 0.6) if String(c.do) == "smoke" else 0.8
			if sz >= 100.0 and String(c.get("on", "")) != "foe":      # out of a mouth or a fist it comes thin and opens as it goes: one puff as wide as its head was a ball before its face (grader, eleven rulers, 2026-12-31)
				var go := (way * float(c.get("go", 60.0))).rotated(randf_range(-0.2, 0.2) if many else 0.0)
				var dir := go.normalized() if go.length() > 1.0 else Vector2(0, -1)
				for j in (2 if many else 5):
					var q := j / (1.0 if many else 4.0)
					Elements.smoke(L, p + off * 0.4 + dir * sz * 0.16 * j, sz * lerpf(0.30, 0.72, q) * randf_range(0.85, 1.15), float(c.get("for", 1.3)) * lerpf(0.8, 1.1, q), Color(k, k.a * lerpf(0.95, 0.6, q)),
						{"delay": 0.045 * j, "rise": (go * lerpf(1.25, 0.8, q)).rotated(randf_range(-0.22, 0.22)), "thick": float(c.get("thick", thick)) * 0.8, "from": 2.0, "flat": 0.8})
				return
			Elements.smoke(L, p + off, sz * randf_range(0.6 if many else 0.85, 1.2), float(c.get("for", 1.3)), k, {"rise": (way * float(c.get("go", 60.0))).rotated(randf_range(-0.28, 0.28) if many else 0.0), "thick": float(c.get("thick", thick)), "from": float(c.get("from", 1.0 if String(c.do) == "breath" else 5.0))})      # (it opens from a pip: a hard black star on the fire it came out of)
		"splash":
			Elements.splash(L, p, sz, way.x if absf(way.x) > 0.01 else v.facing, _wet(c), float(c.get("for", 0.92)))
		"crown":      # something falls into water, or water onto the floor
			Elements.crown(L, p if c.has("at") and String(c.get("on", "floor")) != "floor" else foot + Vector2(0, float((c.get("at", [0, 0]) as Array)[1]) * v.bone.ds), sz, 0.0, _wet(c))
		"pour":      # over a lip, for "for" s, as thick as "size"; "of" bronze or wine (MoltenFx)
			Molten.pour(L, func() -> Vector2: return at(v, c) if is_instance_valid(v) else Vector2.INF, fy, float(c.get("for", 0.5)), sz * v.bone.ds, way.x * 260.0 * hard, String(c.get("of", "bronze")), at(v, {"on": "root", "at": c.into}) if c.has("into") else Vector2.INF, String(c.get("stands", "")))
		"beads":      # drops off a lip or a ladle
			Molten.beads(L, func() -> Vector2: return at(v, c) if is_instance_valid(v) else Vector2.INF, fy, float(c.get("for", 0.4)), sz * v.bone.ds, n, String(c.get("of", "bronze")))
		"clang":      # what a great bell sends: it is heard, and it is seen in what it shakes (scripts/clang_fx.gd)
			Clang.ring(L, p, fy, sz, float(c.get("for", 0.5)), v.facing if c.get("one_way", false) else 0.0, String(c.get("of", "dust")), hard)
		"seam":      # a crack opens from here to a place `to` (rig px on the same bone), "for" s
			var end := {"on": c.get("to_on", c.get("on", "floor")), "at": c.get("to", [0, 0])}
			Molten.seam(L, func() -> Vector2: return at(v, c) if is_instance_valid(v) else Vector2.INF, func() -> Vector2: return at(v, end) if is_instance_valid(v) else Vector2.INF, float(c.get("for", 0.8)), float(c.get("w", 9.0)), String(c.get("of", "bronze")))
		"streaks":      # it sweats: threads of water run down it from a seam "size" long, "long" far
			Molten.streaks(L, func() -> Vector2: return at(v, c) if is_instance_valid(v) else Vector2.INF, float(c.get("for", 1.2)), sz * v.bone.ds, float(c.get("long", 160.0)) * v.bone.ds, n)
		"cup":      # bright metal stands in a ladle, as wide as "size", for "for" s, and goes with it
			Molten.cup(L, func() -> Vector2: return at(v, c) if is_instance_valid(v) else Vector2.INF, float(c.get("for", 0.5)), sz * v.bone.ds)
		"grasp":      # a hand of water comes up round them and shuts ("for" s)
			Molten.grasp(L, foot, sz, float(c.get("for", 0.6)))
		"drip":
			for i in n:
				Elements.drip(L, p + Vector2(randf_range(-0.5, 0.5) * sz, randf_range(-6, 6)), fy + randf_range(-3, 7), 0.05 * i + randf() * 0.05, _wet(c))
		"spurt":
			Elements.spurt(L, p, sz, way.angle(), float(c.get("for", 0.62)), _wet(c) if c.has("wet") else Elements.BLOOD)
		"flame":
			_flame(L, p, sz * randf_range(0.8, 1.2), float(c.get("for", 0.7)), way * 0.2, bool(c.get("black", false)), float(c.get("smoke", 0.6 if String(c.get("on", "")) == "foe" else 0.25)), bool(c.get("behind", false)), v.facing * float(c.get("lie", 0.0)))      # (its own fire may not black it out: the Crucible was not to be seen for its smoke, 2026-12-31)
		"embers":
			Elements.embers(L, p, n, hard, way.normalized(), float(c.get("spread", 50.0)))
		"burst":
			Elements.light(L, p, "fire", 2.2, 700.0, 0.5)
			if String(c.get("on", "")) != "foe":      # what goes off at its own hand may not hide the one whose blow it is
				sz = minf(sz, 180.0) + maxf(sz - 180.0, 0.0) * 0.4
			Elements.fireburst(L, p, sz, 1.05, {"hue": 1.0 if c.get("black", false) else 0.0})
		"chips":      # ice
			Elements.chips(L, p, n, hard, fy + 6.0, float(c.get("big", 0.8)), way.angle(), float(c.get("spread", 1.0)))
		"spikes":
			if foe != null:      # it comes up behind them, and only its low splinters before: over them it hid the hero and his name
				Elements.spikes(_behind_row(v, foe.side, L, 2.5), foot + Vector2(0, -6), sz * randf_range(0.85, 1.1), n, {"lean": v.facing * randf_range(0.15, 0.4)})
				Elements.spikes(L, foot + Vector2(randf_range(-22, 22), -3), sz * 0.28, 3, {"lean": v.facing * randf_range(0.0, 0.25), "delay": 0.05, "wide": 0.5})      # (upright, and above the floor line: they lay slanting over his name)
			else:
				Elements.spikes(L, foot + Vector2(randf_range(-10, 10), 0), sz * randf_range(0.7, 1.15), randi_range(maxi(2, n - 3), n), {"lean": v.facing * randf_range(0.1, 0.5), "wide": randf_range(0.3, 0.55)})
		"arc":      # lightning along itself, from here to a place `to` (rig px on the same bone)
			var to := at(v, {"on": c.get("to_on", c.get("on", "floor")), "at": c.get("to", [0, 0])})
			Elements.stroke(L, p, to, {"w": float(c.get("w", 1.8)), "forks": 2, "jag": 0.16, "last": float(c.get("for", 0.16))})
			Elements.light(L, p, "lightning", 1.6, 500.0, 0.14)
		"light":
			Elements.light(L, p, String(c.get("e", "fire")), hard, sz, float(c.get("for", 0.4)))
		"drawn":      # the air goes in there, and what is loose in it
			for i in 5:
				var q0 := p + Vector2(v.facing * randf_range(220.0, 520.0), randf_range(-150.0, 170.0)) * hard
				Elements.smoke(L, q0, sz * randf_range(0.7, 1.2), 0.75, Color(Color(String(c.get("col", "8f806b"))), 0.30), {"rise": (p - q0) * 1.25, "thick": 0.6, "from": 6.0})
			Elements.drawn_in(L, p, 240.0 * hard, n, 0.55)
		"fall":      # down on them from above: "of" ice, or pieces of "col"
			var top := p + Vector2(randf_range(-60.0, 60.0), -float(c.get("from", 560.0)))
			var secs := float(c.get("for", 0.3))
			if String(c.get("of", "")) == "ice":
				for i in n:
					Elements.lance(L, top + Vector2(randf_range(-70, 70), randf_range(-40, 40)), p + Vector2(randf_range(-0.5, 0.5) * sz, 0), secs, randf_range(60.0, 96.0) * hard, 0.0, 0.03 * i)
			else:
				_hurl(L, top, p, secs, {"n": n, "col": c.get("col", "6b5a47"), "high": 0.0, "big": c.get("big", 1.2)}, hard)
		"powder":
			Elements.blast(L, p, foot, hard)

## Something leaves the figure and crosses the room to those the move is aimed at.
static func send(v: UiUnit, c: Dictionary) -> void:
	var L: Node = v.main.fx_layer
	var from := at(v, c)
	var line := aimed(v)
	if from == Vector2.INF or line.is_empty() or not is_instance_valid(L):
		return
	if c.get("last", false):
		line = [line[-1]]
	var secs := float(c.get("for", 0.3))
	var k := float(c.get("hard", 1.0))
	for i in line.size():
		var t: UiUnit = line[i]
		var to: Vector2 = t.position + t.body_point() + Vector2(0, float(c.get("low", 0.0)) * v.bone.ds)
		var foot: Vector2 = t.position + t.floor_point()
		match String(c.what):
			"fire":
				var hi := _over(v, t, from, to)
				Elements.fireball(L, from, to, secs, 58.0 * k, bool(c.get("black", false)), 36.0 if hi == Vector2.INF else maxf(36.0, (from.y + to.y) - 2.0 * hi.y))      # (the middle of its bow is pulled up twice as far as it goes)
			"water", "venom":
				var kind: Dictionary = _wet(c) if c.has("wet") else Elements.CLEAR if String(c.what) == "water" else Elements.VENOM
				for j in 4:
					Elements.gout(L, from, to + Vector2(0, randf_range(-14, 14) * minf(j, 1.0)), secs, [78.0, 66.0, 54.0, 42.0][j] * k, kind, float(c.get("high", 34.0)) + [0.0, 16.0, -14.0, 14.0][j], 0.035 * j)
				for j in 5:
					var u := 0.2 + 0.15 * j
					Elements.drip(L, from.lerp(to, u) + Vector2(0, 6), foot.y + randf_range(-4, 8), secs * u, kind)
			"molten":      # one gout of it through the air; "of" bronze or wine
				Molten.fling(L, from, to, secs, float(c.get("high", 60.0)), float(c.get("size", 60.0)) * v.bone.ds, String(c.get("of", "bronze")))
			"deluge":      # one body of it from there to over their heads, and straight down on each
				var crest := Vector2(to.x, to.y - 96.0 - 20.0 * i)
				Elements.gout(L, from, crest, secs * 0.72, 104.0 * k, _wet(c), float(c.get("high", 40.0)))
				Elements.gout(L, from + Vector2(0, 16), crest + Vector2(-20.0 * v.facing, 10), secs * 0.74, 84.0 * k, _wet(c), float(c.get("high", 40.0)) - 14.0, 0.03)
				Breaker.fall(L, crest, foot, float(c.get("size", 300.0)) * randf_range(0.92, 1.08), secs * 0.62 + 0.05 * i, 1.0 if i % 2 else -1.0, _wet(c))
			"jet":      # a tongue of fire that keeps its root where it comes out: over to the floor before the first of them, and along it under the rest ("black" for the heretics')
				if i == line.size() - 1:
					_jet(L, from, (line[0] as UiUnit).position + (line[0] as UiUnit).floor_point(), foot, secs, k, bool(c.get("black", false)))
			"fissure":      # the floor opens from there to under the last of them; "of" fire: and that comes up out of it (scripts/fissure_fx.gd)
				if i == line.size() - 1:
					var a0 := Vector2(from.x, foot.y - 6.0)
					Fissure.open(L, a0, foot + Vector2(50.0 * v.facing, -6.0), secs, 17.0 * k, float(c.get("hold", 0.8)), String(c.get("of", "fire")) == "ice")
					if String(c.get("of", "fire")) == "fire":
						L.get_tree().create_timer(secs * 0.25).timeout.connect(func(): if is_instance_valid(L): _along(L, a0, foot + Vector2(30.0 * v.facing, -5.0), secs * 0.95, "fire", k * 0.9, c))
			"breaker":      # a wave: it comes up out of the floor, stands, and breaks over the whole line (scripts/breaker_fx.gd)
				if i == line.size() - 1:
					Breaker.roll(L, Vector2(from.x, foot.y), Vector2(foot.x + 120.0 * v.facing, foot.y), secs, float(c.get("size", 220.0)) * v.bone.ds, absf((line[0] as UiUnit).position.x - from.x))
			"flood":      # bronze along the floor, under the whole line
				if i == line.size() - 1:
					Molten.flood(L, Vector2(from.x, foot.y - 4.0), foot + Vector2(30.0 * v.facing, -4.0), secs, float(c.get("size", 130.0)) * v.bone.ds)
			"frost":
				var n := int(c.get("n", 6))
				var top_ := _over(v, t, from, to)      # over the heads of those it is not meant for
				var lift := 0.0 if top_ == Vector2.INF else minf(0.0, 2.2 * (top_.y - minf(from.y, to.y)))
				for j in n:
					var s := (float(j) / maxf(n - 1, 1.0) - 0.5) * 2.0
					Elements.lance(L, from, to + Vector2(randf_range(-12, 12), s * 34.0), secs, randf_range(46.0, 78.0) * k, s * (74.0 if lift == 0.0 else 30.0) + minf(float(c.get("high", -20.0)), lift), 0.014 * j)
			"lightning":
				Elements.light(L, from.lerp(to, 0.5), "lightning", 2.4 * k, 1100.0, 0.22)
				# from one to the next, as lightning takes a row, and over whoever it is not meant for; one thick bar went through all four (2026-12-31)
				var a := from if i == 0 else (line[i - 1] as UiUnit).position + (line[i - 1] as UiUnit).body_point() + Vector2(0, -72.0)
				var hi := _over(v, t, from, to) if i == 0 else Vector2(lerpf(a.x, to.x, 0.5), minf(a.y, to.y) - randf_range(96.0, 138.0))      # (it went through three chests: now it leaps off one man's shoulders, over, and down on the next)
				var w := maxf(1.7, 3.0 * k * pow(0.84, i))
				if hi == Vector2.INF:
					Elements.stroke(L, a, to, {"w": w, "jag": 0.12, "forks": 7, "last": 0.30, "delay": 0.04 * i})
				else:
					Elements.stroke(L, a, hi, {"w": w, "jag": 0.13, "forks": 4, "last": 0.30, "delay": 0.04 * i})
					Elements.stroke(L, hi, to, {"w": w * 0.9, "jag": 0.13, "forks": 4, "last": 0.30, "delay": 0.04 * i})
			"void":
				SpellFx.fly(L, from, to, "void", k > 1.2)
			"hurl":
				var top2 := _over(v, t, from, to) if c.get("ball", false) else Vector2.INF      # shot goes in a bow over those it is not meant for
				_hurl(L, from, to, secs, c if top2 == Vector2.INF else c.merged({"high": maxf(float(c.get("high", 60.0)), ((from.y + to.y) * 0.5 - top2.y) / 1.3)}, true), k)
			"gust":
				_gust(L, from, to, secs, String(c.get("of", "steam")), k)
			"tether":      # "of" (TetherFx.LOOK), stays "hold" s, goes back in "home" s
				var me := func() -> Vector2: return at(v, c) if is_instance_valid(v) else Vector2.INF
				var it := func() -> Vector2: return t.core_point() + Vector2(0, float(c.get("low", 0.0))) if is_instance_valid(t) else Vector2.INF
				Tether.cast(L if _between(v, t).is_empty() else _behind_row(v, t.side, L, secs + float(c.get("hold", 0.5)) + float(c.get("home", 0.25)) + 0.5), me, it, String(c.get("of", "chain")), [secs, float(c.get("hold", 0.5)), float(c.get("home", 0.25))], {"bow": float(c.get("high", 60.0)) * -1.0, "fat": k, "over": not _between(v, t).is_empty(), "brings": c.get("brings", false)})
			"clang":      # the sound itself goes out, and is with them when they flinch
				if i == 0:
					Clang.ring(L, from, foot.y, absf(to.x - from.x) / 0.70, secs * 1.6, v.facing, String(c.get("of", "dust")), k)
			"along":
				if i == line.size() - 1:      # one thing runs down the whole line
					_along(L, Vector2(from.x, foot.y), foot, secs, String(c.get("of", "dust")), k, c)

## The heretics' fire is black, with a violet edge, as the painters have it.
static func _flame(L: Node, p: Vector2, tall: float, dur: float, wind: Vector2, black: bool, soot := 0.6, solid := false, lie := 0.0) -> void:      # lie: 1 blown flat to the side it is meant for, -1 to the other
	var r := Elements.flame(L, p, tall, dur, {"turn": lie * PI * 0.5 + (randf_range(-0.10, 0.10) if lie != 0.0 else 0.0), "wind": wind + Vector2(randf_range(-0.1, 0.1), 0.0), "smoke": soot, "hue": 1.0 if black else 0.0})
	if r != null and solid and not black:      # a great fire behind somebody has a body of its own: thin as it was, the wall shone through and it was yellow paper (2026-12-31)
		(r.material as ShaderMaterial).set_shader_parameter("crisp", 0.85)
		(r.material as ShaderMaterial).set_shader_parameter("gain", 1.7)
	if r != null and black:
		(r.material as ShaderMaterial).set_shader_parameter("crisp", 0.8)

## Fire under pressure: flat at its root, standing up where it strikes the floor, no two tongues alike; the root burns as long as the rest of it runs.
static func _jet(L: Node, from: Vector2, near: Vector2, far: Vector2, secs: float, k: float, black: bool) -> void:
	var way := signf(near.x - from.x)
	var down := Vector2(lerpf(from.x, near.x, 0.72), near.y - 8.0)
	var bend_ := Vector2(lerpf(from.x, near.x, 0.42), from.y + 10.0)
	var air := maxi(4, int(from.distance_to(down) / 22.0))
	var run := maxi(3, int(absf(far.x - down.x) / 26.0))
	var n := air + run
	for i in n + 1:
		var p: Vector2
		var flat := 1.0
		if i <= air:
			var u := float(i) / air
			p = from.lerp(bend_, u).lerp(bend_.lerp(down, u), u)
			flat = lerpf(1.0, 0.72, u)
		else:
			p = down.lerp(Vector2(far.x + 40.0 * way, far.y - 4.0), float(i - air) / run)
			flat = randf_range(0.25, 0.6)
		var v := float(i) / n
		var tall := k * lerpf(44.0, 96.0, smoothstep(0.0, 0.5, v)) * (randf_range(0.7, 1.0) if i % 3 else randf_range(1.1, 1.35)) * lerpf(1.0, 0.7, smoothstep(0.7, 1.0, v))
		_flame(L, p + Vector2(randf_range(-8, 8), randf_range(-6, 6)), tall, randf_range(0.34, 0.58), Vector2(way * 0.35, 0.0), black, 0.10 if v > 0.5 else 0.0, false, way * flat)
		if i % 2 == 0:      # it is still coming
			_flame(L, from + Vector2(way * randf_range(6.0, 60.0), randf_range(-5, 5)), k * randf_range(44.0, 70.0), randf_range(0.22, 0.36), Vector2(way * 0.4, 0.0), black, 0.0, false, way)
		if i % 4 == 0:
			Elements.embers(L, p, 3, 0.9, Vector2(way, -0.5), 40.0)
			Elements.light(L, p, "fire", 1.5 if not black else -0.5, 420.0, 0.3)
		await L.get_tree().create_timer(secs / n).timeout
		if not is_instance_valid(L):
			return

## Pieces of something thrown: each turns as it flies, casts its bit of dust when it strikes.
static func _hurl(L: Node, from: Vector2, to: Vector2, secs: float, c: Dictionary, k: float) -> void:
	var col := Color(String(c.get("col", "6b5a47")))
	var hot := bool(c.get("hot", false)) or (col.r > 0.85 and col.g < 0.75)      # a coal, a rivet: it is seen by its own light, and as a streak
	for i in int(c.get("n", 5)):
		var s := randf_range(6.0, 14.0) * k * float(c.get("big", 1.0))
		var P := Polygon2D.new()
		if hot:
			var add := CanvasItemMaterial.new()
			add.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
			for q in [[s * 7.0, s * 0.85, Color(1.0, 0.32, 0.06, 0.55)], [s * 4.2, s * 0.42, Color(1.0, 0.72, 0.28, 0.95)], [s * 1.3, s * 0.5, Color(1.0, 0.95, 0.78, 1.0)]]:      # the glow it leaves, the light of it, its white heart
				var l := Line2D.new()
				l.points = PackedVector2Array([Vector2(-float(q[0]), 0), Vector2.ZERO])
				l.width = float(q[1])
				l.begin_cap_mode = Line2D.LINE_CAP_ROUND
				l.end_cap_mode = Line2D.LINE_CAP_ROUND
				l.gradient = Elements.ramp([Color(q[2], 0.0), Color(q[2], (q[2] as Color).a * 0.35), q[2]])
				l.material = add
				P.add_child(l)
		elif bool(c.get("ball", false)):      # shot is round iron: one dark ball with a little light on it, and the streak of its own speed (flat slates, graders, 2027-01-01)
			var rr := s * 1.05
			var streak := Line2D.new()
			streak.points = PackedVector2Array([Vector2(-rr * 7.0, 0), Vector2.ZERO])
			streak.width = rr * 1.7
			streak.gradient = Elements.ramp([Color(0.12, 0.12, 0.13, 0.0), Color(0.12, 0.12, 0.13, 0.42)])
			P.add_child(streak)
			for q in [[rr, Color(0.06, 0.06, 0.07), Vector2.ZERO], [rr * 0.84, col, Vector2.ZERO], [rr * 0.42, col.lightened(0.28), Vector2(-rr * 0.2, -rr * 0.34)]]:
				var disc := Polygon2D.new()
				var ring := PackedVector2Array()
				for m in 20:
					ring.append(Vector2.from_angle(TAU * m / 20.0) * float(q[0]) + (q[2] as Vector2))
				disc.polygon = ring
				disc.color = q[1]
				P.add_child(disc)
		else:      # broken, no two alike: long or flat, three faces, a dark edge only on the side away from the light. Six even corners and a black outline were pebbles and wooden nuts (six rulers, 2026-12-31)
			var m := randi_range(4, 6)
			var slim := Vector2(randf_range(1.0, 1.75) * float(c.get("long", 1.0)), randf_range(0.5, 0.85))
			var pts := PackedVector2Array()
			for q in m:
				pts.append(Vector2.from_angle(TAU * (q + randf_range(-0.38, 0.38)) / m) * s * randf_range(0.6, 1.15) * slim)
			P.polygon = pts
			P.color = col.darkened(randf_range(0.22, 0.45))
			var heart := Vector2(randf_range(-0.3, 0.3), randf_range(-0.25, 0.25)) * s
			for q in m:
				var face := Polygon2D.new()
				face.polygon = PackedVector2Array([pts[q], pts[(q + 1) % m], heart])
				var up_ := clampf(-((pts[q] + pts[(q + 1) % m]) * 0.5 - heart).normalized().y, -1.0, 1.0)
				face.color = col.lerp(Color.WHITE, 0.10 + 0.16 * up_) if up_ > 0.0 else col.darkened(-up_ * 0.5)
				P.add_child(face)
				if up_ < 0.1:
					var ink := Line2D.new()
					ink.points = PackedVector2Array([pts[q], pts[(q + 1) % m]])
					ink.width = 1.5
					ink.default_color = Color(col.darkened(0.8), 0.8)
					P.add_child(ink)
		P.position = from
		P.visible = false
		L.add_child(P)
		var a := from + Vector2(randf_range(-26, 26), randf_range(-20, 20)) * k
		var b := to + Vector2(randf_range(-24, 24), randf_range(-46, 40))
		var up := float(c.get("high", 60.0)) * randf_range(0.7, 1.3)
		var spin := randf_range(-9.0, 9.0)
		var late := 0.0 if i == 0 else randf_range(0.0, 0.10)
		var tw := P.create_tween()
		tw.tween_interval(late)
		tw.tween_callback(P.show)
		tw.tween_method(func(u: float) -> void:
			P.position = a.lerp(b, u) - Vector2(0, 4.0 * up * u * (1.0 - u))
			P.rotation = ((b - a) - Vector2(0, 4.0 * up * (1.0 - 2.0 * u))).angle() if hot or bool(c.get("ball", false)) else spin * u * secs * 2.0, 0.0, 1.0, maxf(0.05, secs - late))      # those that leave late fly faster: all of it arrives with the blow
		tw.tween_callback(func() -> void:
			if hot:
				Elements.sparks(L, b, 5, b.y + 60.0, 0.6, Vector2(0, -1), Color("ffb060"))
			else:
				ElemFx.shards(L, b, col, 3, {"dir": -PI / 2, "spread": 1.4, "vmin": 60.0, "vmax": 220.0, "smin": 2.0, "smax": 4.0}))
		tw.tween_callback(P.queue_free)

## Breath, steam, reek: it rolls over them and past, thick in the middle, torn at its front.
static func _gust(L: Node, from: Vector2, to: Vector2, secs: float, of: String, k: float) -> void:
	var col: Color = {"steam": Color(0.84, 0.86, 0.87, 0.60), "cold": Color(0.80, 0.90, 0.95, 0.34), "fume": Elements.FUME, "smoke": Color(0.20, 0.18, 0.17, 0.66), "dust": Color(0.55, 0.48, 0.39, 0.5), "void": Color(0.10, 0.075, 0.14, 0.8), "spores": Color(0.62, 0.60, 0.30, 0.42)}.get(of, Elements.STEAM)
	var way := to - from
	way.y += 34.0      # it is heavy, and rolls in low: breast high, not over their faces
	for i in 15:
		var u := i / 14.0
		var side := way.orthogonal().normalized() * randf_range(-40.0, 40.0) * (0.15 + u) * k
		Elements.smoke(L, from + side * 0.15, lerpf(26.0, 168.0, pow(u, 1.2)) * lerpf(minf(k, 1.0), k, u) * randf_range(0.8, 1.2), secs * 2.2 + 0.5, Color(col, col.a * lerpf(0.5, 0.66, u)), {"delay": secs * 0.6 * u, "rise": (way * randf_range(0.70, 1.28) + side) / (secs * 2.2 + 0.5) * 1.35, "from": 1.0 + 3.0 * u, "thick": 0.6, "flat": 0.72})

## Something runs over the floor from its foot to theirs, and is under each of them as it passes.
static func _along(L: Node, from: Vector2, to: Vector2, secs: float, of: String, k: float, c: Dictionary) -> void:
	var burning := of in ["fire", "black"]
	var n := clampi(int(from.distance_to(to) / (21.0 if burning else 62.0)), 3, 44 if burning else 16)      # fire runs as one front, low and lying over; sixty points apart they were a row of camp fires (2026-12-31)
	for i in n + 1:
		var u := float(i) / n
		var p := from.lerp(to, u) + Vector2(randf_range(-9, 9), randf_range(-7, 9))
		var s := k * lerpf(0.65, 1.15, u)
		match of:
			"fire", "black":
				_flame(L, p + Vector2(0, randf_range(-4, 5)), s * (randf_range(34.0, 58.0) if i % 4 else randf_range(66.0, 92.0)), randf_range(0.34, 0.66), Vector2(signf(to.x - from.x) * 0.25, 0.0), of == "black", 0.15, false, signf(to.x - from.x) * randf_range(0.25, 0.6))
				if i % 3 == 0:
					Elements.embers(L, p, 3, 0.7, Vector2(0, -1), 40.0)
				if i % 9 == 0:
					Elements.light(L, p, "fire", 1.3, 420.0, 0.3)
			"ice":
				if i % 3 != 1:      # here a clump, there one splinter, there only rime: the same four crystals every step were a fence
					Elements.spikes(L, p + Vector2(randf_range(-14, 14), 0), s * (randf_range(54.0, 84.0) if i % 3 == 0 else randf_range(24.0, 42.0)), randi_range(3, 5) if i % 3 == 0 else randi_range(1, 2), {"lean": signf(to.x - from.x) * randf_range(0.25, 0.7), "hold": randf_range(0.18, 0.42), "wide": randf_range(0.3, 0.62)})
				Elements.smoke(L, p, 90.0 * s, 0.8, Elements.COLD, {"flat": 0.5})
			"water":
				Elements.crown(L, p + Vector2(0, -16), 92.0 * s, 0.0, _wet(c))      # (it lay over names and life bars, which stand under the floor line)
				if i % 2 == 0:
					Elements.crown(L, p + Vector2(24, -12), 54.0 * s, 0.05, _wet(c))
			_:
				ElemFx.shards(L, p + Vector2(0, -4), Color(String(c.get("col", "6b5a47"))), 3, {"dir": -PI / 2, "spread": 0.7, "vmin": 90.0, "vmax": 260.0 * k, "smin": 3.0, "smax": 7.0 * k})
				Elements.smoke(L, p, 104.0 * s, 0.8, Color(0.55, 0.49, 0.42, 0.42), {"flat": 0.5, "rise": Vector2(0, -16), "from": 2.0})
		await L.get_tree().create_timer(secs / n).timeout
		if not is_instance_valid(L):
			return

## What runs out of a comb: dark, thick, and gold where it is thin.
const BRONZE := {"eats": Vector3(0.1, 0.9, 5.0), "milk": Color(2.6, 1.15, 0.22, 0.94), "smooth_": 0.9}      # molten: it gives its own light
const HONEY := {"eats": Vector3(0.5, 2.1, 7.0), "milk": Color(0.42, 0.24, 0.04, 0.5), "smooth_": 0.8}

static func _wet(c: Dictionary) -> Dictionary:
	return {"clear": Elements.CLEAR, "venom": Elements.VENOM, "blood": Elements.BLOOD, "honey": HONEY, "bronze": BRONZE}.get(String(c.get("wet", "clear")), Elements.CLEAR)

## A piece that is its own (a god's broken-off hand, a man who lets go of a rope) goes over to whoever it is meant for and is there when it lands: from "t" to "there", held till "stay", home
## by "home". What the keys do with it goes on on top of that; "at": where from the foe's feet its pivot comes to stand.
static func _carry(v: UiUnit, q: Dictionary, u: float) -> void:
	var on := String(q.on)
	var foes := aimed(v)
	if foes.is_empty() or not v.bone.bones().has(on) or u < float(q.t) or u > float(q.home):
		return
	var k := 1.0
	if u < float(q.there):
		k = (u - float(q.t)) / (float(q.there) - float(q.t))
		k = k * k * (3.0 - 2.0 * k)
	elif u > float(q.stay):
		k = 1.0 - (u - float(q.stay)) / (float(q.home) - float(q.stay))
		k = k * k * (3.0 - 2.0 * k)
	var foe: UiUnit = foes[-1] if q.get("last", false) else foes[0]
	var a: Array = q.get("at", [0, 0])
	var B: Dictionary = v.bone.bones()
	var rest := v.position + v.sprite.position + v.bone._root() * Vector2(B[on].pivot[0], B[on].pivot[1])
	var want := foe.position + foe.floor_point() + Vector2(float(a[0]) * v.facing, float(a[1])) * v.bone.ds
	v.bone.shifts[on] = Vector2(v.bone.shifts.get(on, Vector2.ZERO)) + v.bone._root().affine_inverse().basis_xform(want - rest) * k

## Called every frame: what of the clip's cues has come due.
static func run(v: UiUnit, dt: float) -> void:
	var mp: MotionPlayer = v.mp
	var c: Dictionary = {}
	var u := 0.0
	var holder: Dictionary = {}
	if not mp.act.is_empty():
		c = mp.act.clip
		u = float(mp.act.t) / float(c.dur)
		holder = mp.act
	elif mp.life != null and not mp.life.act.is_empty():      # a small act, while it waits
		c = mp.life.act.clip
		u = float(mp.life.act.t) / float(c.dur)
		holder = mp.life.act
	if not c.has("cues") or v.main == null or v.main.get("fx_layer") == null or not v.is_visible_in_tree():
		return
	if not holder.has("cued"):
		holder.cued = {}
	for i in (c.cues as Array).size():
		var q: Dictionary = c.cues[i]
		if String(q.do) == "carry":
			_carry(v, q, u)
			continue
		var next := float(holder.cued.get(i, float(q.t)))
		if u < next or u > float(q.get("till", 9.0)) + 0.02:
			continue
		fire(v, q)
		holder.cued[i] = u + maxf(float(q.every), dt) / (float(c.dur) / mp.rate()) if q.has("every") else 1e9

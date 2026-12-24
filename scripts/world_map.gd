class_name WorldMap
extends RefCounted
## The map of the descent as a thing of its world (Cole, 2026-12-23: "its own material and ink"): a sail, eel skins, a floor of mosaic, a slate, a sheet
## of bronze... one lit picture a world (tools/art/maps), two small things that hold it down, and the marks, roads and rings in that world's inks.
## Colours, places and the way each is opened: data/world_maps.json. The old chart (one parchment for all) comes back with `-- --old-maps` on the
## command line or "world_maps": false in settings.json.

const DIR := "res://assets/art/map/worlds/"
const MARKS := "res://assets/art/map/marks/"
const MARK_IDS := ["start", "combat", "elite", "event", "merchant", "shrine", "camp", "hidden", "waypoint", "boss", "compass", "here", "cloud1", "cloud2", "cloud3", "blot1", "blot2", "blot3", "rub", "stroke"]
## Rulers of whom only a part is drawn on the map (a share of the picture): the Cold Star, without the camp under it, and with rays.
const CROP := {"cold_star": Rect2(0.045, 0.079, 0.895, 0.69)}
const TABLE := Rect2(-400, -120, 2400, 1240)

static var _data := {}
static var _world := ""
static var _held := {}       # the pictures of the world the company is in, kept from the door to the way home: the map opens without a wait
static var _asked := {}
static var _mats := {}

static func data() -> Dictionary:
	if _data.is_empty():
		_data = Lighting._json("res://data/world_maps.json")
	return _data

static func has(wk: String) -> bool:
	return bool(UiStyle.settings.get("world_maps", true)) and not OS.get_cmdline_user_args().has("--old-maps") \
		and (data().get("worlds", {}) as Dictionary).has(wk) and ResourceLoader.exists(DIR + wk + ".webp")

static func of(wk: String) -> Dictionary:
	return data().worlds[wk]

# ------------------------------------------------------------------ loading
static func paths(wk: String) -> Array:
	var d := of(wk)
	var out := ["res://assets/art/map/table.webp", DIR + wk + ".webp", DIR + wk + "_0.webp", DIR + wk + "_1.webp"]
	match String(d.open):
		"unroll":
			out.append(DIR + "roll_%s.webp" % wk)
		"turn":
			out.append(DIR + "back_%s.webp" % wk)
		"wipe":
			out += [MARKS + "film.webp", MARKS + "when.webp", MARKS + "rag.webp"]
	for m in MARK_IDS:
		out.append(MARKS + m + ".webp")
	return out

## Asked for on a loader thread when a descent begins or is taken up again, and once more (at no cost) as each fight ends.
static func warm(wk: String) -> void:
	if not has(wk):
		return
	if wk != _world:
		forget()
		_world = wk
	if DisplayServer.get_name() == "headless":
		return
	for p in paths(wk):
		if not _held.has(p) and not _asked.has(p) and ResourceLoader.exists(p) and ResourceLoader.load_threaded_request(p) == OK:
			_asked[p] = true

static func forget() -> void:
	for p in _asked:
		if ResourceLoader.load_threaded_get_status(p) in [ResourceLoader.THREAD_LOAD_IN_PROGRESS, ResourceLoader.THREAD_LOAD_LOADED]:
			ResourceLoader.load_threaded_get(p)   # a request must be collected once, or its picture is never let go
	_asked = {}
	_held = {}
	_mats = {}
	_world = ""

static func tex(p: String) -> Texture2D:
	if not _held.has(p):
		var t: Texture2D = null
		if _asked.has(p):
			_asked.erase(p)
			t = ResourceLoader.load_threaded_get(p)
		if t == null and ResourceLoader.exists(p):
			t = load(p)
		_held[p] = t
	return _held[p]

# ------------------------------------------------------------------ the inks
## The inks at a place: one set a map, but a hanging half burnt has two (the Rime).
static func inks(wk: String, p := Vector2.ZERO) -> Dictionary:
	var d := of(wk)
	return d.other if d.has("burn") and p.x > burn_x(d.burn, p.y) else d

## A road's inks at a place: as above, and dark where it crosses the pale cross of a flag (the Coast).
static func road_inks(wk: String, p: Vector2) -> Dictionary:
	for b in of(wk).get("bands", []):
		if p.x > b[0] and p.y > b[1] and p.x < b[2] and p.y < b[3]:
			return of(wk).other
	return inks(wk, p)

static func burn_x(line: Array, y: float) -> float:
	for i in line.size() - 1:
		if y <= float(line[i + 1][0]):
			return lerpf(line[i][1], line[i + 1][1], clampf(inverse_lerp(line[i][0], line[i + 1][0], y), 0.0, 1.0))
	return line[line.size() - 1][1]

static func _mat(k: Dictionary, figure := "") -> ShaderMaterial:
	var id := "%s%s" % [k.ink + k.fill + k.red, figure]
	if not _mats.has(id):
		var m := ShaderMaterial.new()
		m.shader = load("res://shaders/map_figure.gdshader" if figure != "" else "res://shaders/map_mark.gdshader")
		m.set_shader_parameter("ink", Color(k.ink))
		if figure != "":
			m.set_shader_parameter("wash", Color(k.fill).lerp(Color(k.wash), 0.25))
			var tones: Array = (data().get("rulers", {}) as Dictionary).get(figure, [0.13, 0.34])
			m.set_shader_parameter("low", float(tones[0]))
			m.set_shader_parameter("high", float(tones[1]))
		else:
			for q in ["fill", "red", "wash"]:
				m.set_shader_parameter(q, Color(k[q]))
		_mats[id] = m
	return _mats[id]

## A player's own ink for the courses drawn in co-op: on a dark map it is paint, not ink.
static func coop_ink(wk: String, col: Color) -> Color:
	return col if not has(wk) or bool(of(wk).light) else col.lerp(Color.WHITE, 0.62)

static func coop_base(wk: String) -> Color:
	return Color("2b1d12") if not has(wk) or bool(of(wk).light) else Color("e8e2d0")

# ------------------------------------------------------------------ the map
static func _pic(parent: Node, t: Texture2D, r: Rect2, col := Color.WHITE) -> TextureRect:
	var x := TextureRect.new()
	x.texture = t
	x.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	x.stretch_mode = TextureRect.STRETCH_SCALE
	x.position = r.position
	x.size = r.size
	x.modulate = col
	x.mouse_filter = Control.MOUSE_FILTER_IGNORE
	parent.add_child(x)
	return x

static func _at(parent: Node, id: String, c: Vector2, px: float, col := Color.WHITE) -> TextureRect:
	return _pic(parent, tex(MARKS + id + ".webp"), Rect2(c - Vector2(px, px) / 2.0, Vector2(px, px)), col)

static func _mark(parent: Node, id: String, c: Vector2, px: float, k: Dictionary) -> TextureRect:
	var t := _at(parent, id, c, px)
	t.material = _mat(k)
	return t

static func _word(ui, text: String, r: Rect2, fs: int, k: Dictionary, parent: Node) -> Label:
	# a long name breaks where its two lines come out most alike
	var f: FontFile = UiStyle.font_sc
	var wide := func(s: String) -> float: return f.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	var lines := [text]
	if wide.call(text) > r.size.x - 8.0:
		var words := text.split(" ")
		for i in range(1, words.size()):
			var two := [" ".join(words.slice(0, i)), " ".join(words.slice(i))]
			if lines.size() == 1 or maxf(wide.call(two[0]), wide.call(two[1])) < maxf(wide.call(lines[0]), wide.call(lines[1])):
				lines = two
	var l: Label = ui._lbl("\n".join(lines), r.position, r.size, fs, f, Color(k.fill), parent)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	# words get lost on cloth, leaf and stone: they are lettered light on a stroke of the map's own ink, a stroke a line
	l.add_theme_color_override("font_color", Color(k.fill))
	for i in lines.size():
		var w: float = wide.call(lines[i]) + 34.0
		var h: float = l.get_line_height()
		var st := _pic(parent, tex(MARKS + "stroke.webp"), Rect2(r.position + Vector2((r.size.x - w) / 2.0, i * h + 1.0), Vector2(w, h - 1.0)), Color(Color(k.ink), 0.92))
		parent.move_child(st, l.get_index())
	return l

## Where a name is lettered under its room.
static func _name_box(c: Vector2, nodes: Dictionary) -> Rect2:
	var r := Rect2(c + Vector2(-85, 50), Vector2(170, 44))
	for id in nodes:      # a room of the column before may lie level with it: the name makes way
		if r.grow(24.0).has_point(place(nodes[id])):
			r.position.x += 28.0
			break
	return r

static func rect(a: Array) -> Rect2:
	return Rect2(a[0], a[1], a[2], a[3])

static func place(n: Dictionary) -> Vector2:
	return Vector2(150 + n.layer * (1300.0 / (Run.layers() - 1)), 116 + n.x * 790)

## How much smaller the marks are where the columns stand close (the Long Road's twenty), so that no room touches the next.
static func crowd() -> float:
	return clampf(1300.0 / (Run.layers() - 1) / 90.0, 0.78, 1.0)

## Everything that lies on the table for this world, in `chart`; `ui` is the run's screen (RunUI), which keeps the pen's progress.
static func lay(ui, chart: Control, wk: String, fresh: bool) -> void:
	var d := of(wk)
	var sheet := _pic(chart, tex(DIR + wk + ".webp"), rect(d.rect))
	sheet.name = "Sheet"
	var nodes: Dictionary = Run.r.map.nodes
	var nexts := Run.next_nodes()
	var at: String = String(Run.r.at)
	# the ground is rubbed back under every mark, so nothing of the land runs through one
	for id in nodes:
		var n: Dictionary = nodes[id]
		var c := place(n)
		var known: bool = n.revealed or n.visited
		_at(chart, "rub", c, ((160.0 if nexts.has(id) else 140.0) if known else 112.0) * crowd(), Color(Color(inks(wk, c).rub), 0.88 if known else 0.62))
	# a warm light under the rooms one may enter now, slowly breathing
	var glow := Control.new()
	glow.mouse_filter = Control.MOUSE_FILTER_IGNORE
	chart.add_child(glow)
	for id in nexts:
		var c := place(nodes[id])
		var k := inks(wk, c)
		_at(glow, "rub", c, 182.0 * crowd(), Color(Color(k.red).lerp(Color("d08a40"), 0.35), 0.46))
	if nodes.has(at):      # and the light of the company's lantern where it stands
		_at(glow, "rub", place(nodes[at]), 216.0 * crowd(), Color(1.0, 0.76, 0.30, 0.62))
	if not UiStyle.reduced_motion():
		var br := glow.create_tween().set_loops()
		br.tween_property(glow, "modulate:a", 0.45, 1.3).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
		br.tween_property(glow, "modulate:a", 1.0, 1.3).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	var roads := Control.new()
	roads.size = ui.size
	roads.mouse_filter = Control.MOUSE_FILTER_IGNORE
	chart.add_child(roads)
	var ways := {}      # each road's line, found once: the pen draws this again every frame as it goes
	for id in nodes:
		for l in nodes[id].links:
			ways[String(id) + String(l)] = way(ui, nodes, String(id), String(l))
	roads.draw.connect(func(): _roads(ui, roads, wk, nodes, nexts, at, ways))
	ui._start_quill(roads)
	if ui._lock():
		ui._lay_ink(chart)
	_mark(chart, "compass", Vector2(119, 775), 106, d).modulate.a = 0.92
	var ruler: String = String(Run.r.get("commission", ""))
	for id in nodes:
		_room(ui, chart, wk, id, nodes[id], nexts, at, ruler)
	_key(ui, chart, wk)
	var cart := _pic(chart, load("res://assets/art/map/cartouche.png"), Rect2(540, 120, 520, 74), Color(0, 0, 0, 0.42))
	cart.position += Vector2(5, 6)
	_pic(chart, cart.texture, Rect2(540, 120, 520, 74))
	var ttl: Label = ui._lbl(Run.world_name(), Vector2(560, 128), Vector2(480, 56), 34, UiStyle.font_bl, ui.MAP_RUB, chart)
	ttl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	ttl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	ttl.autowrap_mode = TextServer.AUTOWRAP_OFF
	# the two things that hold it down
	var held := []
	for i in (d.things as Array).size():
		held.append(_pic(chart.get_parent(), tex(DIR + "%s_%d.webp" % [wk, i]), rect(d.things[i]), chart.modulate))
	if fresh:
		open(chart, sheet, wk, held)

static func _line(cv: Control, p: PackedVector2Array, k: Dictionary, col: String, w: float, a := 1.0, edge := 2.4, ea := 0.62) -> void:
	if p.size() < 2:
		return
	cv.draw_polyline(p, Color(Color(k.halo), ea * a), w + edge * 2.0, true)
	cv.draw_polyline(p, Color(Color(k[col]), a), w, true)

## A road as short strokes, each in the ink that reads where it lies.
static func _strokes(cv: Control, wk: String, p: PackedVector2Array, col: String, w: float, on: float, off: float, a := 1.0, edge := 2.0, ea := 0.55) -> void:
	var seg := PackedVector2Array()
	var acc := 0.0
	var pen := true
	var out := []
	for i in p.size() - 1:
		var q := p[i]
		var r := p[i + 1]
		var L := q.distance_to(r)
		var s := 0.0
		if pen and seg.is_empty():
			seg.append(q)
		while s < L:
			var e := minf(L, s + (on if pen else off) - acc)
			acc += e - s
			s = e
			var m := q.lerp(r, s / L)
			if pen:
				seg.append(m)
			if acc >= (on if pen else off) - 0.01:
				acc = 0.0
				if pen:
					out.append(seg)
				seg = PackedVector2Array() if pen else PackedVector2Array([m])
				pen = not pen
	if pen and seg.size() > 1:
		out.append(seg)
	for x in out:
		var k: Dictionary = road_inks(wk, x[0]) if col == "road" else inks(wk, x[0])
		cv.draw_polyline(x, Color(Color(k.halo), ea * a), w + edge * 2.0, true)
	for x in out:
		cv.draw_polyline(x, Color(Color((road_inks(wk, x[0]) if col == "road" else inks(wk, x[0]))[col]), a), w, true)

static func _roads(ui, cv: Control, wk: String, nodes: Dictionary, nexts: Array, at: String, ways: Dictionary) -> void:
	var open_ones := []
	for id in nodes:
		var n: Dictionary = nodes[id]
		var seen: bool = n.revealed or n.visited
		for l in n.links:
			var m: Dictionary = nodes[l]
			var known: bool = seen and (m.revealed or m.visited)
			var p: PackedVector2Array = ways[String(id) + String(l)]
			if n.visited and m.visited:
				if l == at and ui._quill < 1.0:
					var part := p.slice(0, int(max(2.0, p.size() * ui._quill)))
					var tip := part[part.size() - 1]
					_solid(cv, wk, part)
					cv.draw_circle(tip, 3.8, Color(road_inks(wk, tip).road))
				else:
					_solid(cv, wk, p)
			elif id == at or (l == at and nexts.has(id)):
				open_ones.append(p)
			elif known:
				_strokes(cv, wk, p, "road", 2.6, 7.0, 7.0, 0.92)
			else:
				_strokes(cv, wk, p, "road", 2.2, 4.0, 8.0, 0.72)
	for p in open_ones:
		_strokes(cv, wk, p, "red", 4.4, 13.0, 7.0, 1.0, 2.4, 0.85)
	var fr: float = clamp((ui._quill - 0.55) / 0.45, 0.0, 1.0)
	for id in nexts:
		var c := place(nodes[id])
		var p: PackedVector2Array = ui._ring_line(c, 47.0 * crowd(), String(id), fr)
		_line(cv, p, inks(wk, c), "red", 5.0, 1.0, 3.0, 0.95)

## The line of one road, from room a to room b.
static func way(ui, nodes: Dictionary, a: String, b: String) -> PackedVector2Array:
	var n: Dictionary = nodes[a]
	var m: Dictionary = nodes[b]
	var known: bool = (n.revealed or n.visited) and (m.revealed or m.visited)
	return _round(ui._road(place(n), place(m), a + b, (44.0 if known else 32.0) * crowd(), 15.0), nodes, a, b)

## A road goes round any room it does not lead to, and stops short of a name; else it would tell the company a wrong way.
## Where the columns stand close (the long road of two worlds) there is less room to give, so it asks for less.
static func _round(line: PackedVector2Array, nodes: Dictionary, a: String, b: String) -> PackedVector2Array:
	var best := line
	var free := _nearest(line, nodes, a, b)
	for berth in [56.0, 50.0, 42.0, 34.0, 27.0]:
		if free >= berth - 4.0:
			break
		for wide in [5200.0, 2200.0, 900.0]:
			var p := _bend(line.duplicate(), nodes, a, b, berth, wide)
			var d := _nearest(p, nodes, a, b)
			if d > free + 1.0:
				free = d
				best = p
			if free >= berth - 4.0:
				break
	for id in [a, b]:
		var m: Dictionary = nodes[id]
		if (m.revealed or m.visited) and (m.type == "boss" or m.get("final", false)):
			best = _short_of(best, _name_box(place(m), nodes).grow(10.0), id == a)
	return best

static func _nearest(p: PackedVector2Array, nodes: Dictionary, a: String, b: String) -> float:
	var d := 9999.0
	for id in nodes:
		if id != a and id != b:
			var c := place(nodes[id])
			for i in p.size() - 1:
				d = minf(d, Geometry2D.get_closest_point_to_segment(c, p[i], p[i + 1]).distance_to(c))
	return d

static func _bend(p: PackedVector2Array, nodes: Dictionary, a: String, b: String, berth: float, wide: float) -> PackedVector2Array:
	var n := p.size()
	for turn in 6:
		var moved := false
		for id in nodes:
			if id == a or id == b:
				continue
			var c := place(nodes[id])
			var at := 0
			for i in range(1, n):
				if p[i].distance_squared_to(c) < p[at].distance_squared_to(c):
					at = i
			var away := p[at] - c
			var d := away.length()
			if at == 0 or at == n - 1 or d >= berth - 0.5:
				continue
			var nrm := (p[mini(n - 1, at + 1)] - p[maxi(0, at - 1)]).normalized().orthogonal()
			if nrm.dot(away) < 0.0 or (d < 2.0 and hash(id) % 2 == 0):
				nrm = -nrm
			var from := p[at]
			for i in range(1, n - 1):
				var s := p[i].distance_to(from)
				p[i] += nrm * (berth - d) * exp(-s * s / wide) * smoothstep(0.0, 30.0, minf(p[i].distance_to(p[0]), p[i].distance_to(p[n - 1])))
			moved = true
		if not moved:
			break
	return p

## Cut where it meets the name; a road that would be all but lost goes up beside it.
static func _short_of(p: PackedVector2Array, box: Rect2, leaves: bool) -> PackedVector2Array:
	if leaves:
		p.reverse()
	var out := PackedVector2Array()
	var long := 0.0
	for i in p.size():
		if box.has_point(p[i]):
			break
		if i > 0:
			long += p[i].distance_to(p[i - 1])
		out.append(p[i])
	if out.size() < p.size() and long < 24.0:
		out = PackedVector2Array()
		for q in p:
			out.append(Vector2(box.position.x - 1.0, q.y) if box.has_point(q) else q)
		for turn in 2:      # its corner taken off
			var soft := PackedVector2Array([out[0]])
			for i in out.size() - 1:
				soft.append(out[i].lerp(out[i + 1], 0.16))
				soft.append(out[i].lerp(out[i + 1], 0.84))
			soft.append(out[out.size() - 1])
			out = soft
		for i in out.size():
			if box.grow(-9.0).has_point(out[i]):
				out[i].x = box.position.x + 9.0
	if leaves:
		out.reverse()
	return out

static func _solid(cv: Control, wk: String, p: PackedVector2Array) -> void:
	var from := 0
	for i in range(1, p.size()):      # cut where the ground changes
		var k := road_inks(wk, p[from])
		if i == p.size() - 1 or road_inks(wk, p[i]) != k:
			_line(cv, p.slice(from, i + 1), k, "road", 4.4)
			from = i

static func _room(ui, chart: Control, wk: String, id: String, n: Dictionary, nexts: Array, at: String, ruler: String) -> void:
	var known: bool = n.revealed or n.visited
	var c := place(n)
	var k := inks(wk, c)
	var live: bool = nexts.has(id)
	var big: bool = n.type in ["boss", "waypoint", "start"]
	var h := hash(id)
	var gone: bool = n.visited and id != at
	if known:
		# its blot: the mark is painted light on a pool of the map's own ink, so it stands before the land on any stuff
		var px := ((112.0 if big else 100.0) + (6.0 if live else 0.0)) * crowd()
		var bl := _at(chart, "blot%d" % (1 + absi(h) % 3), c, px, Color(Color(k.ink), 0.34 if gone else 1.0 if live or id == at else 0.90))
		bl.pivot_offset = bl.size / 2.0
		bl.rotation = (absi(h) / 7 % 62) / 10.0
	if known and n.get("corrupted", false):
		_pic(chart, ui._ink("stain"), Rect2(c - Vector2(56, 56), Vector2(112, 112)), Color(1.25, 1.15, 1.3))
	var b := TextureButton.new()
	b.texture_normal = tex(MARKS + ("%s.webp" % n.type if known else "cloud%d.webp" % (1 + absi(h) / 3 % 3)))
	b.material = _mat(k)
	b.ignore_texture_size = true
	b.stretch_mode = TextureButton.STRETCH_KEEP_ASPECT_CENTERED
	var s := (52.0 if not known else 82.0 if big else 74.0 if live or id == at else 66.0) * crowd()
	b.size = Vector2(s, s)
	b.position = c - b.size / 2.0
	b.pivot_offset = b.size / 2.0
	b.focus_mode = Control.FOCUS_NONE
	b.disabled = not live
	b.modulate.a = 0.55 if gone else 0.92 if not known else 1.0
	ui._room_button(b, id, n, ruler, live)
	chart.add_child(b)
	if id == at:      # its lantern, lit, in colours no other mark has; the room's own sign waits beneath
		b.modulate.a = 0.0
		_at(chart, "here", c, 118.0 * crowd())
	if known and n.get("final", false):
		_word(ui, String(n.final_name), _name_box(c, Run.r.map.nodes), 18, k, chart)
	if n.type == "boss" and known:
		var fp := "res://assets/art/rigs_li/%s/full.webp" % ruler
		if ruler != "" and ResourceLoader.exists(fp):
			_at(chart, "rub", c + Vector2(0, -112), 176, Color(Color(k.rub), 0.72))
			var pic: Texture2D = load(fp)
			if CROP.has(ruler):
				var part := AtlasTexture.new()
				part.atlas = pic
				part.region = Rect2(pic.get_size() * (CROP[ruler] as Rect2).position, pic.get_size() * (CROP[ruler] as Rect2).size)
				pic = part
			var fig := _pic(chart, pic, Rect2(c + Vector2(-65, -182), Vector2(130, 130)).grow(26.0 if CROP.has(ruler) else 0.0))
			if CROP.has(ruler):
				fig.position.y -= 14.0
				var rays := Control.new()
				rays.position = fig.position + fig.size / 2.0
				rays.mouse_filter = Control.MOUSE_FILTER_IGNORE
				rays.draw.connect(func():
					for i in 26:
						var a := i / 26.0 * TAU + sin(i * 7.3) * 0.05
						var u := Vector2(cos(a), sin(a))
						rays.draw_colored_polygon(PackedVector2Array([u.rotated(-0.045) * 64.0, u.rotated(0.045) * 64.0, u * (80.0 + 13.0 * absf(sin(i * 2.1)))]), Color(k.ink)))
				chart.add_child(rays)
			fig.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
			fig.material = _mat(k, ruler)
		_word(ui, Data.ENEMIES[ruler].name if ruler != "" and Data.ENEMIES.has(ruler) else "The ruler", _name_box(c, Run.r.map.nodes), 18, k, chart)

## The key along the foot: every sign as it stands on the map, on its own small blot.
static func _key(ui, chart: Control, wk: String) -> void:
	var items := []
	var total := -18.0
	for it in ui.LEGEND:
		var t: Label = ui._lbl(it[1], Vector2.ZERO, Vector2(10, 28), 19, UiStyle.font_sc, Color.WHITE, chart)
		t.autowrap_mode = TextServer.AUTOWRAP_OFF
		var w: float = t.get_minimum_size().x
		items.append([it[0], t, w])
		total += 36.0 + 5.0 + w + 18.0
	var x := 800.0 - total / 2.0
	var lit: bool = bool(of(wk).light) or of(wk).has("bands")
	if lit:
		var st := _pic(chart, tex(MARKS + "stroke.webp"), Rect2(x - 16.0, 839.0, total + 74.0, 46.0), Color(Color(of(wk).ink), 0.92))
		chart.move_child(st, (items[0][1] as Label).get_index())
	for e in items:
		var c := Vector2(x + 18.0, 862.0)
		var k := inks(wk, c)
		if e[0] != "unknown" and not lit:
			_at(chart, "blot%d" % (1 + items.find(e) % 3), c, 46.0, Color(k.ink))
		_mark(chart, "cloud1" if e[0] == "unknown" else String(e[0]), c, 32.0, k)
		var t: Label = e[1]
		var kt := inks(wk, c + Vector2(24.0 + float(e[2]) / 2.0, 0))
		t.position = Vector2(x + 41.0, 849.0)
		t.size = Vector2(float(e[2]) + 4.0, 28)
		t.add_theme_color_override("font_color", Color(of(wk).fill if lit else kt.text))
		if not lit:
			t.add_theme_color_override("font_outline_color", Color(Color(kt.halo), 0.85))
			t.add_theme_constant_override("outline_size", 5)
		x += 36.0 + 5.0 + float(e[2]) + 18.0

# ------------------------------------------------------------------ taking it out
const WAIT := 0.4      # the ink wipe opens the screen first

static func open(chart: Control, sheet: TextureRect, wk: String, held: Array) -> void:
	var d := of(wk)
	if UiStyle.reduced_motion() or DisplayServer.get_name() == "headless":
		return
	var done := WAIT + 0.32
	match String(d.open):
		"wipe":
			done += _wipe(chart, sheet, d)
		"turn":
			done += _turn(chart, sheet, d, wk)
		_:
			var dur := 1.05 if wk == "barrow" else 0.85      # lead is heavy
			_unroll(chart, Rect2(20, 104, 1560, 812), d, wk, dur)
			done += dur
	# each thing is set down where the map would lift: the near one as soon as its corner lies flat, the far one last
	for i in held.size():
		var h: Control = held[i]
		var home := h.position
		h.modulate.a = 0.0
		h.position = home + Vector2(-26 if i == 0 else 26, -20)
		var tw := h.create_tween()
		tw.tween_interval(done - (0.45 if i == 0 and d.open == "unroll" else 0.12 if i == 0 else 0.0))
		tw.tween_property(h, "modulate:a", 1.0, 0.08)
		tw.parallel().tween_property(h, "position", home, 0.17).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)

## The soft ones: the roll drops in at the left and runs to the right, its underside showing.
static func _unroll(c: Control, r: Rect2, d: Dictionary, wk: String, dur: float) -> void:
	var parent := c.get_parent()
	var clip := Control.new()
	clip.clip_contents = true
	clip.mouse_filter = Control.MOUSE_FILTER_IGNORE
	clip.position.x = -60.0
	clip.size = Vector2(r.position.x + 60.0, 1100.0)
	parent.add_child(clip)
	parent.move_child(clip, c.get_index())
	c.reparent(clip, false)
	c.position.x = 60.0
	var roll := _Roll.new()
	roll.skin = tex(DIR + "roll_%s.webp" % wk)
	roll.edge = Color(d.roll)
	roll.thick = 1.35 if wk in ["silence", "drowned", "mire"] else 1.0
	roll.size = Vector2(100, r.size.y + 28)
	roll.mouse_filter = Control.MOUSE_FILTER_IGNORE
	parent.add_child(roll)
	parent.move_child(roll, clip.get_index() + 1)
	var x0 := r.position.x - 46.0
	roll.position = Vector2(x0, r.position.y - 80.0)
	roll.pivot_offset = Vector2(40, 0)
	roll.rotation_degrees = -4.0
	roll.modulate.a = 0.0
	var tw := roll.create_tween()
	tw.tween_interval(WAIT)
	tw.tween_property(roll, "modulate:a", 1.0, 0.08)
	tw.parallel().tween_property(roll, "position:y", r.position.y - 14.0, 0.24).set_trans(Tween.TRANS_BOUNCE).set_ease(Tween.EASE_OUT)
	tw.parallel().tween_property(roll, "rotation_degrees", 0.0, 0.2)
	tw.tween_method(func(u: float):
		var x := lerpf(x0, r.end.x - 30.0, u)
		roll.position.x = x
		roll.left = 1.0 - u
		roll.queue_redraw()
		if is_instance_valid(clip):
			clip.size.x = x + 46.0 + 60.0, 0.0, 1.0, dur).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN_OUT if wk == "barrow" else Tween.EASE_OUT)
	tw.tween_callback(func():
		if is_instance_valid(clip) and is_instance_valid(c):
			c.reparent(parent, false)
			c.position.x = 0.0
			parent.move_child(c, clip.get_index())
			clip.queue_free())
	tw.tween_property(roll, "modulate:a", 0.0, 0.15)
	tw.tween_callback(roll.queue_free)

class _Roll extends Control:
	var skin: Texture2D
	var edge := Color.WHITE
	var left := 1.0       # how much is still on the roll
	var thick := 1.0
	func _draw() -> void:
		var D := (34.0 + 34.0 * sqrt(left)) * thick
		var ox := 46.0 - D / 2.0
		var y0 := 9.0
		var H := size.y - 18.0
		for k in 12:
			draw_rect(Rect2(ox + D - 4 + k * 2.4, y0 + 4 + k, 2.6, H - 6), Color(0, 0, 0, 0.30 * (1.0 - k / 12.0)))
		for k in 12:      # the map lifting into it
			draw_rect(Rect2(ox - 12 + k, y0, 1.2, H), Color(0, 0, 0, 0.03 + 0.03 * k))
		var n := 24
		var ts := skin.get_size() if skin != null else Vector2.ONE
		for k in n:
			var u := (k + 0.5) / n
			var a := asin(clampf(u * 2.0 - 1.0, -1.0, 1.0)) / PI + 0.5       # round the cylinder
			var lit := 0.34 + 0.78 * pow(maxf(0.0, cos((u - 0.32) * PI * 0.95)), 0.8)
			var r := Rect2(ox + (u - 0.5 / n) * D, y0, D / n + 0.7, H)
			var col := Color(lit, lit * 0.98, lit * 0.94)
			if skin != null:
				draw_texture_rect_region(skin, r, Rect2(fposmod(a * 60.0 - left * 260.0, ts.x - 6.0), 0, 4, ts.y), col)
			else:
				draw_rect(r, edge * col)
		draw_line(Vector2(ox, y0), Vector2(ox, y0 + H), Color(0.08, 0.06, 0.06), 2.0, true)
		draw_line(Vector2(ox + D, y0), Vector2(ox + D, y0 + H), Color(0.08, 0.06, 0.06), 2.4, true)
		for cy in [y0, y0 + H]:      # its turns, seen at either end
			var c := Vector2(46.0, cy)
			var pts := PackedVector2Array()
			for k in 48:
				pts.append(c + Vector2(cos(k / 48.0 * TAU) * D / 2.0, sin(k / 48.0 * TAU) * 8.0 * thick))
			draw_colored_polygon(pts, edge * Color(0.72, 0.70, 0.68))
			var sp := PackedVector2Array()
			var turns := 1.5 + 2.5 * left
			for k in 110:
				var a := k / 110.0 * TAU * turns
				var q := 1.0 - k / 118.0
				sp.append(c + Vector2(cos(a) * D / 2.0 * q, sin(a) * 8.0 * thick * q))
			draw_polyline(sp, Color(0.10, 0.08, 0.07, 0.85), 1.5, true)
			pts.append(pts[0])
			draw_polyline(pts, Color(0.08, 0.06, 0.06), 1.8, true)

## The stiff ones that lie where they are: dust, steam or frost, and a cloth that takes it off. Returns how long it takes.
static func _wipe(chart: Control, sheet: TextureRect, d: Dictionary) -> float:
	var r := Rect2(sheet.position, sheet.size)
	var film := _pic(chart, sheet.texture, r)
	var m := ShaderMaterial.new()
	m.shader = load("res://shaders/map_wipe.gdshader")
	m.set_shader_parameter("film", tex(MARKS + "film.webp"))
	m.set_shader_parameter("when", tex(MARKS + "when.webp"))
	m.set_shader_parameter("thick", Color(d.film[0]))
	m.set_shader_parameter("thin", Color(d.film[1]))
	m.set_shader_parameter("part", Vector4((-8.0 - r.position.x) / r.size.x, (84.0 - r.position.y) / r.size.y, 1616.0 / r.size.x, 868.0 / r.size.y))
	film.material = m
	var path := Curve2D.new()
	var pts: Array = data().wipe
	for i in pts.size():      # the same smooth line tools/art/maps/backs.py drew `when` along
		var p := Vector2(pts[i][0], pts[i][1])
		var a := Vector2(pts[maxi(0, i - 1)][0], pts[maxi(0, i - 1)][1])
		var b := Vector2(pts[mini(pts.size() - 1, i + 1)][0], pts[mini(pts.size() - 1, i + 1)][1])
		path.add_point(p, (a - b) / 6.0, (b - a) / 6.0)
	var rag := _pic(chart, tex(MARKS + "rag.webp"), Rect2(0, 0, 262, 236), Color(d.film[1]).lerp(Color.WHITE, 0.7))
	rag.pivot_offset = rag.size / 2.0
	rag.modulate.a = 0.0
	var L := path.get_baked_length()
	var dur := 1.15
	var go := func(u: float):
		m.set_shader_parameter("at", u)
		var p := path.sample_baked(L * u)
		var q := path.sample_baked(minf(L, L * u + 40.0))
		rag.position = p - rag.size / 2.0
		rag.rotation = lerp_angle(rag.rotation, clampf((q - p).x / 40.0, -1.0, 1.0) * 0.22 + (q - p).y / 160.0, 0.2)
	go.call(0.0)
	var tw := film.create_tween()
	tw.tween_interval(WAIT)
	tw.tween_property(rag, "modulate:a", 1.0, 0.10)
	tw.tween_method(go, 0.0, 1.0, dur).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	tw.tween_property(rag, "modulate:a", 0.0, 0.14)
	tw.parallel().tween_property(rag, "position", Vector2(-170, 720), 0.14)
	tw.parallel().tween_method(func(v: float): m.set_shader_parameter("left", v), 1.0, 0.0, 0.5)
	tw.tween_callback(rag.queue_free)
	tw.tween_callback(film.queue_free)
	return dur - 0.2

## The stiff panels: lying on their faces, turned over where they lie, down on the table with a knock; then what is marked on them.
static func _turn(chart: Control, sheet: TextureRect, d: Dictionary, wk: String) -> float:
	var parent := chart.get_parent()
	var up := _pic(parent, sheet.texture, TABLE, chart.modulate)
	parent.move_child(up, chart.get_index() + 1)
	var m := ShaderMaterial.new()
	m.shader = load("res://shaders/map_turn.gdshader")
	m.set_shader_parameter("back", tex(DIR + "back_%s.webp" % wk))
	m.set_shader_parameter("table", Vector4(TABLE.position.x, TABLE.position.y, TABLE.size.x, TABLE.size.y))
	m.set_shader_parameter("sheet", Vector4(sheet.position.x, sheet.position.y, sheet.size.x, sheet.size.y))
	m.set_shader_parameter("turn", PI)
	up.material = m
	chart.modulate.a = 0.0
	var dur := 0.78
	var set_ := func(v: float): m.set_shader_parameter("turn", v)
	var tw := up.create_tween()
	tw.tween_interval(WAIT)
	tw.tween_method(set_, PI, 0.0, dur).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	tw.tween_method(func(v: float): set_.call(0.022 * sin(v * PI) * (1.0 - v)), 0.0, 1.0, 0.13)      # it knocks and lies still
	tw.tween_property(chart, "modulate:a", 1.0, 0.22)
	tw.tween_callback(up.queue_free)
	return dur

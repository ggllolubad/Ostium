class_name YardLife
extends Node2D
## The abbey yard's people (Cole, 2026-12-06: "people moving around and doing their tasks", drawn at the same detail as
## the other characters). The townsfolk's Living Ink rigs (data/rigs_li/folk_*.json, the same figures as the company and
## the keepers) are set out in the yard in metres and drawn over the turning panorama with its own projection
## (scripts/abbey_ring.gd): a novice carrying water round the track, a porter with a sack, a pilgrim on the track before the
## gate, a brother sweeping the main way, a sister at prayer by the memorial stone, a crone at the well, a beggar inside
## the gate. Walkers pace their stretch and turn at its ends; the rest keep at their task (FolkFigure's poses). They are
## lit by the moon and by the lanterns they pass (the warm lights pano.py writes into yard.json), stand on soft contact
## shadows, and are sorted by depth. Each is drawn into its own viewport at twice its size, so it stays sharp at 1440p.
## Their ways keep clear of the well, the memorial and the cart, which the panorama would otherwise have to hide them
## behind.

const PX_PER_M := 393.0
const PAD := 30.0
const SS := 2.0                 # the viewport drawn at twice the figure's size (sharp on large screens)
const NIGHT := Color(0.74, 0.77, 0.9)
const WARM := Color(1.0, 0.84, 0.6)
const LOOP_R := 10.6

var ring: AbbeyRing
var life: Dictionary
var eye := 2.4
var ground: StageLight.Ground   # the light measured where they walk (data/stage/yard.json); without it, the older guesses below
var casts: Node2D               # their shadows on the ground, under all of them
var people: Array = []          # {fig: FolkFigure, spr, shadow, path: [Vector2 m], s, dir, speed, pause, at: Vector2, face_to}

static func arc(a0: float, a1: float, r: float = LOOP_R, n: int = 24) -> Array:
	var out := []
	for i in n + 1:
		var a := deg_to_rad(lerpf(a0, a1, float(i) / n))
		out.append(Vector2(r * sin(a), r * cos(a)))
	return out

func setup(r: AbbeyRing, meta: Dictionary) -> void:
	ring = r
	ground = StageLight.Ground.read()
	casts = Node2D.new()
	add_child(casts)
	life = meta.get("life", {})
	eye = float(life.get("eye", 2.4))
	var pl: Dictionary = life.get("places", {})
	var well := Vector2(pl.get("well", [7.48, 0.52])[0], pl.get("well", [7.48, 0.52])[1])
	var mem := Vector2(pl.get("memorial", [3.76, -10.34])[0], pl.get("memorial", [3.76, -10.34])[1])
	# the walkers: their stretch of way, their pace (m/s)
	_add("novice", {"path": arc(-78, -32), "speed": 0.55})
	_add("porter", {"path": arc(100, 146), "speed": 0.7})
	_add("pilgrim", {"path": arc(168, 205), "speed": 0.5})      # across the road from the gate, not along it: they are drawn from the side, and walked on the spot when they went away from us
	_add("sweeper", {"path": [Vector2(0.4, 6.0), Vector2(0.5, 13.0)], "speed": 0.0})
	# those at a task in one place, facing what they tend
	var ahead := -mem.normalized()
	_add("kneeler", {"at": mem + ahead * 0.45 + Vector2(ahead.y, -ahead.x) * 0.95, "face_to": mem + ahead * 0.45})      # beside it, seen from the side as she is drawn: straight before it nothing said which way she faced, and she knelt with her back to it
	_add("crone", {"at": well + (Vector2.ZERO - well).normalized() * 1.25, "face_to": well})
	_add("beggar", {"at": Vector2(2.3, -22.5), "face_to": Vector2(0, -22.5)})
	_add("novice", {"path": arc(-150, -118), "speed": 0.45, "rig": "folk_novice"})
	# the keepers by their doors, at their work (the same rigs as in their rooms; scripts/live_keeper.gd)
	for kk in life.get("keepers", []):
		_add_keeper(String(kk.key), Vector2(float(kk.X), float(kk.Z)))

const KPPM := 338.0   # the keepers' rig px per metre, and their feet in the rig canvas, as the yard picture drew them (ring.js)
const KFOOT := Vector2(295, 790)

func _add_keeper(name: String, at: Vector2) -> void:
	var key := "ky_" + name
	if not BoneRig.has_rig(key):
		return
	var k0 := (AbbeyRing.FL / maxf(at.length(), 2.0)) / KPPM   # stage px per rig px where it stands
	var box := Rect2(-KFOOT * k0, Vector2(600, 820) * k0)
	var lk := LiveKeeper.make(key, box)
	var holder := Node2D.new()
	var shadow := Shadow.new()
	holder.add_child(shadow)
	holder.add_child(lk)
	add_child(holder)
	var P := {"node": holder, "keeper": lk, "shadow": shadow, "k0": k0, "path": [], "at": at}
	if lk.bone.relit():
		P.mat = LiveKeeper.lit_material()
		P.chest = LiveKeeper.chest_of(box)
		lk.bone.material = P.mat
		if ground != null:
			var cv := Rect2(Vector2(LiveKeeper.PAD, LiveKeeper.PAD) * LiveKeeper.SS, box.size * LiveKeeper.SS)
			_stage(P, lk.ink_mat, lk.view.get_texture(), cv, Vector2(lk.view.size), KFOOT.y / 820.0, 820.0 / KPPM)
	people.append(P)

func _add(kind: String, o: Dictionary) -> void:
	var key := String(o.get("rig", "folk_" + kind))
	if not BoneRig.has_rig(key):
		return
	var j: Dictionary = Data._load_json(BoneRig.path_for(key))
	var path: Array = o.get("path", [])
	var at: Vector2 = o.get("at", path[0] if not path.is_empty() else Vector2.ZERO)
	# drawn at the size it has at its nearest point (scaled down further off), twice over for sharpness
	var dmin := 1e9
	for p in (path if not path.is_empty() else [at]):
		dmin = minf(dmin, (p as Vector2).length())
	var k0 := (AbbeyRing.FL / maxf(dmin, 2.0)) / (PX_PER_M * float(j.get("scale", 0.45))) * SS
	var f := FolkFigure.new()
	f.spec = {"name": kind}
	f.kind = kind
	f.loop = String(FolkFigure.ANIM.get(kind, ""))
	f.t0 = randf() * 10.0
	var vp := SubViewport.new()
	vp.transparent_bg = true
	vp.size = Vector2i(ceili((float(j.canvas[0]) + PAD * 2.0) * k0), ceili((float(j.canvas[1]) + PAD * 2.0) * k0))
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	var b := BoneRig.new()
	b.setup(key, Vector2(j.canvas[0], j.canvas[1]) * k0)
	b.base_offset = Vector2(PAD, PAD) * k0
	b.offset = b.base_offset
	vp.add_child(b)
	LiKeeper.grade(vp, (float(j.ground) - float(j.ink[1])) * k0)
	f.add_child(vp)
	f.bone = b
	var foot := Vector2((float(j.ink[0]) + float(j.ink[2])) / 2.0, float(j.ground))
	if j.bones.has("foot_n") and j.bones.has("foot_f"):      # he stands on the place, and turns on it, by his feet and not by the middle of what he carries
		foot.x = (float(j.bones.foot_n.pivot[0]) + float(j.bones.foot_f.pivot[0])) / 2.0
	var spr := Sprite2D.new()
	spr.centered = false
	spr.texture = vp.get_texture()
	spr.position = -(foot + Vector2(PAD, PAD)) * k0
	spr.material = ShaderMaterial.new()
	spr.material.shader = LiveKeeper.INK_SH   # drawn into the picture (figure_ink)
	f.add_child(spr)
	var holder := Node2D.new()
	var shadow := Shadow.new()
	holder.add_child(shadow)
	holder.add_child(f)
	add_child(holder)
	f.set_process(false)   # posed from here. Said before it was in the tree it was forgotten again, and its own old pose went over this one: they slid about with their legs together (until 2026-12-31)
	var P := {"node": holder, "fig": f, "spr": spr, "shadow": shadow, "k0": k0, "rs": float(j.get("scale", 0.45)),
		"path": path, "s": randf() * maxf(0.01, _len(path)), "dir": 1.0 if randf() < 0.5 else -1.0, "speed": float(o.get("speed", 0.0)),
		"pause": 0.0, "at": at, "face_to": o.get("face_to", null), "hop": {}}
	if b.relit():
		# lit by the moon and the lanterns it passes (_lights_at), not tinted
		P.mat = LiveKeeper.lit_material()
		P.chest = (foot - Vector2(0, 1.1 * PX_PER_M * float(j.get("scale", 0.45))) + Vector2(PAD, PAD)) * k0
		b.material = P.mat
		if ground != null:
			_stage(P, spr.material, vp.get_texture(), Rect2(b.base_offset, Vector2(j.canvas[0], j.canvas[1]) * k0), Vector2(vp.size),
				float(j.ground) / float(j.canvas[1]), float(j.canvas[1]) / (PX_PER_M * float(j.get("scale", 0.45))))
	var set_name := Motion.set_name_for(key, "")      # how each goes and what each does standing: tools/anim/abbey_motions.py
	if set_name != "":
		P.mp = MotionPlayer.new()
		P.mp.setup(set_name, Motion.faces(key), f.t0, b)
		P.mp.apply(b, 0.0)
	people.append(P)

## A figure that takes the yard's measured light, with its two shadows (the moon's, and the nearest lamp's).
func _stage(P: Dictionary, shown: ShaderMaterial, pic: Texture2D, canvas: Rect2, vp: Vector2, foot: float, tall: float) -> void:
	StageLight.ready_walker(P.mat, shown, canvas, vp, foot, tall)
	P.shown = shown
	P.casts = []
	for i in 2:
		var c := Cast.new()
		c.setup(pic, canvas, vp, foot, tall)
		casts.add_child(c)
		P.casts.append(c)

const CAST_SH := preload("res://shaders/stage_shadow.gdshader")
const CAST_ROWS := 6

## A figure's shape laid on the ground away from a light, row by row in the yard's own perspective.
class Cast extends Node2D:
	var pic: Texture2D
	var uv := Rect2()
	var foot := 0.96
	var tall := 2.1
	var wide := 1.5
	var pts := PackedVector2Array()
	var cols := PackedColorArray()

	func setup(t: Texture2D, canvas: Rect2, vp: Vector2, f: float, h: float) -> void:
		pic = t
		uv = Rect2(canvas.position / vp, canvas.size / vp)
		foot = f
		tall = h
		wide = h * canvas.size.x / canvas.size.y
		var m := ShaderMaterial.new()
		m.shader = CAST_SH
		m.set_shader_parameter("stage_rect", Vector4(uv.position.x, uv.position.y, uv.size.x, uv.size.y))
		m.set_shader_parameter("stage_foot", f)
		material = m

	func _draw() -> void:
		if pts.is_empty():
			return
		for r in CAST_ROWS:
			var v0 := uv.position.y + uv.size.y * foot * (1.0 - float(r) / CAST_ROWS)
			var v1 := uv.position.y + uv.size.y * foot * (1.0 - float(r + 1) / CAST_ROWS)
			var q := PackedVector2Array([pts[r * 2], pts[r * 2 + 1], pts[r * 2 + 3], pts[r * 2 + 2]])
			draw_polygon(q, PackedColorArray([cols[r], cols[r], cols[r + 1], cols[r + 1]]),
				PackedVector2Array([Vector2(uv.position.x, v0), Vector2(uv.end.x, v0), Vector2(uv.end.x, v1), Vector2(uv.position.x, v1)]), pic)

## Lays one shadow: `dir` away from the light along the ground, `run` how far the head's shadow falls (m), `dark` how much of the ground's light it takes.
func _lay(c: Cast, p: Vector2, dir: Vector2, run: float, dark: float, moon: bool, mirror: bool) -> void:
	c.visible = dark > 0.04
	if not c.visible:
		return
	var across := Vector2(dir.y, -dir.x)          # a body is round: it throws its breadth whichever way the light comes
	if across.dot(Vector2(p.y, -p.x)) < 0.0:      # its left stays on its left
		across = -across
	if mirror:
		across = -across
	c.pts.resize((CAST_ROWS + 1) * 2)
	c.cols.resize(CAST_ROWS + 1)
	for r in CAST_ROWS + 1:
		var q := p + dir * (run * r / CAST_ROWS)
		var a := project(q - across * c.wide * 0.5)
		var b := project(q + across * c.wide * 0.5)
		if a[2] < 0.5 or b[2] < 0.5:
			c.visible = false
			return
		c.pts[r * 2] = a[0]
		c.pts[r * 2 + 1] = b[0]
		# where the moon does not come anyway (a house's shade, under a roof) there is nothing to take away
		c.cols[r] = Color(0.018, 0.022, 0.05, (ground.moon(q).x if moon else dark) * 0.9)
	c.queue_redraw()

## The measured light on a figure at `p`, and its shadows.
func _take_light(P: Dictionary, p: Vector2, mirror: bool) -> void:
	var away := p.normalized()
	var k := ground.sides(p, away)
	var L := Vector3(0.3, 0.55, 0.15)
	var lx := k[0].dot(L) - k[1].dot(L)
	var ly := k[3].dot(L) - k[2].dot(L)
	StageLight.light_walker(P.mat, P.shown, k, Vector2(lx / maxf(k[0].dot(L) + k[1].dot(L), 0.01), 0.7 * ly / maxf(k[2].dot(L) + k[3].dot(L), 0.01)), mirror)
	var c: Cast = P.casts[0]
	var h := c.tall * c.foot
	var g := ground.moon(p)
	var md := Vector2(MOON.x, MOON.z)
	_lay(c, p, -md.normalized(), h * md.length() / MOON.y, g.x, true, mirror)
	# the lamp that does most for the ground here; one that would give more than there is stands behind something
	var best := 0.0
	var at := Vector3.ZERO
	for l in life.get("warm", []):
		var v := Vector3(float(l[0]) - p.x, float(l[1]), float(l[2]) - p.y)
		var dd := v.length_squared()
		var r2 := float(l[3]) * float(l[3])
		if dd < r2 and v.y > 0.3:
			var e := pow(1.0 - dd / r2, 2.0) * float(l[4]) * 2.0 / (1.0 + 14.0 * dd / r2) * v.y / sqrt(dd)
			if e > best and e < g.y * 1.1:
				best = e
				at = v
	var ld := Vector2(at.x, at.z)
	_lay(P.casts[1], p, -ld.normalized() if ld.length() > 0.01 else Vector2.RIGHT, clampf(ld.length() * h / maxf(at.y - h, 0.25), 0.3, 2.6), clampf(best / maxf(g.y, 0.05), 0.0, 0.8), false, mirror)

## The contact shadow under a figure's feet.
class Shadow extends Node2D:
	var w := 30.0
	func _draw() -> void:
		draw_set_transform(Vector2.ZERO, 0.0, Vector2(1.0, 0.28))
		for r in [[1.0, 0.14], [0.8, 0.18], [0.58, 0.24], [0.38, 0.32]]:   # dark where the soles touch, thinning out round them
			draw_circle(Vector2.ZERO, w * r[0], Color(0.02, 0.02, 0.05, r[1]))

static func _len(path: Array) -> float:
	var L := 0.0
	for i in path.size() - 1:
		L += (path[i] as Vector2).distance_to(path[i + 1])
	return L

static func _at(path: Array, s: float) -> Vector2:
	for i in path.size() - 1:
		var seg: float = (path[i] as Vector2).distance_to(path[i + 1])
		if s <= seg or i == path.size() - 2:
			return (path[i] as Vector2).lerp(path[i + 1], clampf(s / maxf(seg, 0.001), 0.0, 1.0))
		s -= seg
	return path[0] if not path.is_empty() else Vector2.ZERO

## A yard point (metres, feet on the ground) on screen: [position, px per metre, depth]; depth <= 0 if behind the eye.
func project(p: Vector2, y := 0.0) -> Array:
	var d := p.length()
	var rel := wrapf(atan2(p.x, p.y) - ring.view_heading(), -PI, PI)
	var xc := d * sin(rel)
	var zc := d * cos(rel)
	# pitched up by the title's lift, as the yard's shader is (shaders/abbey_ring.gdshader view_dir)
	var ph := atan(ring.lift / ring.view_fl)
	var yc := y - eye
	var yp := yc * cos(ph) - zc * sin(ph)
	var zp := zc * cos(ph) + yc * sin(ph)
	if zp < 0.5:
		return [Vector2.ZERO, 0.0, -1.0]
	return [ring.view_eye + Vector2(xc, -yp) * ring.view_fl / zp, ring.view_fl / zp, zp]

func _warmth(p: Vector2) -> float:
	var w := 0.0
	for l in life.get("warm", []):
		var dd := Vector2(float(l[0]) - p.x, float(l[2]) - p.y).length()
		w += float(l[4]) * maxf(0.0, 1.0 - dd / (float(l[3]) * 1.3))
	return clampf(w * 1.6, 0.0, 0.85)

## The lights a relit figure standing at `p` takes (Cole, 2026-12-07: figures lit by the scene's lights): the moon
## from where it stands in the sky (town3d.js MOON) and every lantern and lit door near enough (yard.json life.warm:
## x, y, z, reach, strength), each as LiveKeeper.set_lights wants it, turned into the view's axes.
const MOON := Vector3(-0.43, 0.41, 0.8)
const MOON_COL := Color(0.62, 0.7, 0.98)
const LANTERN := Color(1.0, 0.7, 0.42)
const YARD_AMB := 0.34                       # the night sky's fill: a figure with the moon behind it still reads
const YARD_AMB_COL := Color(0.5, 0.56, 0.78)
func _view_dir(v: Vector3) -> Vector3:
	var h := Vector2(v.x, v.z).length()
	var a := atan2(v.x, v.z) - ring.view_heading()
	return Vector3(h * sin(a), -v.y, -h * cos(a)).normalized()

## How lit the ground is where a figure stands, read off the yard's own picture (Cole, 2026-12-07: the figures looked
## pasted in; a figure standing in a lantern's pool or in the moonlit dark should be as bright, and the colour, the
## ground round its feet is). The panorama (yard_0/1) at an eighth of its size, kept in memory.
var _small: Image
var _small_w := 0
func _ground_at(p: Vector2) -> Color:
	if _small == null:
		var meta: Dictionary = Data._load_json("res://assets/art/hub/ring/yard.json")
		var pad := int(meta.get("split", {}).get("pad", 0))
		var halves := []
		for i in 2:
			var im: Image = (load("res://assets/art/hub/ring/yard_%d.webp" % i) as Texture2D).get_image()
			if im.is_compressed():
				im.decompress()
			halves.append(im.get_region(Rect2i(pad, 0, im.get_width() - 2 * pad, im.get_height())))
		var w: int = halves[0].get_width() + halves[1].get_width()
		var full := Image.create(w, halves[0].get_height(), false, Image.FORMAT_RGB8)
		for h in halves:
			h.convert(Image.FORMAT_RGB8)
		full.blit_rect(halves[0], Rect2i(Vector2i.ZERO, halves[0].get_size()), Vector2i.ZERO)
		full.blit_rect(halves[1], Rect2i(Vector2i.ZERO, halves[1].get_size()), Vector2i(halves[0].get_width(), 0))
		full.resize(w / 8, full.get_height() / 8, Image.INTERPOLATE_BILINEAR)
		_small = full
		_small_w = w
		_small.set_meta("fl", float(meta.fl) / 8.0)
		_small.set_meta("hz", float(meta.hz) / 8.0)
	var az := fposmod(atan2(p.x, p.y), TAU)
	var d := maxf(p.length(), 1.0)
	var cx := az / TAU * _small.get_width()
	var cy: float = float(_small.get_meta("hz")) + float(_small.get_meta("fl")) * eye / d
	var acc := Color(0, 0, 0)
	var n := 0
	for dx in [-2, -1, 0, 1, 2]:
		for dy in [0, 1, 2]:
			var x := posmod(int(cx) + dx, _small.get_width())
			var y := clampi(int(cy) + dy, 0, _small.get_height() - 1)
			acc += _small.get_pixel(x, y)
			n += 1
	return acc / float(n)

## The ambient a relit figure at `p` takes: the ground's own colour and brightness where it stands.
func _ambient_at(p: Vector2) -> Array:
	var g := _ground_at(p)
	var lum := 0.2126 * g.r + 0.7152 * g.g + 0.0722 * g.b
	var m := maxf(maxf(g.r, g.g), maxf(g.b, 0.001))
	return [clampf(lum * 2.4, 0.1, 0.7), Color(g.r / m, g.g / m, g.b / m).lerp(Color(0.8, 0.82, 0.9), 0.35)]

func _lights_at(p: Vector2) -> Array:
	var out := [{"dir": _view_dir(MOON), "reach": 0.32, "col": MOON_COL, "kind": 3.0}]
	for l in life.get("warm", []):
		var v := Vector3(float(l[0]) - p.x, float(l[1]) - 1.1, float(l[2]) - p.y)
		var r := 2.2 * float(l[4]) * maxf(0.0, 1.0 - v.length() / (float(l[3]) * 1.3))
		if r > 0.01:
			out.append({"dir": _view_dir(v), "reach": r, "col": LANTERN})
	return out

func _process(delta: float) -> void:
	# the picture's hatching slides with the view as it turns: the figures' hatching with it (figure_ink)
	var hoff := Vector2(ring.view_heading() * AbbeyRing.FL, 0.0)
	for P in people:
		var mm: ShaderMaterial = (P.keeper.ink_mat if P.has("keeper") else P.spr.material)
		if mm != null:
			mm.set_shader_parameter("hatch_offset", hoff)
	if ring == null:
		return
	var t := Time.get_ticks_msec() / 1000.0
	var order := []
	for P in people:
		if P.has("keeper"):
			var kp := project(P.at)
			var kn: Node2D = P.node
			var krel := wrapf(atan2(P.at.x, P.at.y) - ring.view_heading(), -PI, PI)
			kn.visible = kp[2] > 0.5 and absf(krel) < 1.25
			for c in P.get("casts", []):
				c.visible = kn.visible
			if kn.visible:
				kn.position = kp[0]
				if P.has("shown"):
					_take_light(P, P.at, false)
				elif P.has("mat"):
					var am := _ambient_at(P.at)
					LiveKeeper.set_lights(P.mat, P.chest, _lights_at(P.at), false, am[0], am[1])
				var ks: float = (float(kp[1]) / KPPM) / float(P.k0)
				(P.keeper as Node2D).scale = Vector2(ks, ks)
				(P.shadow as Shadow).w = 0.45 * float(kp[1])
				(P.shadow as Shadow).queue_redraw()
				order.append([kp[2], kn])
			continue
		var f: FolkFigure = P.fig
		var path: Array = P.path
		var way := []      # when he walks: [how long the whole way is (m), how far along it he is]
		var pos: Vector2 = P.at
		var heading_to := Vector2.ZERO
		if not path.is_empty():
			var L := _len(path)
			if f.loop == "sweep":
				# a stroke or two, then a short step along the way; turn at its ends
				if P.hop.is_empty() and fmod(t + f.t0, 5.0) < delta:
					var ns: float = P.s + P.dir * 0.35
					if ns < 0.0 or ns > L:
						P.dir = -P.dir      # and goes back over it: toward us and away, so there is nothing to turn round for (he and his broom were mirrored from one picture to the next, in the front of the yard)
					else:
						P.hop = {"from": P.s, "to": ns, "t": 0.0}
				if not P.hop.is_empty():
					P.hop.t += delta / 1.3
					P.s = lerpf(P.hop.from, P.hop.to, smoothstep(0.0, 1.0, P.hop.t))
					way = [0.35, smoothstep(0.0, 1.0, P.hop.t)]
					if P.hop.t >= 1.0:
						P.hop = {}
			elif P.pause > 0.0:
				P.pause -= delta
				if P.get("turn", false) and P.pause < 0.8:      # he turns as he is about to set off again
					P.turning = 0.0
					P.turn = false
			else:
				# he sets off and comes to a stand as anyone does: from one picture to the next he was going, or not (grader, 2027-01-01)
				var gone: float = P.s if P.dir > 0.0 else L - P.s
				P.s += P.dir * float(P.speed) * delta * (0.16 + 0.84 * minf(smoothstep(0.0, 0.45, L - gone), smoothstep(-0.03, 0.30, gone)))
				if P.s < 0.0 or P.s > L:
					P.s = clampf(P.s, 0.0, L)
					P.turn = true
					P.pause = randf_range(3.0, 7.0)      # long enough to get his shoulders under it again, or look at the hills
				else:
					way = [L, P.s / L if P.dir > 0.0 else 1.0 - P.s / L]
			if P.has("turning"):      # he bows under his load, and comes up facing the other way
				if P.turning == 0.0 and P.has("mp") and P.mp.life != null and P.mp.has_clip("round"):
					P.mp.life.act = {"clip": P.mp.set_d["round"], "name": "round", "t": 0.0, "w": 1.0}
				var act: Dictionary = P.mp.life.act if P.has("mp") and P.mp.life != null else {}
				var before: float = P.turning
				if String(act.get("name", "")) == "round":      # by his own bow, however slow he is: turned at the bottom of it
					P.turning = maxf(before + 0.0001, float(act.t) / float(act.clip.dur) * 0.68)
				else:
					P.turning += delta
				if before < 0.34 and P.turning >= 0.34:
					P.dir = -P.dir
				if P.turning > 0.66:
					P.erase("turning")
			pos = _at(path, P.s)
			heading_to = _at(path, clampf(P.s + P.dir * 0.3, 0.0, L)) - pos
			if f.loop == "sweep":
				heading_to = Vector2.ZERO if P.has("faced") else Vector2(1.0, 0.0)
				P.faced = true
		elif P.face_to != null:
			heading_to = (P.face_to as Vector2) - pos
		var pr := project(pos)
		var node: Node2D = P.node
		var zc: float = pr[2]
		var rel := wrapf(atan2(pos.x, pos.y) - ring.view_heading(), -PI, PI)
		node.visible = zc > 0.5 and absf(rel) < 1.25
		for c in P.get("casts", []):
			c.visible = node.visible
		if not node.visible:
			continue
		node.position = pr[0]
		var pxm: float = pr[1]
		# which way it faces on screen: toward where it is going (or what it tends)
		if heading_to.length() > 0.001:
			var a2: Vector2 = project(pos + heading_to.normalized() * 0.5)[0]
			if absf(a2.x - node.position.x) > 0.5:
				f.facing = 1.0 if a2.x > node.position.x else -1.0
		var sc := pxm / (PX_PER_M * float(P.rs)) / float(P.k0)
		f.scale = Vector2(-f.facing * sc, sc)
		(P.shadow as Shadow).w = 0.42 * pxm
		(P.shadow as Shadow).queue_redraw()
		if P.has("shown"):
			_take_light(P, pos, f.facing > 0.0)
		elif P.has("mat"):
			var am := _ambient_at(pos)
			LiveKeeper.set_lights(P.mat, P.chest, _lights_at(pos), f.facing > 0.0, am[0], am[1])
		else:
			f.modulate = NIGHT.lerp(WARM, _warmth(pos))
		var mp: MotionPlayer = P.get("mp")
		if mp != null:
			mp.going = {}
			if not way.is_empty():
				mp.walk_way(float(way[0]) * PX_PER_M * float(P.rs), clampf(way[1], 0.0, 1.0))
			mp.apply(f.bone, minf(delta, 0.05))
		order.append([zc, node])
	# far to near
	order.sort_custom(func(a, b): return a[0] > b[0])
	for i in order.size():
		move_child(order[i][1], i + 1)   # over the shadows

class_name BoneRig
extends Control
## Draws a Living Ink bone rig (data/rigs_li/<key>.json + assets/art/rigs_li/<key>/*.webp).
## Every layer is bound to a bone; a bone turns about its pivot and carries its children, like Skeleton2D. Layers draw
## in the rig's own z order, not in bone order, so a far arm can sit behind the torso while its hand sits in front.
## Pose: set `angles` (bone -> degrees), `offset` (whole figure, in display px) and `lean` (degrees about the feet).

var rig: Dictionary = {}
var key := ""
var tex := {}            # layer name -> Texture2D
var layer_tex := {}      # layer name -> [texture, corner, size] after variant swaps (_entry)
var order: Array = []    # layers sorted by z
var angles := {}
var shifts := {}         # bone -> Vector2: a bone moved in its parent's space (the pelvis dropping into a crouch)
var hide_layers := {}       # layer name -> true: not drawn for now (a flask that has left the hand)
var spare: Array = []    # bones whose picture is not there unless a clip shows it ("spare" in the rig, "show" in the clip)
var z_over := {}         # layer name -> z: a motion's own draw order (a far arm crossing the face on a throw)
var _z_key := ""
var offset := Vector2.ZERO
var base_offset := Vector2.ZERO   # shifts the canvas so the ink sits at the view's top-left
## Layers that hang from above the picture ("to_top" in a motion set: {layer: [y, height]}): that strip of the layer, in rig
## px, is repeated upward past the top of the screen, so that a chain or a thread never ends in the open air.
var to_top := {}
const TOP_REACH := 2600.0
var lean := 0.0
var squash := 1.0        # vertical scale about the feet (breathing, landing)
var ds := 1.0            # display px per stored rig px
var variant := ""
var skip_bones: Array = []   # layers on these bones (or their children) are not drawn: a keeper's own lectern in a room that has one
var only_bones: Array = []   # if set, only layers on these bones (or their children): the arms drawn again over a desk

static func path_for(k: String) -> String:
	return "res://data/rigs_li/%s.json" % k

static func has_rig(k: String) -> bool:
	return FileAccess.file_exists(path_for(k))

func setup(k: String, display_size: Vector2) -> void:
	key = k
	rig = Data._load_json(path_for(k))
	size = display_size
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	ds = display_size.y / float(rig.canvas[1])
	order = rig.layers.duplicate()
	order.sort_custom(func(a, b): return a.z < b.z)
	spare = rig.get("spare", [])
	for b in spare:
		hide_layers["@" + String(b)] = true
	for l in rig.layers:
		layer_tex[l.name] = _entry(String(l.name), l)
	if relit():
		material = RoomLight.material(RIG_LIT)   # lit by the scene's lights (shaders/rig_lit.gdshader)

## The weapon a hero was given, in their hands (HeldWeapon.entry; tools/art/held_weapons.py says what each part is). A part takes the place of a layer of
## the rig and keeps its name, so the motions' own draw order still finds it, or is a layer of its own, on a bone of the rig or on one that hangs from it.
## Call it before a MotionPlayer is set up on the rig: that one measures what a hand carries.
var thrown := []   # what flies when a clip throws what the hand holds, as an entry of layer_tex: the weapon itself stays in the hand
func hold(e: Dictionary) -> void:
	if e.is_empty():
		return
	rig = rig.duplicate(true)
	rig.bones.merge(e.get("bones", {}))
	for b in e.get("move", {}):
		var by := Vector2(e.move[b][0], e.move[b][1])
		_nudge(rig.bones[b], "pivot", by)
		for l in rig.layers:
			if String(l.bone) == String(b):
				_nudge(l, "pos", by)
				for v in rig.get("variants", {}):
					if rig.variants[v].has(l.name):
						_nudge(rig.variants[v][l.name], "pos", by)
	for l in rig.layers:
		if e.get("top", {}).has(l.name):
			l.top = e.top[l.name]
	var gone: Array = e.get("hide", [])
	rig.layers = rig.layers.filter(func(l): return not gone.has(l.name))
	for p in e.put:
		var at: Dictionary = {}
		for l in rig.layers:
			if String(l.name) == String(p.name):
				at = l
		if at.is_empty():
			rig.layers.append(at)
		at.merge(p, true)
	layer_tex = {}
	_solid = []
	for l in rig.layers:
		layer_tex[l.name] = _entry(String(l.get("file", l.name)), l)
	if e.has("thrown"):
		thrown = _entry(String(e.thrown.file), e.thrown)
	bow = e.get("bow", {})
	upright = e.get("upright", {})
	rest = e.get("rest", {})
	order = rig.layers.duplicate()
	order.sort_custom(func(a, b): return a.z < b.z)
	queue_redraw()

var upright := {}   # bone -> how many degrees it may lean from how it was drawn, whatever the arm does: a full jug on a hand (MotionPlayer._level)
var rest := {}   # bone -> degrees it is turned for good to carry the thing: an arm held lower

## A bow that is given is drawn loose, half and drawn, its bolt and the strap it is spanned with by themselves; layers with a "when" are seen only while
## that stands here. A clip of the kind "shot" lets the string go at its impact (and spans it first if it was loose);
## a "span" hooks the strap on, pulls, and lays a bolt in once the string is on the nut.
var bow := {}   # clip -> "shot" | "span"
var showing := ["drawn", "bolt"]
var _was_loose := false   # how the string stood when the clip began
func string_at(clip: String, u: float, impact: float, begins: bool) -> void:
	if not bow.has(clip):
		if begins and not showing.has("loose"):
			_show(["drawn", "bolt"])   # a pull broken off by something else
		return
	if begins:
		_was_loose = showing.has("loose")
	var now := ["drawn", "bolt"]
	if bow[clip] == "shot":
		if u >= impact:
			now = ["loose"]
		elif _was_loose:
			var q := u / maxf(impact, 0.01)
			now = ["loose"] if q < 0.12 else ["half"] if q < 0.3 else ["drawn"] if q < 0.45 else now
	elif _was_loose:
		var q := u / maxf(impact, 0.01)
		now = ["loose"] if q < 0.35 else ["loose", "strap_loose"] if q < 0.72 else ["half", "strap_half"] if q < 1.0 else ["drawn"] if q < 1.3 else now
	_show(now)

## Between the rounds the bow stands as its badge says.
func string_rests(spanned: bool) -> void:
	if not bow.is_empty():
		_show(["drawn", "bolt"] if spanned else ["loose"])

func _show(now: Array) -> void:
	if now != showing:
		showing = now
		queue_redraw()

static func _nudge(d: Dictionary, k: String, by: Vector2) -> void:
	d[k] = [float(d[k][0]) + by.x, float(d[k][1]) + by.y]

const RIG_LIT := preload("res://shaders/rig_lit.gdshader")

## Relit rigs (Cole, 2026-12-07) store flat colour layers with a shading map beside each (tools/art/import_living_ink.py).
func relit() -> bool:
	return bool(rig.get("relit", false))

## The layer pictures may be denser than the rig's own grid (since 2026-12-22, for 4K screens; tools/art/figures_dense.py),
## or thinner (the browser demo). Every number in a rig's data and in the motions is on the grid, so a picture is always
## drawn and measured at the size the data gives it, never at its own pixel size. An entry of layer_tex is
## [texture, corner, size], corner and size on the grid.
func _entry(file: String, d: Dictionary) -> Array:
	var t := _layer_texture(file)
	var sz := Vector2(d.size[0], d.size[1]) if d.has("size") else (t.get_size() if t != null else Vector2.ZERO)
	return [t, Vector2(d.pos[0], d.pos[1]), sz]

## Picture px per grid px of a layer entry.
static func density(e: Array) -> float:
	return (e[0] as Texture2D).get_width() / maxf(1.0, (e[2] as Vector2).x)

## A layer entry's pixels at one per grid px, for code that reads its shape (Motion's tips, masses, corners).
static func art_image(e: Array) -> Image:
	var img: Image = (e[0] as Texture2D).get_image()
	if img == null:
		return null
	if img.is_compressed():
		img = img.duplicate()
		img.decompress()
	var w := maxi(1, roundi(e[2].x))
	var h := maxi(1, roundi(e[2].y))
	if absi(img.get_width() - w) > 1 or absi(img.get_height() - h) > 1:
		img = img.duplicate()
		img.clear_mipmaps()
		img.resize(w, h, Image.INTERPOLATE_BILINEAR)
	return img

## A layer's texture: for a relit rig its flat colour carrying its shading map as the normal texture, which
## shaders/rig_lit.gdshader reads to light it from each of the scene's lights.
func _layer_texture(file: String) -> Texture2D:
	var at := file if file.begins_with("res://") else "res://assets/art/rigs_li/%s/%s" % [key, file]
	var t: Texture2D = load(at + ".webp")
	if t == null or not relit():
		return t
	var sp := at + "_s.webp"
	var ct := CanvasTexture.new()
	ct.diffuse_texture = t
	# a layer without a map (a variant imported before its relight passes) is lit evenly, not by the default normal
	# texture, whose blue read as half again as much light
	ct.normal_texture = load(sp) if ResourceLoader.exists(sp) else _neutral()
	return ct

static var _neutral_tex: ImageTexture
static func _neutral() -> ImageTexture:
	if _neutral_tex == null:
		var im := Image.create(1, 1, false, Image.FORMAT_RGB8)
		im.fill(Color(0.5, 0.5, 1.0 / 1.5))
		_neutral_tex = ImageTexture.create_from_image(im)
	return _neutral_tex

## Swaps the layers a variant replaces (the Elementalist's book and sign per element); "" restores the base.
func set_variant(v: String) -> void:
	if v == variant or not rig.has("variants"):
		return
	variant = v
	for l in rig.layers:
		layer_tex[l.name] = _entry(String(l.get("file", l.name)), l)
	var vs: Dictionary = rig.variants.get(v, {})
	_solid = []
	for ln in vs:
		if _given(String(ln)):
			continue   # a given weapon is there, or the layer is put away: the course changes nothing on it
		var x: Dictionary = vs[ln]
		layer_tex[ln] = _entry(String(x.file), x)
	queue_redraw()

func _given(n: String) -> bool:
	for l in rig.layers:
		if String(l.name) == n:
			return l.has("file")
	return true

func bones() -> Dictionary:
	return rig.get("bones", {})

func ground() -> float:
	return float(rig.ground)

## The transform of a bone in stored rig space (parents first, each turning about its own pivot).
func bone_xform(b: String, cache: Dictionary) -> Transform2D:
	if cache.has(b):
		return cache[b]
	var B: Dictionary = rig.bones
	var t := Transform2D.IDENTITY
	if B.has(b):
		var bd: Dictionary = B[b]
		var parent: Variant = bd.parent
		var pt := Transform2D.IDENTITY if parent == null else bone_xform(String(parent), cache)
		var a := deg_to_rad(float(angles.get(b, 0.0)))
		var p := Vector2(bd.pivot[0], bd.pivot[1])
		var sh: Vector2 = shifts.get(b, Vector2.ZERO)
		t = pt * Transform2D(0.0, p + sh) * Transform2D(a, Vector2.ZERO) * Transform2D(0.0, -p)
	cache[b] = t
	return t

## A point of a bone in display space (e.g. a hand, for projectiles).
func bone_point(b: String) -> Vector2:
	var B: Dictionary = rig.bones
	if not B.has(b):
		return _root() * Vector2(rig.canvas[0] * 0.5, rig.canvas[1] * 0.5)
	var p := Vector2(B[b].pivot[0], B[b].pivot[1])
	return _root() * (bone_xform(b, {}) * p)

## He has turned round, to the friend behind him (a clip's "about"): the whole picture the other way about, never half way (no drawing is squeezed), at the bottom of a bow.
var about := false
func _root() -> Transform2D:
	var foot := Vector2(rig.canvas[0] * 0.5, float(rig.ground))
	var t := Transform2D(0.0, offset) * Transform2D(0.0, Vector2(ds, ds), 0.0, Vector2.ZERO)
	if about:
		t = t * Transform2D(0.0, foot) * Transform2D(0.0, Vector2(-1.0, 1.0), 0.0, Vector2.ZERO) * Transform2D(0.0, -foot)
	return t * Transform2D(0.0, foot) * Transform2D(deg_to_rad(lean), Vector2.ZERO) * Transform2D(0.0, Vector2(1.0, squash), 0.0, Vector2.ZERO) * Transform2D(0.0, -foot)

## The bone, or one of its parents, is in the list.
func _under(b: String, list: Array) -> bool:
	var B: Dictionary = rig.bones
	var cur: Variant = b
	while cur != null:
		if list.has(cur):
			return true
		cur = B[cur].parent if B.has(cur) else null
	return false

func _draw_up(lt: Array, strip: Array) -> void:
	var d: float = (lt[0] as Texture2D).get_height() / maxf(1.0, (lt[2] as Vector2).y)
	var y0 := float(strip[0])
	var h := float(strip[1])
	var src := Rect2(0.0, (y0 - (lt[1] as Vector2).y) * d, (lt[0] as Texture2D).get_width(), h * d)
	if strip.size() > 2:   # [y, height, "stretch"]: threads that spread run straight on upward
		draw_texture_rect_region(lt[0], Rect2((lt[1] as Vector2).x, y0 - TOP_REACH, (lt[2] as Vector2).x, TOP_REACH), src)
		return
	for i in ceili(TOP_REACH / h):
		draw_texture_rect_region(lt[0], Rect2(Vector2((lt[1] as Vector2).x, y0 - h * (i + 1)), Vector2((lt[2] as Vector2).x, h)), src)

## Ropes, chains and reins that hang between two places: layer -> Strand (scripts/strand.gd). MotionPlayer fills it and keeps its time.
var strands := {}

## Re-sorts the layers when a motion asks for its own draw order (and back when it ends).
func _sort_layers() -> void:
	var k := str(z_over)
	if k == _z_key:
		return
	_z_key = k
	order = rig.layers.duplicate()
	order.sort_custom(func(a, b): return _z_of(a) < _z_of(b))

## A motion names a layer, or every layer of a bone ("@hand_f"), so that a figure drawn anew with other layers still plays it.
func _z_of(l: Dictionary) -> float:
	if z_over.has(l.name):
		return float(z_over[l.name])
	var b := "@" + String(l.bone)
	return float(z_over[b]) + float(l.z) * 0.0001 if z_over.has(b) else float(l.z)

## Rig-space position of a bone's pivot under the current pose (no root transform).
func pivot_now(b: String, cache: Dictionary) -> Vector2:
	var B: Dictionary = rig.bones
	if not B.has(b):
		return Vector2.ZERO
	return bone_xform(b, cache) * Vector2(B[b].pivot[0], B[b].pivot[1])

## Accumulated rotation of a bone (its own and every parent's), in radians.
func world_angle(b: String) -> float:
	var B: Dictionary = rig.bones
	var a := 0.0
	var cur: Variant = b
	while cur != null and B.has(cur):
		a += deg_to_rad(float(angles.get(cur, 0.0)))
		cur = B[cur].parent
	return a

# ------------------------------------------------------------------ what a blow meets (2026-12-30)
## The parts of a figure a blow lands on: its trunk, head and legs (not an arm held out: a blow that stopped at the wrist looked short), and what it holds before it to be struck (a door, a shield); not its cape, its hair or its weapon.
const LOOSE := ["cape", "cloak", "hair", "queue", "plume", "rope", "chain", "banner", "sash", "veil", "tail_end", "sign", "book", "lantern"]
const WALLS := ["shield", "door", "pavise", "buckler", "targe"]
var _solid := []      # the layers a blow can land on, as [layer, its picture at one px per grid px]
func _solids() -> Array:
	if not _solid.is_empty() or rig.is_empty():
		return _solid
	var B: Dictionary = rig.bones
	for l in rig.layers:
		var b := String(l.bone)
		if not B.has(b) or l.has("when"):
			continue
		var wall := WALLS.any(func(w): return b.contains(w))
		var held := false
		var cur: Variant = B[b].parent
		while cur != null and B.has(cur):
			held = held or String(cur).begins_with("hand")
			cur = B[cur].parent
		if not wall and (held or b.begins_with("upperarm") or b.begins_with("forearm") or b.begins_with("hand") or LOOSE.any(func(w): return b.contains(w))):
			continue
		var e: Array = layer_tex.get(l.name, [])
		var im: Image = art_image(e) if not e.is_empty() and e[0] != null else null
		if im != null:
			_solid.append([l, im])
	return _solid

## Whether a point (this rig's own display space) is on the body as it stands now.
func solid_at(p: Vector2, cache := {}) -> bool:
	if not cache.has("_inv"):
		cache["_inv"] = {}
		cache["_root"] = _root()
		cache["_bones"] = {}
	for s in _solids():
		var b := String(s[0].bone)
		if not cache._inv.has(b):
			cache._inv[b] = ((cache._root as Transform2D) * bone_xform(b, cache._bones)).affine_inverse()
		var e: Array = layer_tex[s[0].name]
		var q: Vector2 = (cache._inv[b] as Transform2D) * p - (e[1] as Vector2)
		var im: Image = s[1]
		if q.x >= 0.0 and q.y >= 0.0 and q.x < im.get_width() and q.y < im.get_height() and im.get_pixel(int(q.x), int(q.y)).a > 0.5:
			return true
	return false

## The near side of the body as a blow along +x (way 1) or -x (-1) finds it, as it stands now: {"y0", "step", "x": [the near side every step down, NAN
## where there is nothing], "top", "foot"} in this rig's own display space.
func profile(way: float) -> Dictionary:
	var cache := {}
	var step := 10.0
	var foot: float = offset.y + ground() * ds
	var n := int(minf(520.0, float(rig.canvas[1]) * ds * 1.15) / step)
	var y0 := foot - n * step
	var w: float = float(rig.canvas[0]) * ds
	var from := offset.x - w * 0.3 if way > 0.0 else offset.x + w * 1.3
	var xs := []
	var top := NAN
	for i in n:
		var y := y0 + i * step
		var x := NAN
		var run := 0
		for k in int(w * 1.6 / 8.0):
			if solid_at(Vector2(from + way * 8.0 * k, y), cache):
				run += 1
				if run >= 2:      # a finger or a strap is not the body
					x = from + way * 8.0 * (k - 1)
					break
			else:
				run = 0
		if not is_nan(x):
			for back in 2:        # to the pixel or so
				if solid_at(Vector2(x - way * (4.0 / (back + 1)), y), cache):
					x -= way * (4.0 / (back + 1))
			if is_nan(top):
				top = y
		xs.append(x)
	return {"y0": y0, "step": step, "x": xs, "top": top if not is_nan(top) else y0, "foot": foot}

static func front_of(p: Dictionary, y: float) -> float:
	var i := int(round((y - float(p.y0)) / float(p.step)))
	return float(p.x[i]) if i >= 0 and i < (p.x as Array).size() else NAN

## A blade that has gone in is not drawn past where it goes in: bone -> [point on it (grid px), the way toward its tip]: nothing beyond is drawn.
var sunk := {}
var floor_stays := false      # the layers on no bone lie on the floor for good (the salamander's plank)
func _draw_cut(lt: Array, at: Vector2, way: Vector2) -> void:
	var a: Vector2 = lt[1]
	var s: Vector2 = lt[2]
	var box := PackedVector2Array([a, a + Vector2(s.x, 0), a + s, a + Vector2(0, s.y)])
	var side := way.orthogonal() * 4000.0
	var keep := PackedVector2Array([at + side, at - side, at - side - way * 4000.0, at + side - way * 4000.0])
	for poly in Geometry2D.intersect_polygons(box, keep):
		var uv := PackedVector2Array()
		for q in poly:
			uv.append(((q as Vector2) - a) / s)
		draw_polygon(poly, PackedColorArray([Color.WHITE]), uv, lt[0])

## What is alive in a hand (HandCourse) stands between the layers under it and the fingers before it: this rig draws what is under `split`, and an
## Over draws the rest on top. gone_bones: layers something else draws now.
var split := INF
var gone_bones := []

class Over extends Control:
	var of: BoneRig
	func _init(r: BoneRig) -> void:
		of = r
		mouse_filter = Control.MOUSE_FILTER_IGNORE
		size = r.size
		material = r.material
	func _process(_d: float) -> void:
		queue_redraw()
	func _draw() -> void:
		RenderingServer.canvas_item_set_custom_rect(get_canvas_item(), false)
		var cache := {}
		var root := of._root()
		for l in of.order:
			var lt: Array = of.layer_tex.get(l.name, [])
			if of._z_of(l) < of.split or lt.is_empty() or lt[0] == null or of.gone_bones.has(l.bone) or of.hide_layers.has(l.name) or of.hide_layers.has("@" + String(l.bone)) or not of.rig.bones.has(l.bone):
				continue
			draw_set_transform_matrix(root * of.bone_xform(String(l.bone), cache))
			if of.flow.has(l.bone):
				of._draw_flow(get_canvas_item(), l, lt)
				continue
			if of.loose.has(l.bone) and of._draw_loose(get_canvas_item(), l, lt):
				continue
			draw_texture_rect(lt[0], Rect2(lt[1], lt[2]), false)

## NO DRAWING IS BENT OR STRETCHED (Cole, 2026-12-31: "I definitely do not want just warping of things unnaturally, because you can see the textures get stretched. It's one
## thing to just like shift it"). A picture may be moved and turned whole, on a bone of its own; nothing else. What follows (flow, loose, curl) draws a picture on a net and
## bends it: it is off, for everyone, until he says otherwise. The lists behind it stay (tools/anim/loose.py): they say which things the 3D figures should have as pieces of
## their own, and then the same physics can swing them whole.
const BENDS := false

## Hair, cloth and water that move along their own length (Cole, 2026-12-31: "the hair on the brine siren. Have her hair visually flowing"). The picture of such a bone is
## drawn on a net, and each knot of the net is carried by waves that run from the root out to the ends, more the further out it is; the ends are left behind when the figure
## moves and swing on when it stops. MotionPlayer fills this and keeps its time (_flow): bone -> {"root", "len", "amp", "waves", "rate", "split", "drag", "t", "lag", "kind"}.
var flow := {}
const NET := Vector2i(16, 12)
var _nets := {}      # layer -> [points at rest, how far out each is (0 root, 1 end), which way out (unit), its strand's own beat, uvs, colours, indices]
func _net(l: Dictionary, lt: Array, f: Dictionary) -> Array:
	if _nets.has(l.name):
		return _nets[l.name]
	var pts := PackedVector2Array()
	var uv := PackedVector2Array()
	var cols := PackedColorArray()
	var idx := PackedInt32Array()
	var outw := PackedFloat32Array()
	var dir := PackedVector2Array()
	var beat := PackedFloat32Array()
	var root: Vector2 = f.root
	for y in NET.y + 1:
		for x in NET.x + 1:
			var q := Vector2(float(x) / NET.x, float(y) / NET.y)
			var p: Vector2 = (lt[1] as Vector2) + q * (lt[2] as Vector2)
			var d := p - root
			pts.append(p)
			uv.append(q)
			cols.append(Color.WHITE)
			outw.append(clampf(d.length() / maxf(float(f.len), 1.0), 0.0, 1.2))
			var n := d.normalized() if d.length() > 1.0 else Vector2.RIGHT
			dir.append(n)
			beat.append(n.angle())
			if x < NET.x and y < NET.y:
				var i := y * (NET.x + 1) + x
				idx.append_array([i, i + 1, i + NET.x + 1, i + 1, i + NET.x + 2, i + NET.x + 1])
	_nets[l.name] = [pts, outw, dir, beat, uv, cols, idx]
	return _nets[l.name]

func _draw_flow(ci: RID, l: Dictionary, lt: Array) -> void:
	var f: Dictionary = flow[l.bone]
	var N := _net(l, lt, f)
	var pts: PackedVector2Array = N[0].duplicate()
	var t: float = f.t
	var A: float = f.amp
	var w: float = TAU * float(f.waves)
	var split: float = f.split
	var lag: Vector2 = f.lag
	if String(f.kind) == "pool":      # water lying flat: it rocks, and rings go out over it from what stands in it
		for i in pts.size():
			var px: Vector2 = pts[i]
			var dx := absf(px.x - (f.root as Vector2).x) / maxf(float(f.len), 1.0)
			pts[i] = px + Vector2(A * 1.6 * dx * sin(t * 1.3 + px.y * 0.2), A * sin(dx * w - t * 2.6) * (0.35 + 0.65 * dx) * smoothstep(1.05, 0.8, dx))
	else:
		var far: PackedFloat32Array = N[1]
		var out: PackedVector2Array = N[2]
		var own: PackedFloat32Array = N[3]
		for i in pts.size():
			var s := far[i]
			if s < 0.02:
				continue
			var d := out[i]
			var b := own[i] * split
			var run := s * w - t
			var a := A * pow(s, 1.35) * (sin(run + b) + 0.42 * sin(run * 1.83 - b * 1.7 + 1.1) + 0.22 * sin(run * 0.47 + b * 3.1))
			pts[i] += Vector2(-d.y, d.x) * a + d * (A * 0.22 * s * s * sin(run * 0.8 + b * 2.0 + 0.6)) + lag * (s * s)
	RenderingServer.canvas_item_add_triangle_array(ci, N[6], pts, N[5], N[4], PackedInt32Array(), PackedFloat32Array(), (lt[0] as Texture2D).get_rid())

## A hand drawn hanging open closes on what it takes hold of: its fingers, all that lies beyond the knuckles, are folded back under the palm, which from here is to say they
## get short. bone -> [how closed, the knuckles' y, how short a closed finger is] (MotionPlayer._hold_grips, a grip's "curl").
var curl := {}
func _draw_curled(l: Dictionary, lt: Array) -> void:
	var c: Array = curl[l.bone]
	var top: float = (lt[1] as Vector2).y
	var size: Vector2 = lt[2]
	var cut := clampf((float(c[1]) - top) / size.y, 0.0, 1.0)
	var k := lerpf(1.0, float(c[2]), float(c[0]))
	var tw := Vector2((lt[0] as Texture2D).get_size())
	draw_texture_rect_region(lt[0], Rect2(lt[1], Vector2(size.x, size.y * cut)), Rect2(0.0, 0.0, tw.x, tw.y * cut))
	draw_texture_rect_region(lt[0], Rect2((lt[1] as Vector2) + Vector2(0.0, size.y * cut - 0.5), Vector2(size.x, size.y * (1.0 - cut) * k + 0.5)), Rect2(0.0, tw.y * cut, tw.x, tw.y * (1.0 - cut)))

## Loose things (tools/anim/loose.py): bone -> the things on it, each moved by MotionPlayer._loose. Such a layer is drawn on a finer net, of which only the knots under a
## loose thing are touched: each is turned about the place its thing hangs from, the end of it more behind the beat than its root.
var loose := {}
const MESH := 11.0      # rig px from knot to knot
func _loose_net(l: Dictionary, lt: Array) -> Array:
	var id := "~" + String(l.name)
	if _nets.has(id):
		return _nets[id]
	var size: Vector2 = lt[2]
	var nx := clampi(ceili(size.x / MESH), 2, 40)
	var ny := clampi(ceili(size.y / MESH), 2, 40)
	var pts := PackedVector2Array()
	var uv := PackedVector2Array()
	var cols := PackedColorArray()
	var idx := PackedInt32Array()
	var touched := []      # [knot, thing, how far down it (0 root, 1 end), column, share of the next column, how much]
	for y in ny + 1:
		for x in nx + 1:
			var q := Vector2(float(x) / nx, float(y) / ny)
			var p: Vector2 = (lt[1] as Vector2) + q * size
			var i := pts.size()
			pts.append(p)
			uv.append(q)
			cols.append(Color.WHITE)
			if x < nx and y < ny:
				idx.append_array([i, i + 1, i + nx + 1, i + 1, i + nx + 2, i + nx + 1])
			for k in (loose[l.bone] as Array).size():
				var th: Dictionary = loose[l.bone][k]
				var s := 0.0
				var side := 0.0
				var c := 0.0
				if th.shape == "round":
					var e := (p - (th.root as Vector2)) / (th.r as Vector2)
					var w0 := exp(-2.2 * e.length_squared()) if e.length() < 1.5 else 0.0
					if w0 > 0.05:
						touched.append([i, k, 0.0, 0, 0.0, w0])
					continue
				var d: Vector2 = p - (th.root as Vector2)
				s = d.dot(th.dir) / float(th.len)
				if s <= 0.0 or s > 1.35:
					continue
				var across := d.dot((th.dir as Vector2).orthogonal())
				if th.shape == "box":
					var u: float = (p.x - float(th.x0)) / maxf(1.0, float(th.wide))
					side = maxf(-u, u - 1.0) * float(th.wide)
					c = clampf(u, 0.0, 1.0) * ((th.cols as Array).size() - 1)
				else:
					side = absf(across) - float(th.w)
				var w := 1.0 - smoothstep(0.0, 9.0, side)
				if w > 0.02:
					touched.append([i, k, minf(s, 1.0), int(c), c - int(c), w])
	var I := PackedInt32Array()
	var K := PackedInt32Array()      # which column of which thing, all in one row (th.first + column)
	var S := PackedFloat32Array()
	var F := PackedFloat32Array()
	var W := PackedFloat32Array()
	var D := PackedVector2Array()      # from the place it hangs from
	var rounds := []
	var first := []
	var n := 0
	for th in loose[l.bone]:
		first.append(n)
		n += (th.cols as Array).size() if th.has("cols") else 0
	for q in touched:
		var th: Dictionary = loose[l.bone][q[1]]
		if th.shape == "round":
			rounds.append([q[0], q[1], q[5]])
			continue
		I.append(q[0])
		K.append(int(first[q[1]]) + int(q[3]))
		S.append(q[2])
		F.append(q[4])
		W.append(q[5])
		var p: Vector2 = pts[q[0]]
		D.append(p - (Vector2(p.x, (th.root as Vector2).y) if th.shape == "box" else (th.root as Vector2)))
	_nets[id] = [pts, uv, cols, idx, I, K, S, F, W, D, rounds]
	return _nets[id]

func _draw_loose(ci: RID, l: Dictionary, lt: Array) -> bool:
	var N := _loose_net(l, lt)
	var I: PackedInt32Array = N[4]
	var rounds: Array = N[10]
	if I.is_empty() and rounds.is_empty():
		return false
	var pts: PackedVector2Array = N[0].duplicate()
	var things: Array = loose[l.bone]
	# every column of every thing as it is now: the turn of its root, of its end, how it bends, how its end lags
	var A := PackedFloat32Array()
	var B := PackedFloat32Array()
	var bend := PackedFloat32Array()
	var whip := PackedFloat32Array()
	for th in things:
		if th.has("cols"):
			for c in th.cols:
				A.append(c[0])
				B.append(c[2])
				bend.append(th.bend)
				whip.append(th.whip)
	var K: PackedInt32Array = N[5]
	var S: PackedFloat32Array = N[6]
	var F: PackedFloat32Array = N[7]
	var W: PackedFloat32Array = N[8]
	var D: PackedVector2Array = N[9]
	for q in I.size():
		var k := K[q]
		var s := S[q]
		var g := s * whip[k]
		var turn := A[k] + (B[k] - A[k]) * g
		var f := F[q]
		if f > 0.0:
			turn += (A[k + 1] + (B[k + 1] - A[k + 1]) * g - turn) * f
		turn *= bend[k] + (1.0 - bend[k]) * s
		if absf(turn) < 0.0015:
			continue
		var d := D[q]
		var co := cos(turn) - 1.0
		var si := sin(turn)
		pts[I[q]] += Vector2(d.x * co - d.y * si, d.x * si + d.y * co) * W[q]
	for q in rounds:
		pts[q[0]] += (things[q[1]].o as Vector2) * float(q[2])
	RenderingServer.canvas_item_add_triangle_array(ci, N[3], pts, N[2], N[1], PackedInt32Array(), PackedFloat32Array(), (lt[0] as Texture2D).get_rid())
	return true

func _draw() -> void:
	if rig.is_empty():
		return
	# a Control tells the renderer it fills its own size and no more, and the body's CanvasGroup draws only inside that: every weapon swung
	# past the resting outline was cut off in a box (the native ones too, 2026-12-24). Let what is drawn say how far it reaches
	RenderingServer.canvas_item_set_custom_rect(get_canvas_item(), false)
	_sort_layers()
	var root := _root()
	# a layer on no bone is the contact shadow on the floor: it follows the figure across the floor but never leans,
	# squashes or leaves the floor with it
	# (or, where it is a plank or rubble it lies on, it stays where it is: a set's "stays")
	var floor_xf := Transform2D(0.0, Vector2(base_offset.x if floor_stays else offset.x, base_offset.y)) * Transform2D(0.0, Vector2(ds, ds), 0.0, Vector2.ZERO)
	var cache := {}
	for l in order:
		var lt: Array = layer_tex.get(l.name, [])
		if lt.is_empty() or lt[0] == null or ((hide_layers.has(l.name) or hide_layers.has("@" + String(l.bone))) and not l.has("file")):
			continue
		if l.has("when") and not showing.has(l.when):
			continue
		if (split < INF and _z_of(l) >= split) or gone_bones.has(l.bone):
			continue
		if not skip_bones.is_empty() and _under(String(l.bone), skip_bones):
			continue
		if not only_bones.is_empty() and not _under(String(l.bone), only_bones):
			continue
		if strands.has(l.name):
			draw_set_transform_matrix(Transform2D.IDENTITY)
			(strands[l.name] as Strand).draw(self, lt)
			continue
		if rig.bones.has(l.bone):
			draw_set_transform_matrix(root * bone_xform(String(l.bone), cache))
		else:
			draw_set_transform_matrix(floor_xf)
		var over := float(l.get("top", -INF)) - (lt[1] as Vector2).y   # what lies above "top" belonged to a thing put away for a given weapon (hold)
		if BENDS and float((curl.get(l.bone, [0.0]) as Array)[0]) > 0.02 and over <= 0.0:
			_draw_curled(l, lt)
		elif flow.has(l.bone) and over <= 0.0:
			_draw_flow(get_canvas_item(), l, lt)
		elif loose.has(l.bone) and over <= 0.0 and not sunk.has(l.bone) and _draw_loose(get_canvas_item(), l, lt):
			pass
		elif sunk.has(l.bone):
			_draw_cut(lt, sunk[l.bone][0], sunk[l.bone][1])
		elif over > 0.0:
			var tw := Vector2((lt[0] as Texture2D).get_size())
			var part := over / (lt[2] as Vector2).y
			draw_texture_rect_region(lt[0], Rect2((lt[1] as Vector2) + Vector2(0.0, over), (lt[2] as Vector2) - Vector2(0.0, over)), Rect2(0.0, tw.y * part, tw.x, tw.y * (1.0 - part)))
		else:
			draw_texture_rect(lt[0], Rect2(lt[1], lt[2]), false)
		if to_top.has(l.name):
			_draw_up(lt, to_top[l.name])
	draw_set_transform_matrix(Transform2D.IDENTITY)

## The size (display px, squared) of the smallest layer whose box, a few px wide of it, holds a point as the rig stands now; INF when none does.
func part_at(p: Vector2, margin := 7.0) -> float:
	var root := _root()
	var cache := {}
	var best := INF
	for l in order:
		var lt: Array = layer_tex.get(l.name, [])
		if lt.is_empty() or lt[0] == null or hide_layers.has(l.name) or hide_layers.has("@" + String(l.bone)) or not rig.bones.has(l.bone):
			continue
		var q: Vector2 = (root * bone_xform(String(l.bone), cache)).affine_inverse() * p
		if Rect2(lt[1], lt[2]).grow(margin / ds).has_point(q):
			best = minf(best, (lt[2] as Vector2).x * (lt[2] as Vector2).y * ds * ds)
	return best

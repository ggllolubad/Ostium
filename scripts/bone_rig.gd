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
	for l in rig.layers:
		layer_tex[l.name] = _entry(String(l.name), l)
	if relit():
		material = RoomLight.material(RIG_SOLID if solid() else RIG_LIT)   # lit by the scene's lights (shaders/rig_lit.gdshader)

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
const RIG_SOLID := preload("res://shaders/rig_solid.gdshader")

## Relit rigs (Cole, 2026-12-07) store flat colour layers with a shading map beside each (tools/art/import_living_ink.py).
func relit() -> bool:
	return bool(rig.get("relit", false))

## A figure built as a solid (Cole, 2026-12-30; art/party/solid/rig_out.py): layers without any light, with maps of where they look and what shades them.
func solid() -> bool:
	return bool(rig.get("solid", false))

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
	if solid():
		if ResourceLoader.exists(at + "_n.webp"):
			ct.normal_texture = load(at + "_n.webp")
			ct.specular_texture = load(at + "_v.webp")
			return ct
		ct.specular_texture = _no_solid()   # a given weapon drawn the older way
	ct.normal_texture = load(sp) if ResourceLoader.exists(sp) else _neutral()
	return ct

static var _no_solid_tex: ImageTexture
static func _no_solid() -> ImageTexture:
	if _no_solid_tex == null:
		_no_solid_tex = ImageTexture.create_from_image(Image.create(1, 1, false, Image.FORMAT_RGBA8))
	return _no_solid_tex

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

func _root() -> Transform2D:
	var foot := Vector2(rig.canvas[0] * 0.5, float(rig.ground))
	var t := Transform2D(0.0, offset) * Transform2D(0.0, Vector2(ds, ds), 0.0, Vector2.ZERO)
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

## Re-sorts the layers when a motion asks for its own draw order (and back when it ends).
func _sort_layers() -> void:
	var k := str(z_over)
	if k == _z_key:
		return
	_z_key = k
	order = rig.layers.duplicate()
	order.sort_custom(func(a, b): return float(z_over.get(a.name, a.z)) < float(z_over.get(b.name, b.z)))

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
	var floor_xf := Transform2D(0.0, Vector2(offset.x, base_offset.y)) * Transform2D(0.0, Vector2(ds, ds), 0.0, Vector2.ZERO)
	var cache := {}
	for l in order:
		var lt: Array = layer_tex.get(l.name, [])
		if lt.is_empty() or lt[0] == null or (hide_layers.has(l.name) and not l.has("file")):
			continue
		if l.has("when") and not showing.has(l.when):
			continue
		if not skip_bones.is_empty() and _under(String(l.bone), skip_bones):
			continue
		if not only_bones.is_empty() and not _under(String(l.bone), only_bones):
			continue
		if rig.bones.has(l.bone):
			draw_set_transform_matrix(root * bone_xform(String(l.bone), cache))
		else:
			draw_set_transform_matrix(floor_xf)
		# a solid's parts carry the shadows of its limbs as it stands at rest; where the limb that throws one swings away, the shadow goes with it
		# (rig_out.py MOVES; shaders/rig_solid reads red: how much of it is left, green 0: this layer has both)
		var tell := Color.WHITE
		if l.has("shade") and not l.has("file"):
			var far := 0.0
			for b in l.shade:
				far = maxf(far, absf(float(angles.get(b, 0.0))))
			tell = Color(1.0 - smoothstep(5.0, 38.0, far), 0.0, 1.0)
		var over := float(l.get("top", -INF)) - (lt[1] as Vector2).y   # what lies above "top" belonged to a thing put away for a given weapon (hold)
		if over > 0.0:
			var tw := Vector2((lt[0] as Texture2D).get_size())
			var part := over / (lt[2] as Vector2).y
			draw_texture_rect_region(lt[0], Rect2((lt[1] as Vector2) + Vector2(0.0, over), (lt[2] as Vector2) - Vector2(0.0, over)), Rect2(0.0, tw.y * part, tw.x, tw.y * (1.0 - part)), tell)
		else:
			draw_texture_rect(lt[0], Rect2(lt[1], lt[2]), false, tell)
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
		if lt.is_empty() or lt[0] == null or hide_layers.has(l.name) or not rig.bones.has(l.bone):
			continue
		var q: Vector2 = (root * bone_xform(String(l.bone), cache)).affine_inverse() * p
		if Rect2(lt[1], lt[2]).grow(margin / ds).has_point(q):
			best = minf(best, (lt[2] as Vector2).x * (lt[2] as Vector2).y * ds * ds)
	return best

class_name UiFlair
extends RefCounted
## Living Ink flair across the whole interface (2026-11-28). Installed once by main; it watches every node added to the
## tree, so the hub, the run screens, the shops and the fight all get the same treatment without each screen asking:
##   - buttons press like a stamp (squash and an ink-dark flash) and soak a little darker on hover;
##   - parchment panels carry grain, mottling and foxing (shaders/ui_paper.gdshader);
##   - titles (Unifraktur, or 26 px and up) are written in behind a wet ink front (shaders/ink_reveal.gdshader);
##   - tooltips are written out rather than popping in whole.
## Plus helpers the screens call: cameo frames for portraits, ink screen wipes, drifting motes, the Ordo ribbon and
## burn mark, wax plates for the main action buttons, stamped combat numbers and illuminated initials.

const NOISE := preload("res://assets/art/ui/card/noise.png")
const PAPER := preload("res://shaders/ui_paper.gdshader")
const REVEAL := preload("res://shaders/ink_reveal.gdshader")
const CAMEO := preload("res://shaders/ui_cameo.gdshader")
const WIPE := preload("res://shaders/ink_wipe.gdshader")
const WAX := preload("res://shaders/wax_plate.gdshader")
const VIGNETTE := preload("res://shaders/death_vignette.gdshader")

static var _installed := false
static var _paper: ShaderMaterial
static var _wipe_layer: CanvasLayer
static var _wipe_rect: ColorRect
static var _wipe_tw: Tween
static var _last_key := ""

static func install(tree: SceneTree) -> void:
	if _installed:
		return
	_installed = true
	tree.node_added.connect(_on_node)

static func _on_node(n: Node) -> void:
	if n.has_meta("no_flair"):
		return
	if n is BaseButton:
		_button(n)
		if n is Button and not n.has_meta("ink"):
			Ink.auto.call_deferred(n)   # no plain boxes: a ribbon, or words in the margin (2026-12-17)
	elif n is Panel or n is PanelContainer:
		if not (n is UiCard) and (n as CanvasItem).material == null and (n as CanvasItem).clip_children == CanvasItem.CLIP_CHILDREN_DISABLED:
			(n as CanvasItem).material = paper_material()
	elif n is Label:
		if (n as Label).theme_type_variation == &"TooltipLabel":
			_tooltip(n)
		else:
			_maybe_reveal.call_deferred(n)

# ------------------------------------------------------------------ faces
## A hero's face: cut from the Living Ink rig around its head bone (the path's rig when it has one), else the old art.
## Takes a combat hero (`sub`) or a roster hero (`subclass`, no `art`).
static func hero_face(h: Dictionary) -> Texture2D:
	var key: String = h.key
	var sub := String(h.get("sub", h.get("subclass", "")))
	if sub != "" and BoneRig.has_rig("%s__%s" % [h.key, sub]):
		key = "%s__%s" % [h.key, sub]
	var at := AtlasTexture.new()
	if BoneRig.has_rig(key):
		var j: Dictionary = Data._load_json(BoneRig.path_for(key))
		var tex: Texture2D = load("res://assets/art/rigs_li/%s/full.webp" % key)
		if tex != null and j.bones.has("head"):
			var hp: Array = j.bones.head.pivot
			var r := 74.0
			# full.webp can reach past the canvas (data/rigs_li full_box): the head's pivot is on the canvas's grid
			var fb: Array = j.get("full_box", [0, 0, 0, 0])
			at.atlas = tex
			var px: float = tex.get_width() / float(fb[2]) if float(fb[2]) > 0.0 else 1.0   # picture px per px of the rig's grid
			at.region = Rect2((hp[0] - fb[0] - r * 0.9) * px, (hp[1] - fb[1] - r * 1.25) * px, r * 1.8 * px, r * 2.0 * px)
			return at
	var old: Texture2D = load(h.get("art", Data.HEROES[h.key].art))
	at.atlas = old
	var fr: Array = Data.HEROES[h.key].face
	at.region = Rect2(old.get_width() * fr[0], old.get_height() * fr[1], old.get_width() * fr[2], old.get_height() * fr[3])
	return at

# ------------------------------------------------------------------ buttons
static func _button(b: BaseButton) -> void:
	b.button_down.connect(func(): _press(b, true))
	b.button_up.connect(func(): _press(b, false))
	if b is Button:
		b.mouse_entered.connect(func(): _soak(b, true))
		b.mouse_exited.connect(func(): _soak(b, false))

static func _press(b: BaseButton, down: bool) -> void:
	if not is_instance_valid(b):
		return
	if down and b.disabled:
		return
	# the rest size is taken once: a button that disables itself on press (Play the Ordo) never gets its
	# release, so re-reading its scale on the next press would bake in the 6% squeeze every time
	if not b.has_meta("rest_scale"):
		b.set_meta("rest_scale", b.scale)
	var rest: Vector2 = b.get_meta("rest_scale", Vector2.ONE)
	b.pivot_offset = b.size / 2.0
	var tw := b.create_tween()
	if down:
		tw.tween_property(b, "scale", rest * 0.94, 0.06).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
		tw.parallel().tween_property(b, "self_modulate", Color(0.78, 0.72, 0.66), 0.06)
		# a press that disables its button gets no release: spring it back anyway
		tw.tween_callback(func():
			if is_instance_valid(b) and b.disabled:
				_press(b, false))
	else:
		tw.tween_property(b, "scale", rest, 0.22).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
		tw.parallel().tween_property(b, "self_modulate", Color(1, 1, 1), 0.25)

static func _soak(b: Button, on: bool) -> void:
	if not is_instance_valid(b) or b.disabled:
		return
	var tw := b.create_tween()
	tw.tween_property(b, "self_modulate", Color(0.93, 0.89, 0.84) if on else Color(1, 1, 1), 0.18)

## A sheet opened over the screen comes up in a moment instead of standing there from one frame to the next.
static func appear(c: Control, dur := 0.14) -> void:
	c.modulate.a = 0.0
	c.create_tween().tween_property(c, "modulate:a", 1.0, dur).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_OUT)

# ------------------------------------------------------------------ paper
static func paper_material() -> ShaderMaterial:
	if _paper == null:
		_paper = ShaderMaterial.new()
		_paper.shader = PAPER
		_paper.set_shader_parameter("noise", NOISE)
	return _paper

# ------------------------------------------------------------------ written-in titles and tooltips
static func _maybe_reveal(n) -> void:   # untyped: a label taken away again before this runs is not an error
	if not is_instance_valid(n):
		return
	var l: Label = n
	if not l.is_inside_tree() or l.material != null or l.has_meta("no_flair"):
		return
	if l.text.strip_edges() == "" or not l.is_visible_in_tree():
		return
	var fs := l.get_theme_font_size("font_size")
	var f := l.get_theme_font("font")
	if fs < 26 and f != UiStyle.font_bl:
		return
	if _stood_here(l, fs):
		return   # the screen was only drawn again: a heading that stood here already stays, it is not written twice
	write_in(l)

## Headings on show, by what they say and where: [instance id, when it left (ticks, -1 while it stands)].
static var _headings := {}

## True when the same words stood in the same place on the screen this one replaces.
static func _stood_here(l: Label, fs: int) -> bool:
	var key := "%s|%d|%s" % [l.text, fs, Vector2i(l.global_position)]
	var was: Array = _headings.get(key, [])
	var id := l.get_instance_id()
	var stood: bool = not was.is_empty() and int(was[0]) != id and (int(was[1]) < 0 or Time.get_ticks_msec() - int(was[1]) < 150)
	_headings[key] = [id, -1]
	l.tree_exiting.connect(func():
		var now: Array = _headings.get(key, [])
		if now.is_empty() or int(now[0]) != id:
			return
		now[1] = Time.get_ticks_msec()
		if _headings.size() > 60:   # forget the ones long gone
			for k in _headings.keys():
				if int(_headings[k][1]) >= 0 and Time.get_ticks_msec() - int(_headings[k][1]) > 150:
					_headings.erase(k), CONNECT_ONE_SHOT)
	return stood

## Writes a label in behind a ragged ink front.
static func write_in(l: CanvasItem, dur := 0.6, delay := 0.06) -> void:
	var m := ShaderMaterial.new()
	m.shader = REVEAL
	m.set_shader_parameter("noise", NOISE)
	m.set_shader_parameter("box", (l as Control).size if l is Control else Vector2(400, 60))
	m.set_shader_parameter("progress", 0.0)
	l.material = m
	var tw := l.create_tween()
	tw.tween_interval(delay)
	tw.tween_method(func(v: float): m.set_shader_parameter("progress", v), 0.0, 1.0, dur).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_OUT)
	tw.tween_callback(func(): if is_instance_valid(l) and l.material == m: l.material = null)

static func _tooltip(l: Label) -> void:
	# size the popup on the whole text, so Godot's edge flip works, then write it out inside that size
	l.visible_characters_behavior = TextServer.VC_CHARS_AFTER_SHAPING
	var longest := 0
	for line in l.text.split("\n"):
		longest = max(longest, line.length())
	var big := UiStyle.read_scale()
	if big > 1.0:   # Settings: the large reading size
		l.add_theme_font_size_override("font_size", roundi(l.get_theme_font_size("font_size") * big))
	if longest > 60:
		l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		l.custom_minimum_size.x = 420.0 * big   # long tips wrap instead of running a single line off the screen
	l.visible_ratio = 0.0
	var tw := l.create_tween()
	tw.tween_property(l, "visible_ratio", 1.0, clamp(l.text.length() / 260.0, 0.12, 0.35))

## BBCode for a paragraph that opens with an illuminated initial: a rubric Fraktur capital.
static func initial(text: String, size := 44) -> String:
	var t := text.strip_edges()
	if t == "":
		return ""
	var i := 0
	var lead := ""
	while i < t.length() and t[i].to_upper() == t[i].to_lower():
		lead += t[i]
		i += 1
	if i >= t.length():
		return t
	return "%s[font=res://assets/fonts/UnifrakturMaguntia-Book.ttf][font_size=%d][color=#9c3d2b]%s[/color][/font_size][/font]%s" % [lead, size, t[i], t.substr(i + 1)]

# ------------------------------------------------------------------ portraits
## A lit engraved frame (or, for portraits with a painted frame, just the wear) over a portrait, worn by the hero's
## state: cracks spread as HP falls, blood soaks in, and the frame goes black at Death's Door.
static func cameo(target: Control, hp_frac := 1.0, doom := false, oval := false, frame := true, frame_w := 3.0) -> ColorRect:
	var c := ColorRect.new()
	c.set_meta("no_flair", true)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.size = target.size
	var m := ShaderMaterial.new()
	m.shader = CAMEO
	m.set_shader_parameter("noise", NOISE)
	m.set_shader_parameter("box", target.size)
	m.set_shader_parameter("oval", oval)
	m.set_shader_parameter("frame", frame)
	m.set_shader_parameter("frame_w", frame_w)
	m.set_shader_parameter("wound", clamp((0.8 - hp_frac) / 0.7, 0.0, 1.0))
	m.set_shader_parameter("doom", 1.0 if doom else 0.0)
	# the same face is cracked in the same place each time its screen is drawn
	var h := hash("%s|%s" % [(target as TextureRect).texture.resource_path if target is TextureRect and (target as TextureRect).texture != null else "", target.size])
	m.set_shader_parameter("seed", Vector2(float(h % 997) / 997.0, float((h / 997) % 991) / 991.0))
	m.set_shader_parameter("light_dir", UiCard._light_dir())
	c.material = m
	target.add_child(c)
	target.resized.connect(func(): if is_instance_valid(c): c.size = target.size; m.set_shader_parameter("box", target.size))
	return c

# ------------------------------------------------------------------ screen changes
static func _ensure_wipe(tree: SceneTree) -> void:
	if _wipe_layer != null and is_instance_valid(_wipe_layer):
		return
	_wipe_layer = CanvasLayer.new()
	_wipe_layer.layer = 90
	_wipe_rect = ColorRect.new()
	_wipe_rect.set_meta("no_flair", true)
	_wipe_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_wipe_rect.size = Vector2(1600, 1000)
	Stage.bleed(_wipe_rect)   # over the whole window
	var m := ShaderMaterial.new()
	m.shader = WIPE
	m.set_shader_parameter("noise", NOISE)
	m.set_shader_parameter("box", Vector2(1600, 1000))
	_wipe_rect.material = m
	_wipe_rect.visible = false
	_wipe_layer.add_child(_wipe_rect)
	tree.root.add_child(_wipe_layer)

static func _wipe_set(v: float) -> void:
	(_wipe_rect.material as ShaderMaterial).set_shader_parameter("t", v)
	(_wipe_rect.material as ShaderMaterial).set_shader_parameter("box", _wipe_rect.size)
	_wipe_rect.visible = v < 0.999

## The new screen appears as ink drains off it. `key` names the screen: asking again for the same one does nothing,
## so a screen that redraws itself in place (scouting the map) does not wipe.
## `settle`: frames the ink stays whole before it starts to drain. A screen that is heavy to draw the first time (a
## fight: every figure and card at once) spends those frames under the ink, so the drain itself runs smoothly.
static func wipe(tree: SceneTree, key: String, dur := 0.6, settle := 0) -> void:
	if key == _last_key:
		return
	_last_key = key
	_ensure_wipe(tree)
	if _wipe_tw != null and _wipe_tw.is_valid():
		_wipe_tw.kill()
	(_wipe_rect.material as ShaderMaterial).set_shader_parameter("origin", Vector2(randf_range(0.35, 0.65), randf_range(0.35, 0.6)))
	_wipe_set(0.0)
	for i in settle:
		await tree.process_frame
		if key != _last_key:
			return   # another screen has taken over
	if _wipe_tw != null and _wipe_tw.is_valid():
		_wipe_tw.kill()
	_wipe_tw = _wipe_rect.create_tween()
	_wipe_tw.tween_method(_wipe_set, 0.0, 1.0, dur).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_OUT)

## Ink floods in over `dur` and stays, covering the screen, until the next wipe() drains it off whatever is there
## then. For a change of screen that has to wait for something (a fight's pictures loading in the background).
static func cover(tree: SceneTree, dur := 0.28) -> void:
	_ensure_wipe(tree)
	if _wipe_tw != null and _wipe_tw.is_valid():
		_wipe_tw.kill()
	_last_key = "cover:%d" % Time.get_ticks_msec()
	(_wipe_rect.material as ShaderMaterial).set_shader_parameter("origin", Vector2(randf_range(0.35, 0.65), randf_range(0.35, 0.6)))
	_wipe_tw = _wipe_rect.create_tween()
	_wipe_tw.tween_method(_wipe_set, 1.0, 0.0, dur).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN)

## True while the ink covers the whole screen.
static func covered() -> bool:
	return _wipe_rect != null and is_instance_valid(_wipe_rect) and _wipe_rect.visible \
		and float((_wipe_rect.material as ShaderMaterial).get_shader_parameter("t")) <= 0.001

## True while more than a trace of ink is still on the screen.
static func inked() -> bool:
	return _wipe_rect != null and is_instance_valid(_wipe_rect) and _wipe_rect.visible \
		and float((_wipe_rect.material as ShaderMaterial).get_shader_parameter("t")) < 0.75

## Ink floods in over dur, then `then` runs, then it drains away: for transitions that can wait (the Abbey's rooms).
static func ink_through(tree: SceneTree, then: Callable, key := "", dur_in := 0.28, dur_out := 0.45, done := Callable()) -> void:
	_ensure_wipe(tree)
	if _wipe_tw != null and _wipe_tw.is_valid():
		_wipe_tw.kill()
	_last_key = key
	_wipe_tw = _wipe_rect.create_tween()
	_wipe_tw.tween_method(_wipe_set, 1.0, 0.0, dur_in).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN)
	_wipe_tw.tween_callback(then)
	_wipe_tw.tween_method(_wipe_set, 0.0, 1.0, dur_out).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_OUT)
	if done.is_valid():
		_wipe_tw.tween_callback(done)

## A screen drawn again in place (a purchase, a choice picked): what the window shows now stays on top as a picture and
## fades off whatever is built under it, so only what changed is seen to change. Call it before the rebuild, on the
## control that holds the screen. Nothing happens without a window (the tests), or while the ink covers the screen.
static var _over: TextureRect
static func pass_over(host: Control, dur := 0.26) -> void:
	if DisplayServer.get_name() == "headless" or not is_instance_valid(host) or not host.is_visible_in_tree() or covered():
		return
	var img := host.get_viewport().get_texture().get_image()
	if img == null or img.is_empty():
		return
	if _over != null and is_instance_valid(_over):
		_over.queue_free()   # the picture just taken has its last traces in it
	var t := TextureRect.new()
	t.set_meta("no_flair", true)
	t.texture = ImageTexture.create_from_image(img)
	t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	t.stretch_mode = TextureRect.STRETCH_SCALE
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	t.z_index = 100
	host.add_child(t)
	var w := Stage.window_in(host)
	t.position = w.position
	t.size = w.size
	_over = t
	(func():   # over whatever is built after this
		if is_instance_valid(t) and t.get_parent() != null:
			t.get_parent().move_child(t, -1)
			t.get_viewport().update_mouse_cursor_state()).call_deferred()   # the new button under a resting pointer lights up
	var tw := t.create_tween()
	tw.tween_interval(0.03)
	tw.tween_property(t, "modulate:a", 0.0, dur).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	tw.tween_callback(t.queue_free)

# ------------------------------------------------------------------ ambience
## Dust drifting slowly through a scene's light, over a rectangle.
static func motes(parent: Node, rect: Rect2, amount := 36, col := Color(1.0, 0.9, 0.72)) -> CPUParticles2D:
	var p := CPUParticles2D.new()
	p.set_meta("no_flair", true)
	p.position = rect.get_center()
	p.amount = amount
	p.lifetime = 9.0
	p.preprocess = 9.0
	p.texture = Vfx.DOT
	p.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE
	p.emission_rect_extents = rect.size / 2.0
	p.direction = Vector2(0.3, -1)
	p.spread = 70.0
	p.gravity = Vector2(1.5, -2.0)
	p.initial_velocity_min = 2.0
	p.initial_velocity_max = 9.0
	p.angular_velocity_min = -20.0
	p.angular_velocity_max = 20.0
	p.scale_amount_min = 0.05
	p.scale_amount_max = 0.16
	var ramp := Gradient.new()
	ramp.set_color(0, Color(col, 0.0))
	ramp.add_point(0.3, Color(col, 0.42))
	ramp.add_point(0.75, Color(col, 0.3))
	ramp.set_color(ramp.get_point_count() - 1, Color(col, 0.0))
	p.color_ramp = ramp
	var m := CanvasItemMaterial.new()
	m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	p.material = m
	parent.add_child(p)
	return p

## A red-ink vignette that breathes at the edges; set its shader "strength" (0..1).
static func death_vignette(parent: Control) -> ColorRect:
	var v := ColorRect.new()
	v.set_meta("no_flair", true)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.size = Vector2(1600, 1000)
	Stage.bleed(v)
	var m := ShaderMaterial.new()
	m.shader = VIGNETTE
	m.set_shader_parameter("noise", NOISE)
	m.set_shader_parameter("strength", 0.0)
	v.material = m
	parent.add_child(v)
	return v

# ------------------------------------------------------------------ the Ordo
## A red silk ribbon drops onto a newly queued chip, like a bookmark laid in.
static func ribbon(slot: Control, col := Color("9c3d2b")) -> void:
	var r := Polygon2D.new()
	r.set_meta("no_flair", true)
	r.color = col
	r.polygon = PackedVector2Array([Vector2(0, 0), Vector2(12, 0), Vector2(12, 30), Vector2(6, 24), Vector2(0, 30)])
	r.position = Vector2(slot.custom_minimum_size.x - 22, -40)
	r.modulate.a = 0.0
	slot.add_child(r)
	var hi := Line2D.new()
	hi.points = PackedVector2Array([Vector2(3, 1), Vector2(3, 26)])
	hi.width = 1.5
	hi.default_color = Color(1, 0.75, 0.65, 0.35)
	r.add_child(hi)
	var tw := r.create_tween().set_parallel(true)
	tw.tween_property(r, "position:y", -4.0, 0.32).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_property(r, "modulate:a", 1.0, 0.12)
	var pv := slot.create_tween()
	slot.pivot_offset = slot.custom_minimum_size / 2.0
	slot.scale = Vector2(1.08, 1.08)
	pv.tween_property(slot, "scale", Vector2.ONE, 0.25).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)

## The chip now resolving: a candle burns a scorched mark into its corner and the chip darkens as if singed.
static func burn_mark(slot: Control) -> void:
	var s := slot.custom_minimum_size if slot.custom_minimum_size != Vector2.ZERO else slot.size
	var mark := ColorRect.new()
	mark.set_meta("no_flair", true)
	mark.mouse_filter = Control.MOUSE_FILTER_IGNORE
	mark.size = s
	var sh := Shader.new()
	sh.code = """shader_type canvas_item;
uniform sampler2D noise : filter_linear, repeat_enable;
uniform float k = 0.0;
uniform vec2 box = vec2(176.0, 60.0);
void fragment() {
	vec2 p = UV * box;
	vec2 c = vec2(box.x - 14.0, 14.0);
	float n = texture(noise, p / 60.0).g;
	float r = length(p - c) / (box.y * 0.95) + (n - 0.5) * 0.35;
	float scorch = (1.0 - smoothstep(0.25, 0.9, r)) * k;
	float singe = (1.0 - smoothstep(0.0, 0.08, abs(r - 0.82 * k))) * k;
	float edge = 1.0 - smoothstep(0.0, 6.0, min(min(p.x, p.y), min(box.x - p.x, box.y - p.y)));
	vec3 col = mix(vec3(0.16, 0.08, 0.03), vec3(0.85, 0.42, 0.12), singe * 0.8);
	COLOR = vec4(col, clamp(scorch * 0.55 + singe * 0.6 + edge * 0.35 * k, 0.0, 0.85));
}"""
	var m := ShaderMaterial.new()
	m.shader = sh
	m.set_shader_parameter("noise", NOISE)
	m.set_shader_parameter("box", s)
	mark.material = m
	slot.add_child(mark)
	var flame := CPUParticles2D.new()
	flame.set_meta("no_flair", true)
	flame.position = Vector2(s.x - 14, 12)
	flame.amount = 14
	flame.lifetime = 0.6
	flame.texture = Vfx.DOT
	flame.direction = Vector2(0, -1)
	flame.spread = 12.0
	flame.gravity = Vector2(0, -60)
	flame.initial_velocity_min = 10.0
	flame.initial_velocity_max = 24.0
	flame.scale_amount_min = 0.1
	flame.scale_amount_max = 0.28
	var ramp := Gradient.new()
	ramp.set_color(0, Color(1.0, 0.85, 0.45, 0.95))
	ramp.set_color(1, Color(0.8, 0.25, 0.08, 0.0))
	flame.color_ramp = ramp
	var fm := CanvasItemMaterial.new()
	fm.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	flame.material = fm
	slot.add_child(flame)
	var tw := mark.create_tween()
	tw.tween_method(func(v: float): m.set_shader_parameter("k", v), 0.0, 1.0, 0.5).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_OUT)
	tw.tween_interval(0.6)
	tw.tween_callback(func(): if is_instance_valid(flame): flame.emitting = false)

# ------------------------------------------------------------------ the main action buttons
## Turns a button into a slab of sealing wax: lit relief, warms on hover, cracks when pressed, dull when disabled.
static func wax(b: Button) -> void:
	var plate := ColorRect.new()
	plate.set_meta("no_flair", true)
	plate.mouse_filter = Control.MOUSE_FILTER_IGNORE
	plate.show_behind_parent = true
	plate.set_anchors_preset(Control.PRESET_FULL_RECT)
	var m := ShaderMaterial.new()
	m.shader = WAX
	m.set_shader_parameter("noise", NOISE)
	m.set_shader_parameter("light_dir", UiCard._light_dir())
	plate.material = m
	b.add_child(plate)
	var sync := func():
		if not is_instance_valid(b):
			return
		plate.size = b.size + Vector2(0, 10)
		m.set_shader_parameter("box", plate.size)
		m.set_shader_parameter("dull", 1.0 if b.disabled else 0.0)
	b.resized.connect(sync)
	b.draw.connect(sync)
	sync.call()
	b.mouse_entered.connect(func(): m.set_shader_parameter("hover", 1.0))
	b.mouse_exited.connect(func(): m.set_shader_parameter("hover", 0.0))
	b.pressed.connect(func():
		var tw := plate.create_tween()
		tw.tween_method(func(v: float): m.set_shader_parameter("crack", v), 0.0, 1.0, 0.14).set_trans(Tween.TRANS_EXPO).set_ease(Tween.EASE_OUT)
		tw.tween_interval(0.35)
		tw.tween_method(func(v: float): m.set_shader_parameter("crack", v), 1.0, 0.0, 0.4))

# ------------------------------------------------------------------ combat numbers
## A number stamped onto the scene: it lands big over a fresh ink blot and settles, then lifts and fades.
static func stamp(layer: Node, at: Vector2, text: String, col: Color, size: int, rise := 40.0, blot := true) -> Label:
	var l := UiStyle.label(text, size, UiStyle.font_sc, col)
	l.set_meta("no_flair", true)
	l.add_theme_color_override("font_outline_color", UiStyle.HI)
	l.add_theme_constant_override("outline_size", 6)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.size = Vector2(320, size + 14)
	l.position = at - Vector2(160, (size + 14) / 2.0)
	l.pivot_offset = l.size / 2.0
	if blot:
		var b := Sprite2D.new()
		b.set_meta("no_flair", true)
		b.texture = load("res://assets/art/ui/card/blot_%d.png" % (randi() % 4))
		b.modulate = Color(UiStyle.INK, 0.55)
		b.position = at
		b.rotation = randf() * TAU
		b.scale = Vector2.ONE * 0.05
		layer.add_child(b)
		var bt := b.create_tween()
		bt.tween_property(b, "scale", Vector2.ONE * (0.3 + size / 120.0), 0.14).set_trans(Tween.TRANS_EXPO).set_ease(Tween.EASE_OUT)
		bt.tween_interval(0.35)
		bt.tween_property(b, "modulate:a", 0.0, 0.45)
		bt.tween_callback(b.queue_free)
	layer.add_child(l)
	l.scale = Vector2(1.8, 1.8)
	l.modulate.a = 0.0
	var tw := l.create_tween()
	tw.tween_property(l, "scale", Vector2.ONE, 0.16).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.parallel().tween_property(l, "modulate:a", 1.0, 0.06)
	tw.tween_interval(0.25)
	tw.tween_property(l, "position:y", l.position.y - rise, 0.5).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN)
	tw.parallel().tween_property(l, "modulate:a", 0.0, 0.5)
	tw.tween_callback(l.queue_free)
	return l

## A short line on a strip of parchment ribbon that unfurls, rises and fades (statuses, elements, intents).
static func ribbon_note(layer: Node, at: Vector2, text: String, col: Color, size: int, rise := 50.0) -> Control:
	var pc := PanelContainer.new()
	pc.set_meta("no_flair", true)
	pc.add_theme_stylebox_override("panel", UiStyle.tex_box("btn_parch", 10, Vector2(10, 1)))
	pc.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var l := UiStyle.label(text, size, UiStyle.font_sc, col)
	l.set_meta("no_flair", true)
	pc.add_child(l)
	layer.add_child(pc)
	pc.material = paper_material()
	var sz := pc.get_combined_minimum_size()
	pc.size = sz
	pc.position = at - sz / 2.0
	pc.pivot_offset = sz / 2.0
	pc.scale = Vector2(0.1, 1.0)
	var tw := pc.create_tween()
	tw.tween_property(pc, "scale", Vector2.ONE, 0.16).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_interval(0.3)
	tw.tween_property(pc, "position:y", pc.position.y - rise, 0.55).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN)
	tw.parallel().tween_property(pc, "modulate:a", 0.0, 0.55)
	tw.tween_callback(pc.queue_free)
	return pc

# ------------------------------------------------------------------ things handled like objects (2026-12-02)
## A chart taken out and unrolled on the table: the rolled sheet drops in at the left of `rect`, then unrolls to the
## right, the roll riding the sheet's edge with its shadow, and is gone when the sheet lies flat. `c` (whose children
## are drawn in its parent's coordinates) is moved into a clipping holder for the time it takes.
static func unroll(c: Control, rect: Rect2, dur := 0.75, delay := 0.4) -> void:
	var parent := c.get_parent()
	if parent == null:
		return
	var idx := c.get_index()
	var clip := Control.new()
	clip.clip_contents = true
	clip.mouse_filter = Control.MOUSE_FILTER_IGNORE
	clip.size = Vector2(rect.position.x, (parent as Control).size.y if parent is Control else 1000.0)
	parent.add_child(clip)
	parent.move_child(clip, idx)
	c.reparent(clip, false)
	# the roll: a cylinder of the sheet's paper, shaded round its girth, the spiral of its turns at each end, the
	# sheet lifting into it from the left, and its shadow cast on the sheet and the table to the right
	var roll := Control.new()
	roll.mouse_filter = Control.MOUSE_FILTER_IGNORE
	roll.size = Vector2(64, rect.size.y + 28)
	var rh := roll.size
	roll.draw.connect(func():
		var D := 56.0
		var ox := 18.0
		var paper := Color("e9d8b2")
		# cast shadow to the lower right, soft
		for k in 10:
			roll.draw_rect(Rect2(Vector2(ox + D - 4 + k * 2.2, 10 + k), Vector2(2.4, rh.y - 14)), Color(0, 0, 0, 0.26 * (1.0 - k / 10.0)))
		# the sheet lifting into the roll: a strip darkening toward it
		for k in 12:
			roll.draw_rect(Rect2(Vector2(ox - 12 + k, 6), Vector2(1.2, rh.y - 12)), Color(0.24, 0.16, 0.08, 0.04 + 0.025 * k))
		# the cylinder, lit from the upper left
		var n := 28
		for k in n:
			var u := (k + 0.5) / n
			var lit := 0.42 + 0.58 * pow(maxf(0.0, cos((u - 0.32) * PI * 0.95)), 0.8)
			var col := Color(paper.r * lit, paper.g * lit * 0.97, paper.b * lit * 0.9)
			roll.draw_rect(Rect2(Vector2(ox + u * D - D / n / 2.0, 9), Vector2(D / n + 0.6, rh.y - 18)), col)
		roll.draw_rect(Rect2(Vector2(ox + D * 0.22, 12), Vector2(2.0, rh.y - 24)), Color(1, 0.98, 0.9, 0.55))   # the gleam
		roll.draw_line(Vector2(ox, 9), Vector2(ox, rh.y - 9), Color("2b1d12"), 2.0)
		roll.draw_line(Vector2(ox + D, 9), Vector2(ox + D, rh.y - 9), Color("2b1d12"), 2.4)
		# the end caps: the paper's turns wound in a spiral
		for cy in [9.0, rh.y - 9.0]:
			var cc := Vector2(ox + D / 2.0, cy)
			var pts := PackedVector2Array()
			for k in 64:
				var a := k / 64.0 * TAU
				pts.append(cc + Vector2(cos(a) * D / 2.0, sin(a) * 8.0))
			roll.draw_colored_polygon(pts, Color("cdb88e") if cy < rh.y / 2 else Color("b8a078"))
			var sp := PackedVector2Array()
			for k in 140:
				var a := k / 140.0 * TAU * 4.0
				var r := 1.0 - k / 150.0
				sp.append(cc + Vector2(cos(a) * D / 2.0 * r, sin(a) * 8.0 * r))
			roll.draw_polyline(sp, Color(0.36, 0.26, 0.14, 0.85), 1.1)
			roll.draw_arc(cc, D / 2.0, 0, TAU, 48, Color("2b1d12"), 1.6)
		# a cord's dents round its girth
		for y in [rh.y * 0.2, rh.y * 0.5, rh.y * 0.8]:
			roll.draw_line(Vector2(ox + 2, y), Vector2(ox + D - 2, y + 4), Color(0.3, 0.2, 0.1, 0.45), 2.0))
	parent.add_child(roll)
	var x0 := rect.position.x - 46.0
	roll.position = Vector2(x0, rect.position.y - 80.0)
	roll.rotation_degrees = -4.0
	roll.modulate.a = 0.0
	var tw := roll.create_tween()
	tw.tween_interval(delay)   # after the ink wipe has opened the screen
	tw.tween_property(roll, "modulate:a", 1.0, 0.08)
	tw.parallel().tween_property(roll, "position:y", rect.position.y - 14.0, 0.24).set_trans(Tween.TRANS_BOUNCE).set_ease(Tween.EASE_OUT)
	tw.parallel().tween_property(roll, "rotation_degrees", 0.0, 0.2)
	tw.tween_method(func(u: float):
		var x := lerpf(x0, rect.end.x - 46.0, u)
		roll.position.x = x
		if is_instance_valid(clip):
			clip.size.x = x + 46.0, 0.0, 1.0, dur).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	tw.tween_property(roll, "modulate:a", 0.0, 0.15)
	tw.tween_callback(func():
		roll.queue_free()
		if is_instance_valid(clip) and is_instance_valid(c):
			c.reparent(parent, false)
			parent.move_child(c, clip.get_index())
			clip.queue_free())

## Paper set down: the children of `parent` from `from` on arrive a beat apart, dropping a few pixels into place.
static func settle(parent: Node, from := 0, step := 0.02, cap := 0.35) -> void:
	if not is_instance_valid(parent):
		return
	var i := 0
	for k in range(from, parent.get_child_count()):
		var c := parent.get_child(k)
		if not (c is Control):
			continue
		var cc := c as Control
		var p := cc.position
		var a := cc.modulate.a   # a greyed card or a faint panel comes back to its own strength
		cc.modulate.a = 0.0
		cc.position = p + Vector2(0, -8)
		var tw := cc.create_tween()
		tw.tween_interval(minf(step * i, cap))
		tw.tween_property(cc, "modulate:a", a, 0.18)
		tw.parallel().tween_property(cc, "position", p, 0.26).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
		i += 1

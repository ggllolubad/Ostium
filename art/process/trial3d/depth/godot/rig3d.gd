extends BoneRig
## Trial: a bone rig whose layers have depth (art of tools: /home/claude/team/tmp/depth3d). Same bones, motions and drawing order as BoneRig.
const LIT := preload("res://depth3d/lit3d.gdshader")
const DEPTH := preload("res://depth3d/depth.gdshader")
const GROW := 190.0          # grid units round the rig the depth picture still holds (raised arms, lunges)
var depth_only := false
static var floor_mat: ShaderMaterial = null
var twin: BoneRig = null
var view: SubViewport = null
var turn := 0.0              # degrees
var meshes := {}
var info := {}
var dscale := 1.0            # depth picture px per grid unit
static var by_key := {}

func setup(k: String, display_size: Vector2) -> void:
	info = JSON.parse_string(FileAccess.get_file_as_string("res://depth3d/data_%s/depth.json" % k))
	super.setup(k, display_size)
	for l in rig.layers:
		if info.layers.has(l.name):
			meshes[l.name] = _mesh(l, info.layers[l.name])
	if depth_only:
		material = ShaderMaterial.new()
		material.shader = DEPTH
	else:
		material = RoomLight.material(LIT)
	(material as ShaderMaterial).set_shader_parameter("axis_x", float(info.cx))
	by_key[k + ("_z" if depth_only else "")] = self

func _layer_texture(file: String) -> Texture2D:
	var dir := ProjectSettings.globalize_path("res://depth3d/data_%s/" % key)
	var ct := CanvasTexture.new()
	if not FileAccess.file_exists(dir + file + "_d.png"):
		return super._layer_texture(file)
	ct.diffuse_texture = _pic(dir + file + "_a.png") if FileAccess.file_exists(dir + file + "_a.png") else load("res://assets/art/rigs_li/%s/%s.webp" % [key, file])
	ct.normal_texture = _pic(dir + file + "_d.png")
	return ct

static var _pics := {}
static func _pic(p: String) -> ImageTexture:
	if not _pics.has(p):
		var im := Image.load_from_file(p)
		im.generate_mipmaps()
		_pics[p] = ImageTexture.create_from_image(im)
	return _pics[p]

func _mesh(l: Dictionary, d: Dictionary) -> ArrayMesh:
	var gw := int(d.gw)
	var gh := int(d.gh)
	var V := PackedVector2Array()
	var U := PackedVector2Array()
	var Z := PackedFloat32Array()
	for j in gh + 1:
		for i in gw + 1:
			var u := Vector2(float(i) / gw, float(j) / gh)
			U.append(u)
			V.append(Vector2(l.pos[0], l.pos[1]) + u * Vector2(l.size[0], l.size[1]))
			var z: float = d.v[j * (gw + 1) + i]
			Z.append_array([z, 1.0 if d.has("plain") else 0.0, 0.0, 0.0])
	var I := PackedInt32Array()
	for c in d.cells:
		var a := (int(c) / gw) * (gw + 1) + int(c) % gw
		I.append_array([a, a + 1, a + gw + 1, a + 1, a + gw + 2, a + gw + 1])
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = V
	arr[Mesh.ARRAY_TEX_UV] = U
	arr[Mesh.ARRAY_CUSTOM0] = Z
	arr[Mesh.ARRAY_INDEX] = I
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr, [], {}, Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT)
	return m

var _fl := {}
func _flat(l: Dictionary) -> ArrayMesh:
	if not _fl.has(l.name):
		_fl[l.name] = _mesh(l, {"gw": 1, "gh": 1, "v": [0, 0, 0, 0], "cells": [0], "plain": true})
	return _fl[l.name]

func _ready() -> void:
	if depth_only:
		return
	process_priority = 1000
	view = SubViewport.new()
	view.disable_3d = true
	view.transparent_bg = true
	view.gui_disable_input = true
	view.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(view)
	twin = (get_script() as GDScript).new()
	twin.depth_only = true
	twin.setup(key, size if ds <= 0.0 else Vector2(rig.canvas[0], rig.canvas[1]) * ds)
	view.add_child(twin)

func _process(_dt: float) -> void:
	if depth_only or twin == null:
		return
	for p in ["angles", "shifts", "hide_layers", "z_over", "offset", "base_offset", "lean", "squash", "skip_bones", "only_bones"]:
		twin.set(p, get(p))
	# the grid on the screen (canvas px): the rig's display space is grid * ds + offset
	var G := get_global_transform() * Transform2D(0.0, Vector2(ds, ds), 0.0, base_offset)
	var gx := G.x.length()
	var sc: float = gx * absf(get_viewport_transform().get_scale().x) * 1.0
	dscale = clampf(sc, 0.4, 1.6)
	var r := Rect2(-GROW, -GROW * 0.7, rig.canvas[0] + GROW * 2.0, rig.canvas[1] + GROW * 0.8)
	view.size = Vector2i(r.size * dscale)
	view.canvas_transform = Transform2D(0.0, Vector2(dscale, dscale) / ds, 0.0, -r.position * dscale - base_offset * dscale / ds)
	_push(material, G, r)
	_push(twin.material, Transform2D(0.0, Vector2(ds, ds), 0.0, base_offset), r)
	material.set_shader_parameter("depth_tex", view.get_texture())
	twin.queue_redraw()
	queue_redraw()
	if floor_mat != null:
		var v := G.affine_inverse()
		floor_mat.set_shader_parameter("fig3_on", true)
		floor_mat.set_shader_parameter("fig3_depth", view.get_texture())
		floor_mat.set_shader_parameter("fig3_x", Vector3(v.x.x, v.y.x, v.origin.x))
		floor_mat.set_shader_parameter("fig3_y", Vector3(v.x.y, v.y.y, v.origin.y))
		floor_mat.set_shader_parameter("fig3_rect", Vector4(r.position.x, r.position.y, r.size.x, r.size.y))

func _push(m: ShaderMaterial, G: Transform2D, r: Rect2) -> void:
	var v := G.affine_inverse()
	m.set_shader_parameter("rig_x", Vector3(v.x.x, v.y.x, v.origin.x))
	m.set_shader_parameter("rig_y", Vector3(v.x.y, v.y.y, v.origin.y))
	m.set_shader_parameter("rig_back", Vector4(G.x.x, G.x.y, G.y.x, G.y.y))
	m.set_shader_parameter("rig_turn", deg_to_rad(turn))
	m.set_shader_parameter("view_rect", Vector4(r.position.x, r.position.y, r.size.x, r.size.y))

func _draw() -> void:
	if rig.is_empty():
		return
	_sort_layers()
	var root := _root()
	var cache := {}
	for l in order:
		var lt: Array = layer_tex.get(l.name, [])
		if lt.is_empty() or lt[0] == null or hide_layers.has(l.name) or (rig.bones.has(l.bone) and not meshes.has(l.name)):
			continue
		if not rig.bones.has(l.bone):
			if not depth_only:
				draw_mesh(_flat(l), lt[0], Transform2D(0.0, Vector2(offset.x, base_offset.y)) * Transform2D(0.0, Vector2(ds, ds), 0.0, Vector2.ZERO))
			continue
		draw_mesh(meshes[l.name], lt[0], root * bone_xform(String(l.bone), cache))

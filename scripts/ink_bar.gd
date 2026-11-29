class_name InkBar
extends ColorRect
## A bar drawn as liquid in an engraved channel (shaders/ink_bar.gdshader): HP as blood, stress as violet ink, a foe's
## life in green. A loss leaves a pale lag that drains after it; a predicted loss is hatched; a new bar seeps in.

const SH := preload("res://shaders/ink_bar.gdshader")
const KINDS := {
	"hp": [Color("a31c15"), Color("4e0705")],
	"foe": [Color("6f7d2c"), Color("1c240a")],
	"stress": [Color("8a63b0"), Color("38204d")],
	"block": [Color("6f93c4"), Color("26405e")],
}

var mat: ShaderMaterial
var kind := "hp"
var broken := false
var value := 1.0
var _lag := 1.0
var _tw: Tween

static func make(kind: String, pos: Vector2, sz: Vector2, frac: float, seep := true, shattered := false) -> InkBar:
	var b := InkBar.new()
	b.position = pos
	b.size = sz
	b.setup(kind)
	b.set_meta("no_flair", true)
	if shattered:
		b.set_broken(true, false)
		return b
	if seep:
		b.seep_to(frac)
	else:
		b.set_value(frac, -1.0, false)
	return b

func setup(k_name: String) -> void:
	kind = k_name
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	mat = ShaderMaterial.new()
	mat.shader = SH
	mat.set_shader_parameter("noise", UiCard.NOISE)
	var k: Array = KINDS.get(k_name, KINDS.hp)
	mat.set_shader_parameter("col_a", k[0])
	mat.set_shader_parameter("col_b", k[1])
	material = mat
	resized.connect(func(): mat.set_shader_parameter("box", size))
	mat.set_shader_parameter("box", size)

## Fills from empty to frac, as if poured in.
func seep_to(frac: float) -> void:
	value = clamp(frac, 0.0, 1.0)
	_set_crack(value, false)
	_lag = value
	mat.set_shader_parameter("lag", 0.0)
	mat.set_shader_parameter("frac", 0.0)
	if _tw != null and _tw.is_valid():
		_tw.kill()
	_tw = create_tween()
	_tw.tween_interval(0.1)
	_tw.tween_method(func(v: float): mat.set_shader_parameter("frac", v); mat.set_shader_parameter("slosh", 1.0 - v / max(value, 0.01) * 0.6), 0.0, value, 0.7).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	_tw.tween_method(func(v: float): mat.set_shader_parameter("slosh", v), 0.4, 0.0, 1.0)

## Sets the value; a drop keeps a pale lag that drains after a beat, a rise flows up to it.
func set_value(frac: float, preview := -1.0, animate := true) -> void:
	frac = clamp(frac, 0.0, 1.0)
	mat.set_shader_parameter("preview", preview)
	_set_crack(frac, animate)
	if broken:
		value = frac
		return
	if not animate or not is_inside_tree():
		value = frac
		_lag = frac
		mat.set_shader_parameter("frac", frac)
		mat.set_shader_parameter("lag", frac)
		return
	if is_equal_approx(frac, value):
		return
	var old := value
	value = frac
	# the liquid sloshes for a moment after any change
	var st := create_tween()
	st.tween_method(func(v: float): mat.set_shader_parameter("slosh", v), 1.0, 0.0, 1.4).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_OUT)
	if _tw != null and _tw.is_valid():
		_tw.kill()
	_tw = create_tween()
	if frac < old:
		_lag = max(_lag, old)
		mat.set_shader_parameter("frac", frac)
		mat.set_shader_parameter("lag", _lag)
		_tw.tween_interval(0.35)
		_tw.tween_method(func(v: float): _lag = v; mat.set_shader_parameter("lag", v), _lag, frac, 0.55).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN_OUT)
	else:
		_lag = frac
		mat.set_shader_parameter("lag", frac)
		_tw.tween_method(func(v: float): mat.set_shader_parameter("frac", v), old, frac, 0.45).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)

## A hero's ampoule crazes as HP falls: none above 75%, crazed all over near empty. A fresh crack ticks the glass.
func _set_crack(frac: float, animate: bool) -> void:
	if kind == "foe":
		# a foe's horn splits along the grain once it is under half
		mat.set_shader_parameter("crack", clamp((0.55 - frac) / 0.5, 0.0, 1.0))
		return
	if kind != "hp":
		return
	var c: float = clamp((0.75 - frac) / 0.7, 0.0, 1.0)
	var old: float = mat.get_shader_parameter("crack") if mat.get_shader_parameter("crack") != null else 0.0
	mat.set_shader_parameter("crack", c)
	if animate and is_inside_tree() and c > old + 0.05 and not broken:
		var at := position + Vector2(size.x * 0.4, size.y / 2.0)
		Vfx.burst(get_parent(), at, Color(0.95, 0.93, 0.85), {"amount": 6, "vmin": 20.0, "vmax": 70.0, "life": 0.35, "smin": 0.05, "smax": 0.12, "gravity": Vector2(0, 160)})
		var p0 := position
		var tw := create_tween()
		tw.tween_property(self, "position", p0 + Vector2(1.5, 0), 0.03)
		tw.tween_property(self, "position", p0 + Vector2(-1.5, 0), 0.04)
		tw.tween_property(self, "position", p0, 0.03)

## Death's Door: the ampoule shatters, spilling what was left, and stays broken and empty until the hero is healed.
func set_broken(on: bool, animate := true) -> void:
	if on == broken:
		return
	broken = on
	if not on:
		mat.set_shader_parameter("broken", 0.0)
		mat.set_shader_parameter("frac", value)
		mat.set_shader_parameter("lag", value)
		if animate and is_inside_tree():
			modulate.a = 0.0
			create_tween().tween_property(self, "modulate:a", 1.0, 0.35)
		return
	mat.set_shader_parameter("crack", 1.0)
	if _tw != null and _tw.is_valid():
		_tw.kill()
	if not animate or not is_inside_tree():
		mat.set_shader_parameter("broken", 1.0)
		mat.set_shader_parameter("frac", 0.0)
		mat.set_shader_parameter("lag", 0.0)
		return
	var at := position + Vector2(size.x * 0.5, size.y / 2.0)
	var host := get_parent()
	# glass bursts out, the blood spills down, the shards fall
	Vfx.burst(host, at, Color(0.95, 0.93, 0.86), {"amount": 22, "vmin": 40.0, "vmax": 190.0, "life": 0.6, "smin": 0.06, "smax": 0.18, "gravity": Vector2(0, 420), "spread": 160.0})
	Vfx.burst(host, at, Color(0.5, 0.04, 0.03), {"amount": 26, "vmin": 30.0, "vmax": 130.0, "life": 0.7, "smin": 0.12, "smax": 0.3, "gravity": Vector2(0, 520), "dir": Vector2(0, 1), "spread": 70.0})
	var p0 := position
	var tw := create_tween()
	tw.tween_property(self, "position", p0 + Vector2(3, -1), 0.03)
	tw.tween_callback(func(): mat.set_shader_parameter("broken", 1.0); mat.set_shader_parameter("frac", 0.0); mat.set_shader_parameter("lag", 0.0))
	tw.tween_property(self, "position", p0 + Vector2(-2, 1), 0.04)
	tw.tween_property(self, "position", p0, 0.05)

## A foe's vessel: horn, banded with iron for an elite, iron-shod at the tip for a ruler, notched at its real phase
## thresholds (percent of max HP).
func set_vessel(v: int, rank: int, phases: Array = []) -> void:
	mat.set_shader_parameter("vessel", v)
	mat.set_shader_parameter("tier", rank)
	var ph := Vector3(-1, -1, -1)
	for i in min(3, phases.size()):
		ph[i] = float(phases[i]) / 100.0
	mat.set_shader_parameter("phase_at", ph)

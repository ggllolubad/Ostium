class_name InkBar
extends ColorRect
## A bar drawn as liquid in an engraved channel (shaders/ink_bar.gdshader): HP as blood, stress as violet ink, a foe's
## life in green. A loss leaves a pale lag that drains after it; a predicted loss is hatched; a new bar seeps in.

const SH := preload("res://shaders/ink_bar.gdshader")
const KINDS := {
	"hp": [Color("a31c15"), Color("4e0705")],
	"foe": [Color("6a8a42"), Color("22361a")],
	"stress": [Color("8a63b0"), Color("38204d")],
	"block": [Color("6f93c4"), Color("26405e")],
}

var mat: ShaderMaterial
var value := 1.0
var _lag := 1.0
var _tw: Tween

static func make(kind: String, pos: Vector2, sz: Vector2, frac: float, seep := true) -> InkBar:
	var b := InkBar.new()
	b.position = pos
	b.size = sz
	b.setup(kind)
	b.set_meta("no_flair", true)
	if seep:
		b.seep_to(frac)
	else:
		b.set_value(frac, -1.0, false)
	return b

func setup(kind: String) -> void:
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	mat = ShaderMaterial.new()
	mat.shader = SH
	mat.set_shader_parameter("noise", UiCard.NOISE)
	var k: Array = KINDS.get(kind, KINDS.hp)
	mat.set_shader_parameter("col_a", k[0])
	mat.set_shader_parameter("col_b", k[1])
	material = mat
	resized.connect(func(): mat.set_shader_parameter("box", size))
	mat.set_shader_parameter("box", size)

## Fills from empty to frac, as if poured in.
func seep_to(frac: float) -> void:
	value = clamp(frac, 0.0, 1.0)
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

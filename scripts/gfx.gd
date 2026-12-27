class_name Gfx
extends Node
## Graphics settings (Cole, 2026-12-27: "add more graphic settings to the game to allow players to mix and match their
## visual fidelity to accompany their performance capabilities"). Kept with the other settings; the defaults are the
## game as it was drawn before there was a choice. The functions are static, so scripts that compile before the
## autoloads exist (the tests) can name them; the autoload "GfxTick" is the node that applies and redraws.

const DEFAULTS := {"gfx_aa": "4", "gfx_floor": "full", "gfx_light": "full", "gfx_abbey": "full", "gfx_fx": "full"}
const PRESETS := {
	"high": DEFAULTS,
	"medium": {"gfx_aa": "2", "gfx_floor": "half", "gfx_light": "full", "gfx_abbey": "full", "gfx_fx": "full"},
	"low": {"gfx_aa": "off", "gfx_floor": "off", "gfx_light": "simple", "gfx_abbey": "half", "gfx_fx": "fewer"},
}
const MSAA := {"4": Viewport.MSAA_4X, "2": Viewport.MSAA_2X, "off": Viewport.MSAA_DISABLED}

var _odd := false

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	apply.call_deferred()

static func value(key: String) -> String:
	return String(UiStyle.settings.get(key, DEFAULTS[key]))

static func put(key: String, v: String) -> void:
	UiStyle.settings[key] = v
	UiStyle.save_settings()
	apply()

static func use_preset(name: String) -> void:
	for k in PRESETS[name]:
		UiStyle.settings[k] = PRESETS[name][k]
	UiStyle.save_settings()
	apply()

## The preset the choices add up to, or "" when the player has mixed their own.
static func preset() -> String:
	for name in PRESETS:
		if PRESETS[name].keys().all(func(k): return value(k) == PRESETS[name][k]):
			return name
	return ""

## How many particles an effect throws.
static func particles(n: int) -> int:
	return n if value("gfx_fx") == "full" else maxi(1, int(n * 0.45))

static func apply() -> void:
	var tree := Engine.get_main_loop() as SceneTree
	tree.root.msaa_2d = MSAA.get(value("gfx_aa"), Viewport.MSAA_4X)
	RenderingServer.global_shader_parameter_set("gfx_simple_light", value("gfx_light") == "simple")
	for v in tree.get_nodes_in_group("gfx_floor"):
		if v.has_meta("floor"):
			StageLight.wake(v.get_meta("floor"), v, v.get_meta("fight", false))

## Views drawn every other frame when their setting says so: the figures' floor picture and the Abbey's figures.
func _process(_delta: float) -> void:
	_odd = not _odd
	var tree := get_tree()
	if value("gfx_floor") == "half":
		for v in tree.get_nodes_in_group("gfx_floor"):
			if _odd and v.get_meta("live", false):
				v.render_target_update_mode = SubViewport.UPDATE_ONCE
	var half := value("gfx_abbey") == "half"
	for v in tree.get_nodes_in_group("gfx_figure"):
		if not half:
			v.render_target_update_mode = SubViewport.UPDATE_ALWAYS
		elif _odd:
			v.render_target_update_mode = SubViewport.UPDATE_ONCE

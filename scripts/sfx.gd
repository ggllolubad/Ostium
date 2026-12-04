class_name Sfx
## Static front door to the Audio autoload (scripts/audio.gd). Game scripts call Sfx.play(...) rather than the
## autoload by name, so they still compile where autoloads are not registered yet (tests run with --script), and
## every call is a quiet no-op when the director is absent.

static func _a() -> Node:
	var tree := Engine.get_main_loop() as SceneTree
	return tree.root.get_node_or_null("Audio") if tree != null else null

static func play(id: String, opts := {}) -> Node:
	var a := _a()
	return a.play(id, opts) if a != null else null

static func music(id: String, fade := 1.5) -> void:
	var a := _a()
	if a != null:
		a.play_music(id, fade)

static func ambience(id: String, fade := 2.0) -> void:
	var a := _a()
	if a != null:
		a.play_ambience(id, fade)

static func world(key: String) -> void:
	var a := _a()
	if a != null:
		a.set_world(key)

static func voice_of(enemy_key: String) -> String:
	var a := _a()
	return a.voice_of(enemy_key) if a != null else "human_male"

static func apply_volumes() -> void:
	var a := _a()
	if a != null:
		a.apply_volumes()

## Volume of a bus as the player set it (linear 0..1), and setting it (saved unless save is false).
static func volume(bus: String) -> float:
	var a := _a()
	if a == null:
		return 1.0
	return float(UiStyle.settings.get(a.VOLUME_KEYS[bus], a.VOLUME_DEFAULT[bus])) if a.VOLUME_KEYS.has(bus) else 1.0

static func set_volume(bus: String, v: float, save := true) -> void:
	var a := _a()
	if a != null:
		a.set_volume(bus, v, save)

static func weapon_of(rig_key: String) -> String:
	var a := _a()
	return a.weapon_of(rig_key) if a != null else "blunt"

static func has_sound(id: String) -> bool:
	var a := _a()
	return a.has_sound(id) if a != null else false

static func hero_voice(key: String) -> String:
	var a := _a()
	return a.hero_voice(key) if a != null else "hero_male"

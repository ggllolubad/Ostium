extends Node
## Audio director (autoload "Audio"). Every sound in the game goes through here by event id, never by file path,
## so sounds can be swapped by editing data/audio_events.json (built by tools/audio/build_events.py).
##
## Ids are dotted and fall back: an event with no files tries its "fallback" field, then drops its last segment
## ("conj.fire+frost" -> "conj"). An id that resolves to nothing is silent (and noted once when debug is on).
##
## Buses: Master <- Music, Ambience, UI, World <- SFX, Voice. The World bus carries the current world's acoustic
## space (reverb and a tilt EQ) so every hit and voice sits in the same room as the art.

const EVENTS_PATH := "res://data/audio_events.json"
const ROOT := "res://assets/audio/"
const BUSES := ["Music", "Ambience", "UI", "World", "SFX", "Voice"]
const SENDS := {"Music": "Master", "Ambience": "Master", "UI": "Master", "World": "Master", "SFX": "World", "Voice": "World"}
const POOL := {"SFX": 24, "UI": 16, "Voice": 10}
const VOLUME_KEYS := {"Master": "vol_master", "Music": "vol_music", "Ambience": "vol_ambience", "SFX": "vol_sfx", "UI": "vol_ui", "Voice": "vol_voice"}
const VOLUME_DEFAULT := {"Master": 1.0, "Music": 0.8, "Ambience": 0.9, "SFX": 1.0, "UI": 0.9, "Voice": 1.0}

var events := {}
var worlds := {}
var creatures := {}
var weapons := {}
var hero_voices := {}
var debug := false
## The last requests, newest last: {"id", "resolved", "file", "t"}. Tests read this; it is kept even when silent.
var history: Array = []

var _streams := {}
var _last_pick := {}
var _last_time := {}
var _active := {}
var _pool := {}
var _pool2d: Array = []
var _layer: Node2D
var _music: Array = []
var _amb: Array = []
var _music_id := ""
var _amb_id := ""
var _world := ""
var _missing := {}
var _repeats := {}
var _starts: Array = []

## How crowded one moment may get (Cole, 2026-12-03: "one action and like 10 sounds in half a second").
const REPEAT_WINDOW := 0.45   # seconds: the same sound again this soon counts as a repeat
const REPEAT_DB := -5.0       # each repeat this much softer
const REPEAT_MAX := 2         # the third copy inside the window is left out
const BUSY_WINDOW := 0.15     # seconds
const BUSY_MAX := 4           # this many world sounds starting together, and a minor one gives way
## Sounds that always play, even in a crowd: what struck, what died, what the action was.
const KEY_PREFIXES := ["hit.", "conj", "death", "deaths_door", "victory", "defeat", "round.", "card.play", "act.",
	"cast", "intent.", "ward.", "summon", "fizzle"]

## How music and ambience share a place (Cole, 2026-12-03). "turns": the music plays a while, fades out at the end
## of a phrase, leaves the ambience alone (and a little louder) for 20 to 40 s, then comes back where it left off;
## for places you stay in. "layered": both play all the time; for fights. "forward": the ambience leads and the
## music sits under it; for shrines and camps. An event can override with a "mix" field.
const MIX_BY_PREFIX := [["mus.map", "turns"], ["mus.event", "turns"], ["mus.abbey", "turns"], ["mus.doors", "turns"],
	["mus.shrine", "forward"], ["mus.camp", "forward"]]
const FORWARD_MUSIC_DB := -6.0
const AMB_LIFT_DB := 4.0
const TURN_PLAY := Vector2(45.0, 90.0)   # seconds of music before it looks for a phrase end to stop on
const TURN_REST := Vector2(20.0, 40.0)   # seconds of ambience alone
const TURN_FADE_OUT := 5.0
const TURN_FADE_IN := 4.0
var mix_mode := "layered"
var turn_state := "playing"   # playing | waiting (for the phrase end) | resting
var _turn_played := 0.0
var _turn_target := 60.0
var _turn_drop := -1.0
var _turn_last_pos := 0.0
var _turn_rest_left := 0.0
var _turn_resume := 0.0
var _amb_offset := 0.0
var _mus_phrases: Array = []

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	_load_events()
	_make_buses()
	apply_volumes()
	_layer = Node2D.new()
	_layer.name = "Audio2D"
	add_child(_layer)
	for i in 2:
		_music.append(_make_player("Music"))
		_amb.append(_make_player("Ambience"))
	get_tree().node_added.connect(_on_node_added)
	set_world("abbey")

func _load_events() -> void:
	if not FileAccess.file_exists(EVENTS_PATH):
		push_warning("Audio: %s missing, the game is silent" % EVENTS_PATH)
		return
	var d = JSON.parse_string(FileAccess.get_file_as_string(EVENTS_PATH))
	if typeof(d) != TYPE_DICTIONARY:
		push_warning("Audio: %s is not valid JSON" % EVENTS_PATH)
		return
	events = d.get("events", {})
	worlds = d.get("worlds", {})
	creatures = d.get("creatures", {})
	weapons = d.get("weapons", {})
	hero_voices = d.get("hero_voices", {})

# --- buses and volume -------------------------------------------------------------------------------------------

func _make_buses() -> void:
	for b in BUSES:
		if AudioServer.get_bus_index(b) == -1:
			AudioServer.add_bus()
			AudioServer.set_bus_name(AudioServer.bus_count - 1, b)
	for b in BUSES:
		AudioServer.set_bus_send(AudioServer.get_bus_index(b), SENDS[b])
	var w := AudioServer.get_bus_index("World")
	if AudioServer.get_bus_effect_count(w) == 0:
		var rv := AudioEffectReverb.new()
		rv.dry = 1.0
		rv.predelay_msec = 20.0
		AudioServer.add_bus_effect(w, rv)
		AudioServer.add_bus_effect(w, AudioEffectEQ6.new())
		var lim := AudioEffectHardLimiter.new()
		lim.ceiling_db = -0.5
		AudioServer.add_bus_effect(w, lim)

## Reads the volume settings (linear 0..1, kept in UiStyle.settings) onto the buses.
func apply_volumes() -> void:
	for b in VOLUME_KEYS:
		var v := float(_setting(VOLUME_KEYS[b], VOLUME_DEFAULT[b]))
		var i := AudioServer.get_bus_index(b)
		if i == -1:
			continue
		AudioServer.set_bus_volume_db(i, linear_to_db(max(v, 0.0001)))
		AudioServer.set_bus_mute(i, v <= 0.001)

func set_volume(bus: String, v: float, save := true) -> void:
	if not VOLUME_KEYS.has(bus):
		return
	UiStyle.settings[VOLUME_KEYS[bus]] = clamp(v, 0.0, 1.0)
	if save:
		UiStyle.save_settings()
	apply_volumes()

func _setting(key: String, def):
	if UiStyle.settings is Dictionary:
		return UiStyle.settings.get(key, def)
	return def

## Puts the World bus in a world's acoustic space (data/audio_events.json "worlds"). "abbey" for the hub.
func set_world(key: String) -> void:
	_world = key
	var sp: Dictionary = worlds.get(key, worlds.get("abbey", {}))
	var w := AudioServer.get_bus_index("World")
	if w == -1 or sp.is_empty():
		return
	var rv: AudioEffectReverb = AudioServer.get_bus_effect(w, 0)
	rv.room_size = float(sp.get("room", 0.6))
	rv.damping = float(sp.get("damp", 0.6))
	rv.wet = float(sp.get("wet", 0.18))
	rv.spread = 0.8
	var eq: AudioEffectEQ6 = AudioServer.get_bus_effect(w, 1)
	var lo := float(sp.get("eq_low", 0.0))
	var hi := float(sp.get("eq_high", 0.0))
	eq.set_band_gain_db(0, lo)
	eq.set_band_gain_db(1, lo * 0.6)
	eq.set_band_gain_db(4, hi * 0.6)
	eq.set_band_gain_db(5, hi)

func world() -> String:
	return _world

# --- lookup -----------------------------------------------------------------------------------------------------

## The event that will actually play for `id`, after fallbacks; {} when nothing has files.
func resolve(id: String) -> Dictionary:
	var seen := {}
	var cur := id
	while cur != "" and not seen.has(cur):
		seen[cur] = true
		var e: Dictionary = events.get(cur, {})
		if not e.is_empty() and not (e.get("files", []) as Array).is_empty():
			var r := e.duplicate()
			r["id"] = cur
			return r
		var fb := String(e.get("fallback", ""))
		if fb != "":
			cur = fb
			continue
		var dot := cur.rfind(".")
		cur = cur.substr(0, dot) if dot > 0 else ""
	return {}

func has_sound(id: String) -> bool:
	return not resolve(id).is_empty()

## A creature's voice family ("undead", "insect" ...), from the inventory; human_male when unknown.
func voice_of(enemy_key: String) -> String:
	return String(creatures.get(enemy_key, "human_male"))

## A hero's voice family by calling: "hero_female" or "hero_male" (data/audio_events.json "hero_voices"). A subclass
## rig ("oracle__augur") speaks as its calling.
func hero_voice(key: String) -> String:
	return "hero_" + String(hero_voices.get(key.get_slice("__", 0), "male"))

## A character's weapon class (blunt, blade, pierce, claw, bite, lash) by rig key, so its physical hits sound like
## what struck: a mace is not a rapier. A subclass rig ("bulwark__x") falls back to its calling's.
func weapon_of(rig_key: String) -> String:
	if weapons.has(rig_key):
		return String(weapons[rig_key])
	var base := rig_key.get_slice("__", 0)
	return String(weapons.get(base, "blunt"))

func _stream(file: String) -> AudioStream:
	if _streams.has(file):
		return _streams[file]
	var path := ROOT + file
	var st: AudioStream = null
	if ResourceLoader.exists(path):
		st = load(path)
	_streams[file] = st
	return st

# --- one-shots ----------------------------------------------------------------------------------------------------

## Plays an event. opts: pos (Vector2, screen position for stereo placement), vol_db (added), pitch (multiplier),
## delay (seconds), take (which of its files). Returns the player, or null when silent, cooled down or at its voice limit.
func play(id: String, opts := {}) -> Node:
	if id == "":
		return null
	var e := resolve(id)
	_note(id, e)
	if e.is_empty():
		return null
	var rid: String = e.id
	var now := Time.get_ticks_msec() / 1000.0
	var since := now - float(_last_time.get(rid, -100.0))
	if since < float(e.get("cooldown", 0.03)):
		return null
	# One action that reaches several targets fires the same sound once per target. The first plays in full, a
	# repeat within REPEAT_WINDOW is softer, and later ones are left out, so an area effect reads as one event.
	# Impacts are exempt: each blow of a flurry or a cleave should land.
	var bus := String(e.get("bus", "SFX"))
	var world_bus: bool = bus in ["SFX", "Voice"]   # menus and the hand answer every click; only the field is thinned
	var rep_db := 0.0
	if world_bus and not rid.begins_with("hit.") and not bool(e.get("repeat_full", false)):
		var n_rep: int = int(_repeats.get(rid, 0)) + 1 if since < REPEAT_WINDOW else 0
		_repeats[rid] = n_rep
		if n_rep >= REPEAT_MAX:
			_last_time[rid] = now
			return null
		rep_db = REPEAT_DB * n_rep
	if world_bus and _busy(now) >= BUSY_MAX and _priority(rid) < 2:
		return null   # already a crowd: a minor sound gives way
	var act: Array = _active.get(rid, []).filter(func(p): return is_instance_valid(p) and p.playing)
	if act.size() >= int(e.get("max_poly", 4)):
		var oldest = act.pop_front()
		oldest.stop()
	_last_time[rid] = now
	var files: Array = e.files
	var idx := 0
	if files.size() > 1:
		idx = randi() % files.size()
		if idx == int(_last_pick.get(rid, -1)):
			idx = (idx + 1 + randi() % (files.size() - 1)) % files.size()
	if opts.has("take"):   # the caller keeps count of what was heard (UiFeel's coins)
		idx = int(opts.take) % files.size()
	_last_pick[rid] = idx
	var st := _stream(String(files[idx]))
	if st == null:
		return null
	var positional: bool = opts.has("pos") and bus in ["SFX", "Voice"]
	var p: Node = _free_player(bus, positional)
	p.stream = st
	p.bus = bus
	var pr: Array = e.get("pitch", [1.0, 1.0])
	p.pitch_scale = randf_range(float(pr[0]), float(pr[1])) * float(opts.get("pitch", 1.0))
	var jit := float(e.get("vol_jitter_db", 0.0))
	p.volume_db = float(e.get("vol_db", 0.0)) + float(opts.get("vol_db", 0.0)) + randf_range(-jit, jit) + rep_db
	if world_bus:
		_starts.append(now + float(opts.get("delay", 0.0)))
	if positional:
		p.position = opts.pos
	act.append(p)
	_active[rid] = act
	var delay := float(opts.get("delay", 0.0))
	p.set_meta("due", Time.get_ticks_msec() + int(delay * 1000.0) + 30)   # spoken for until it starts
	if delay > 0.0:
		get_tree().create_timer(delay).timeout.connect(func(): if is_instance_valid(p): p.play())
	else:
		p.play()
	history[-1]["file"] = files[idx]
	return p

## World sounds (SFX and Voice) that started within the last BUSY_WINDOW.
func _busy(now: float) -> int:
	_starts = _starts.filter(func(t): return now - float(t) < BUSY_WINDOW)
	return _starts.filter(func(t): return float(t) <= now).size()

## 2: a key sound that always plays; 1: the rest, which give way when the moment is already crowded.
func _priority(rid: String) -> int:
	if rid.ends_with(".death"):
		return 2
	for k in KEY_PREFIXES:
		if rid.begins_with(k):
			return 2
	return 1

func _note(id: String, e: Dictionary) -> void:
	history.append({"id": id, "resolved": e.get("id", ""), "file": "", "t": Time.get_ticks_msec()})
	if history.size() > 400:
		history = history.slice(history.size() - 300)
	if debug:
		print("[audio] %s -> %s" % [id, e.get("id", "(silent)")])
	if e.is_empty() and debug and not _missing.has(id):
		_missing[id] = true

func _make_player(bus: String) -> AudioStreamPlayer:
	var p := AudioStreamPlayer.new()
	p.bus = bus
	add_child(p)
	return p

func _free_player(bus: String, positional: bool) -> Node:
	if positional:
		for p in _pool2d:
			if not p.playing and Time.get_ticks_msec() >= int(p.get_meta("due", 0)):
				return p
		if _pool2d.size() < 24:
			var p2 := AudioStreamPlayer2D.new()
			p2.attenuation = 0.0
			p2.max_distance = 100000.0
			p2.panning_strength = 0.6
			_layer.add_child(p2)
			_pool2d.append(p2)
			return p2
		return _oldest(_pool2d)
	var arr: Array = _pool.get(bus, [])
	for p in arr:
		if not p.playing and Time.get_ticks_msec() >= int(p.get_meta("due", 0)):
			return p
	if arr.size() < int(POOL.get(bus, 8)):
		var np := _make_player(bus)
		arr.append(np)
		_pool[bus] = arr
		return np
	return _oldest(arr)

func _oldest(arr: Array) -> Node:
	var best: Node = arr[0]
	for p in arr:
		if p.get_playback_position() > best.get_playback_position():
			best = p
	best.stop()
	return best

# --- loops: music and ambience (two players each, crossfaded) -----------------------------------------------------

func play_music(id: String, fade := 1.5) -> void:
	var mode := mix_for(id)
	var prev := _music_id
	_music_id = _crossfade(_music, id, _music_id, fade, FORWARD_MUSIC_DB if mode == "forward" else 0.0)
	if _music_id == prev and _music_id != "":
		return   # the same piece asked for again (the map re-shown, the stall after a purchase): leave it running
	mix_mode = mode
	_mus_phrases = (events.get(_music_id, {}) as Dictionary).get("phrases", [])
	_turn_reset()
	_set_amb_offset(AMB_LIFT_DB if mode == "forward" else 0.0, fade)

func play_ambience(id: String, fade := 2.0) -> void:
	_amb_id = _crossfade(_amb, id, _amb_id, fade, _amb_offset)

func mix_for(id: String) -> String:
	var e := resolve(id) if id != "" else {}
	if e.has("mix"):
		return String(e.mix)
	for pm in MIX_BY_PREFIX:
		if id.begins_with(pm[0]):
			return pm[1]
	return "layered"

func _turn_reset() -> void:
	turn_state = "playing"
	_turn_played = 0.0
	_turn_target = randf_range(TURN_PLAY.x, TURN_PLAY.y)
	_turn_drop = -1.0
	_turn_last_pos = 0.0

func _set_amb_offset(db: float, fade: float) -> void:
	_amb_offset = db
	var p: AudioStreamPlayer = _amb[0]
	if p.playing:
		create_tween().tween_property(p, "volume_db", float(p.get_meta("base_db", 0.0)) + db, fade)

func _process(delta: float) -> void:
	tick_turns(delta)

## The "turns" mix, one step. Public so tests can drive it without waiting in real time.
func tick_turns(delta: float) -> void:
	if mix_mode != "turns" or _music_id == "":
		return
	var p: AudioStreamPlayer = _music[0]
	if p.stream == null:
		return
	var length := p.stream.get_length()
	match turn_state:
		"playing", "waiting":
			if not p.playing or p.stream_paused:
				return
			_turn_played += delta
			var pos := p.get_playback_position()
			if turn_state == "playing" and _turn_played >= _turn_target:
				_turn_drop = _next_phrase(pos, length)
				turn_state = "waiting"
			if turn_state == "waiting":
				var crossed := pos >= _turn_drop or (pos < _turn_last_pos and _turn_drop >= length - 0.05)
				if crossed:
					_turn_resume = fmod(_turn_drop, max(length, 0.01))
					turn_state = "resting"
					_turn_rest_left = randf_range(TURN_REST.x, TURN_REST.y) + TURN_FADE_OUT
					var tw := create_tween()
					tw.tween_property(p, "volume_db", -60.0, TURN_FADE_OUT)
					tw.tween_callback(func(): if turn_state == "resting": p.stream_paused = true)
					_set_amb_offset(AMB_LIFT_DB, TURN_FADE_IN)
			_turn_last_pos = pos
		"resting":
			_turn_rest_left -= delta
			if _turn_rest_left <= 0.0:
				p.stream_paused = false
				p.seek(_turn_resume)
				p.volume_db = -60.0
				create_tween().tween_property(p, "volume_db", float(p.get_meta("base_db", 0.0)), TURN_FADE_IN)
				_set_amb_offset(0.0, TURN_FADE_IN)
				_turn_reset()
				_turn_last_pos = _turn_resume

## The next phrase end after pos: from the event's "phrases" (section ends, in seconds), else every quarter.
func _next_phrase(pos: float, length: float) -> float:
	var marks: Array = _mus_phrases
	if marks.is_empty() and length > 0.0:
		marks = [length * 0.25, length * 0.5, length * 0.75, length]
	for m in marks:
		if float(m) > pos + 0.5:
			return float(m)
	return length

func stop_music(fade := 1.5) -> void:
	_music_id = _crossfade(_music, "", _music_id, fade)
	mix_mode = "layered"
	_set_amb_offset(0.0, fade)

func stop_ambience(fade := 2.0) -> void:
	_amb_id = _crossfade(_amb, "", _amb_id, fade)

func _crossfade(pair: Array, id: String, cur: String, fade: float, offset := 0.0) -> String:
	var e := resolve(id) if id != "" else {}
	if id != "":
		_note(id, e)
	var rid: String = e.get("id", "")
	if rid != "" and rid == cur:
		return cur
	var out: AudioStreamPlayer = pair[0]
	var inn: AudioStreamPlayer = pair[1]
	if out.stream_paused:   # a piece resting in the "turns" mix is simply let go
		out.stream_paused = false
		out.stop()
	if out.playing:
		var tw := create_tween()
		tw.tween_property(out, "volume_db", -60.0, fade)
		tw.tween_callback(out.stop)
	if rid == "":
		return ""
	var files: Array = e.files
	var st := _stream(String(files[randi() % files.size()]))
	if st == null:
		return ""
	if "loop" in st:
		st.loop = bool(e.get("loop", true))   # the victory and defeat cues play once
	inn.stream = st
	inn.volume_db = -60.0
	inn.play()
	inn.set_meta("base_db", float(e.get("vol_db", 0.0)))   # the level before any mix offset
	var target := float(e.get("vol_db", 0.0)) + offset
	create_tween().tween_property(inn, "volume_db", target, fade)
	pair.reverse()
	return rid

# --- automatic UI sounds -----------------------------------------------------------------------------------------

## Every Button gets a press sound; it can be changed with metadata "sfx_press" (an event id, or "" for none), or the
## button opts out with "sfx_off". Plain buttons are silent on hover (Cole, 2026-12-03: the general button hover was
## abrasive and repetitive, "there are enough interactive sounds as is"); a button plays a hover sound only when it
## names one in "sfx_hover" (map nodes do). Cards play their own; the abbey's buildings and heroes are silent too.
func _on_node_added(n: Node) -> void:
	if n is BaseButton and not n.has_meta("_sfx_wired"):
		# a node re-added to the tree (reparented) arrives here again; wire it once
		n.set_meta("_sfx_wired", true)
		n.mouse_entered.connect(_btn_hover.bind(n))
		n.pressed.connect(_btn_press.bind(n))

func _btn_hover(b: BaseButton) -> void:
	if b.has_meta("sfx_off") or b.disabled or not b.has_meta("sfx_hover"):
		return
	play(String(b.get_meta("sfx_hover")))

func _btn_press(b: BaseButton) -> void:
	if b.has_meta("sfx_off") or UiFeel.hushed():   # the act it did has a sound of its own
		return
	play(String(b.get_meta("sfx_press", "ui.press")))

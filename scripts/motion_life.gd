class_name MotionLife
extends RefCounted
## What a figure does when it is doing nothing (2026-12-30; Cole: "everybody's just kind of bobbing up and down slowly with a little sway").
## Over the set's own idle loop: a breath that moves through the body a part at a time, small acts of its own every few seconds ("fidgets": the Duelist
## rolls his wrist, the Bulwark knocks on his door), and a stance it comes into when it is about to act, so what is coming can be read off the
## figure. A set says so in "life":
##   {"breath": {"rate": breaths a minute, "deep": 1.0}, "gap": [least, most seconds between acts], "acts": {clip: weight},
##    "stance": {"attack": loop clip, "guard": ..., "cast": ...}}
## No more than two figures on the field are at a small act at once, and never the same one twice running.

static var _busy := {}     # instance id -> when its act ends (ms)

var spec: Dictionary = {}
var rng := RandomNumberGenerator.new()
var wait := 3.0
var act := {}              # {clip, name, t, w}
var last := ""
var t := 0.0
var strain := 0.0          # 0 fresh, 1 nearly down: breath comes quicker and heavier
var stance := ""           # what it is about to do ("" nothing)
var coming := ""           # and the clip it will do it with, for those whose set says nothing of stances
var _st_now := ""
var _st_w := 0.0
var on_feet := false       # it has legs and a trunk of its own
var since := 0.0          # s since it came into this stance

func _init(s: Dictionary, sd: int) -> void:
	spec = s
	rng.seed = sd * 7919 + 13
	wait = rng.randf_range(1.0, 6.0)
	t = rng.randf_range(0.0, 20.0)

## The stance's clip and how far it has come in over the idle (0 to 1).
func stance_clip(mp: MotionPlayer) -> Array:
	var want := String((spec.get("stance", {}) as Dictionary).get(stance, ""))
	if want == "" and stance != "" and coming != "" and not (spec.get("stance", {}) as Dictionary).has(stance):
		want = mp.ready_for(coming)
	if want != "" and not mp.has_clip(want):
		want = ""
	if want != _st_now and _st_w <= 0.0:
		_st_now = want
		since = 0.0      # it begins at its beginning: the nod to a guest came three seconds after he did
	since += mp._dt
	_st_w = move_toward(_st_w, 1.0 if want != "" and want == _st_now else 0.0, mp._dt / (0.32 + 0.3 * mp.mass))   # a heavy one takes his time to change how he stands
	return [_st_now, _st_w * _st_w * (3.0 - 2.0 * _st_w)]

## Adds breath and the small act to the pose. w: how much of the idle is left under an action.
func apply(mp: MotionPlayer, pose: Dictionary, delta: float, w: float) -> void:
	t += delta
	var br: Dictionary = spec.get("breath", {})
	if not br.is_empty() and w > 0.0:
		var rate := float(br.get("rate", 16.0)) / 60.0 * (1.0 + 0.8 * strain)
		var deep := float(br.get("deep", 1.0)) * (1.0 + 0.7 * strain) * w
		_ph += delta * rate * TAU
		# in quicker than out, with a rest at the bottom. The chest fills and the shoulders ride up on it; the head stays where it is
		# looking (2026-12-30: it used to follow a beat late, and the whole body swam)
		var chest := _breath(_ph)
		var f := mp.facing
		var add := func(b: String, d: float) -> void: pose.b[b] = float(pose.b.get(b, 0.0)) + d * f
		add.call("torso", -1.0 * deep * chest)
		add.call("head", 1.0 * deep * chest)
		add.call("upperarm_n", 0.8 * deep * chest)
		add.call("upperarm_f", 0.7 * deep * chest)
	elif w > 0.0 and on_feet:
		# the dead do not breathe, and they are not statues either: the weight goes slowly from one foot to the other and is never quite caught
		_ph += delta
		var lean := (0.65 * sin(_ph * 1.21) + 0.35 * sin(_ph * 2.03 + 1.3)) * w * mp.facing
		pose.b["torso"] = float(pose.b.get("torso", 0.0)) + 1.5 * lean
		pose.b["head"] = float(pose.b.get("head", 0.0)) - 1.1 * lean
		pose.pel = (pose.get("pel", Vector2.ZERO) as Vector2) + Vector2(2.6 * lean, 0.0)
	var acts: Dictionary = spec.get("acts", {})
	if acts.is_empty():
		return
	if act.is_empty():
		wait -= delta
		if wait <= 0.0 and w > 0.9 and stance == "" and _st_w <= 0.0 and mp.hit.is_empty() and not mp.dd:
			_begin(mp, acts)
		return
	act.t += delta * mp.rate()
	# an action or a blow takes over: the small act is let go of quickly
	act.w = move_toward(float(act.w), 1.0 if w > 0.75 and mp.act.is_empty() and mp.hit.is_empty() and stance == "" else 0.0, delta / (0.16 if mp.act.is_empty() else 0.11))      # (the dagger he had thrown up hung in the air while he wound up: a blow waits for nothing)
	var c: Dictionary = act.clip
	var u: float = float(act.t) / float(c.dur)
	if u >= 1.0 or float(act.w) <= 0.0:
		_busy.erase(get_instance_id())
		act = {}
		var gap: Array = spec.get("gap", [4.0, 8.0])
		wait = rng.randf_range(float(gap[0]), float(gap[1]))
		return
	var now := mp._expand(Motion.sample(c, u))
	if float(act.w) < 1.0:   # let go of in the middle of a spin: the rest of the turn is not unwound
		for b in now.b:
			now.b[b] = wrapf(float(now.b[b]), -180.0, 180.0)
	Motion.accumulate(pose, now, float(act.w), mp.facing)

var _ph := 0.0
static func _breath(p: float) -> float:
	var x := fposmod(p, TAU) / TAU
	return smoothstep(0.0, 0.38, x) * (1.0 - smoothstep(0.44, 0.92, x))

func _begin(mp: MotionPlayer, acts: Dictionary) -> void:
	var now := Time.get_ticks_msec()
	for k in _busy.keys():
		if int(_busy[k]) < now:
			_busy.erase(k)
	wait = 0.6
	if _busy.size() >= 2:
		return
	var tot := 0.0
	var can := []
	for n in acts:
		if mp.has_clip(n) and (String(n) != last or acts.size() == 1):
			can.append(n)
			tot += float(acts[n])
	var pick := rng.randf() * tot
	for n in can:
		pick -= float(acts[n])
		if pick <= 0.0:
			last = String(n)
			act = {"clip": mp.set_d[n], "name": last, "t": 0.0, "w": 1.0}
			_busy[get_instance_id()] = now + int(1000.0 * float(mp.set_d[n].dur) / mp.rate()) + 200
			return

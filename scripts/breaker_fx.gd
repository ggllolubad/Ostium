extends RefCounted
## Great water that crosses the room, made of the simulated sheets (2027-01-01; graders: "a flat blue ribbon at the belt", "a torn ribbon that goes out at the top of the picture").
## roll: a wave out of the floor: it swells as it runs, is highest at the first of them, breaks there and runs on low. MotionCues send("breaker").
## fall: what was thrown is over them as one body and comes straight down on each. MotionCues send("deluge").

static func _rise(L: Node, foot: Vector2, tall: float, way: float, wait: float, dur: float, kind: Dictionary, name := "rise", base := Vector2(0.42, 0.93), box := Vector2.ONE, run := 0.0, from := 0.0) -> void:
	if not Elements.ok(L):
		return
	var r := Elements.quad(L, Elements.WATER, foot, box * tall, base, true)
	var m: ShaderMaterial = r.material
	Elements.sheet(m, name)
	Elements._wet(m, kind)
	r.scale.x = way
	m.set_shader_parameter("flip", way)
	m.set_shader_parameter("bend", 14.0)
	r.visible = false
	var p0 := r.position
	var tw := r.create_tween()
	tw.tween_interval(maxf(wait, 0.001))
	tw.tween_callback(r.show)
	tw.tween_method(func(u: float) -> void:
		r.position = p0 + Vector2(run * u, 0)
		m.set_shader_parameter("frame", lerpf(from, 29.0, u))
		m.set_shader_parameter("fade", 1.0 - smoothstep(0.88, 1.0, u)), 0.0, 1.0, dur)
	tw.tween_callback(r.queue_free)

static func roll(L: Node, a: Vector2, b: Vector2, secs: float, tall: float, first: float, kind := Elements.CLEAR) -> void:
	var way := signf(b.x - a.x)
	var long := absf(b.x - a.x)
	var n := clampi(int(long / 46.0), 6, 22)
	for i in n + 1:
		var u := float(i) / n
		var d := long * u
		# swells to the first man, stands over him, and is half as high when it has broken
		var h := lerpf(0.42, 1.0, smoothstep(0.0, 1.0, d / maxf(first, 1.0))) if d < first else lerpf(1.0, 0.46, smoothstep(0.0, 1.0, (d - first) / maxf(long - first, 1.0)))
		var p := Vector2(a.x + way * d, lerpf(a.y, b.y, u) - 5.0 - (7.0 if i % 2 else 0.0))
		_rise(L, p, tall * h * randf_range(0.88, 1.10), way * (1.0 if i % 3 else -1.0), secs * pow(u, 0.9) * 0.9, randf_range(0.52, 0.66), kind, "rise", Vector2(0.42, 0.93), Vector2.ONE, way * 70.0, randf_range(0.0, 3.0))
		if i % 3 == 0:
			for j in 3:
				Elements.drip(L, p + Vector2(randf_range(-20, 20), -tall * h * randf_range(0.5, 0.75)), p.y + randf_range(-4, 3), secs * u + 0.10 + 0.03 * j, kind)

static func fall(L: Node, top: Vector2, foot: Vector2, tall: float, wait: float, way: float, kind := Elements.CLEAR) -> void:
	_rise(L, foot + Vector2(0, -6), tall, way, wait, randf_range(0.80, 0.92), kind, "drown", Vector2(0.48, 0.955), Vector2(0.75, 1.0))
	for j in 5:
		Elements.drip(L, top + Vector2(randf_range(-40, 40), randf_range(-10, 30)), foot.y + randf_range(-4, 3), wait + 0.05 * j, kind)

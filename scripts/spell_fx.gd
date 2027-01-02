class_name SpellFx
extends RefCounted
## Courses thrown from the hand (2026-12-30; made of real things the same night, scripts/elements.gd). A foe gathers the course in its hand as the Elementalist
## holds it (HandCourse), and each crosses its own way: fire as a burning body that smokes, frost as a volley of long splinters, lightning in one stroke, water
## and venom as liquid flung through the air, the void as a hole that comes across the room and bends it.

## The course gathering in the hand while the arm winds up; `at` is asked for the hand's place every frame.
static func gather(layer: Node, at: Callable, e: String, dur: float, big := false) -> void:
	if not Elements.ok(layer):
		return
	var n := HandCourse.new()
	layer.add_child(n)
	n.position = at.call()
	n.set_course(e)
	n.scale = Vector2.ONE * 0.1
	var full := 1.25 if big else 0.95
	var id := "gather%d" % n.get_instance_id()
	var last := [0.0]
	var tw := n.create_tween()
	tw.tween_method(func(t: float) -> void:
		n.position = at.call()
		n.power = 0.7 + 0.9 * t
		n.scale = Vector2.ONE * full * (0.12 + 0.88 * smoothstep(0.0, 1.0, t))
		n.tick(maxf(0.0, (t - last[0]) * dur), n.position)
		last[0] = t
		if RoomLight.active:
			RoomLight.fx_set(id, n.global_position, Elements.glow_of(e), float({"fire": 1.3, "lightning": 1.3, "frost": 0.5, "void": -0.7}.get(e, 0.3)) * t * n.glow, 330.0, 6.0), 0.0, 1.0, maxf(0.05, dur))
	tw.tween_callback(func(): RoomLight.fx_clear(id))
	tw.tween_callback(n.queue_free)
	n.tree_exiting.connect(func(): RoomLight.fx_clear(id))
	if e == "void":
		Elements.drawn_in(layer, n.position, 90.0, 24, dur)

## Crosses from the hand to the target; awaitable, and ends as it strikes.
static func fly(layer: Node, from: Vector2, to: Vector2, e: String, big := false, small := 1.0, hand := Callable()) -> void:      # hand: where the hand that throws is now (a stroke goes on leaving it while it lasts)
	if not Elements.ok(layer):
		return
	var k := (1.4 if big else 1.0) * small
	var way := (to - from).normalized()
	var L := from.distance_to(to)
	var dur := 0.2
	match e:
		"fire":
			dur = clampf(L / 1900.0, 0.26, 0.44)
			Elements.embers(layer, from, int(7 * k), 0.5, way, 40.0)
			Elements.fireball(layer, from, to, dur, 58.0 * k)
		"lightning":
			# a feeler runs out, the air holds, then the stroke
			for i in 3:
				Elements.stroke(layer, from, from.lerp(to, 0.35 + 0.2 * i) + Vector2(0, randf_range(-46, 46)), {"w": 1.0, "jag": 0.12, "forks": 2, "last": 0.07, "delay": 0.02 * i})
			await layer.get_tree().create_timer(0.09).timeout
			if not Elements.ok(layer):
				return
			Elements.light(layer, from.lerp(to, 0.5), e, 2.4 * k, 1100.0, 0.22)
			for i in 4:      # each beat of it leaves the hand where the hand is then (one that lasted hung in the air behind it)
				if not Elements.ok(layer):
					return
				var at: Vector2 = hand.call() if hand.is_valid() else from
				var ctrl := (at + to) * 0.5 + Vector2(0, -Elements.clears(layer, at, to, 12.0, 12.0))
				_leap(layer, at, ctrl, to, [3.6, 2.6, 3.2, 1.8][i] * k)
				if i == 0:
					await layer.get_tree().create_timer(0.045).timeout
				elif i < 3:
					_again(layer, hand, from, to, 0.045 * i, k)
					break
			if big:
				Elements.stroke(layer, from, to + Vector2(randf_range(-20, 20), randf_range(-40, 40)), {"w": 2.6, "jag": 0.12, "forks": 6, "last": 0.26, "delay": 0.05})
			return
		"toxin":      # one heavy throw of it, a head and what it drags (of the splashes it was a stiff spindle, and a string of blobs that was left behind on a friend)
			dur = clampf(L / 1250.0, 0.26, 0.50)
			var h := Elements.clears(layer, from, to, 62.0) * 0.5
			Elements.heave(layer, from, to, dur, h * 2.0, 21.0 * k)
			if big:
				Elements.heave(layer, from, to + Vector2(0, 34), dur * 1.12, h * 2.4, 16.0)
			for i in 6:
				var u := 0.2 + 0.13 * i
				Elements.drip(layer, from.lerp(to, u) + Vector2(0, -4.0 * h * u * (1.0 - u) + 8.0), to.y + 128.0 + randf_range(-4, 10), dur * u, Elements.VENOM)
		"water":
			dur = clampf(L / (1500.0 if e == "water" else 1150.0), 0.26, 0.52)
			var kind: Dictionary = Elements.CLEAR if e == "water" else Elements.VENOM
			var high := 34.0 if e == "water" else 62.0
			# it leaves the palm as a jet, so there is no gap between his hand and what he has thrown
			Elements.spurt(layer, from, (150.0 if e == "water" else 120.0) * k, way.angle() - (0.10 if e == "water" else 0.42), 0.5, kind)
			for i in (4 if e == "water" else 2):      # it is flung in one long throw: the head of it, then what follows, thinner
				Elements.gout(layer, from, to + Vector2(0, randf_range(-14, 14) * minf(i, 1.0)), dur, ([58.0, 44.0, 36.0, 28.0] if e == "water" else [46.0, 54.0, 32.0])[i] * k, kind, high + [0.0, 16.0, -14.0, 14.0][i], (0.042 if e == "water" else 0.034) * i)
			if big:
				Elements.gout(layer, from + Vector2(0, 8), to + Vector2(0, 26), dur * 1.08, 80.0, kind, 74.0)
			for i in 5:      # it rains as it goes
				var u := 0.2 + 0.15 * i
				Elements.drip(layer, from.lerp(to, u) + Vector2(0, 6), to.y + 128.0 + randf_range(-4, 10), dur * u, kind)
		"frost":
			dur = clampf(L / 2300.0, 0.20, 0.34)
			var n := 8 if big else 5
			for i in n:
				var s := (float(i) / (n - 1) - 0.5) * 2.0
				Elements.lance(layer, from + Vector2(0, s * 7.0), to + Vector2(-signf(way.x) * randf_range(26.0, 48.0), s * 44.0 + randf_range(-10, 10)), dur * randf_range(0.9, 1.15), [58.0, 30.0, 84.0, 38.0, 48.0, 26.0, 72.0, 44.0][i] * k, -Elements.clears(layer, from, to, 18.0, 30.0) + s * 30.0 + randf_range(-16, 16), 0.022 * ((i * 3) % n))
			Elements.chips(layer, from, 4, 0.7, INF, 0.55 * k, way.angle(), 0.6)
			Elements.smoke(layer, from + way * 8.0, 96.0 * k, 0.55, Elements.COLD, {"rise": way * 260.0, "from": 2.0})
			dur += 0.05
		"void":
			dur = clampf(L / 1700.0, 0.28, 0.46)
			var t0 := Time.get_ticks_msec()
			var mid := (from + to) * 0.5 + Vector2(0, -Elements.clears(layer, from, to, 44.0, 34.0))
			var go := [0.0]
			var mover := layer.create_tween()
			mover.tween_method(func(u: float): go[0] = u * u * (1.4 - 0.4 * u), 0.0, 1.0, dur)
			Elements.hole(layer, func() -> Vector2: return from.lerp(mid, go[0]).lerp(mid.lerp(to, go[0]), go[0]), 15.0 * k, dur + 0.06, {"open": 0.3})
			Elements.drawn_in(layer, from, 110.0, 20, dur)
	await layer.get_tree().create_timer(dur).timeout

static func _again(layer: Node, hand: Callable, from: Vector2, to: Vector2, late: float, k: float) -> void:
	for i in 2:
		await Elements.wait(layer, 0.05)
		if not Elements.ok(layer):
			return
		var at: Vector2 = hand.call() if hand.is_valid() else from
		var ctrl := (at + to) * 0.5 + Vector2(0, -Elements.clears(layer, at, to, 12.0, 12.0))
		_leap(layer, at, ctrl, to, [3.0, 1.8][i] * k)

static func _leap(layer: Node, at: Vector2, ctrl: Vector2, to: Vector2, w: float) -> void:      # one stroke in five uneven legs over a bow (in two it was the ridge of a tent)
	var was := at
	for i in range(1, 6):
		var q := 1.0 if i == 5 else clampf(i * 0.2 + randf_range(-0.06, 0.06), 0.0, 1.0)
		var p := at.lerp(ctrl, q).lerp(ctrl.lerp(to, q), q) + (Vector2.ZERO if i == 5 else Vector2(randf_range(-10, 10), randf_range(-16, 6)))
		Elements.stroke(layer, was, p, {"w": w, "jag": 0.10, "forks": 2, "last": 0.09})
		was = p

## Given, not thrown: what he holds itself goes over to a friend, unhurried, over any head in the way; there it runs on round him (Elements.embrace), which begins where this ends.
## `to`: the place beside him where it arrives. `crown`: the top of the giver's head: if it lies between the hand and the friend, the gift goes over it, never through him.
static func gift(layer: Node, from: Vector2, to: Vector2, e: String, crown := Vector2.INF) -> void:
	if not Elements.ok(layer):
		return
	var col := Elements.glow_of(e) if e != "void" else Color(0.55, 0.36, 0.85)
	var id := "gift%d" % (randi() % 100000)
	var up := Vector2(0, -clampf(from.distance_to(to) * 0.28, 8.0, 130.0))
	var ctrl := (from + to) * 0.5 + up
	if crown != Vector2.INF and absf(to.x - from.x) > 1.0:
		var u0 := (crown.x - from.x) / (to.x - from.x)
		if u0 > 0.02 and u0 < 0.98:
			for i in 12:
				if from.lerp(ctrl, u0).lerp(ctrl.lerp(to, u0), u0).y < crown.y - 34.0:
					break
				ctrl.y -= 40.0
	var go := func(u: float) -> Vector2: return from.lerp(ctrl, u).lerp(ctrl.lerp(to, u), u)
	var L := from.distance_to(to)
	if e == "lightning":      # it does not hang in the air between them: it leaps, and leaps again down the same way until the ring has taken it up
		for i in 4:
			Elements.stroke(layer, from, to, {"w": 1.8 if i != 1 else 2.8, "jag": 0.12, "forks": 3, "last": 0.14, "delay": 0.075 * i})
		Elements.sparks(layer, to, 5, maxf(from.y, to.y) + 110.0, 0.5)
		await layer.get_tree().create_timer(0.11, false).timeout
		return
	var dur := clampf(L / 520.0, 0.13, 0.72)
	var px := 44.0
	var n := Elements.Body.of(layer, e, px)
	n.visible = true
	var last := [0.0]
	if e in ["water", "toxin"] and absf((ctrl - from).angle()) < 0.9:      # a jet out of the palm, and what rains from it
		Elements.spurt(layer, from, 86.0, (ctrl - from).angle() * 0.5, 0.42, Elements.CLEAR if e == "water" else Elements.VENOM)
	var tw := layer.create_tween()
	tw.tween_method(func(x: float) -> void:
		if not is_instance_valid(n):
			return
		var u := x * (1.25 - 0.25 * x)
		var p: Vector2 = go.call(u)
		var d: Vector2 = ctrl.lerp(to, u) - from.lerp(ctrl, u)
		n.go(p, d.angle(), lerpf(0.72, 1.0, smoothstep(0.0, 0.5, x)), 0.28 + p.distance_to(from) / 110.0, x * dur)
		if u - float(last[0]) > 0.12 or float(last[0]) == 0.0:
			last[0] = maxf(u, 0.001)
			match e:
				"fire": Elements.embers(layer, p, 3, 0.25, -d.normalized(), 60.0)
				"frost": Elements.smoke(layer, p, 48.0, 0.7, Elements.COLD, {"rise": Vector2(0, 16), "from": 4.0})
				"water", "toxin": Elements.drip(layer, p + Vector2(0, 8), maxf(from.y, to.y) + 120.0, 0.0, Elements.CLEAR if e == "water" else Elements.VENOM)
				"void": Elements.drawn_in(layer, p, 60.0, 5, 0.3)
		if RoomLight.active:
			RoomLight.fx_set(id, (layer as CanvasItem).get_global_transform() * p, col, (0.8 if e != "void" else -0.4), 260.0, 6.0), 0.0, 1.0, dur)
	tw.tween_callback(func(): RoomLight.fx_clear(id))
	tw.tween_callback(func(): if is_instance_valid(n): n.queue_free())
	n.tree_exiting.connect(func(): RoomLight.fx_clear(id))
	await layer.get_tree().create_timer(maxf(0.01, dur - 0.034), false).timeout      # the ring's head is there in the frame this one goes

## His own power: what he holds goes down to the floor before him, runs round his feet and climbs about him to his shoulders.
static func round_himself(layer: Node, v, feet: Vector2, e: String, wide: float, tall: float) -> void:
	await gift(layer, held_at(v), Elements.ring_at(feet, wide, tall, v.facing, 0.10), e)
	if Elements.ok(layer) and is_instance_valid(v):
		Elements.embrace(layer, Elements.behind(v), feet, e, wide, tall, v.facing, {"low": 0.10, "high": 1.02, "dur": 1.5})

## Where what he holds is, on the board: in the one hand that holds it, whichever hand the move is done with.
static func held_at(v) -> Vector2:
	return v.position + v.sprite.position + v.course.position + Vector2(0, -20.0 * v.bone.ds) if v.course != null else v.position + v.hand_point()

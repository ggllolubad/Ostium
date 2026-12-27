class_name CoopHang
extends Node2D
## Something of co-op's that hangs, and so sways a little (Cole, 2026-12-26): the company's sign, the planks and lanterns
## at the gate, the board of house rules. Put what hangs on it as a child, where it stood; the hooks are at `top`.
## On two chains it keeps level and goes from side to side (a shear, its hooks at rest); on one (`turns`) it turns about its
## hook. `up`: it hangs from another of these and follows it a moment late, so a long sign moves like a sign.
## A weight on a spring: `push` sets it going, `lean` holds it aslant while the view turns. At rest it hardly moves; it
## answers what the player does, and settles in a second or two (Cole, 2026-12-26). Reduced motion: it hangs still.

const FROM := 0.032               # how far aslant it can ever go, radians
var top := Vector2.ZERO
var turns := false
var up: CoopHang = null
var own := 1.0                    # how readily it moves: big boards little, small ones more
var a := 0.0
var v := 0.0
var lean := 0.0
var _w := 3.0                     # its own pace, radians a second
var _t := 0.0

static func at(on: Node, top_: Vector2, own_ := 1.0, turns_ := false, up_: CoopHang = null) -> CoopHang:
	var h := CoopHang.new()
	h.top = top_
	h.own = own_
	h.turns = turns_
	h.up = up_
	h._w = 3.2 + 0.8 * fposmod(sin(top_.x * 12.9 + top_.y * 7.3) * 437.5, 1.0)      # each its own, or all would keep step
	h._t = fposmod(top_.x * 0.37 + top_.y * 0.11, TAU)
	on.add_child(h)
	h.add_to_group("coop_hang")
	return h

## Everything of co-op's that hangs under `on` is set going, each its own way.
static func stir(on: Node, how := 0.05) -> void:
	for h in on.get_tree().get_nodes_in_group("coop_hang"):
		if on.is_ancestor_of(h):
			h.push(how * (0.6 + 0.4 * sin(h._t * 3.0)) * (1.0 if sin(h._t * 5.0) > 0.0 else -1.0))

## The one that `n` hangs on, if it hangs.
static func of(n: Node) -> CoopHang:
	while n != null and not n is CoopHang:
		n = n.get_parent()
	return n

func push(how: float) -> void:
	if not UiStyle.reduced_motion():
		v += how * own

func _process(dt: float) -> void:
	if UiStyle.reduced_motion():
		if a != 0.0 or v != 0.0:
			a = 0.0
			v = 0.0
		_hang()
		return
	_t += dt
	var rest := (lean + 0.0006 * sin(_t * 0.9) + 0.0004 * sin(_t * 1.7 + 1.0)) * own      # at rest it only just is not still
	var w := _w
	if up != null:
		rest = up.a + 0.3 * rest
		w = 6.5
	dt = minf(dt, 0.05)
	for i in 2:      # in two steps, so that a slow frame does not throw it
		v += (-w * w * (a - rest) - 1.5 * v * (1.0 if up == null else 2.2)) * dt / 2.0
		a = clampf(a + v * dt / 2.0, -FROM, FROM)
	_hang()

func _hang() -> void:
	var x := up.shift(top.y) if up != null else 0.0
	if turns:
		transform = Transform2D(-a, top + Vector2(x, 0)) * Transform2D(0.0, -top)
	else:
		transform = Transform2D(Vector2(1, 0), Vector2(a, 1), Vector2(x - a * top.y, 0))

## How far to the side a point of it at height y has gone.
func shift(y: float) -> float:
	return (up.shift(top.y) if up != null else 0.0) + a * (y - top.y)

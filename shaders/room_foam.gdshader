// The white water of a breaker (2027-01-01, the fourth way: noise painted on the wave was read as torn paper in three rounds). It is made of what it is made of: some thousand handfuls of foam that
// leave the crest where and when it whitens, fall down its face in an arc, strike, are thrown up again, and then ride and sink. Where each one is follows from the time alone (nothing is remembered), from
// the same waves as the sea's own shader. They are not painted here: each only writes which way its surface faces (r, g), how high in the heap it lies (b) and how thick it is (a) into a picture of its own;
// room_sea.gdshader lights that picture as ONE body (foam_on). Played by scripts/room_foam.gd.
shader_type canvas_item;
render_mode unshaded, blend_mix;
#include "res://shaders/room_sea_wave.gdshaderinc"
uniform vec4 box = vec4(0.0, 0.0, 1480.0, 480.0);      // the part of the painting, as in room_sea.gdshader
uniform float fine = 2.0;                              // points of that picture to a unit of the painting
uniform float grow = 1.0;
uniform vec2 along = vec2(-0.2, 1.2);                  // from where to where across (x at one metre off)
varying flat vec4 kind;      // how solid, torn (0 a soft handful, 1 a drop), its own number, height
varying vec2 uv_;
varying vec2 light_;

void vertex() {
	vec4 r = INSTANCE_CUSTOM, q = COLOR;      // eight numbers of its own
	float T = swell.w, big = breaker.x / 1.5, ub = log(1.0 + swell.z * (breaker.y - swell.x) / swell.y) / swell.z, before = 3.0, turn = now / T + ub + before / T, id = floor(turn), s = fract(turn) * T - before;      // seconds since this wave stood where it falls
	float drop = step(0.70, q.w), tb = mix(-before, 2.2, r.x), rx = mix(along.x, along.y, r.y);
	float age = s - tb;
	Wave w = wave_at(ub - tb / T, id, rx, now - age);      // the wave as it was when this left it
	float white_ = w.broke * smoothstep(0.02, 0.3, w.wall) * (1.0 - w.spent), g_ = 7.6 * sqrt(big), fell = smoothstep(0.04, 0.45, w.fall), cling = drop > 0.5 ? 0.0 : step(fell, 0.25 + 0.5 * r.w);
	float here_ = 0.5 + 0.5 * hump(vec2(w.x * 0.9 / big + id * 3.7, (ub - tb / T) * 5.0 + id), 2.0) + 0.30 * hump(vec2(w.x * 2.6 / big + id * 1.3, 3.0 + (ub - tb / T) * 9.0), 2.0);      // (where it whitens before it falls it does so in places, more here than there: all along alike it was a roll of cotton wool)
	bool on = age > 0.0 && r.z < white_ * mix(0.10 + 0.80 * smoothstep(0.18, 0.80, here_), 1.0, fell);
	float low = level + 0.03 * big, y0 = level + w.h * mix(0.99, 0.35 + 0.6 * q.x, fell * 0.8), grain = pow(big, 0.74) * grow, size = mix(0.07, 0.19, q.z) * grain, life, sunk = 0.0, solid = smoothstep(0.0, 0.10, age); vec3 v, p; vec2 goes = vec2(0.0);      // (how fast, across and up: falling water is drawn out along its way)
	if (cling > 0.5) {      // what whitens before it goes over stays on the crest as a low roll, slides a hand's breadth down its face and is gone
		v = vec3((q.y - 0.5) * 0.3, 0.0, -0.3); life = 0.5 + 0.5 * q.x; p = vec3(w.x, level + w.h * 0.985, w.z - 0.05) + v * age; p.y -= (0.10 + (0.30 + 1.1 * smoothstep(0.55, 0.95, here_)) * r.w * r.w) * big * age * age + 0.20 * size; p.z -= 0.7 * age; size *= mix(0.40, 0.85, smoothstep(0.35, 0.90, here_)); sunk = smoothstep(0.35, 1.0, age / life);
	} else {
		v = vec3((q.y - 0.5) * 0.8, mix(0.1, 1.1, q.x) * fell, -mix(0.5, 2.1, r.w)) * sqrt(big);      // off the crest, forward and a little up, and down to the water before the wave
		if (drop > 0.5) { v = vec3((q.y - 0.5) * 1.8 - 0.3, 0.5 + 2.7 * q.x * q.x * q.x, -0.9 * r.w) * sqrt(big); on = on && fell > 0.3; }
		float t1 = (v.y + sqrt(v.y * v.y + 2.0 * g_ * max(y0 - low, 0.0))) / g_, a = min(age, t1); p = vec3(w.x, y0, w.z) + v * a; p.y -= 0.5 * g_ * a * a; life = t1 + 2.0; goes = vec2(v.x, v.y - g_ * a);
		if (age > t1) {
			float a2 = age - t1, up = mix(0.4, 2.3, q.z * q.x + 0.25 * r.w) * sqrt(big), t2 = 2.0 * up / g_, b = min(a2, t2);      // it strikes, and is thrown up once more
			p.y = low + up * b - 0.5 * g_ * b * b; p.z -= 0.55 * a2 * (1.0 - 0.22 * a2); p.x += v.x * 0.5 * min(a2, 1.0);
			goes = vec2(v.x * 0.5, a2 < t2 ? up - g_ * a2 : 0.0);
			float ride = 0.34 * big * q.x * exp(-0.9 * a2) * (1.0 + 0.30 * sin(now * 3.0 + r.w * 40.0)); p.y = max(p.y, low + ride);      // then rides, and sinks
			size *= 1.0 + 0.9 * smoothstep(0.0, 1.4, a2); sunk = smoothstep(0.4, 2.0, a2);
		}
		if (drop > 0.5) { size = mix(0.003, 0.017, pow(q.z, 5.0)) * grain; on = on && age < t1; life = t1; }
	}
	solid *= 1.0 - sunk; on = on && age < life;
	p.z = max(p.z, 2.0); float k = 652.0 / p.z; vec2 at = (vec2(740.0 + p.x * k, 300.0 + (1.2 - p.y) * k) - box.xy) * fine, e = UV * 2.0 - 1.0;
	float fast = clamp(length(goes) / 3.2, 0.0, 1.0) * (1.0 - drop), turn_ = r.w * 6.283 + age * (q.y - 0.5) * 1.6; uv_ = mat2(vec2(cos(turn_), sin(turn_)), vec2(-sin(turn_), cos(turn_))) * (e * vec2(1.0, 1.0 - 0.45 * fast));
	vec2 way = length(goes) > 0.05 ? normalize(vec2(goes.x, -goes.y)) : vec2(0.0, 1.0); way *= way.y < 0.0 ? -1.0 : 1.0; way = normalize(mix(vec2(0.0, 1.0), way, fast) + vec2(0.9 * (r.w - 0.5), 0.0)); vec2 form = drop > 0.5 ? vec2(1.0, 1.0 + 0.8 * min(length(goes) / 3.0, 1.0)) : mix(vec2(1.15, 0.92), vec2(0.92, 1.28), fast), o_ = e * form; vec2 off_ = vec2(way.y, -way.x) * o_.x + way * o_.y;
	VERTEX = on ? at + off_ * size * k * fine : vec2(-900.0);
	kind = vec4(solid, drop, r.w, clamp((p.y - low) / (0.85 * breaker.x), 0.0, 1.0)); UV = e; light_ = off_ / max(form.x, form.y);
}

void fragment() {
	float d = length(UV), nn = kind.z * 31.0, l0 = hump(uv_ * 0.8 + nn, 0.5), l1 = hump(uv_ * 2.1 + nn * 1.7, 0.5), l2 = hump(uv_ * 4.6 + nn * 0.7, 0.3), lump = kind.y > 0.5 ? 0.0 : 0.30 * l0 + 0.36 * l1 + 0.34 * l2;
	float a = kind.y > 0.5 ? smoothstep(1.0, 0.5, d) : smoothstep(0.0, 0.55, 0.85 - d + lump) * smoothstep(1.0, 0.7, d);      // torn all round, never a ball
	vec2 n = light_ * 0.70 + 0.45 * vec2(l1, l0) + 0.50 * vec2(l2, l2);
	COLOR = vec4(clamp(n * 0.5 + 0.5, 0.0, 1.0), kind.w, a * kind.x * mix(0.50, 0.85, kind.y));
}

// Rain, snow, dust and sparks in the fight rooms (2026-12-31). The painter laid every drop of them into the picture at its own place in space (room3/fx.py); here the same drops fall.
// One instance is one drop. INSTANCE_CUSTOM: four numbers of its own, 0 to 1. Metres: x across, y up, z into the room; the eye 1.2 m up, 652 units to a metre at one metre off.
shader_type canvas_item;
render_mode unshaded;
uniform int kind = 0;               // 0 falls, 1 sparks thrown from one place, 2 where rain strikes the floor
uniform vec3 lo = vec3(0.0);        // the room it falls in
uniform vec3 hi = vec3(1.0);
uniform vec3 fall = vec3(0.0, -1.0, 0.0);   // as long as the eye holds one, and which way
uniform float speed = 8.0;          // m/s
uniform float sway = 0.0;           // metres it wanders to the sides
uniform float wide = 0.01;          // metres
uniform vec4 col = vec4(1.0);
uniform vec4 from = vec4(0.0);      // sparks: the place, how hard they are thrown
uniform vec4 how = vec4(0.0, 3.0, 0.05, 0.0);   // lean, weight, how long the eye holds one, the floor
uniform float now = 0.0;
uniform float side = 0.0;           // 0 all of it; 1 only what is before the fighters, -1 only what is behind them
uniform float plane_z = 6.3;
uniform sampler2D move_map : filter_linear, repeat_disable;     // a: how far off the room is there
uniform bool roofed = false;        // what the rain comes down on is known (tools/art/room_move.py, struck()): under a roof none falls
uniform sampler2D on_map : filter_nearest, repeat_disable;      // r: how high the first thing stands that a drop meets which would come down at this place of the floor
uniform vec4 on_at = vec4(0.0);     // x0, x1, z0, z1
uniform bool petal = false;      // round, with a notch, and it turns over as it falls
uniform vec3 surf = vec3(0.0);      // where a breaker stands up: from which x on, and from z to z. No ring lies on the face of a wave
varying vec3 at;        // along, across, how strong
varying vec2 room;
varying float depth;
varying float raised;

float chance(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 seen(vec3 p) { return vec2(740.0 + p.x * 652.0 / p.z, 300.0 - (p.y - 1.2) * 652.0 / p.z); }

float struck(vec2 p) { return textureLod(on_map, vec2((p.x - on_at.x) / (on_at.y - on_at.x), (p.y - on_at.z) / (on_at.w - on_at.z)), 0.0).r; }

void vertex() {
	vec4 r = INSTANCE_CUSTOM;
	vec2 c = VERTEX;            // -1..1 both ways
	float cool = 0.0; vec3 a, b; float strong = 0.45 + 0.55 * r.w, thick = wide;
	if (kind == 1) {
		float life = 1.0 + r.z * 0.35, t0 = now * 0.85 / life + r.w, u = fract(t0), n = floor(t0);
		float an = chance(vec2(r.x, n * 0.317)) * 6.283, v = from.w * (0.35 + 0.65 * chance(vec2(r.y + n * 0.71, r.x))), vy = from.w * (0.6 + 1.2 * chance(vec2(n * 0.53, r.z)));
		vec3 d = vec3(v * cos(an) + how.x, vy, v * sin(an) * 0.8);
		float t1 = u, t2 = u + how.z * 0.62 * (0.5 + r.z);
		a = from.xyz + d * t1 - vec3(0.0, 0.8 * how.y * t1 * t1, 0.0); b = from.xyz + d * t2 - vec3(0.0, 0.8 * how.y * t2 * t2, 0.0);
		// a fire spits: a handful at once, then hardly any; and what it throws cools from straw to red as it goes
		float tb = now - u * life / 0.85, spit = 0.5 + 0.5 * sin(tb * 1.9 + 2.2 * sin(tb * 0.83) + from.x); strong *= mix(step(chance(vec2(r.w, n * 0.77)), 0.14), 1.0, smoothstep(0.55, 0.80, spit) * step(chance(vec2(r.y, n * 0.41)), 0.62));
		cool = u;
		strong *= smoothstep(0.0, 0.06, u) * (1.0 - smoothstep(0.55, 1.0, u)) * (0.75 + 0.25 * sin(now * 31.0 + r.x * 40.0)) * step(how.w, a.y);
	} else if (kind == 2) {
		float t0 = now * 5.2 + r.w * 7.0, u = fract(t0), n = floor(t0) + r.x * 50.0;
		float z = mix(1.0 / max(lo.z, 2.4), 1.0 / hi.z, chance(vec2(n * 0.113, r.y))); z = 1.0 / z;      // as many near as far, on the picture
		a = vec3(mix(lo.x, hi.x, chance(vec2(r.z, n * 0.171))), 0.0, z);
		if (roofed) { a.y = struck(a.xz); a.x -= fall.x / (abs(fall.y) + 1e-4) * a.y; if (a.y < -1.0) { strong = 0.0; } }      // on the roof, the bench, the anvil, wherever it is stopped
		if (surf.z > 0.0 && a.x > surf.x && a.z > surf.y && a.z < surf.z) { strong = 0.0; }
		b = a; cool = step(0.06, a.y);      // (on something that stands there it only spatters: a ring lies on the floor)
		strong *= (1.0 - u); at.z = u; thick = 0.16 + 0.14 * u; strong *= 1.6;
	} else {
		float h = hi.y - lo.y, k = 0.5 + r.w, vy = speed * abs(fall.y) / max(length(fall), 1e-4);
		float t0 = r.y + now * vy * (0.85 + 0.3 * r.x) / h, u = fract(t0), n = floor(t0);
		float ax = chance(vec2(r.x, n * 0.317 + 0.1)), az = chance(vec2(r.z + n * 0.131, r.x));
		float down = fall.y < 0.0 ? 1.0 - u : u;
		float y = lo.y + h * down, dx = fall.x / (abs(fall.y) + 1e-4) * h * (u - 0.5);
		a = vec3(mix(lo.x, hi.x, ax), y, mix(lo.z, hi.z, az));
		float w = hi.x - lo.x; a.x = lo.x + mod(a.x + dx - lo.x, w);
		if (sway > 0.0) { float p = now * (0.5 + r.x) + r.w * 40.0; a += vec3(sin(p) + 0.5 * sin(p * 2.3 + r.y * 9.0), 0.4 * sin(p * 1.4 + r.z * 7.0), 0.5 * cos(p * 0.8)) * sway; }
		b = a + fall * k;
		if (speed > 3.0) {
			float stop = lo.y;
			if (roofed) { stop = max(stop, struck(vec2(a.x + fall.x / (abs(fall.y) + 1e-4) * a.y, a.z))); if (a.y <= stop) { strong = 0.0; } }
			b = mix(a, b, clamp((a.y - stop) / max(a.y - b.y, 1e-3), 0.0, 1.0));      // it ends where it strikes, along its own way: cut off by height alone the last ones lay against the wind
		}
		else { strong *= smoothstep(0.0, 0.08, u) * smoothstep(1.0, 0.92, u); }
	}
	a.z = max(a.z, 1.2); b.z = max(b.z, 1.2);
	depth = a.z; raised = kind == 2 ? cool : 0.0;
	if (roofed && kind == 0 && speed > 3.0 && r.y > 0.10) {      // what is seen behind it is dry, under a roof: there only one in ten falls, and that one whole, or it looks as if it rained indoors
		float dry = 0.0;
		for (int i = 0; i < 3; i++) {
			vec2 q_ = seen(mix(a, b, 0.5 * float(i))); float z_ = 2.0 * pow(2.0, textureLod(move_map, q_ / vec2(1480.0, 624.0), 0.0).a * 5.3); vec3 back = vec3((q_.x - 740.0) / 652.0 * z_, 1.2 + (300.0 - q_.y) / 652.0 * z_, z_);
			if (z_ > a.z && back.x > on_at.x && back.x < on_at.y && back.z > on_at.z && back.z < on_at.w && struck(back.xz) > back.y + 0.45) { dry = 1.0; }
		}
		strong *= 1.0 - dry;
	}
	bool out_ = (side > 0.5 && a.z > plane_z) || (side < -0.5 && a.z <= plane_z);
	vec2 p = seen(a), q = seen(b), l = q - p; float len = max(length(l), 0.001), px = 652.0 / a.z;
	vec2 along = l / len, across = vec2(-along.y, along.x);
	float half_w = max(thick * px * 0.5, 0.36);
	strong *= min(1.0, thick * px * 1.45 + 0.25);
	if (kind == 2) { room = p + vec2(c.x * half_w, -c.y * half_w * 0.7 - half_w * 0.35); }
	else if (petal) { room = p + c * clamp(half_w, 1.1, 4.2); }
	else { room = mix(p, q, c.y * 0.5 + 0.5) + across * c.x * (half_w + 0.35) + along * c.y * 0.4; }
	at.x = c.y; at.y = c.x; if (kind != 2) { at.z = petal ? r.x : 0.0; }
	VERTEX = out_ ? vec2(-9999.0) : vec2(room.x, room.y * 470.0 / 480.0);
	COLOR = vec4(col.rgb * mix(vec3(1.0), vec3(0.95, 0.38, 0.16), (kind == 1 ? smoothstep(0.05, 0.75, cool) : 0.0)), col.a * strong);
}

void fragment() {
	float far = texture(move_map, room / vec2(1480.0, 624.0)).a;      // log2(z / 2) / 5.3
	float z = 2.0 * pow(2.0, far * 5.3);
	float a = COLOR.a;
	if (kind == 2) {
		if (abs(z - depth) > 0.18 * depth) { discard; }      // something stands there: it does not strike this floor
		// a little crown: the ring it opens and three drops thrown out of it
		vec2 p = vec2(at.y, (at.x + 0.2) * 1.7); float r = length(vec2(p.x, (p.y + 0.35) * 2.6)), g = 0.35 + 0.6 * at.z;
		float k = smoothstep(0.24, 0.05, abs(r - g)) * 0.6 * (1.0 - raised);
		for (int i = -1; i < 2; i++) { vec2 d = p - vec2(float(i) * (0.25 + 0.55 * at.z), -0.3 + (1.5 - abs(float(i)) * 0.5) * at.z * (1.4 - at.z * 1.3)); k = max(k, smoothstep(0.22, 0.05, length(d))); }
		a *= k;
	} else {
		if (z < depth) { discard; }
		if (petal) {
			float s_ = at.z * 40.0, flip = sin(now * (1.3 + 0.9 * fract(s_)) + s_ * 7.0), an = s_ * 3.0 + 0.8 * sin(now * 0.9 + s_); vec2 q = mat2(vec2(cos(an), sin(an)), vec2(-sin(an), cos(an))) * vec2(at.y, at.x); q.x /= 0.22 + 0.62 * abs(flip);
			float r_ = length(q - vec2(0.0, 0.10)) + 0.10 * smoothstep(0.35, 0.0, abs(q.x)) * smoothstep(0.2, 0.9, q.y); a *= smoothstep(0.86, 0.70, r_); COLOR.rgb *= 0.80 + 0.26 * flip + 0.12 * q.y;
		} else { a *= smoothstep(1.0, 0.5, abs(at.y)) * sqrt(max(1.0 - at.x * at.x, 0.0)); }
	}
	vec2 e = abs(room.xx / 1480.0 - 0.5) * 2.0;
	COLOR = vec4(COLOR.rgb * (1.0 - 0.3 * pow(e.x, 2.6)), a);
}

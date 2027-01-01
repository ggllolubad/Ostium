// Where each wave of a coast room stands, and how high: shared by the sea itself (room_sea.gdshader) and by the white water that flies from it (room_foam.gdshader), or the foam would fall where no wave breaks.
uniform sampler2D ripples : filter_linear_mipmap, repeat_enable;
uniform float now = 0.0;
uniform float level = -0.4;                            // how high the water lies
uniform vec4 swell = vec4(5.0, 5.0, 0.2, 6.5);         // the nearest wave (z), from it to the next there, how much farther apart with every metre out, seconds from one to the next
uniform vec4 tall = vec4(0.10, 0.20, 9.0, 18.0);       // how high they are, as a part of the way from one to the next: near, out there, and where the one goes over into the other (z)
uniform float slant = 0.0;                             // how far a line of crests falls back with each metre across
uniform float ragged = 0.35;                           // and how far it wanders
uniform float far_z = 120.0;                           // where the sea ends: its horizon
uniform vec4 breaker = vec4(0.0);                      // how high it stands up (0: none does), where it falls (z), from which x on, over how many metres it rises there
uniform float wild = 0.80;                             // how high a wave must be, of its kind, to fall white out at sea

// noise read at a set fineness (no seams where one wave ends and the next begins): -1..1, a hump about a unit wide
float hump(vec2 p, float lod) { return textureLod(ripples, p / 7.0, max(lod, 0.0)).b * 2.0 - 1.0; }
float far_of(float u) { return swell.x + swell.y * (exp(swell.z * u) - 1.0) / swell.z; }      // where the wave stands that is u waves out
float gap(float z) { return swell.y + swell.z * (z - swell.x); }                               // from one to the next there

struct Wave { float z; float x; float h; float row; float id; float broke; float fall; float gap; float wall; float spent; };

Wave wave_at(float u, float id, float rx, float now_) {
	Wave w; w.id = id;
	float z = far_of(u), g = gap(z), x = rx * z;
	z += slant * x + g * ragged * (hump(vec2(x / g * 0.42 + id * 3.71, id * 1.37), 0.0) + 0.35 * hump(vec2(x / g * 1.3 + id * 1.9, id * 2.11 + 4.0), 0.0));
	w.z = z; w.x = rx * z; w.gap = g;
	float k = mix(tall.x, tall.y, smoothstep(tall.z, tall.w, z));
	// how high it is changes along it and as it goes: groups rise and die away
	float a = 0.5 + 0.5 * hump(vec2(w.x / g * 0.55 + id * 5.3, id * 2.9 + now_ * 0.05), 0.0), b = hump(vec2(w.x / g * 1.9 - id * 2.3, id * 1.7 - now_ * 0.09), 0.0);
	float rel = clamp(0.30 + 0.85 * a + 0.16 * b, 0.12, 1.2);
	w.h = k * g * rel;
	w.broke = smoothstep(wild, wild + 0.24, rel + 0.10 * hump(vec2(id * 7.7, now_ * 0.23), 0.0)); w.fall = 0.0; w.wall = 0.0; w.spent = 0.0;
	if (breaker.x > 0.0) {      // it feels the ground: it stands up, its top goes over, it falls and runs out
		float on = smoothstep(breaker.z, breaker.z + breaker.w, w.x), d = far_of(u) - breaker.y + 1.5 * hump(vec2(w.x * 0.11 + id * 4.4, id * 3.3), 4.0);      // (not all along it at once)
		// it stands up, its top goes over, and what has fallen is half as high and level: white water that runs on, and runs out. (It never keeps the shape of the wave it was: that stood there as a snowy peak and sank)
		float q_ = mix(0.42, 1.0, smoothstep(0.6, 1.5, breaker.x)), up = smoothstep(7.5 * q_, 0.6, d), down_ = smoothstep(0.6, -0.9, d), out_ = smoothstep(-0.7, -2.5, d), c_ = hump(vec2(w.x * 0.55 / breaker.x + id * 1.7, id * 4.1 + now_ * 0.06), 0.0);
		w.fall = on * on * smoothstep(1.3, -0.5, d);
		w.wall = on * smoothstep(8.5 * q_, 3.5 * q_, d); w.spent = on * out_; w.z = mix(w.z, max(w.z - 1.7 * smoothstep(0.1, -2.4, d), breaker.y - 1.45), on); w.x = rx * w.z;      // it goes on forward as it falls, it does not sink where it stands; the shore stops it, and there wash() takes over
		w.h = mix(w.h, breaker.x * up * mix(0.74 + 0.12 * b + 0.34 * a + 0.16 * c_, 0.44 + 0.07 * b + 0.10 * a, down_) * mix(1.0, 0.05, out_), w.wall);
		w.broke = max(w.broke * (1.0 - on * smoothstep(8.0, 4.0, d)), on * on * smoothstep(3.4, 0.9, d));      // (its shoulder, where it is low, does not fall white)
	}
	if (w.z > far_z * 0.35) { w.h *= smoothstep(far_z, far_z * 0.35, w.z); w.z = min(w.z, far_z); w.x = rx * w.z; }
	return w;
}
Wave wave(float u, float id, float rx) { return wave_at(u, id, rx, now); }

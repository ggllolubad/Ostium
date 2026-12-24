// The light behind the merchant's door, in his hood and behind his ribs: it is the world he sits in (Cole, 2026-12-23). One place for his own shader and for what it does to the table.
// kind: the order of tools/art/merchant/man.py WORLDS
uniform int kind = 0;
uniform vec3 hi : source_color = vec3(0.64, 0.88, 0.78);
uniform vec3 lo : source_color = vec3(0.09, 0.31, 0.30);
uniform float clock = 0.0;          // seconds; stands still with reduced motion

float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
float fb(vec2 p) { return 0.55 * vn(p) + 0.30 * vn(p * 2.03 + 7.1) + 0.15 * vn(p * 4.1 + 3.7); }
vec3 cells(vec2 p) {               // x: nearest, y: second, z: which
	vec2 i = floor(p), f = fract(p); float a = 9.0, b = 9.0, w = 0.0;
	for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 g = vec2(float(x), float(y)); float r = h21(i + g); vec2 o = g + vec2(r, h21(i + g + 17.3)) - f; float d = dot(o, o); if (d < a) { b = a; a = d; w = r; } else if (d < b) { b = d; } }
	return vec3(sqrt(a), sqrt(b), w);
}

// how strong the whole light is now, about 1
float power_now() {
	float t = clock;
	if (kind == 0) return 0.96 + 0.07 * sin(t * 1.1) + 0.05 * sin(t * 2.3);
	if (kind == 1) return 0.95 + 0.10 * vn(vec2(t * 3.0, 1.0));
	if (kind == 2) { float f = vn(vec2(t * 7.0, 2.0)); return 0.78 + 0.30 * f + 0.55 * smoothstep(0.80, 0.95, vn(vec2(t * 2.2, 9.0))) * step(0.45, vn(vec2(t * 19.0, 3.0))); }
	if (kind == 3) return 0.92 + 0.18 * vn(vec2(t * 2.4, 3.0));
	if (kind == 4) return 0.92 + 0.14 * vn(vec2(t * 1.3, 4.0));
	if (kind == 5) return 0.95 + 0.08 * vn(vec2(t * 1.0, 5.0));
	if (kind == 6) return 0.94 + 0.12 * sin(t * 0.55) * 0.5 + 0.03;
	if (kind == 7) return 0.97 + 0.04 * sin(t * 0.5);
	if (kind == 8) return 0.84 + 0.26 * vn(vec2(t * 4.0, 8.0));
	if (kind == 9) return 1.0;
	if (kind == 10) return 0.72 + 0.60 * pow(max(cos(t * 0.75), 0.0), 6.0);
	if (kind == 11) return 0.90 + 0.14 * sin(t * 2.0) * sin(t * 0.6);
	if (kind == 12) return 0.90 + 0.25 * smoothstep(0.62, 0.9, vn(vec2(t * 1.6, 12.0)));
	if (kind == 13) return 0.86 + 0.24 * vn(vec2(t * 0.9, 13.0));
	return 0.95 + 0.08 * sin(t * 0.8);
}

// the light itself at a place: p in hundreds of stage px (y down), q the same place inside its opening, -1..1
vec3 energy(vec2 p, vec2 q) {
	float t = clock, r = length(q * vec2(0.95, 0.80)), core = exp(-r * r * 1.5);
	vec3 c = mix(lo * 0.55, hi, core);
	if (kind == 0) {                                             // light through moving water
		vec2 w = p * 3.2 + vec2(0.35 * sin(p.y * 4.0 + t * 0.9), t * 0.22 + 0.30 * sin(p.x * 5.0 + t * 0.7));
		float k = abs(sin(w.x * 2.1 + 1.6 * vn(w * 1.3 + t * 0.15))) * abs(sin(w.y * 2.6 - 1.3 * vn(w * 1.1 - t * 0.12)));
		return c * (0.70 + 0.75 * pow(1.0 - k, 5.0) * (0.4 + core));
	}
	if (kind == 1) {                                             // split ice, and a fire somewhere under it
		vec3 v = cells(p * 3.4); float e = v.y - v.x; vec3 k = c * (0.58 + 0.55 * v.z) + hi * 0.45 * smoothstep(0.10, 0.02, e);
		return k + vec3(1.0, 0.42, 0.12) * (0.55 * smoothstep(0.1, 1.0, q.y) * (0.6 + 0.4 * vn(vec2(p.x * 3.0, t * 3.0))) * (0.35 + 0.65 * smoothstep(0.14, 0.03, e)));
	}
	if (kind == 2) {                                             // blue, and never the same twice: arcs
		float st = floor(t * 9.0), a = 0.0;
		for (int i = 0; i < 2; i++) { float o = float(i) * 7.0 + st; float x = q.x - 0.9 * (h21(vec2(o, 1.0)) - 0.5) - 0.55 * (fb(vec2(p.y * 2.6 + o * 3.1, o)) - 0.5); a += (0.030 / (abs(x) + 0.016)) * step(0.35, h21(vec2(o, 4.0))); }
		return c * (0.62 + 0.30 * vn(vec2(p.y * 2.0, t * 6.0))) + vec3(0.72, 0.84, 1.0) * min(a, 1.3) * 0.75;
	}
	if (kind == 3) {                                             // the furnace under the bath, and what it drives up
		float s = fb(vec2(p.x * 2.6, p.y * 1.7 + t * 0.75) + 0.6 * vn(p * 2.0 + t * 0.3)); float hot = smoothstep(-0.9, 1.0, q.y);
		return mix(lo, hi, clamp(hot * 1.15 - 0.15, 0.0, 1.0)) * (0.45 + 0.75 * hot) + hi * 0.55 * smoothstep(0.50, 0.80, s) * (1.0 - 0.5 * hot) * vec3(1.0, 0.86, 0.74);
	}
	if (kind == 4) {                                             // brimstone: heavy smoke, and bubbles that burst in it
		float s = fb(vec2(p.x * 2.0 + 0.4 * sin(t * 0.3 + p.y), p.y * 2.0 + t * 0.28)); vec2 g = p * vec2(3.2, 2.6) + vec2(0.0, t * 0.5); vec2 i = floor(g); float n = h21(i), a = fract(t * 0.35 + n); float b = abs(length(fract(g) - 0.5 - 0.2 * vec2(n - 0.5, 0.0)) - 0.30 * a);
		return c * (0.50 + 0.85 * smoothstep(0.30, 0.75, s)) + hi * 0.55 * smoothstep(0.05, 0.0, b) * (1.0 - a) * step(0.62, n);
	}
	if (kind == 5) {                                             // after the fire: pale, and ash comes down in it
		float a = 0.0, e = 0.0; for (int i = 0; i < 3; i++) { float f = float(i); vec2 g = p * (3.6 + 1.6 * f) + vec2(0.3 * sin(t * 0.5 + f + p.y), -t * (0.42 + 0.10 * f)); vec2 k = floor(g); float n = h21(k + f * 9.0); a += smoothstep(0.17, 0.05, length(fract(g) - 0.3 - 0.4 * n)) * step(0.60, n); vec2 g2 = p * 4.4 + vec2(0.25 * sin(t + p.y * 2.0), t * 0.55 + f); vec2 k2 = floor(g2); e += smoothstep(0.10, 0.02, length(fract(g2) - 0.5)) * step(0.93, h21(k2 + 3.0 * f)); }
		return c * (0.92 - 0.55 * min(a, 1.0)) + vec3(1.0, 0.45, 0.16) * e;
	}
	if (kind == 6) {                                             // the lights over the spire, let down like curtains
		float x = p.x * 1.6 + 0.8 * sin(p.y * 0.9 + t * 0.35) + 0.5 * vn(vec2(p.y * 0.8, t * 0.2)); float k = pow(0.5 + 0.5 * sin(x * 4.2 + t * 0.4), 2.5) * (0.5 + 0.5 * vn(vec2(x * 6.0, t * 0.5)));
		return mix(lo * 0.8, hi, core * 0.55 + 0.75 * k * smoothstep(1.2, -0.7, q.y));
	}
	if (kind == 7) {                                             // deep in the pack ice; now and then it cracks
		vec3 v = cells(p * 1.9 + 4.0); float e = v.y - v.x, n = step(0.55, h21(vec2(floor(t * 0.4 + v.z * 5.0), v.z)));
		return c * (0.66 + 0.30 * v.z + 0.15 * vn(p * 5.0)) + hi * smoothstep(0.045, 0.0, e) * (0.35 + 0.50 * n);
	}
	if (kind == 8) {                                             // candles for the dead, and the dust over them
		float d = 0.0; for (int i = 0; i < 4; i++) { float f = float(i); vec2 o = vec2(-0.55 + 0.38 * f, 0.55 + 0.18 * sin(f * 3.0)); float k = 0.75 + 0.25 * vn(vec2(t * 5.0, f * 3.0)); d += k * exp(-dot((q - o) * vec2(2.2, 1.5), (q - o) * vec2(2.2, 1.5)) * 2.2); }
		return mix(lo * 0.7, hi, min(d, 1.1)) + hi * 0.20 * smoothstep(0.80, 0.98, vn(p * 14.0 + vec2(t * 0.1, t * 0.05)));
	}
	if (kind == 9) {                                             // nothing moves but the snow, and that hardly
		float hz = 0.18 + 0.02 * sin(p.x * 3.0), s = 0.0; for (int i = 0; i < 2; i++) { float f = float(i); vec2 g = p * (5.0 + 2.0 * f) + vec2(0.0, -t * 0.12); vec2 k = floor(g); s += smoothstep(0.12, 0.05, length(fract(g) - 0.3 - 0.4 * h21(k + f))) * step(0.72, h21(k + 5.0 + f)); }
		return (q.y < hz ? mix(hi, lo, smoothstep(hz, -1.1, q.y) * 0.85) : mix(hi * 0.82, lo * 0.9, smoothstep(hz, 1.2, q.y))) + vec3(0.35) * s;
	}
	if (kind == 10) {                                            // the lighthouse comes round
		float a = t * 0.75; float x = q.x - 1.9 * sin(a); float b = exp(-x * x * 3.0) * max(cos(a), 0.0); float m = fb(p * vec2(1.3, 3.0) + vec2(t * 0.25, 0.0));
		return c * (0.42 + 0.35 * m) + hi * b * (0.75 + 0.5 * m);
	}
	if (kind == 11) {                                            // light through wax, cell by cell
		vec2 s = vec2(1.0, 1.7320508), g = p * 4.6; vec2 a = mod(g, s) - s * 0.5, b = mod(g + s * 0.5, s) - s * 0.5; vec2 k = dot(a, a) < dot(b, b) ? a : b; vec2 id = g - k; vec2 e = abs(k); float d = 0.5 - max(e.x, dot(e, normalize(s))); float n = h21(floor(id * 3.0 + 0.5));
		return c * (0.42 + 0.62 * n + 0.28 * sin(t * (0.8 + n) + n * 40.0)) * smoothstep(0.02, 0.10, d) + lo * 0.35;
	}
	if (kind == 12) {                                            // the sky is torn, and it shines through the tear
		vec2 w = p * 1.5 + 0.35 * vec2(fb(p * 2.0), fb(p * 2.0 + 9.0)) + vec2(0.0, t * 0.03); vec3 v = cells(w * 1.6); float e = v.y - v.x, pu = 0.6 + 0.4 * sin(t * 1.4 + v.z * 20.0);
		return lo * (0.35 + 0.6 * core) + hi * (0.055 / (e + 0.045)) * pu * (0.45 + 0.75 * core) + vec3(1.0, 0.80, 0.55) * 0.35 * smoothstep(0.06, 0.0, e);
	}
	if (kind == 13) {                                            // three lights that lead nowhere
		vec3 k = lo * (0.45 + 0.35 * fb(p * vec2(1.4, 3.0) + vec2(t * 0.12, 0.0))); for (int i = 0; i < 3; i++) { float f = float(i); vec2 o = vec2(0.55 * sin(t * (0.23 + 0.07 * f) + f * 2.1), 0.65 * sin(t * (0.17 + 0.05 * f) + f * 4.0) - 0.05); vec2 d = (q - o) * vec2(1.0, 1.25); float a = 0.75 + 0.25 * sin(t * 1.7 + f * 2.0); k += hi * a * (0.85 * exp(-dot(d, d) * 7.0) + 0.55 * exp(-dot(d, d) * 60.0)); }
		return k + lo * core * 0.5;
	}
	float s = 0.0;                                              // spores, going up into an evening that does not end
	for (int i = 0; i < 3; i++) { float f = float(i); vec2 g = p * (3.0 + 1.5 * f) + vec2(0.4 * sin(t * 0.4 + p.y + f), t * (0.16 + 0.05 * f)); vec2 k = floor(g); float n = h21(k + 11.0 * f); s += smoothstep(0.14, 0.02, length(fract(g) - 0.3 - 0.4 * n)) * step(0.70, n) * (0.6 + 0.4 * sin(t + n * 30.0)); }
	return mix(lo, hi, clamp(core * 0.8 + 0.25 * fb(p * 1.5 + t * 0.05), 0.0, 1.0)) + hi * 0.55 * s;
}

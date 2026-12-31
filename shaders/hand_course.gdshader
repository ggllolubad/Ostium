// The course the Elementalist holds, alive (Cole, 2026-12-30: "fire is moving like how fire does"). kind 0 fire, 1 water, 2 void; frost, lightning
// and toxin are drawn by HandCourse itself. Space: grid px from the palm, x across, h up. Flat inks with a dark edge, as the figures are drawn.
shader_type canvas_item;
render_mode unshaded;
uniform int kind = 0;
uniform float clock = 0.0;
uniform float power = 1.0;     // 1 held, more as it is fed
uniform vec2 wind = vec2(0.0); // the air against it as the hand moves
uniform float seed = 0.0;
uniform vec2 box = vec2(150.0, 190.0);
uniform vec2 root = vec2(75.0, 165.0);

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) { return noise(p) * 0.55 + noise(p * 2.03 + 5.0) * 0.3 + noise(p * 4.1 + 9.0) * 0.15; }
float band(float e, float x, float w) { return smoothstep(e - w, e + w, x); }

vec4 fire(vec2 p) {
	float H = 74.0 * (0.72 + 0.28 * power);
	float v = p.y / H;
	if (v < -0.12) { return vec4(0.0); }
	float t = clock * 1.55;
	float up = max(v, 0.0);
	// it leans away from the hand's own wind, the tip most; and it wavers from the root up, the wave climbing with the heat
	float x = p.x - wind.x * 26.0 * up * up;
	x += sin(up * 5.2 - t * 5.6 + seed) * 5.0 * up + sin(up * 9.0 - t * 8.3) * 2.2 * up;
	// heat pulls the noise upward, faster at the heart than at the sides: that is what draws the tongues out long
	float rise = t * (2.5 - abs(x) * 0.02);
	float big = fbm(vec2(x * 0.052 + seed, v * 1.7 - rise));
	float small = fbm(vec2(x * 0.13 - seed, v * 3.6 - rise * 1.55));
	float w = 20.0 * sqrt(power) * smoothstep(-0.12, 0.16, v) * pow(max(1.0 - v * 0.78, 0.0), 0.95);
	float d = w - abs(x) + (big - 0.52) * 46.0 * smoothstep(0.05, 0.75, v) + (small - 0.5) * 17.0 * smoothstep(0.1, 0.6, v) - smoothstep(0.55, 1.35, v) * 11.0;
	float a = smoothstep(-0.6, 0.6, d);
	float heat = d / 20.0 + (0.62 - v) * 0.62 + (small - 0.5) * 0.35;
	vec3 c = vec3(0.17, 0.03, 0.02);
	c = mix(c, vec3(0.60, 0.10, 0.03), band(1.5, d, 0.7));
	c = mix(c, vec3(0.90, 0.30, 0.05), band(0.34, heat, 0.035) * band(2.2, d, 0.6));
	c = mix(c, vec3(1.0, 0.58, 0.12), band(0.62, heat, 0.035) * band(3.0, d, 0.6));
	c = mix(c, vec3(1.0, 0.86, 0.38), band(0.92, heat, 0.04) * band(4.0, d, 0.6));
	c = mix(c, vec3(1.0, 0.98, 0.84), band(1.22, heat, 0.05));
	return vec4(c, a);
}

float drop(vec2 p, vec2 c, float r, vec2 vel) {      // a flung drop, drawn out the way it flies
	vec2 q = p - c;
	float l = length(vel);
	vec2 d = l > 0.01 ? vel / l : vec2(0.0, 1.0);
	float along = dot(q, d), across = dot(q, vec2(-d.y, d.x));
	float k = 1.0 + min(l * 0.012, 0.9);
	return r - length(vec2(across * mix(1.0, 1.35, step(along, 0.0) * 0.6), along / k));
}

vec4 water(vec2 p) {
	float t = clock;
	vec2 c = vec2(wind.x * 5.0, 33.0 + 1.5 * sin(t * 1.7));
	vec2 q = p - c;
	q.x -= q.y * wind.x * 0.25;
	float r = length(q), th = atan(q.y, q.x);
	float R = 22.0 * sqrt(power) + 2.4 * sin(th * 2.0 + t * 2.3) + 1.7 * sin(th * 3.0 - t * 3.4) + 1.0 * sin(th * 5.0 + t * 5.1);
	// one crest runs round it and breaks as it goes over the top
	float run = mod(th + t * 2.1 + 3.14159, 6.28318) - 3.14159;
	float crest = exp(-run * run * 4.0) * step(run, 0.25) + exp(-run * run * 30.0) * step(0.25, run);
	R += crest * (6.0 + 2.5 * sin(t * 3.3));
	float d = R - r;
	float flying = -99.0;
	for (int i = 0; i < 5; i++) {
		float fi = float(i);
		float T = 0.85 + 0.17 * fi;
		float n = floor(t / T + fi * 0.37), u = fract(t / T + fi * 0.37);
		float a0 = 0.7 + 1.9 * hash(vec2(n, fi + seed));
		vec2 v0 = vec2(cos(a0), sin(a0)) * vec2(46.0, 66.0) * (0.7 + 0.5 * hash(vec2(fi, n)));
		vec2 at = c + vec2(cos(a0), sin(a0)) * 20.0 + v0 * u * T - vec2(0.0, 95.0) * u * u * T * T;
		vec2 vel = v0 - vec2(0.0, 190.0) * u * T;
		flying = max(flying, drop(p, at, (2.9 - 1.6 * u) * smoothstep(0.0, 0.08, u) * step(u, 0.96), vel));
	}
	// and one gathers underneath, hangs, and falls through his fingers
	float hu = fract(t * 0.55);
	float hang = smoothstep(0.0, 0.6, hu);
	flying = max(flying, drop(p, c - vec2(0.0, 22.0 + 6.0 * hang + 260.0 * pow(max(hu - 0.62, 0.0), 2.0)), 3.0 * hang, vec2(0.0, -60.0)));
	float body = max(d, flying);
	float a = smoothstep(-0.6, 0.6, body);
	// the water inside turns over on itself
	float s = th * 1.0 + r * 0.115 - t * 2.1;
	float f = fbm(vec2(cos(s) * 1.6 + r * 0.05, sin(s) * 1.6 + t * 0.35) + 3.0);
	vec3 col = vec3(0.07, 0.20, 0.38);
	col = mix(col, vec3(0.13, 0.36, 0.60), band(0.42, f + (q.y / R) * 0.16, 0.02));
	col = mix(col, vec3(0.29, 0.58, 0.80), band(0.56, f + (q.y / R) * 0.2, 0.018));
	col = mix(col, vec3(0.62, 0.83, 0.93), band(0.68, f + (q.y / R) * 0.22, 0.015));
	float foam = crest * (1.0 - smoothstep(0.0, 9.0, d)) + 0.55 * crest * noise(p * 0.45 + t * 3.0);
	col = mix(col, vec3(0.93, 0.98, 1.0), band(0.62, foam, 0.05));
	col = mix(col, vec3(0.96, 1.0, 1.0), smoothstep(0.7, 0.0, abs(length(q - vec2(-6.0, 6.0)) - 9.5) - 0.5) * smoothstep(0.2, 0.7, dot(normalize(q - vec2(-6.0, 6.0) + 0.001), normalize(vec2(-0.7, 0.8)))));
	if (flying > d) { col = mix(vec3(0.16, 0.42, 0.66), vec3(0.75, 0.91, 0.98), band(1.4, flying, 0.4)); }
	col = mix(vec3(0.03, 0.09, 0.17), col, band(1.3, body, 0.5));
	return vec4(col, a);
}

vec4 hole(vec2 p) {
	float t = clock;
	vec2 c = vec2(0.0, 40.0);
	vec2 q = p - c;
	q.x -= wind.x * 5.0 * (1.0 - abs(q.y) / 44.0);
	float open = (0.82 + 0.18 * sin(t * 1.3) + 0.1 * sin(t * 3.7)) * sqrt(power);
	float half_h = 38.0 * (0.86 + 0.14 * power);
	float v = clamp(q.y / half_h, -1.0, 1.0);
	// its edge tears and knits, a stitch at a time
	float beat = floor(t * 7.0);
	float side = q.x > 0.0 ? 1.0 : -1.0;
	float cell = floor(q.y / 6.5 + side * 0.5), fr = fract(q.y / 6.5 + side * 0.5);
	float j0 = hash(vec2(cell + side * 31.0, floor((beat + cell * 3.0) / 4.0))), j1 = hash(vec2(cell + 1.0 + side * 31.0, floor((beat + (cell + 1.0) * 3.0) / 4.0)));
	float jag = mix(j0, j1, fr) - 0.5;
	float w = 15.0 * open * (1.0 - pow(abs(v), 1.45)) + jag * 9.0 * (1.0 - v * v);
	float d = w - abs(q.x);
	if (abs(q.y) > half_h) { d = -abs(q.y) + half_h - abs(q.x) * 2.0; }
	float th = atan(q.y, q.x), r = length(q);
	// the air cracks toward it; the cracks run inward
	float spoke = th * 11.0 / 6.28318 + 0.6 * noise(vec2(r * 0.12, floor(t * 3.0)));
	float id = floor(spoke);
	float on = step(0.5, hash(vec2(id, floor(t * 2.6 + id * 0.3))));
	float reach = 12.0 + 16.0 * hash(vec2(id, 4.0)) * power;
	float crack = (1.0 - abs(fract(spoke) - 0.5) * 2.0);
	float cl = on * step(-d, reach) * smoothstep(0.80 + 0.16 * (-d / reach), 0.97, crack) * step(0.0, -d);
	float dash = step(0.35, fract(-d * 0.11 + t * 2.4));
	float a = max(smoothstep(-0.6, 0.6, d + 3.2), cl * dash);
	vec3 deep = vec3(0.015, 0.008, 0.03);
	// a long way down inside, something turns
	float swirl = fbm(vec2(th * 1.2 + r * 0.06 - t * 1.1, r * 0.09 + t * 0.9));
	deep = mix(deep, vec3(0.16, 0.06, 0.30), band(0.62, swirl, 0.05) * smoothstep(3.0, 9.0, d));
	vec2 star = q * 0.32 + vec2(0.0, t * 1.4);
	float s = hash(floor(star));
	deep = mix(deep, vec3(0.80, 0.68, 1.0), step(0.93, s) * smoothstep(0.32, 0.05, length(fract(star) - 0.5)) * step(3.0, d));
	vec3 col = mix(vec3(0.50, 0.28, 0.78), deep, band(1.2, d, 0.5));
	col = mix(col, vec3(0.80, 0.62, 1.0), band(-1.0, d, 0.4) * (1.0 - band(0.6, d, 0.4)) * step(0.45, noise(vec2(q.y * 0.25, t * 6.0))));
	col = mix(vec3(0.07, 0.03, 0.12), col, band(-2.0, d, 0.5));
	if (d < -3.0) { col = vec3(0.56, 0.36, 0.86); }
	return vec4(col, a);
}

void fragment() {
	vec2 p = UV * box - root;
	p.y = -p.y;
	vec4 c = kind == 0 ? fire(p) : (kind == 1 ? water(p) : hole(p));
	if (c.a < 0.004) { discard; }
	COLOR = vec4(c.rgb, c.a * COLOR.a);
}

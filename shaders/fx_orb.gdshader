// A body of liquid held in the air: a skin that trembles, the room upside down in it, light gathered under it, what drips from it. kind 0 water, 1 venom (thick, clouded, bubbling).
shader_type canvas_item;
render_mode unshaded;
#include "res://shaders/fx_light.gdshaderinc"
uniform sampler2D screen_texture : hint_screen_texture, repeat_disable, filter_linear;
uniform int kind = 0;
uniform float clock = 0.0;
uniform float power = 1.0;
uniform vec2 wind = vec2(0.0);
uniform float seed = 0.0;
uniform vec2 box = vec2(150.0, 190.0);
uniform vec2 root = vec2(75.0, 165.0);
varying vec2 world;
varying flat vec4 lumps[6];     // x, y, radius, how drawn out: what heaves up out of the pool and falls back, and what is thrown off
varying flat vec4 runs[4];      // what runs between his fingers: x at the palm, x below, how far down it reaches whole, how thick
varying flat vec4 beads[4];     // and what has let go of it: x, y, radius, stretch
void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
	float t = clock * (kind == 0 ? 1.0 : 0.42), P = sqrt(power);
	for (int i = 0; i < 6; i++) {
		float fi = float(i), T = (i < 3 ? 1.15 : 0.7) + 0.17 * fi, u = fract(t / T + fi * 0.37), n = floor(t / T + fi * 0.37), h = fhash(vec2(n, fi + seed)), h2 = fhash(vec2(fi * 3.0, n + seed));
		if (kind == 1 && i < 3) {      // venom swells slowly, still one with the pool
			float up = sin(3.14159 * u);
			lumps[i] = vec4((fi - 1.0) * 9.0 + (h - 0.5) * 8.0 + wind.x * 7.0 * up, 6.0 + (3.0 + 4.0 * h2) * up * P, (9.0 + 2.0 * h2) * P, 0.80);
		} else if (i < 3) {      // it heaves: a tongue of it climbs, leans, and sinks back
			float up = sin(3.14159 * u);
			float over = (fi - 1.0) * 13.0 + (h - 0.5) * 12.0 + (u - 0.5) * 16.0 * (h2 > 0.5 ? 1.0 : -1.0);      // low, broad, running sideways and over the edge: never a column
			lumps[i] = vec4(over + wind.x * 8.0 * up, 6.0 + (4.0 + 5.0 * h2) * up * P, (6.0 + 2.5 * h2) * P * (0.75 + 0.25 * up), 0.72);
		} else {          // drops off the top of it
			vec2 v = vec2((h - 0.5) * 46.0 + wind.x * 20.0, 62.0 + 36.0 * h2) * P;
			lumps[i] = vec4(vec2((h2 - 0.5) * 20.0, 14.0) + v * u * T - vec2(0.0, 150.0) * u * u * T * T, kind == 0 ? (1.0 + 1.5 * h) * smoothstep(0.0, 0.12, u) * smoothstep(1.0, 0.92, u) : 0.0, 1.0);
		}
	}
	for (int i = 0; i < 4; i++) {
		float fi = float(i), T = (kind == 0 ? 0.9 : 2.3) + 0.23 * fi, u = fract(t * (kind == 0 ? 1.0 : 2.3) / T + fi * 0.29), n = floor(t * (kind == 0 ? 1.0 : 2.3) / T + fi * 0.29), h = fhash(vec2(fi, n + seed));
		float x = -15.0 + 10.0 * fi + (fhash(vec2(fi, seed)) - 0.5) * 5.0;
		float reach = (kind == 0 ? 16.0 : 25.0) * smoothstep(0.0, 0.55, u) * (0.6 + 0.6 * h) * (1.0 - 0.55 * smoothstep(0.55, 0.75, u));
		runs[i] = vec4(x, x * 1.04 - wind.x * 6.0, reach, (kind == 0 ? 1.9 : 1.6) * (0.75 + 0.5 * h));
		float fall = max(u - 0.55, 0.0) * T;
		beads[i] = vec4(mix(runs[i].x, runs[i].y, 1.0) - wind.x * 16.0 * fall, -4.0 - (kind == 0 ? 16.0 : 25.0) * (0.6 + 0.6 * h) - (kind == 0 ? 420.0 : 260.0) * fall * fall, (kind == 0 ? 2.1 : 2.7) * smoothstep(0.40, 0.55, u) * (1.0 - smoothstep(0.93, 1.0, u)), 1.0 + min(fall * 3.0, 0.9));
	}
}
float blob(vec2 e, float r) { float k = dot(e, e) / max(r * r, 0.01); return r < 0.3 ? 0.0 : exp(-k * 1.35); }
float height(vec2 p) {      // how far the liquid stands toward us; less than nothing where there is none
	float t = clock * (kind == 0 ? 1.0 : 0.42), P = sqrt(power);
	// it lies in the hollow of the hand and laps at its edges
	float lap = 1.8 * sin(p.x * 0.21 + t * 4.1) + 1.1 * sin(p.x * 0.37 - t * 5.7) - wind.x * p.x * 0.22;
	vec2 q = p - vec2(wind.x * 2.0, 5.0); q.y -= lap * smoothstep(-2.0, 8.0, p.y);
	vec2 pool = (kind == 0 ? vec2(17.0, 9.0) : vec2(19.0, 10.0)) * P;      // venom is one thick body of it
	float f = 1.25 * exp(-1.35 * pow(dot(q / pool, q / pool), 1.4));
	for (int i = 0; i < 6; i++) { vec2 e = p - lumps[i].xy; e.y /= lumps[i].w; f += blob(e, lumps[i].z) * 1.05; }
	for (int i = 0; i < 4; i++) {
		float d = -(p.y + 1.0);
		if (d > -4.0 && d < runs[i].z + 3.0) {
			float u = clamp(d / max(runs[i].z, 1.0), 0.0, 1.0), w = runs[i].w * mix(1.5, 0.55, u) * (1.0 + 0.25 * sin(d * 0.5 - t * 16.0));
			vec2 e = vec2(p.x - mix(runs[i].x, runs[i].y, u) - 0.8 * sin(d * 0.16 + t * 2.0 + float(i)), max(d - runs[i].z, 0.0));
			f += blob(e, w) * 1.1 * step(1.0, runs[i].z);
		}
		vec2 b = p - beads[i].xy; b.y /= beads[i].w; f += blob(b, beads[i].z);
	}
	float s = f - 0.262;      // exp(-1.35): the edge of a drop by itself
	return s <= 0.0 ? -1.0 : 13.0 * sqrt(1.0 - pow(1.0 - min(s, 1.0), 2.0)) * sqrt(P);
}
void fragment() {
	vec2 p = UV * box - root; p.y = -p.y;
	float h = height(p);
	float aa = 0.0;
	for (int i = 0; i < 4; i++) { aa += height(p + vec2(i < 2 ? -0.35 : 0.35, i % 2 == 0 ? -0.35 : 0.35)) >= 0.0 ? 0.25 : 0.0; }
	if (aa <= 0.0) { discard; }
	h = max(h, 0.0);
	float t = clock * (kind == 0 ? 1.0 : 0.4);
	vec2 q = p - vec2(0.0, 12.0); float R = 13.0;
	vec2 g = vec2(height(p + vec2(1.0, 0.0)) - height(p - vec2(1.0, 0.0)), height(p + vec2(0.0, 1.0)) - height(p - vec2(0.0, 1.0))) * 0.5;
	// currents under the skin
	float in_ = smoothstep(2.0, 9.0, h);
	vec2 cu = q * 0.043 + vec2(t * 0.30, -t * 0.42);
	float c0 = ffbm(cu + 1.6 * vec2(ffbm(cu * 1.3 + t * 0.3), ffbm(cu * 1.3 + 9.0 - t * 0.2)));
	vec2 e = vec2(0.09, 0.0);
	vec2 rip = vec2(ffbm(cu + e.xy + 1.6 * vec2(ffbm(cu * 1.3 + t * 0.3), ffbm(cu * 1.3 + 9.0 - t * 0.2))) - c0, ffbm(cu + e.yx + 1.6 * vec2(ffbm(cu * 1.3 + t * 0.3), ffbm(cu * 1.3 + 9.0 - t * 0.2))) - c0);
	g += rip * in_ * (kind == 0 ? 4.2 : 3.2);
	vec3 n = normalize(vec3(-g, 1.0));
	vec2 cpx = SCREEN_PIXEL_SIZE / vec2(max(abs(dFdx(world.x)), 1e-4), max(abs(dFdy(world.y)), 1e-4));
	float px = length(vec2(dFdx(world.x), dFdy(world.y))) / max(length(vec2(dFdx(UV.x) * box.x, dFdy(UV.y) * box.y)), 1e-5);      // canvas px in one of ours
	// a ball of water is a lens: what is behind it stands on its head, drawn small
	vec2 look = -vec2(n.x, -n.y) * (14.0 + 16.0 * h / R);
	vec3 back = textureLod(screen_texture, SCREEN_UV + look * px * cpx, 0.0).rgb;
	vec2 suv = stage_uv(world);
	vec3 up = side_of(suv, 2), rt = side_of(suv, 0), lt = side_of(suv, 1), fr = side_of(suv, 4), bk = side_of(suv, 5);
	vec3 T = thrown_on(world, vec3(n.x, -n.y, n.z), 60.0);
	vec3 soft = up * clamp(0.5 + n.y * 0.6, 0.0, 1.0) * 0.8 + (n.x > 0.0 ? rt : lt) * abs(n.x) * 0.7 + fr * n.z * 0.3 + T;
	float d = h / R;
	vec3 c;
	if (kind == 0) {
		c = back * exp(-vec3(0.50, 0.17, 0.12) * d) * 1.06;
		c = mix(c, vec3(0.50, 0.62, 0.65) * soft, 0.05 + 0.12 * smoothstep(0.5, 0.75, c0) * in_);
		// light from above is gathered at the bottom of it and dances there
		float ca = pow(1.0 - abs(ffbm(q * 0.13 + vec2(t * 0.5, t * 0.8)) * 2.0 - 1.0), 7.0);
		c += (up * 0.6 + bk * 0.4) * vec3(0.85, 1.0, 1.0) * smoothstep(14.0, 0.0, p.y) * in_ * (0.16 + 0.85 * ca) * 0.55;
	} else {
		c = back * exp(-vec3(2.2, 1.35, 4.4) * d);
		vec3 own = mix(vec3(0.20, 0.27, 0.05), vec3(0.44, 0.52, 0.14), smoothstep(0.35, 0.72, c0));
		c = mix(c, own * soft * 1.45, 0.62 + 0.26 * smoothstep(0.4, 0.7, c0));
		c += own * (bk * 0.5 + up * 0.25) * pow(1.0 - clamp(d, 0.0, 1.0), 2.0) * 0.7;      // light comes through its thin edge
		for (int i = 0; i < 6; i++) {      // bubbles climb, swell at the skin and burst
			float fi = float(i), u = fract(clock * (0.16 + 0.03 * fi) + fi * 0.37), m = floor(clock * (0.16 + 0.03 * fi) + fi * 0.37);
			vec2 b = vec2((fhash(vec2(m, fi)) - 0.5) * 2.3, mix(-0.9, 0.35, u)) * R; float r = (1.2 + 2.8 * u) * (0.6 + 0.6 * fhash(vec2(fi, m + 2.0))) * step(u, 0.96);
			float l = length(q - b) / max(r, 0.01);
			if (l < 1.0) { c = mix(c, c * 0.72, 0.5); c += soft * vec3(0.8, 0.95, 0.4) * (smoothstep(0.62, 0.95, l) * 0.42 + smoothstep(0.35, 0.0, length((q - b) / r - vec2(-0.35, 0.4))) * 0.9); }
		}
	}
	float F = 0.025 + 0.975 * pow(1.0 - clamp(n.z, 0.0, 1.0), 4.0);
	c += (soft * 0.7 + bk * 0.35) * F * 0.62;
	vec3 lean = vec3(stage_on ? tile(suv, 6.0).rg : vec2(-0.3, -0.5), 0.0);
	vec3 h1 = normalize(normalize(vec3(lean.x * 0.7 - 0.25, 0.8, 0.55)) + vec3(0.0, 0.0, 1.0));
	c += (up * 1.0 + bk * 0.4) * pow(max(dot(n, h1), 0.0), 90.0) * 1.2;      // the window in it
	c += (up * 0.5 + bk * 0.3) * pow(max(dot(n, normalize(vec3(0.42, -0.35, 0.85))), 0.0), 70.0) * 0.28;
	c *= mix(0.62, 1.0, smoothstep(0.0, 0.22, d));      // the dark line where it turns away
	COLOR = vec4(clamp(c, 0.0, 1.0), aa * COLOR.a);
}

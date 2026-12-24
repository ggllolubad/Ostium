shader_type canvas_item;
render_mode unshaded;
// The camp fire's flames: tongues that climb, sway and break off, laid in the few flat tones and the dark edge of the game's own pen (2026-12-24, scripts/camp_fire.gd).
// UV 0..1 over the sheet, its foot at y = 1. `power` 1: as it burns; .3: burnt low. `calm` 1: hardly moves (Interface effects: Subtle).
uniform float power = 1.0;
uniform float calm = 0.0;
uniform float clock = 0.0;
uniform float seed = 0.0;
uniform float front = 0.0;              // 1: only the low tongues before the logs

float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float n2(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	float a = h1(i.x + i.y * 57.0), b = h1(i.x + 1.0 + i.y * 57.0), c = h1(i.x + (i.y + 1.0) * 57.0), d = h1(i.x + 1.0 + (i.y + 1.0) * 57.0);
	return mix(mix(a, b, f.x), mix(c, d, f.x), f.y) * 2.0 - 1.0;
}
// how deep p lies inside one tongue: 1 at its heart, 0 at its edge
float tongue(vec2 p, float x0, float h, float w, float s, float t) {
	h *= (0.86 + 0.14 * n2(vec2(t * 1.9 + s * 7.0, s))) * mix(0.42, 1.0, power);
	float v = p.y / h;
	if (v < -0.12 || v > 1.35) { return -1.0; }
	float u = clamp(v, 0.0, 1.0);
	float cx = x0 * (1.0 - 0.45 * u) + w * (1.25 * u * sin(u * 4.4 + s * 3.1 - t * 5.2) + 0.55 * u * n2(vec2(p.y * 9.0 - t * 4.6, s * 3.0)));
	float r = w * 1.05 * pow(u + 0.05, 0.42) * pow(max(1.0 - u, 0.0), 0.82) * 1.75;
	r *= 1.0 + 0.24 * n2(vec2(p.y * 17.0 - t * 8.0, s + 4.0)) + 0.10 * n2(vec2(p.y * 46.0 - t * 15.0, s + 9.0));
	return (r - abs(p.x - cx)) / max(w, 0.001) - 0.06 - smoothstep(0.90, 1.12, v);
}
// a lick torn off a tongue: it rises, thins and is gone
float lick(vec2 p, float s, float t) {
	float c = fract(t * (0.62 + 0.25 * h1(s)) + h1(s + 3.0));
	float n = floor(t * (0.62 + 0.25 * h1(s)) + h1(s + 3.0));
	vec2 o = vec2((h1(n + s) - 0.5) * 0.24, 0.34 + 0.34 * c) * vec2(1.0, mix(0.5, 1.0, power));
	vec2 q = p - o - vec2(0.02 * sin(p.y * 30.0 - t * 9.0), 0.0);
	float l = 0.030 * (1.0 - c), w = 0.0095 * (1.0 - c) * smoothstep(0.0, 0.12, c);
	return (w * sqrt(max(1.0 - q.y * q.y / max(l * l, 1e-5), 0.0)) - abs(q.x)) / 0.03 - 0.03;
}
void fragment() {
	vec2 p = vec2((UV.x - 0.5) * 0.92, 1.0 - UV.y) * 0.80;     // metres, nearly: the tallest tongue is .5
	float t = clock * mix(1.0, 0.22, calm) + seed;
	float d = -1.0;
	if (front < 0.5) {
		d = max(d, tongue(p, 0.01, 0.52, 0.056, 1.0, t));
		d = max(d, tongue(p, -0.105, 0.38, 0.050, 2.4, t));
		d = max(d, tongue(p, 0.115, 0.43, 0.050, 4.1, t));
		d = max(d, tongue(p, 0.055, 0.30, 0.044, 5.5, t));
		d = max(d, tongue(p, -0.050, 0.29, 0.044, 7.2, t));
		d = max(d, tongue(p, -0.175, 0.20, 0.036, 9.1, t));
		d = max(d, tongue(p, 0.185, 0.21, 0.036, 0.3, t));
		if (calm < 0.5) { d = max(d, max(lick(p, 1.0, t), lick(p, 2.0, t))); }
	} else {
		d = max(d, tongue(p, -0.075, 0.155, 0.034, 3.3, t));
		d = max(d, tongue(p, 0.030, 0.20, 0.036, 6.1, t));
		d = max(d, tongue(p, 0.125, 0.135, 0.030, 8.7, t));
	}
	float aa = max(fwidth(d), 0.02) * 1.2;
	// heat: from the edge inward, and less of it the higher up
	float up = p.y / mix(0.26, 0.56, power);
	float heat = d * 0.62 + 0.10 * n2(vec2(p.x * 26.0, p.y * 11.0 - t * 5.0)) - 0.34 * up + 0.16;
	heat += 0.022 * n2(p * 120.0);                                            // the tones meet in a ragged edge, as if hatched
	vec3 c = vec3(0.66, 0.15, 0.035);
	float a2 = max(fwidth(heat), 0.015) * 1.4;
	c = mix(c, vec3(0.88, 0.33, 0.07), smoothstep(-a2, a2, heat + 0.02));
	c = mix(c, vec3(0.98, 0.56, 0.16), smoothstep(-a2, a2, heat - 0.20));
	c = mix(c, vec3(1.0, 0.82, 0.40), smoothstep(-a2, a2, heat - 0.40));
	c = mix(c, vec3(1.0, 0.95, 0.74), smoothstep(-a2, a2, heat - 0.62));
	c = mix(vec3(0.20, 0.035, 0.012), c, smoothstep(0.05, 0.05 + aa + 0.04, d + 0.03 * n2(p * 90.0)));     // the pen's edge
	float a = smoothstep(-aa * 0.5, aa * 0.5, d);
	a *= smoothstep(-0.005, 0.03, p.y);
	COLOR = vec4(c, a * mix(0.97, 0.82, clamp(up - 0.55, 0.0, 1.0))) * COLOR.a;
}

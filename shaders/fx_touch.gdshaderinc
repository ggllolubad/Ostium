// What an element does to whoever it touches (2026-12-30): burnt cloth that glows at its edges, rime, wet, a charge crawling over them, venom running down, colour drained away.
uniform int touch_kind = 0;        // 0 none, 1 fire, 2 frost, 3 lightning, 4 water, 5 toxin, 6 void
uniform vec2 touch_at = vec2(0.0); // canvas px
uniform float touch_r = 0.0;       // how far it has spread
uniform float touch_k = 0.0;       // how much of it there is
uniform float touch_t = 0.0;
float th_(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float tn_(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(th_(i), th_(i + vec2(1.0, 0.0)), f.x), mix(th_(i + vec2(0.0, 1.0)), th_(i + vec2(1.0, 1.0)), f.x), f.y); }
float tf_(vec2 p) { return tn_(p) * 0.55 + tn_(p * 2.1 + 5.0) * 0.3 + tn_(p * 4.3 + 9.0) * 0.15; }
vec3 touched(vec3 o, vec2 w, float open, vec3 light) {      // open: how near the figure's edge; light: what falls on it from above
	if (touch_kind == 0 || touch_k <= 0.0) { return o; }
	vec2 q = w - touch_at; float d = length(q * vec2(1.0, touch_kind == 4 || touch_kind == 5 ? 0.55 : 0.8));
	float n = tf_(w * 0.045), f = tf_(w * 0.16 + 7.0);
	float in_ = smoothstep(touch_r * 1.05, touch_r * 0.45, d + (n - 0.5) * touch_r * 0.9) * touch_k;
	float l = dot(o, vec3(0.30, 0.55, 0.15));
	if (touch_kind == 1) {
		float burnt = smoothstep(0.34, 0.62, in_ * 0.9 + f * 0.35);
		float rim_ = burnt * (1.0 - burnt) * 4.0;
		o = mix(o, vec3(pow(l, 1.25) * 0.62) * vec3(1.0, 0.94, 0.90), burnt * 0.86);      // charred, but every line of them still there
		float heat = exp(-max(touch_t - 0.25, 0.0) * 2.6);      // embers die in about a second; the soot stays
		float breath = 0.6 + 0.4 * sin(touch_t * 9.0 + n * 20.0);
		o += vec3(1.0, 0.34, 0.06) * rim_ * touch_k * breath * 0.85 * heat + vec3(1.0, 0.22, 0.03) * burnt * pow(max(f * 1.6 - 0.45, 0.0), 2.0) * touch_k * breath * 1.6 * heat;
	} else if (touch_kind == 2) {
		float fern = 1.0 - abs(tf_(w * 0.075 + 3.0 * n) * 2.0 - 1.0);
		float ice = smoothstep(0.28, 0.80, in_ * 1.05 + pow(fern, 5.0) * 0.55 * in_ + open * 0.5 * touch_k);
		vec3 rime = (vec3(l) * 1.35 + 0.10 + 0.22 * pow(fern, 4.0)) * vec3(0.84, 0.97, 1.08) * (0.45 + light * 0.65);      // the figure is still to be seen through it
		o = mix(o, rime, ice * 0.80); o += light * step(0.985, th_(floor(w * 0.7))) * ice * 0.5;
	} else if (touch_kind == 3) {
		float jump = floor(touch_t * 22.0);
		float v = abs(tf_(w * 0.028 + vec2(jump * 3.7, jump * 1.3)) - 0.5) + abs(tn_(w * 0.11 + jump) - 0.5) * 0.05;
		float vein = smoothstep(0.020, 0.0, v) * in_, halo = smoothstep(0.10, 0.0, v) * in_;
		o += vec3(0.50, 0.46, 1.0) * halo * 0.40 + vec3(0.95, 0.94, 1.0) * vein * 0.95 + o * vec3(0.8, 0.8, 1.2) * in_ * 0.5 * step(0.5, th_(vec2(jump, 2.0)));
	} else if (touch_kind == 4) {
		float wet = smoothstep(0.15, 0.6, in_ + 0.2 * (n - 0.5));
		o = mix(o, mix(vec3(l), o, 1.25) * 0.72, wet);
		float run = tf_(vec2(w.x * 0.21, w.y * 0.030 - touch_t * 1.6)), g = smoothstep(0.60, 0.72, run);
		o += light * (g * 0.10 + smoothstep(0.70, 0.78, run) * 0.20 + open * 0.24) * wet;
	} else if (touch_kind == 5) {
		float run = tf_(vec2(w.x * 0.15, w.y * 0.022 - touch_t * 0.7)), s = smoothstep(0.50, 0.66, in_ * 0.30 + run * 0.62) * smoothstep(0.02, 0.45, in_);
		vec3 slime = o * vec3(0.52, 0.66, 0.16) + vec3(0.13, 0.17, 0.03) * (0.3 + light * 0.8) + light * smoothstep(0.60, 0.72, run) * vec3(0.16, 0.20, 0.07);
		o = mix(o, slime, s * 0.88);
	} else {
		float k = clamp(in_ * 1.3, 0.0, 1.0);
		o = mix(o, vec3(l) * vec3(0.44, 0.38, 0.56), k * 0.9);
		o += vec3(0.42, 0.24, 0.72) * open * k * 0.35;
	}
	return o;
}

// What an element does to whoever it touches (2026-12-30): burnt cloth that glows at its edges, rime, wet, a charge crawling over them, venom running down, colour drained away.
uniform int touch_kind = 0;        // 0 none, 1 fire, 2 frost, 3 lightning, 4 water, 5 toxin, 6 void
uniform vec2 touch_at = vec2(0.0); // canvas px
uniform float touch_r = 0.0;       // how far it has spread
uniform float touch_k = 0.0;       // how much of it there is
uniform float touch_t = 0.0;
uniform float touch_seed = 0.0;    // no two of a kind alike
uniform int touch_kind2 = 0;       // what was on them before, while it goes (one is not wiped off by the next in one picture)
uniform vec2 touch_at2 = vec2(0.0);
uniform float touch_r2 = 0.0;
uniform float touch_k2 = 0.0;
uniform float touch_t2 = 0.0;
float th_(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float tn_(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(th_(i), th_(i + vec2(1.0, 0.0)), f.x), mix(th_(i + vec2(0.0, 1.0)), th_(i + vec2(1.0, 1.0)), f.x), f.y); }
float tf_(vec2 p) { return tn_(p) * 0.55 + tn_(p * 2.1 + 5.0) * 0.3 + tn_(p * 4.3 + 9.0) * 0.15; }
// Where a thread of wet runs: not by the ruler: it wanders, follows what is dark (a fold), joins another, ends. 0 to 1.
float run_(vec2 w, float l, float fall, float wide) {
	vec2 q = vec2(w.x + 13.0 * (tn_(vec2(w.x * 0.02, w.y * 0.034)) - 0.5) + 7.0 * (tn_(w * 0.09 + 4.0) - 0.5) + 9.0 * (l - 0.4), w.y);
	float a = tn_(vec2(q.x * wide, q.y * 0.018 - fall)), b = tn_(vec2(q.x * wide * 2.1 + 31.0, q.y * 0.030 - fall * 1.6));
	return a * 0.68 + b * 0.32;
}
vec3 touched_(vec3 o, vec2 w, float open, vec3 light, int kind_, vec2 at_0, float r_0, float k_0, float t_0) {      // open: how near the figure's edge; light: what falls on it from above
	if (kind_ == 0 || k_0 <= 0.0) { return o; }
	vec2 q = w - at_0; float d = length(q * vec2(1.0, kind_ == 4 || kind_ == 5 ? 0.55 : 0.8));
	float n = tf_(w * 0.045), f = tf_(w * 0.16 + 7.0);
	float in_ = smoothstep(r_0 * 1.05, r_0 * 0.45, d + (n - 0.5) * r_0 * 0.9) * k_0;
	float l = dot(o, vec3(0.30, 0.55, 0.15));
	if (kind_ == 1) {
		float burnt = smoothstep(0.34, 0.62, in_ * 0.9 + f * 0.35);
		float rim_ = burnt * (1.0 - burnt) * 4.0;
		o = mix(o, vec3(pow(l, 1.25) * 0.62) * vec3(1.0, 0.94, 0.90), burnt * 0.86);      // charred, but every line of them still there
		float heat = exp(-max(t_0 - 0.25, 0.0) * 2.6);      // embers die in about a second; the soot stays
		float breath = 0.6 + 0.4 * sin(t_0 * 9.0 + n * 20.0);
		o += vec3(1.0, 0.34, 0.06) * rim_ * k_0 * breath * 0.85 * heat + vec3(1.0, 0.22, 0.03) * burnt * pow(max(f * 1.6 - 0.45, 0.0), 2.0) * k_0 * breath * 1.6 * heat;
	} else if (kind_ == 2) {
		float fern = 1.0 - abs(tf_(w * 0.075 + 3.0 * n) * 2.0 - 1.0);
		float ice = smoothstep(0.28, 0.80, in_ * 1.05 + pow(fern, 5.0) * 0.55 * in_ + open * 0.5 * k_0);
		vec3 rime = (vec3(l) * 1.35 + 0.10 + 0.22 * pow(fern, 4.0)) * vec3(0.84, 0.97, 1.08) * (0.45 + light * 0.65);      // the figure is still to be seen through it
		o = mix(o, rime, ice * 0.80); o += light * smoothstep(0.80, 0.93, tn_(w * 0.55 + 20.0)) * ice * 0.28;
	} else if (kind_ == 3) {
		float jump = floor(t_0 * 22.0) + floor(touch_seed);
		float v = abs(tn_(w * 0.021 + vec2(jump * 3.7, jump * 1.3)) * 0.74 + tn_(w * 0.047 + jump) * 0.26 - 0.5) * 1.15 + abs(tn_(w * 0.13 + jump) - 0.5) * 0.06;      // (long ones: the finer the noise, the more small rings)
		float cut = smoothstep(0.46, 0.60, tn_(w * 0.040 + jump * 2.1));      // torn off here and there: run to the end, each line closed into a ring
		float on_ = k_0 * smoothstep(0.62, 0.40, t_0), vein = smoothstep(0.020, 0.0, v) * in_ * cut * on_, halo = smoothstep(0.10, 0.0, v) * in_ * (0.35 + 0.65 * cut) * on_;
		float b_ = abs(tf_(w * vec2(0.034, 0.024) + 4.0) - 0.5) + abs(tn_(w * 0.15) - 0.5) * 0.05, seared = smoothstep(0.030, 0.006, b_) * smoothstep(0.38, 0.55, tn_(w * 0.05 + 9.0)) * smoothstep(0.1, 0.5, in_) * smoothstep(0.10, 0.5, t_0);      // and where it ran it has burnt a branching line
		o *= 1.0 - 0.72 * seared; o += vec3(0.55, 0.20, 0.10) * seared * exp(-max(t_0 - 0.45, 0.0) * 1.7) * 0.60;
		o += vec3(0.50, 0.46, 1.0) * halo * 0.40 + vec3(0.95, 0.94, 1.0) * vein * 0.95 + o * vec3(0.8, 0.8, 1.2) * in_ * on_ * 0.5 * step(0.5, th_(vec2(jump, 2.0)));
	} else if (kind_ == 4) {
		float wet = smoothstep(0.15, 0.6, in_ + 0.2 * (n - 0.5));
		o = mix(o, mix(vec3(l), o, 1.25) * 0.60, wet);
		float run = run_(w, l, t_0 * 1.1, 0.13), g = smoothstep(0.60, 0.72, run);
		o += light * (g * 0.05 + smoothstep(0.70, 0.80, run) * 0.11 + open * 0.24) * wet;
	} else if (kind_ == 5) {
		float run = run_(w, l, t_0 * 0.45, 0.085), s = smoothstep(0.57, 0.64, in_ * 0.24 + run * 0.66) * smoothstep(0.02, 0.45, in_);
		float lip = smoothstep(0.545, 0.575, in_ * 0.24 + run * 0.66) * (1.0 - s) * smoothstep(0.02, 0.45, in_);
		float run2 = run_(w + vec2(1.6, 2.4), l, t_0 * 0.45, 0.085), bev = clamp((run - run2) * 9.0, -1.0, 1.0), curd = tn_(w * vec2(0.11, 0.05) - vec2(0.0, t_0 * 1.2));      // it stands up from them: lit on the side toward the light, dark under its lower lip
		vec3 slime = mix(o * vec3(0.30, 0.38, 0.10), vec3(0.155, 0.215, 0.030) * (0.35 + light * 0.85), 0.72) * (0.78 + 0.45 * curd) * (1.0 - 0.55 * max(-bev, 0.0)) + light * vec3(0.52, 0.62, 0.26) * smoothstep(0.25, 0.75, bev) * 0.55;
		float vein5 = smoothstep(0.030, 0.006, abs(tf_(w * 0.040 + 70.0) - 0.5)) * smoothstep(0.2, 0.7, in_) * smoothstep(0.15, 0.7, t_0) * (1.0 - s); o = mix(o, o * vec3(0.38, 0.52, 0.16) + vec3(0.02, 0.05, 0.0) * light, vein5 * 0.8);      // and what has got in goes along the veins
		o = mix(o * (1.0 - 0.45 * lip), slime, s * 0.90);      // (an edge to it: it lies on them)
	} else if (kind_ == 7) {      // light taken in: warm, from where it came, brightest where it is just arriving; the lines of them stay
		float front = smoothstep(r_0 * 0.35, r_0 * 0.85, d + (n - 0.5) * 40.0) * in_ * 1.6;
		float near = exp(-d * d / (r_0 * r_0 * 0.20));      // falls off from where it came in: the far side keeps its own colours (lit all over alike, he was cast in brass)
		o = mix(o, o * vec3(1.34, 1.20, 0.98) + vec3(0.07, 0.05, 0.02) * (0.3 + l), clamp(in_ * (0.16 + 0.84 * near), 0.0, 1.0));
		o += vec3(1.0, 0.82, 0.52) * (open * (0.10 + 0.34 * near) + front * 0.07) * in_ * (0.7 + 0.3 * f);
	} else if (kind_ == 8) {      // a light that runs once over steel and leather as they brace
		float s = dot(q, normalize(vec2(0.82, 0.42))) + (n - 0.5) * 14.0, at_ = mix(-170.0, 170.0, smoothstep(0.0, 0.42, t_0)), b = (s - at_) / 20.0;
		o += (o * 0.85 + light * 0.05) * exp(-b * b) * k_0 * smoothstep(0.30, 0.55, n + 0.25);      // (brighter, and the drawing was bleached out of a whole door)
	} else if (kind_ == 9) {      // blight: what is alive in them goes. Grey and brown in spreading patches with a dark border, cracked inside, and a bloom of mould on it; not green all over
		float eat = in_ * 1.05 + (f - 0.5) * 0.9 - 0.36 + 0.16 * min(t_0, 1.4), dead = smoothstep(0.02, 0.16, eat), lip = smoothstep(-0.05, 0.03, eat) * (1.0 - smoothstep(0.05, 0.17, eat));
		float crack = smoothstep(0.050, 0.008, abs(tf_(w * 0.060 + 21.0) - 0.5) + abs(tn_(w * 0.21) - 0.5) * 0.06) * smoothstep(0.10, 0.30, eat) * smoothstep(0.34, 0.56, tn_(w * 0.018 + 60.0)), mould = smoothstep(0.56, 0.70, tf_(w * 0.085 + 40.0)) * smoothstep(0.12, 0.34, eat);
		vec3 husk = (vec3(l) * 0.95 + 0.055 * (0.4 + light)) * vec3(0.86, 0.81, 0.69) * (0.74 + 0.40 * n);      // ashen, like old paper
		o = mix(o, husk, dead * 0.90 * k_0);
		o = mix(o, (vec3(0.34, 0.37, 0.20) * (0.35 + light * 0.8) + o * 0.35) * (0.7 + 0.6 * tn_(w * 0.6)), mould * 0.34 * k_0);
		o *= 1.0 - (0.66 * lip + 0.78 * crack) * k_0;
	} else if (kind_ == 10) {      // foul ice: rime gone yellow-green and grey, with rot creeping in dark veins under it, weeping
		float ice = smoothstep(0.26, 0.74, in_ * 1.05 + 0.35 * (n - 0.5) + open * 0.4 * k_0), v = abs(tf_(w * 0.040 + 11.0) - 0.5) + abs(tn_(w * 0.17) - 0.5) * 0.06, vein = smoothstep(0.045, 0.010, v) * smoothstep(0.15, 0.9, t_0);
		float patch_ = smoothstep(0.38, 0.66, tf_(w * 0.030 + 5.0));
		vec3 rime = (vec3(l) * 1.25 + 0.13 + 0.10 * pow(1.0 - abs(tf_(w * 0.075) * 2.0 - 1.0), 4.0)) * mix(vec3(0.86, 0.95, 0.92), vec3(0.80, 0.82, 0.48), patch_) * (0.50 + light * 0.7);
		o = mix(o, mix(rime, o * vec3(0.80, 0.84, 0.52) + 0.03 * light, 0.55 * patch_), ice * 0.88); o = mix(o, vec3(0.055, 0.060, 0.022) + o * 0.25, vein * ice * 0.85);
		float run = run_(w, l, t_0 * 0.5, 0.11); o = mix(o, o * vec3(0.52, 0.58, 0.28) + light * 0.03, smoothstep(0.62, 0.72, run) * ice * smoothstep(0.5, 1.4, t_0) * 0.85);
	} else if (kind_ == 11) {      // scalded: red and wet where the steam got in, the iron sweating
		float raw = smoothstep(0.30, 0.66, in_ * 0.8 + (f - 0.5) * 0.8 + 0.1); float bead = smoothstep(0.74, 0.86, tn_(w * 0.34 + vec2(0.0, -floor(t_0 * 5.0) * 0.3)));
		o = mix(o, mix(vec3(l), o, 1.15) * vec3(1.10, 0.74, 0.66) * 0.86, raw * 0.58 * k_0); o += light * (open * 0.20 + bead * 0.16 + 0.05 * smoothstep(0.6, 0.75, run_(w, l, t_0 * 0.9, 0.13))) * in_;
	} else {
		float hole_ = f * 0.6 + n * 0.4, wane = smoothstep(0.5, 2.4, t_0) * 0.75, in6 = min(in_, 0.36 + 0.10 * open);
		float k = smoothstep(0.02, 0.14, in6 * 1.35 - hole_ - wane + 0.12), lip6 = smoothstep(-0.03, 0.05, in6 * 1.35 - hole_ - wane + 0.12) * (1.0 - smoothstep(0.06, 0.20, in6 * 1.35 - hole_ - wane + 0.12));      // (one even film over him was a colour filter: it has eaten him in patches, and lets go of them one by one)
		float grey = k;      // what it took does not come back at once: ashen patches, last of all where it opened
		o = mix(o, vec3(l) * mix(vec3(0.44, 0.38, 0.56), vec3(0.62, 0.59, 0.70), smoothstep(0.6, 1.4, t_0)), k * 0.9);
		o = mix(o, vec3(0.050, 0.026, 0.085) + o * 0.25, lip6 * k_0 * 0.85); o += vec3(0.46, 0.27, 0.80) * lip6 * k_0 * 0.16 * (0.5 + 0.5 * sin(t_0 * 11.0 + n * 20.0));
		o += vec3(0.42, 0.24, 0.72) * open * k * 0.35 * smoothstep(1.4, 0.7, t_0);
	}
	return o;
}
vec3 touched(vec3 o, vec2 w, float open, vec3 light) {
	return touched_(touched_(o, w, open, light, touch_kind2, touch_at2, touch_r2, touch_k2, touch_t2), w, open, light, touch_kind, touch_at, touch_r, touch_k, touch_t);
}

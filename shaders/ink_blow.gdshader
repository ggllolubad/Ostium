// The painted marks a blow leaves (2026-12-30, scripts/blow_fx.gd): every one is brushed ink, never a flat shape or a plain ring.
// kind 0 a cut, drawn along x and closing behind itself; 1 a wet spatter flung out of a wound, or out of a hand (blood, water, embers);
// 2 a wave of dust and grit running out over the floor; 3 a drawn circle of course signs; 4 a standing ward, hatched light rising from the floor;
// 5 one brushed ring; 6 stone cracking under a weight. shaders/air_shock.gdshader is the air itself, bent by the heaviest blows.
shader_type canvas_item;
uniform int kind = 0;
uniform float t = 0.0;            // 0 to 1, the mark's life
uniform vec4 core : source_color = vec4(1.0, 0.97, 0.9, 1.0);
uniform vec4 body : source_color = vec4(0.8, 0.3, 0.2, 1.0);
uniform vec4 ink : source_color = vec4(0.09, 0.05, 0.04, 1.0);
uniform float seed = 0.0;
uniform float bend = 0.3;
uniform float way = 0.0;          // a burst thrown one way (1: all of it along x) instead of all round

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1 + 7.0) * 0.3 + noise(p * 4.3 + 3.0) * 0.15; }

void fragment() {
	vec2 p = UV * 2.0 - 1.0;
	vec4 c = vec4(0.0);
	if (kind == 0) {
		float head = mix(-1.15, 1.2, smoothstep(0.0, 0.2, t));
		float tail = mix(-1.2, 1.15, smoothstep(0.22, 1.0, t));
		float x = p.x;
		float y = p.y + bend * (1.0 - x * x) - bend * 0.5;
		float taper = pow(max(0.0, 1.0 - x * x), 0.8);
		float bristle = fbm(vec2(x * 3.0 + seed, y * 26.0));
		float w = taper * (0.27 * (1.0 - t * 0.75)) * (0.45 + 0.95 * fbm(vec2(x * 9.0 + seed, 2.0)));
		float d = abs(y) / max(w, 0.0005);
		float along = smoothstep(tail - 0.1, tail + 0.25, x + bristle * 0.2) * (1.0 - smoothstep(head - 0.08, head, x));
		float a = (1.0 - smoothstep(0.72, 1.0, d + (bristle - 0.5) * 0.5)) * along * smoothstep(0.2, 0.42, bristle + 0.5 * (1.0 - t) * (1.0 - t));
		vec3 col = mix(core.rgb, body.rgb, smoothstep(0.04, 0.3, d + bristle * 0.3));
		col = mix(col, ink.rgb, smoothstep(0.62, 0.82, d + bristle * 0.18));
		c = vec4(col, a * step(0.0005, w));
	} else if (kind == 1) {
		// liquid thrown out: a wet heart, tongues that break into drops, drops that run ahead; nothing straight, nothing even
		float r = length(p);
		float ang = atan(p.y, p.x);
		float cone = mix(1.0, 0.1 + 1.0 * pow(max(0.0, cos(ang * 0.5)), 10.0), way);
		float out_ = 1.0 - pow(1.0 - clamp(t * 2.2, 0.0, 1.0), 3.0);
		vec2 q = vec2(ang * 3.2 + seed, r * 2.6 - out_ * 1.5) + 0.5 * vec2(fbm(p * 5.0 + seed), fbm(p * 5.0 - seed));
		float lobes = fbm(vec2(ang * 2.6 + seed * 1.7, seed)) ;
		float R = out_ * (0.22 + 0.95 * lobes * lobes) * cone;
		float tongue = R - r + (fbm(q * vec2(2.2, 0.9)) - 0.5) * 0.34 * out_ * cone;
		float drops = fbm(vec2(ang * 9.0 + seed, r * 9.0 - out_ * 7.0));
		drops = smoothstep(0.64, 0.7, drops) * smoothstep(1.0, 0.55, r) * step(r, out_ * 1.05) * smoothstep(0.12, 0.5, cone * (0.35 + lobes));
		float dry = smoothstep(0.3, 1.0, t);
		float a = max(smoothstep(0.0, 0.035, tongue - dry * 0.3 * fbm(p * 8.0 + seed) * 2.0), drops * (1.0 - dry));
		float deep = clamp(tongue * 5.0, 0.0, 1.0);
		float wet = smoothstep(0.56, 0.75, fbm(p * vec2(7.0, 12.0) + seed * 2.0));
		vec3 col = mix(ink.rgb, body.rgb, smoothstep(0.02, 0.3, deep) * 0.85 + 0.15 * drops);
		col = mix(col, core.rgb, wet * deep * 0.38);
		c = vec4(col, a * (1.0 - smoothstep(0.65, 1.0, t)));
	} else if (kind == 2) {
		float r = length(p);
		float ang = atan(p.y, p.x);
		float grow = 1.0 - pow(1.0 - t, 2.6);
		float lump = fbm(vec2(ang * 5.0 + seed, r * 5.0 - t * 3.0));
		float R = grow * (0.72 + 0.26 * lump);
		float band = mix(0.34, 0.12, t);
		float d = (R - r) / band;
		float a = smoothstep(0.0, 0.18, d) * (1.0 - smoothstep(0.35, 1.0, d));
		a *= smoothstep(0.22, 0.62, fbm(p * 7.0 + vec2(seed, -t * 2.0)) + 0.25 * (1.0 - t));
		vec3 col = mix(core.rgb, body.rgb, smoothstep(0.1, 0.8, d + lump * 0.4));
		c = vec4(mix(ink.rgb, col, 0.35 + 0.65 * smoothstep(0.02, 0.22, d)), a * (1.0 - t * t));
	} else if (kind == 3) {
		// drawn by a hand in a hurry: the pen presses and lifts, the circle does not quite close, the six courses stand in it as two triangles
		vec2 q = p + 0.018 * (vec2(fbm(p * 6.0 + seed), fbm(p * 6.0 + seed + 11.0)) - 0.5);
		float r = length(q);
		float ang = atan(q.y, q.x);
		float open = smoothstep(0.0, 0.3, t);
		float shut = smoothstep(0.66, 1.0, t);
		float press = 0.35 + 1.1 * fbm(vec2(ang * 2.2 + seed, 4.0));
		float hair = fbm(vec2(ang * 16.0, r * 60.0 + seed));
		float drawn = step(fract((ang + 1.0 + seed) / 6.28318), open * 1.02);
		float drawn2 = step(fract(-(ang + seed * 2.0) / 6.28318), open * 0.97);
		float L = (1.0 - smoothstep(0.35, 1.0, abs(r - 0.9) / (0.03 * press))) * drawn;
		L = max(L, (1.0 - smoothstep(0.35, 1.0, abs(r - 0.955) / (0.012 * press))) * drawn2 * 0.8);
		L = max(L, (1.0 - smoothstep(0.35, 1.0, abs(r - 0.665) / (0.02 * press))) * drawn2);
		for (int i = 0; i < 2; i++) {
			float a4 = ang + (i == 0 ? t * 0.9 : -t * 0.9 + 1.0472);
			float side = r * cos(mod(a4, 2.0944) - 1.0472);
			L = max(L, (1.0 - smoothstep(0.35, 1.0, abs(side - 0.325) / (0.016 * press))) * step(r, 0.665) * smoothstep(0.15, 0.5, open));
		}
		float a2 = ang - t * 1.5;
		float n = 18.0;
		float cell = floor((a2 + 3.14159) / 6.28318 * n);
		vec2 g = vec2(fract((a2 + 3.14159) / 6.28318 * n) - 0.5, (r - 0.785) / 0.2) * vec2(0.27, 0.2) * 9.0;
		float h1 = hash(vec2(cell, seed)), h2 = hash(vec2(cell, seed + 4.0)), h3 = hash(vec2(cell, seed + 8.0));
		float glyph = 0.0;    // a sign: an upright, a slant, and a hook or a dot
		glyph = max(glyph, (1.0 - smoothstep(0.06, 0.14, abs(g.x - (h1 - 0.5) * 0.7))) * step(abs(g.y), 0.62));
		glyph = max(glyph, (1.0 - smoothstep(0.06, 0.14, abs(g.y * 0.8 - (h2 - 0.5) + g.x * (h3 > 0.5 ? 1.1 : -1.1)))) * step(abs(g.x), 0.5) * step(abs(g.y), 0.62));
		if (h3 > 0.6) { glyph = max(glyph, 1.0 - smoothstep(0.05, 0.13, abs(length(g - vec2((h2 - 0.5) * 0.5, -0.28)) - 0.2))); }
		glyph *= step(0.22, h1) * smoothstep(0.2, 0.7, open);
		L = max(L, glyph);
		L *= smoothstep(shut * 1.1 - 0.05, shut * 1.1 + 0.3, hair + 0.3) * (0.6 + 0.6 * hair);
		float haze = (1.0 - smoothstep(0.3, 1.0, r)) * (0.1 + 0.16 * fbm(p * 3.0 + vec2(seed, -t * 2.0))) * open * (1.0 - shut);
		c = vec4(mix(body.rgb, core.rgb, clamp(L * hair * 1.5, 0.0, 1.0)), clamp(L * 0.95 + haze, 0.0, 1.0) * (1.0 - smoothstep(0.9, 1.0, t)));
	} else if (kind == 5) {
		float r = length(p);
		float ang = atan(p.y, p.x);
		float drawn = smoothstep(0.0, 0.05, smoothstep(0.0, 0.35, t) * 1.06 - fract((ang + seed) / 6.28318));
		float wob = (fbm(p * 2.3 + seed) - 0.5) * 0.2 + (fbm(p * 9.0 + seed) - 0.5) * 0.05;
		float w = 0.02 + 0.11 * pow(fbm(p * 2.0 + seed * 1.3), 1.6);
		float d = abs(r - 0.82 - wob) / w;
		float hair = fbm(vec2(ang * 7.0, (r - wob) * 60.0 + seed));
		float gap = smoothstep(0.34, 0.5, fbm(p * 3.1 + seed * 2.0) + 0.22 * (1.0 - t));     // the brush skips
		float a = (1.0 - smoothstep(0.6, 1.0, d + (hair - 0.5) * 0.9)) * drawn * gap * smoothstep(t * 0.75, t * 0.75 + 0.3, hair + 0.3);
		c = vec4(mix(mix(core.rgb, body.rgb, smoothstep(0.0, 0.6, d + hair * 0.4)), ink.rgb, smoothstep(0.62, 0.95, d) * 0.8), a * (1.0 - t * t));
	} else if (kind == 6) {
		// cracks: the thin places between lumps of noise, spreading from the middle and closing with dust
		float r = length(p);
		vec2 q = p * 3.2 + seed + 0.55 * vec2(fbm(p * 4.0 + seed), fbm(p * 4.0 + seed + 9.0));
		float vein = abs(fbm(q) - 0.48) + 0.6 * abs(noise(q * 0.7 + 3.0) - 0.5) * r;
		float grow = 1.0 - pow(1.0 - clamp(t * 5.0, 0.0, 1.0), 2.0);
		float w = 0.075 * (1.05 - r) * grow;
		float a = (1.0 - smoothstep(w * 0.4, w, vein)) * smoothstep(grow, grow - 0.25, r) * (1.0 - smoothstep(0.55, 1.0, t));
		float lit = 1.0 - smoothstep(w, w * 2.4, abs(vein - w * 1.6));
		c = vec4(mix(ink.rgb, core.rgb, lit * 0.25 * step(w, vein)), max(a, lit * 0.35 * a));
	} else {
		// light standing up from the floor in pen strokes, thick at the foot and gone at head height
		float up = 1.0 - UV.y;
		float rise = 1.0 - pow(1.0 - clamp(t * 3.6, 0.0, 1.0), 3.0);
		float away = smoothstep(0.5, 1.0, t);
		float side = 1.0 - smoothstep(0.35, 1.0, abs(p.x));
		float x = p.x + 0.05 * (fbm(vec2(p.x * 3.0, up * 2.0 + seed)) - 0.5) + p.x * up * -0.12;
		float broad = noise(vec2(x * 9.0 + seed, up * 0.7 - t));
		float fine = noise(vec2(x * 58.0 + seed * 3.0, up * 1.6)) * 0.6 + noise(vec2(x * 130.0 + seed, up * 3.5)) * 0.4;
		float tall = (0.25 + 0.95 * broad) * rise * (0.5 + 0.5 * side);
		float stroke = smoothstep(0.5, 0.68, fine + 0.22 * (1.0 - up / max(tall, 0.01)) - 0.1);
		stroke *= 1.0 - smoothstep(tall * 0.25, tall, up);
		stroke *= smoothstep(0.25, 0.6, fbm(vec2(x * 11.0, up * 6.0 - t * 5.0)) + 0.2);
		float glow = exp(-up * 3.4) * side * 0.5 * rise;
		float sweep_ = exp(-pow((up - t * 1.5) * 7.0, 2.0)) * 0.5;
		float a = (stroke * side * (0.75 + sweep_) + glow) * (1.0 - away);
		a *= smoothstep(0.0, 0.05, UV.x) * smoothstep(1.0, 0.95, UV.x);
		vec3 col = mix(body.rgb, core.rgb, clamp(stroke * 0.7 + sweep_ + (1.0 - up) * 0.25, 0.0, 1.0));
		c = vec4(mix(ink.rgb, col, smoothstep(0.0, 0.5, a)), clamp(a * 0.72, 0.0, 0.7));
	}
	COLOR = vec4(c.rgb, c.a * COLOR.a);
}

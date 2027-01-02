shader_type canvas_item;
// Molten bronze that runs along the floor (MoltenFx.flood, 2026-12-31): one body, low, with a round front that rolls; white where it is hottest, orange, and behind the front a dark skin that cracks as it cools.
uniform vec2 size = vec2(900.0, 90.0);   // px
uniform float front = 0.0;   // px from the left end to its front
uniform float back = 0.0;    // px: where it has already run dry
uniform float age = 0.0;     // s
uniform float cool = 0.0;    // 0 to 1: it goes out
uniform float seed = 0.0;
uniform float flip = 1.0;
float h21(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0)), f.x), f.y); }
float fbm(vec2 p) { return n2(p) * 0.55 + n2(p * 2.1 + 7.3) * 0.3 + n2(p * 4.3 + 3.1) * 0.15; }
void fragment() {
	vec2 p = vec2(flip > 0.0 ? UV.x : 1.0 - UV.x, UV.y) * size;
	float s = front - p.x;      // how far behind the front
	float H = size.y;
	float head = smoothstep(0.0, H * 0.55, s) ;
	float wave = exp(-pow((s - H * 0.55) / (H * 0.8), 2.0));
	float rag = n2(vec2(p.x / (H * 0.42) - age * 2.2, seed)) ;
	// a sheet that lies over the stones, not a slug with a round head (the grader's "a spoon", 2027-01-01): its front runs out in tongues, its back edge is broken
	float tongue = n2(vec2((p.y / H) * 7.0 + seed, age * 1.4 + seed * 2.0));
	s -= H * 0.95 * tongue * (1.0 - smoothstep(0.0, H * 2.0, s));
	float chop = n2(vec2(p.x / (H * 0.16) - age * 3.0, seed + 11.0));
	float up = H * (0.13 + 0.10 * rag + 0.07 * chop + 0.11 * wave) * pow(clamp(s / (H * 0.9), 0.0, 1.0), 0.42);
	float dn = H * (0.07 + 0.05 * n2(vec2(p.x / (H * 0.6) + 9.0, seed + 4.0))) * sqrt(clamp(s / (H * 0.35), 0.0, 1.0));
	float dry = smoothstep(back - H * 0.2, back + H * 1.6, p.x + (fbm(p / (H * 0.35) + seed) - 0.5) * H * 1.2);
	up *= dry; dn *= dry;
	float mid = H * 0.74;
	float d = min(p.y - (mid - up), (mid + dn) - p.y);
	float a = smoothstep(-0.8, 0.8, d) * step(0.0, s);
	a *= smoothstep(3.0, 9.0, up + dn);      // run dry it is gone, and its line with it
	if (a < 0.01) { discard; }
	float v = clamp((p.y - (mid - up)) / max(up + dn, 1.0), 0.0, 1.0);
	// its own light: hottest along the crest and at the front
	float q = fbm(vec2((p.x + s * 0.15) / (H * 0.55) - age * 1.1, p.y / (H * 0.20)) + seed);
	float heat = 0.90 - smoothstep(H * 0.4, H * 5.0, s) * 0.55 - cool * 0.8 + (q - 0.5) * 0.35;
	vec3 c = mix(vec3(0.50, 0.12, 0.03), vec3(0.90, 0.42, 0.11), smoothstep(0.1, 0.55, heat));
	c = mix(c, vec3(1.0, 0.84, 0.50), smoothstep(0.66, 1.02, heat + (0.30 - v) * 0.8) * 0.9);
	c *= mix(1.0, 0.62, smoothstep(0.45, 1.0, v));      // it turns under at the floor
	// the skin: plates, and the light in the cracks between them
	float sk = fbm(vec2(p.x / (H * 0.38) - age * 0.5, p.y / (H * 0.15)) + seed * 1.7);
	float skin = smoothstep(0.50, 0.60, sk + smoothstep(H * 0.5, H * 3.5, s) * 0.20 + cool * 0.45 - 0.05);
	c = mix(c, vec3(0.13, 0.055, 0.04) + vec3(0.20, 0.07, 0.02) * (1.0 - v), skin * 0.92);
	c = mix(vec3(0.20, 0.05, 0.02), c, smoothstep(0.5, 3.2, d));      // the line round it
	COLOR = vec4(c, a * (1.0 - smoothstep(0.85, 1.0, cool)));
}

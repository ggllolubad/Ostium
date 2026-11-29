// Bars (2026-11-28, ampoule revision): HP as blood in a glass ampoule, stress as violet ink, a foe's life in green.
// The vessel is one piece of blown glass: a rounded body that narrows through a shoulder into a thin neck and a sealed
// bulb tip, drawn in the game's Living Ink manner: a wobbling ink outline, crosshatching in the shadowed underside,
// grime, specks and scratches on old glass, and a chipped highlight. The liquid fills the body only, shaded as a
// cylinder with a curved meniscus and a few slow bubbles. Damage leaves a pale stain on the glass that drains after
// it; a predicted loss is hatched in the liquid. One ColorRect per bar, its size in `box`.
shader_type canvas_item;

uniform vec2 box = vec2(200.0, 14.0);
uniform float frac = 1.0;
uniform float lag = 1.0;          // where the fill was before the last loss (drains toward frac)
uniform float preview = -1.0;     // predicted value, hatched between it and frac; < 0 for none
uniform int crack_style = 3;      // 0 fractures, 1 spider web, 2 rings, 3 crazing (chosen 2026-11-28), 4 splinters
uniform float crack = 0.0;        // 0 whole .. 1 crazed all over (low HP)
uniform float broken = 0.0;       // past 0.5 the ampoule is shattered and empty (Death's Door)
uniform float slosh = 0.0;        // 1 right after the value changes, easing back to 0: the liquid sloshes harder
uniform vec4 col_a : source_color = vec4(0.62, 0.10, 0.08, 1.0);
uniform vec4 col_b : source_color = vec4(0.32, 0.03, 0.02, 1.0);
uniform sampler2D noise : filter_linear, repeat_enable;

const vec3 INK = vec3(0.169, 0.114, 0.071);

float sd_capsule(vec2 p, float x0, float x1, float r, float cy) {
	vec2 q = vec2(clamp(p.x, x0, x1), cy);
	return length(p - q) - r;
}

float smin(float a, float b, float k) {
	float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
	return mix(b, a, h) - k * h * (1.0 - h);
}


float hash1(float n) { return fract(sin(n * 12.9898 + 4.1414) * 43758.5453); }
vec2 hash2(vec2 c) { return fract(sin(vec2(dot(c, vec2(127.1, 311.7)), dot(c, vec2(269.5, 183.3)))) * 43758.5453); }

// A: long fractures running along the glass, wandering, tapering, some branching
void cracks_a(vec2 p, float ck, float h, float r, float cy, float bx0, float bx1, float aa, out float cl, out float hl) {
	cl = 0.0;
	hl = 0.0;
	float bl = bx1 - bx0 + r * 2.0;
	for (int k = 0; k < 5; k++) {
		float fk = float(k);
		float on = smoothstep(fk * 0.18, fk * 0.18 + 0.12, ck);
		if (on <= 0.0) {
			continue;
		}
		float h1 = fract(sin(fk * 12.989 + 1.7) * 43758.545);
		float h2 = fract(sin(fk * 78.233 + 4.1) * 24634.634);
		float h3 = fract(sin(fk * 39.346 + 2.3) * 11813.719);
		float dirx = h3 > 0.5 ? 1.0 : -1.0;
		float xs = bx0 - r + bl * (0.08 + 0.84 * h1);
		float len = bl * (0.12 + 0.38 * h2) * (0.45 + 0.75 * ck) * on;
		float sx = (p.x - xs) * dirx;
		if (sx < -2.0 || sx > len + 2.0) {
			continue;
		}
		float u = clamp(sx / max(len, 1.0), 0.0, 1.0);
		float y0 = cy + (h2 - 0.5) * r * 1.1;
		float slope = (h1 - 0.5) * 0.18;
		float wander = (texture(noise, vec2(sx / 900.0, fk * 0.137 + 0.21)).g - 0.5) * r * 2.6;
		float jitter = (texture(noise, vec2(sx / 160.0, fk * 0.271 + 0.6)).g - 0.5) * max(0.5, h * 0.12);
		float yk = y0 + sx * slope + wander + jitter;
		float wdt = max(0.35, h * 0.055) * sin(3.14159 * pow(u, 0.8)) + 0.18;
		float dist = abs(p.y - yk);
		float inside = step(0.0, sx) * step(sx, len);
		cl = max(cl, (1.0 - smoothstep(wdt * 0.5, wdt * 0.5 + aa, dist)) * inside);
		hl = max(hl, (1.0 - smoothstep(0.0, aa * 0.8, abs(p.y - yk + wdt + 0.55))) * inside * 0.8 * (1.0 - u * 0.5));
		// a short branch splitting off part way along, angling away
		float sb = len * (0.3 + 0.4 * h3);
		float bsx = sx - sb;
		float blen = len * 0.32 * smoothstep(0.35, 0.7, ck + h2 * 0.3);
		if (bsx > 0.0 && bsx < blen) {
			float ub = bsx / max(blen, 1.0);
			float yb0 = y0 + sb * slope + (texture(noise, vec2(sb / 900.0, fk * 0.137 + 0.21)).g - 0.5) * r * 2.6;
			float yb = yb0 + bsx * (h1 > 0.5 ? 0.45 : -0.45) * (0.6 + h2) + (texture(noise, vec2(bsx / 160.0, fk * 0.53)).g - 0.5) * max(0.5, h * 0.12);
			float wb = max(0.25, h * 0.03) * (1.0 - ub) + 0.1;
			cl = max(cl, 1.0 - smoothstep(wb * 0.5, wb * 0.5 + aa, abs(p.y - yb)));
		}
	}
}

// B: a spider web from one impact: irregular rays that wander outward, joined by broken rings
void cracks_b(vec2 p, float ck, float h, float r, float cy, float bx0, float bx1, float aa, out float cl, out float hl) {
	vec2 c0 = vec2(mix(bx0, bx1, 0.42), cy - r * 0.15);
	vec2 d = p - c0;
	d.y *= 2.8;                                  // the tube is short: the web stretches along it
	float dist = length(d);
	float ang = atan(d.y, d.x);
	float reach = (r * 2.0 + h * 2.0) * (0.3 + 3.6 * ck);
	float rays = 9.0;
	float sector = (ang + 3.14159) / 6.28318 * rays;
	float k = floor(sector);
	float wob = (texture(noise, vec2(dist / 400.0, k * 0.11 + 0.3)).g - 0.5) * 0.9;
	float off = abs(fract(sector + wob * 0.5) - 0.5) * (6.28318 / rays) * dist;   // distance to the ray, in px
	float len = reach * (0.45 + 0.55 * hash1(k));
	float wdt = max(0.35, h * 0.05) * (1.0 - smoothstep(0.0, len, dist) * 0.7);
	float ray = (1.0 - smoothstep(wdt * 0.5, wdt * 0.5 + aa, abs(off - (3.14159 / rays) * dist))) * step(dist, len);
	// rings: short arcs between rays, at a few radii, broken where the noise says
	float rr = 0.0;
	for (int i = 1; i <= 3; i++) {
		float rad = reach * 0.22 * float(i) * (0.85 + 0.3 * hash1(k + float(i) * 7.0));
		float arc = 1.0 - smoothstep(wdt * 0.4, wdt * 0.4 + aa, abs(dist - rad - (texture(noise, vec2(ang / 6.0, float(i) * 0.3)).g - 0.5) * r * 0.8));
		arc *= step(0.45, hash1(k * 3.1 + float(i))) * step(rad, reach * 0.9);
		rr = max(rr, arc);
	}
	float pit = 1.0 - smoothstep(r * 0.12, r * 0.12 + aa, dist);
	cl = max(max(ray, rr * 0.9), pit * 0.7);
	hl = 0.0;
}

// C: ring fractures: curved splits running round the tube, the way a vial cracks when it is squeezed or chilled
void cracks_c(vec2 p, float ck, float h, float r, float cy, float bx0, float bx1, float aa, out float cl, out float hl) {
	cl = 0.0;
	hl = 0.0;
	float bl = bx1 - bx0 + r * 2.0;
	for (int k = 0; k < 9; k++) {
		float fk = float(k);
		float on = smoothstep(fk * 0.1, fk * 0.1 + 0.1, ck);
		if (on <= 0.0) { continue; }
		float x0 = bx0 - r + bl * (0.06 + 0.88 * hash1(fk * 1.7));
		float yn = (p.y - cy) / r;
		// a bow across the tube, leaning a little, its line wandering
		float xk = x0 + yn * yn * r * (0.5 + hash1(fk + 3.0)) * (hash1(fk + 9.0) > 0.5 ? 1.0 : -1.0) + yn * r * (hash1(fk + 5.0) - 0.5) * 0.8
			+ (texture(noise, vec2(p.y / 90.0, fk * 0.17 + 0.4)).g - 0.5) * r * 0.9;
		float span = mix(0.4, 1.0, hash1(fk + 11.0)) * on;   // how far round the tube it has run
		float inspan = 1.0 - smoothstep(span - 0.15, span, abs(yn + (hash1(fk + 13.0) - 0.5) * 0.6));
		float wdt = max(0.35, h * 0.05);
		cl = max(cl, (1.0 - smoothstep(wdt * 0.5, wdt * 0.5 + aa, abs(p.x - xk))) * inspan);
		hl = max(hl, (1.0 - smoothstep(0.0, aa * 0.8, abs(p.x - xk - wdt - 0.5))) * inspan * 0.7);
	}
}

// D: crazing: a fine network of cells, like crackle glaze, spreading from the struck end
void cracks_d(vec2 p, float ck, float h, float r, float cy, float bx0, float bx1, float aa, out float cl, out float hl) {
	float cell = max(4.0, h * 0.9);
	vec2 q = vec2(p.x / cell, p.y / (cell * 0.8));
	vec2 ip = floor(q);
	vec2 fp = fract(q);
	float d1 = 8.0;
	float d2 = 8.0;
	for (int j = -1; j <= 1; j++) {
		for (int i = -1; i <= 1; i++) {
			vec2 g = vec2(float(i), float(j));
			vec2 o = hash2(ip + g);
			float dd = length(g + o - fp);
			if (dd < d1) { d2 = d1; d1 = dd; } else if (dd < d2) { d2 = dd; }
		}
	}
	float edge = (d2 - d1) * cell * 0.8;
	float wdt = max(0.22, h * 0.024);
	float net = 1.0 - smoothstep(wdt * 0.5, wdt * 0.5 + aa, edge);
	// spread from the right, past the liquid, reaching further the lower the HP
	float front = mix(bx1 + r, bx0 - r, ck) + (texture(noise, vec2(p.y / 60.0, 0.33)).g - 0.5) * r * 3.0;
	float reach = smoothstep(front - r * 1.5, front + r * 0.5, p.x);
	float thin = step(0.25, hash1(dot(ip, vec2(7.0, 13.0))));          // not every wall of every cell
	cl = net * reach * mix(0.35, 0.62, thin);   // softer than the other styles: a craze, not a break
	hl = 0.0;
}

// E: splinters: short sharp hairlines in clusters, and a chip knocked out of the rim when it is near breaking
void cracks_e(vec2 p, float ck, float h, float r, float cy, float bx0, float bx1, float aa, out float cl, out float hl) {
	cl = 0.0;
	hl = 0.0;
	float bl = bx1 - bx0 + r * 2.0;
	for (int c = 0; c < 4; c++) {
		float fc = float(c);
		float on = smoothstep(fc * 0.22, fc * 0.22 + 0.12, ck);
		if (on <= 0.0) { continue; }
		vec2 cc = vec2(bx0 - r + bl * (0.15 + 0.7 * hash1(fc * 4.3)), cy + (hash1(fc * 2.1) - 0.5) * r);
		for (int k = 0; k < 7; k++) {
			float fk = float(k) + fc * 10.0;
			vec2 s0 = cc + vec2((hash1(fk) - 0.5) * r * 5.0, (hash1(fk + 1.0) - 0.5) * r * 1.4);
			float a = (hash1(fk + 2.0) - 0.5) * 0.7 + (hash1(fk + 3.0) > 0.5 ? 0.0 : 3.14159);
			vec2 dir = vec2(cos(a), sin(a) * 0.45);
			dir = normalize(dir);
			vec2 d = p - s0;
			float s = dot(d, dir);
			float len = r * (0.8 + 2.2 * hash1(fk + 4.0)) * on;
			float bend = (texture(noise, vec2(s / 200.0, fk * 0.07)).g - 0.5) * r * 0.5;
			float perp = abs(dot(d, vec2(-dir.y, dir.x)) + bend);
			float u = clamp(s / max(len, 1.0), 0.0, 1.0);
			float wdt = max(0.25, h * 0.04) * (1.0 - u) + 0.08;
			cl = max(cl, (1.0 - smoothstep(wdt * 0.5, wdt * 0.5 + aa, perp)) * step(0.0, s) * step(s, len));
		}
	}
	// the chip: a bite out of the upper rim, inked, once badly cracked
	vec2 chip = vec2(mix(bx0, bx1, 0.63), cy - r);
	float cd = length((p - chip) * vec2(0.7, 1.0)) - r * 0.55 * smoothstep(0.65, 0.95, ck);
	hl = 1.0 - smoothstep(-aa, aa, cd);   // passed back as a mask: the caller clears the glass there
}

void fragment() {
	vec2 p = UV * box;
	float h = box.y;
	float cy = h * 0.5;
	float aa = max(fwidth(p.x), 0.5);
	float ow = max(0.9, h * 0.08);                       // ink outline weight
	// shape: body, shoulder, neck and sealed tip, blown as one piece
	float r = h * 0.5 - ow * 0.6;
	float neck_len = clamp(h * 2.0, 9.0, 56.0);
	float tip_r = max(1.2, h * 0.24);
	float neck_r = max(0.7, h * 0.13);
	float bx0 = r + ow * 0.6;
	float bx1 = box.x - neck_len - r * 0.6;
	float tipx = box.x - tip_r - ow * 0.6;
	float wob = (texture(noise, p / 40.0).g - 0.5) * min(1.2, h * 0.08);
	float body = sd_capsule(p, bx0, bx1, r, cy);
	float neck = sd_capsule(p, bx1, tipx, neck_r, cy);
	float tip = length(p - vec2(tipx, cy)) - tip_r;
	float shape = smin(smin(body, neck, r * 0.9), tip, tip_r * 0.8) + wob;
	float wall = max(0.8, h * 0.1);
	float inner = body + wall + wob;                      // the space the liquid can fill
	float yn = clamp((p.y - cy) / r, -1.0, 1.0);          // -1 top .. 1 bottom
	float cyl = sqrt(max(0.0, 1.0 - yn * yn));
	float a_glass = 1.0 - smoothstep(-aa, aa, shape);
	vec4 col = vec4(0.0);
	// shattered: everything past a jagged break is gone, bar a few shards still clinging to the edge
	float is_broken = step(0.5, broken);
	float brk = mix(bx0, bx1, 0.52) + (texture(noise, vec2(p.y / max(h, 1.0) * 0.9, 0.77)).g - 0.5) * r * 2.4
		+ (abs(fract(p.y / max(r * 0.75, 1.0) + 0.3) - 0.5) - 0.25) * r * 3.2;
	float shard = step(0.62, texture(noise, p / max(h * 0.4, 2.0) + vec2(0.13, 0.57)).g) * (1.0 - smoothstep(brk, brk + r * 1.5, p.x));
	float keep = mix(1.0, max(1.0 - smoothstep(brk - aa, brk + aa, p.x), shard), is_broken);

	// old glass: a faint smoky amber-green, thicker (darker) toward its curved edges, with grime in patches
	float grime = smoothstep(0.45, 0.85, texture(noise, p / 55.0 + vec2(0.3, 0.1)).g);
	vec3 glass = mix(vec3(0.62, 0.6, 0.48), vec3(0.16, 0.14, 0.1), 1.0 - cyl);
	glass = mix(glass, vec3(0.3, 0.24, 0.15), grime * 0.6);
	col = vec4(glass, a_glass * (mix(0.5, 0.16, cyl) + grime * 0.26));

	// the length the liquid fills: the body only; the neck and tip stay empty, as an ampoule's head does
	float span0 = bx0 - r + wall;
	float span1 = bx1 + r * 0.55;
	float t = TIME;
	float end = mix(span0, span1, frac);
	// the front rocks back and forth, harder for a moment after a change
	float rock = sin(t * 2.1) * 0.6 + sin(t * 3.7 + 1.3) * 0.4;
	end += rock * min(h * 0.22, 2.2) * (0.6 + slosh * 2.2) * step(0.001, frac) * step(frac, 0.999);
	// meniscus: curved back at the walls, rippling as the liquid moves
	float surf = end - (1.0 - cyl) * min(h * 0.45, 5.0) + sin(p.y * 1.1 + t * 4.0) * min(h * 0.06, 0.8) * (0.5 + slosh);
	float a_in = 1.0 - smoothstep(-aa, aa, inner);
	float filled = (1.0 - smoothstep(surf - aa, surf + aa, p.x)) * a_in * step(0.0001, frac);
	// a thin air pocket along the top: its surface carries travelling waves, so it reads as liquid lying in the glass
	float amp = h * 0.07 * (1.0 + slosh * 2.5);
	float wave = sin(p.x * 0.19 - t * 2.4) * 0.55 + sin(p.x * 0.071 + t * 1.35) * 0.3 + sin(p.x * 0.43 - t * 3.9) * 0.15;
	float top = cy - r + wall + h * 0.1 + wave * amp;
	float below = smoothstep(top - aa * 0.6, top + aa * 0.6, p.y);
	float surface_line = (1.0 - smoothstep(0.0, max(0.6, h * 0.05), abs(p.y - top))) * filled * step(6.0, h);
	filled *= mix(1.0, below, step(6.0, h));

	// the pale stain the liquid leaves on the glass as it drops, draining after a loss
	float lsurf = mix(span0, span1, lag) - (1.0 - cyl) * min(h * 0.45, 5.0);
	float stain = (1.0 - smoothstep(lsurf - aa, lsurf + aa, p.x)) * a_in * (1.0 - filled);
	stain *= 0.5 + 0.5 * texture(noise, p / 14.0).g;
	col.rgb = mix(col.rgb, mix(col_a.rgb, vec3(0.85, 0.72, 0.62), 0.3), stain * 0.75);
	col.a = max(col.a, stain * 0.65);

	// the liquid, lit as a cylinder: dark at the walls, brightest just under the centre line
	float flow = texture(noise, vec2(p.x / 70.0 - t * 0.09, p.y / max(h, 1.0) * 0.6 + t * 0.03)).g;
	vec3 liquid = mix(col_b.rgb * 0.65, col_a.rgb * 1.1, clamp(pow(cyl, 1.6) * (0.7 + 0.5 * flow) - max(-yn, 0.0) * 0.25, 0.0, 1.0));
	for (int i = 0; i < 3; i++) {
		float fi = float(i);
		float bx = mod(p.x + t * (6.0 + fi * 3.0) + fi * 97.0, 160.0 + fi * 40.0);
		float by = cy + (fi - 1.0) * r * 0.45 + sin(t * 1.3 + fi * 2.0) * r * 0.15;
		float bd = length(vec2(bx - 20.0, p.y - by)) - max(0.6, h * 0.06);
		float ring = (1.0 - smoothstep(0.0, 0.7, abs(bd))) * step(h, 30.0) * step(5.0, h);
		liquid = mix(liquid, col_a.rgb * 1.5 + 0.12, ring * 0.55);
	}
	float lip = (1.0 - smoothstep(0.0, 1.2, abs(p.x - surf))) * a_in * step(0.001, frac) * step(frac, 0.999);
	liquid = mix(liquid, col_a.rgb * 1.45 + 0.08, lip * 0.7);
	// light caught in the moving liquid: soft bright bands drifting along, and the wave crest catching the light
	float caust = pow(texture(noise, vec2(p.x / 34.0 - t * 0.22, p.y / max(h, 1.0) * 0.8 + t * 0.07)).g, 3.0);
	liquid += col_a.rgb * caust * 0.55 * cyl;
	liquid = mix(liquid, col_a.rgb * 1.7 + 0.18, surface_line * 0.75);
	col.rgb = mix(col.rgb, liquid, filled);
	col.a = max(col.a, filled);

	// predicted loss: hatched over the part that will go
	if (preview >= 0.0 && preview < frac) {
		float px = mix(span0, span1, preview);
		float inloss = step(px, p.x) * filled;
		float hatch = step(0.5, fract((p.x + p.y) / 5.0));
		col.rgb = mix(col.rgb, mix(INK, vec3(0.92, 0.85, 0.72), hatch * 0.5), inloss * 0.7);
	}

	// Living Ink shading: crosshatch in the underside of the vessel, over glass and liquid alike
	float shade = smoothstep(0.05, 0.85, yn) * a_glass;
	float h1 = 1.0 - smoothstep(0.0, 0.55, abs(fract((p.x - p.y * 1.2) / 2.8) - 0.5) * 2.8 - 0.35);
	float h2 = 1.0 - smoothstep(0.0, 0.55, abs(fract((p.x + p.y * 1.4) / 3.4) - 0.5) * 3.4 - 0.4);
	float hatch_k = shade * (h1 * 0.6 + h2 * 0.4 * step(0.5, yn)) * step(4.5, h);
	col.rgb = mix(col.rgb, INK, hatch_k);
	col.a = max(col.a, hatch_k * 0.8);

	// specks and scratches on old glass
	float speck = step(0.93, texture(noise, p / 9.0 + vec2(0.71, 0.13)).r) * a_glass;
	float scr = (1.0 - smoothstep(0.0, 0.02, abs(texture(noise, vec2((p.x + p.y * 3.0) / 220.0, 0.61)).g - 0.5))) * a_glass * 0.6;
	col.rgb = mix(col.rgb, INK, speck * 0.6);
	col.rgb = mix(col.rgb, vec3(0.95, 0.92, 0.85), scr * (1.0 - filled * 0.6) * 0.5);
	col.a = max(col.a, max(speck * 0.6, scr * 0.35));

	// a chipped highlight along the upper curve of the body, and a glint on the tip
	float hi = (1.0 - smoothstep(max(0.3, h * 0.03) / r, max(0.8, h * 0.08) / r, abs(yn + 0.5)));
	hi *= smoothstep(bx0 - r * 0.2, bx0 + r * 1.2, p.x) * (1.0 - smoothstep(bx1 - r * 0.5, bx1 + r * 0.4, p.x));
	hi *= smoothstep(0.2, 0.3, texture(noise, vec2(p.x / 90.0, 0.2)).g) * a_glass;   // broken where the glass is chipped
	float glint = (1.0 - smoothstep(0.0, max(0.5, tip_r * 0.35), length(p - vec2(tipx - tip_r * 0.3, cy - tip_r * 0.35)))) * a_glass;
	col.rgb = mix(col.rgb, vec3(1.0, 0.97, 0.9), max(hi * 0.85, glint * 0.8));
	col.a = max(col.a, max(hi * 0.8, glint * 0.75));

	// cracks, in the chosen style (crack_style 0..4: fractures, spider web, rings, crazing, splinters), more and
	// longer the lower the HP; all of them once it has shattered
	float ck = max(crack, is_broken);
	float chip = 0.0;
	if (ck > 0.0 && h >= 5.0) {
		float cl = 0.0;
		float hl = 0.0;
		if (crack_style == 1) {
			cracks_b(p, ck, h, r, cy, bx0, bx1, aa, cl, hl);
		} else if (crack_style == 2) {
			cracks_c(p, ck, h, r, cy, bx0, bx1, aa, cl, hl);
		} else if (crack_style == 3) {
			cracks_d(p, ck, h, r, cy, bx0, bx1, aa, cl, hl);
		} else if (crack_style == 4) {
			cracks_e(p, ck, h, r, cy, bx0, bx1, aa, cl, hl);
			chip = hl;
			hl = 0.0;
		} else {
			cracks_a(p, ck, h, r, cy, bx0, bx1, aa, cl, hl);
		}
		cl *= a_glass;
		hl *= a_glass * (1.0 - cl);
		col.rgb = mix(col.rgb, vec3(0.98, 0.95, 0.88), hl * 0.55);
		col.rgb = mix(col.rgb, INK, cl * 0.85);
		col.a = max(col.a, max(cl * 0.9, hl * 0.45));
	}
	// once shattered: dried blood smeared in the bottom of what remains, heaviest toward the break
	if (is_broken > 0.0) {
		float res = smoothstep(-0.25, 0.45, yn + (texture(noise, p / 9.0).g - 0.5) * 1.1) * a_glass;
		res *= 0.55 + 0.45 * smoothstep(bx0, brk, p.x);
		float drip = (1.0 - smoothstep(0.0, r * 0.25, abs(p.x - brk + r * 0.3 + (texture(noise, vec2(p.y / 12.0, 0.4)).g - 0.5) * r))) * smoothstep(-0.3, 0.6, yn) * a_glass;
		res = max(res, drip);
		col.rgb = mix(col.rgb, mix(col_b.rgb, col_a.rgb, 0.45) * 0.8, res * 0.92);
		col.a = max(col.a, res * 0.9);
	}
	col.a *= keep * (1.0 - chip);

	// the ink outline, slightly heavier on the shadow side, as the rest of the game is inked
	float ow2 = ow * (0.85 + 0.35 * smoothstep(-0.2, 0.9, yn));
	float line = (1.0 - smoothstep(ow2 * 0.5 - aa * 0.5, ow2 * 0.5 + aa * 0.5, abs(shape + ow2 * 0.5))) * keep * (1.0 - chip);
	// the broken edge, inked where it cuts through the glass
	float edge = (1.0 - smoothstep(ow * 0.6 - aa * 0.5, ow * 0.6 + aa * 0.5, abs(p.x - brk))) * a_glass * is_broken;
	line = max(line, edge);
	col.rgb = mix(col.rgb, INK, line);
	col.a = max(col.a, line);
	COLOR = vec4(col.rgb, col.a * COLOR.a);
}

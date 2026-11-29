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

	// the ink outline, slightly heavier on the shadow side, as the rest of the game is inked
	float ow2 = ow * (0.85 + 0.35 * smoothstep(-0.2, 0.9, yn));
	float line = 1.0 - smoothstep(ow2 * 0.5 - aa * 0.5, ow2 * 0.5 + aa * 0.5, abs(shape + ow2 * 0.5));
	col.rgb = mix(col.rgb, INK, line);
	col.a = max(col.a, line);
	COLOR = vec4(col.rgb, col.a * COLOR.a);
}

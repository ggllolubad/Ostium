// A solid figure (art/party/solid, tools: rig_out.py), lit by nothing but the place it stands in (Cole, 2026-12-30: a figure lit in its own drawing looks
// pasted in; a shaft of sun has to throw its own light and shadows on whoever stands there, a blue room has to make them blue).
// Its layers carry no light at all. Beside the colour (TEXTURE) lie two maps: where each point looks (NORMAL_TEXTURE), and how much light reaches it from
// the right, the left, above and the front past the rest of the figure: real shadows of the solid (SPECULAR_SHININESS_TEXTURE). Here the place's light is laid
// on it side by side, and only then the pen draws: five flat tones, and strokes where it is dark. So tones, hatching and shadows all move with the light.
// A layer that is no solid yet (a given weapon: its second map's alpha is 0) carries the older shading map and is lit by that, as in rig_lit.
shader_type canvas_item;
render_mode unshaded;

uniform vec4 light_pos[24];   // canvas px, range, kind
uniform vec4 light_col[24];   // colour, intensity
uniform int light_count = 0;
uniform bool use_scene = false;
uniform float unit_ambient = 0.5;
uniform vec4 ambient_col : source_color = vec4(0.78, 0.8, 0.88, 1.0);
uniform float flicker = 0.07;
uniform float relief = 1.0;                  // how strongly the shading map turns toward and away from a light (form)
uniform float back_k = 1.0;                  // how much of a room light (kinds 0-4: in the painting, behind the figures) reaches the side we see
uniform float tint = 1.0;                    // how much of the lights' colour the figure takes (1 all; less keeps its own colours)
uniform float soft = 1.0;                    // how hard bright light is rolled off (1: the fight's; lower keeps more of a lamp's contrast)
uniform float light_height = 180.0;          // how far in front of the figures the scene's lights stand, canvas px
uniform vec2 key_dir = vec2(-0.6, -0.8);     // the painted look's light, toward it, screen axes
uniform float key_side = 0.85;               // how far round to the side the painted key light stands (0 front, 1 side)

// the room's measured light (scripts/stage_light.gd): four small tiles, read at this pixel's own place on the fighters' plane
#include "res://shaders/stage_light.gdshaderinc"
uniform vec4 stage_xf = vec4(0.0, 0.0, 1.0, 1.0);   // canvas px -> the painting's units: offset, scale
uniform vec2 stage_y = vec2(30.0, 446.0);
uniform float side_p = 1.15;                 // how soon a form that turns away from us takes its own side's light (2: a smooth cylinder)
uniform float expo = 1.32;

varying vec2 world;
varying float flick;
varying vec2 tell;   // BoneRig._draw: how much of the limbs' shadow is left on this layer, and whether it has both

void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
	tell = COLOR.rg;
	flick = sin(TIME * 7.3) * 0.5 + sin(TIME * 13.1 + 1.0) * 0.3 + sin(TIME * 2.3) * 0.2;
}

vec3 to_lin(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), c)); }
vec3 to_srgb(vec3 c) { c = clamp(c, 0.0, 1.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c)); }

uniform vec3 stage_sun_dir = vec3(0.0, 1.0, 0.0);   // toward the sun: right, up, away from us
uniform vec3 stage_sun_col = vec3(0.0);

const vec3 LUMA = vec3(0.30, 0.55, 0.15);

vec3 tones(float t) {   // the pen's five, against the second lightest
	const float s = 0.03;
	vec3 c = mix(vec3(0.31, 0.315, 0.345), vec3(0.50, 0.50, 0.525), smoothstep(0.17 - s, 0.17 + s, t));
	c = mix(c, vec3(0.73, 0.73, 0.75), smoothstep(0.38 - s, 0.38 + s, t));
	c = mix(c, vec3(1.0), smoothstep(0.62 - s, 0.62 + s, t));
	return mix(c, vec3(1.25, 1.245, 1.23), smoothstep(0.86 - s, 0.86 + s, t));
}

// how much light from screen direction d reaches here; ax, ay: the layer's own axes on the screen
float gets(vec2 d, vec2 ax, vec2 ay, vec4 v) {
	vec2 e = vec2(dot(d, ax), dot(d, ay));
	e /= max(length(e), 1e-4);
	return smoothstep(0.18, 0.82, (e.x > 0.0 ? v.r : v.g) * e.x * e.x + (e.y < 0.0 ? v.b : v.a) * e.y * e.y);
}

void fragment() {
	vec4 alb = texture(TEXTURE, UV);
	if (alb.a < 0.003) {
		discard;
	}
	vec4 nm = texture(NORMAL_TEXTURE, UV), v;
	if (tell.g > 0.5) {
		v = texture(SPECULAR_SHININESS_TEXTURE, UV);
	} else {
		float e = 0.25 * TEXTURE_PIXEL_SIZE.x;
		v = mix(texture(SPECULAR_SHININESS_TEXTURE, vec2(0.5 + clamp(UV.x * 0.5, e, 0.5 - e), UV.y)), texture(SPECULAR_SHININESS_TEXTURE, vec2(clamp(UV.x * 0.5, e, 0.5 - e), UV.y)), tell.r);
	}
	vec2 ux = dFdx(UV) / TEXTURE_PIXEL_SIZE, uy = dFdy(UV) / TEXTURE_PIXEL_SIZE;
	vec2 ax = normalize(vec2(ux.x, uy.x) + vec2(1e-6, 0.0)), ay = normalize(vec2(ux.y, uy.y) + vec2(0.0, 1e-6));
	bool old = v.a < 0.012;
	vec2 rp = stage_xf.xy + world * stage_xf.zw;
	vec2 uv = vec2(rp.x / 1480.0, clamp((rp.y - stage_y.x) / (stage_y.y - stage_y.x), 0.032, 0.968));
	float mir = 1.0;
	if (stage_on && stage_flip) {
		uv.x = 1.0 - uv.x;
		mir = -1.0;
	}
	// the place's light by side: right, left, above, below, toward us
	vec3 K[5];
	float sun = 0.0;
	if (stage_on) {
		for (int i = 0; i < 5; i++) {
			K[i] = tile(uv, float(i)).rgb;
		}
		sun = clamp(tile(uv, 6.0).b, 0.0, 1.0);
	} else if (!use_scene || light_count == 0) {   // a menu or a preview: a plain day from the upper left
		K[0] = vec3(0.50, 0.50, 0.53);
		K[1] = vec3(0.84, 0.83, 0.80);
		K[2] = vec3(0.92, 0.92, 0.92);
		K[3] = vec3(0.40, 0.39, 0.39);
		K[4] = vec3(0.74, 0.74, 0.73);
	} else {
		for (int i = 0; i < 5; i++) {
			K[i] = unit_ambient * ambient_col.rgb * 1.1;
		}
	}
	vec3 F = vec3(0.0);   // what flies through the fight, or the lamps of a place that was not measured
	if (old) {
		float sx = (nm.r - 0.5) * 2.0, sy = (nm.g - 0.5) * 2.0, m = nm.b * 1.5;
		vec2 g = clamp(vec2(sx * ax.x + sy * ay.x, sx * ax.y + sy * ay.y) * vec2(mir, 1.0) * relief, -1.0, 1.0), w = pow(abs(g), vec2(side_p));
		w *= min(1.0, 0.82 / max(w.x + w.y, 1e-3));
		vec3 L = K[4] * (1.0 - w.x - w.y) + (g.x > 0.0 ? K[0] : K[1]) * w.x + (g.y > 0.0 ? K[3] : K[2]) * w.y;
		vec3 c = alb.rgb * L * mix(1.0, m, 0.6) * expo;
		COLOR = vec4(mix(c, 1.0 - 0.3 * exp(-(c - 0.7) / 0.3), step(0.7, c)), alb.a);
	} else {
		vec2 q = (nm.rg - 0.5) * 2.0;
		vec2 n = vec2((q.x * ax.x + q.y * ay.x) * mir, q.x * ax.y + q.y * ay.y);   // screen axes, y down
		float z2 = clamp(1.0 - dot(n, n), 0.0, 1.0), nz = sqrt(z2);
		float vr = gets(vec2(mir, 0.0), ax, ay, v), vl = gets(vec2(-mir, 0.0), ax, ay, v), vu = gets(vec2(0.0, -1.0), ax, ay, v);
		vec2 a = n * n;
		vec3 L = (n.x > 0.0 ? K[0] * vr : K[1] * vl) * a.x + (n.y < 0.0 ? K[2] * vu : K[3] * v.a) * a.y;
		L += K[4] * z2 * v.a * (0.35 + 0.65 * (0.25 + 0.75 * max(max(vr, vl), vu)));
		vec3 fill = (K[0] + K[1] + K[2] + K[3] + K[4]) * 0.2;
		L += fill * 0.10 * v.a;
		float mean = max(dot(fill, LUMA), 0.05);
		float glow = 0.0;
		if (sun > 0.01 && dot(stage_sun_col, stage_sun_col) > 0.0) {   // the shaft itself, from where it comes
			vec3 S = stage_sun_dir;
			glow = sun * max(n.x * S.x - n.y * S.y - nz * S.z * 0.55, 0.0) * gets(vec2(S.x * mir, -S.y), ax, ay, v) * 1.9;
			L += stage_sun_col * glow;
		}
		for (int i = 0; i < light_count; i++) {
			vec2 lp = light_pos[i].xy;
			float rng = max(light_pos[i].z, 1.0);
			float d = length((world - lp) * vec2(1.0, 1.25));
			float win = pow(clamp(1.0 - pow(d / rng, 4.0), 0.0, 1.0), 2.0);
			float att = light_col[i].w * win / (1.0 + pow(d / (rng * 0.3), 2.0));
			if (att < 0.002) {
				continue;
			}
			vec3 l3 = normalize(vec3(lp - world, light_height));
			float side = length(l3.xy);
			F += light_col[i].rgb * att * max(n.x * mir * l3.x + n.y * l3.y + nz * l3.z, 0.0) * mix(v.a, gets(l3.xy, ax, ay, v), side);
		}
		L += F * 0.7;
		glow = clamp(glow + dot(F, LUMA) * 0.5, 0.0, 1.3);
		float l = dot(L, LUMA);
		float warm = clamp((K[4].r - K[4].b) / max(K[4].r, 1e-3) * 2.0 - 0.7, 0.0, 1.0);
		float t = 0.60 * l / pow(mean, 0.62) * (1.0 + 0.05 * flick * warm) + (nm.b - 0.5) * 2.0;
		vec3 c = alb.rgb * tones(t);
		float metal = step(0.5, nm.a), H = metal > 0.5 ? (nm.a - 0.53) / 0.47 : nm.a / 0.47;
		float ink = smoothstep(H - 0.16, H + 0.10, smoothstep(0.44, 0.14, t)) * step(H, 0.97) * mix(mix(0.72, 0.36, smoothstep(0.42, 0.74, dot(alb.rgb, LUMA))), 0.30, metal);   // on metal hardly any, as in the pen (pen.c): on a dark greave they stood as black bars; on pale linen half, or a fold in shade is scribble
		c = mix(c, vec3(0.075, 0.062, 0.06), ink);
		// the light's colour. Grey steel takes all of it, a little more than was measured; a thing with a colour of its own takes less of a light that is
		// like it (red wood in a forge would burn), all of one that is not (the same door in a green hall)
		vec3 hue = max(L, vec3(0.0)) / max(l, 1e-3);
		float mx = max(alb.r, max(alb.g, alb.b)), sat = (mx - min(alb.r, min(alb.g, alb.b))) / max(mx, 0.02);
		vec3 own_c = alb.rgb / max(dot(alb.rgb, LUMA), 0.02) - 1.0, lit_c = hue - 1.0;
		float like = dot(own_c, lit_c) / max(length(own_c) * length(lit_c), 1e-3);
		hue = pow(hue, vec3(mix(mix(1.5, 1.05, smoothstep(0.45, 1.1, length(lit_c))), mix(1.75, 0.9, smoothstep(-0.2, 0.7, like)), smoothstep(0.1, 0.45, sat))));
		hue = mix(hue, vec3(dot(hue, LUMA)), 0.36);   // Cole, 2026-12-30, shown both: "B gives the look of being there without looking weirdly colored" (steel stood as copper in the forge)
		c *= hue / max(dot(hue, LUMA), 1e-3) * (1.18 * pow(mean / 0.62, mean < 0.62 ? 1.0 : 0.45) + 0.6 * glow);
		// strong light makes a thing bright, not white: cloth, skin, wood and stone keep their own colour in it (olive sackcloth stood as white linen in a
		// pale nave). Metal may flash a little more, yet keep its tones (it turned to white enamel)
		float up = dot(c, LUMA) / max(dot(alb.rgb, LUMA), 0.02), top = mix(0.42, 0.62, metal);
		c *= up > 1.0 ? (1.0 + top * (1.0 - exp(-(up - 1.0) / top))) / up : 1.0;
		// what burns by itself is not dimmed
		float own = smoothstep(0.84, 0.95, alb.r) * smoothstep(0.35, 0.55, alb.r - alb.b);
		c = mix(c, alb.rgb, own);
		c = mix(c, 1.0 - 0.25 * exp(-(c - 0.75) / 0.25), step(0.75, c));   // the brightest roll off, never clip
		COLOR = vec4(c, alb.a);
	}
}

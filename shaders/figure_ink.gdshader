// A figure drawn into the abbey's pictures as if it had been drawn with them (Cole, 2026-12-07: the keepers and folk
// read as pasted in). The yard and the rooms are drawn with a heavy outer contour and a crossed hatching laid over
// everything in shadow (lik.js: lines at -38 and 42 degrees, about 6.5 px apart); the figures, drawn with the finer
// character engine, had neither. Here every figure gets the same: an ink contour round its silhouette as heavy as the
// buildings', and the same crossed hatching laid over it in the picture's own place (so the lines run on unbroken from
// the wall behind), denser where the figure is darker. It also takes the room's washes where it stands (mult), as the
// room keepers did before (LiveKeeper).
shader_type canvas_item;

uniform vec3 ink : source_color = vec3(0.078, 0.063, 0.047);
uniform float contour = 1.3;          // stage px
uniform float hatch_period = 6.5;     // stage px
uniform float hatch_w = 0.5;          // stage px
uniform float hatch_op = 0.22;
uniform vec2 hatch_offset = vec2(0.0); // where the picture's hatching lies (stage px): the yard's turns with the view
uniform sampler2D mult : filter_linear;
uniform vec4 mult_rect;                // in this node's own px
uniform bool has_mult = false;
uniform float solid = 0.0;             // above 0: only what is at least this opaque has a contour (keepers whose hands lie on a table: their shadow on it has none)

#include "res://shaders/stage_light.gdshaderinc"
uniform vec4 stage_rect = vec4(0.0, 0.0, 1.0, 1.0);   // where the rig's canvas lies in this picture (UV: offset, size)
uniform vec2 stage_y = vec2(0.0, 1.0);                 // the rows of the canvas (0..1) the tiles run over
uniform float stage_foot = 0.96;                       // the soles, 0..1 down the canvas
uniform float stage_tall = 2.4;                        // the canvas's height in metres

varying vec2 world;
varying vec2 lp;

void vertex() {
	world = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy;
	lp = VERTEX;
}

float lines(vec2 p, float ang) {
	float q = dot(p, vec2(cos(ang), sin(ang))) / hatch_period;
	float dl = min(fract(q), 1.0 - fract(q)) * hatch_period;   // stage px to the nearest line
	float aa = max(fwidth(q) * hatch_period, 0.35);
	return 1.0 - smoothstep(hatch_w * 0.5, hatch_w * 0.5 + aa, dl);
}

void fragment() {
	vec4 c = COLOR;   // the texture times the modulate
	if (has_mult) {
		vec2 u = (lp - mult_rect.xy) / mult_rect.zw;
		c.rgb *= texture(mult, clamp(u, vec2(0.0), vec2(1.0))).rgb;
	}
	if (stage_on && c.a > 0.003) {
		vec2 f = (UV - stage_rect.xy) / stage_rect.zw;
		float sg = stage_flip ? -1.0 : 1.0;
		vec2 uv = vec2(stage_flip ? 1.0 - f.x : f.x, clamp((f.y - stage_y.x) / (stage_y.y - stage_y.x), 0.032, 0.968));
		vec2 m = vec2(stage_rect.w * TEXTURE_PIXEL_SIZE.x / TEXTURE_PIXEL_SIZE.y, stage_rect.w) / stage_tall;   // a metre, in UV
		float rt = 1.0 - 0.5 * (textureLod(TEXTURE, UV + vec2(sg * m.x * 0.048, 0.0), 0.0).a + textureLod(TEXTURE, UV + vec2(sg * m.x * 0.114, 0.0), 0.0).a);
		float lt = 1.0 - 0.5 * (textureLod(TEXTURE, UV - vec2(sg * m.x * 0.048, 0.0), 0.0).a + textureLod(TEXTURE, UV - vec2(sg * m.x * 0.114, 0.0), 0.0).a);
		vec2 px = m * max(0.016, 1.1 * length(dFdy(UV)) / max(m.y * length(dFdy(world)), 1e-6));   // the rim: 1.6 cm, a stage px at least
		vec2 dirv = vec2(0.0);
		float open = 0.0;
		for (int i = 0; i < 8; i++) {
			float a = float(i) * 0.7853982 + 0.39;
			vec2 q = vec2(cos(a), sin(a));
			float h = 1.0 - textureLod(TEXTURE, UV + vec2(q.x * sg, q.y) * px * (i % 2 == 0 ? 1.0 : 0.5), 0.0).a;
			dirv += q * h;
			open += h;
		}
		c.rgb = clamp(stage_finish(c.rgb, uv, (stage_foot - f.y) * stage_tall * 103.5, rt, lt, dirv, open * 0.125, c.a), 0.0, 1.0);
	}
	// texture px to a stage px here (the figure is drawn at its own scale and mirrored freely)
	float tpp = length(dFdx(UV) / TEXTURE_PIXEL_SIZE) / max(length(dFdx(world)), 1e-4);
	vec2 r = contour * tpp * TEXTURE_PIXEL_SIZE;
	float am = 0.0;
	for (int i = 0; i < 12; i++) {
		float a = float(i) * 0.5236;
		am = max(am, texture(TEXTURE, UV + vec2(cos(a), sin(a)) * r).a);
	}
	float edge = clamp(am - c.a, 0.0, 1.0) * (solid > 0.0 ? smoothstep(solid, min(1.0, solid + 0.08), am) : 1.0);
	// the crossed hatching, denser in the figure's darker parts
	float lum = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
	float dens = clamp(1.2 - lum * 2.2, 0.15, 1.0) * hatch_op;
	vec2 p = world + hatch_offset;
	float h = max(lines(p, radians(-38.0)), lines(p, radians(42.0)) * 0.9);
	c.rgb = mix(c.rgb, ink, h * dens);
	float a = max(c.a, edge * 0.95);
	COLOR = vec4(mix(ink, c.rgb, c.a / max(a, 1e-4)), a);
}

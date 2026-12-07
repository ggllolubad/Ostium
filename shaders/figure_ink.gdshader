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
	// texture px to a stage px here (the figure is drawn at its own scale and mirrored freely)
	float tpp = length(dFdx(UV) / TEXTURE_PIXEL_SIZE) / max(length(dFdx(world)), 1e-4);
	vec2 r = contour * tpp * TEXTURE_PIXEL_SIZE;
	float am = 0.0;
	for (int i = 0; i < 12; i++) {
		float a = float(i) * 0.5236;
		am = max(am, texture(TEXTURE, UV + vec2(cos(a), sin(a)) * r).a);
	}
	float edge = clamp(am - c.a, 0.0, 1.0);
	// the crossed hatching, denser in the figure's darker parts
	float lum = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
	float dens = clamp(1.2 - lum * 2.2, 0.15, 1.0) * hatch_op;
	vec2 p = world + hatch_offset;
	float h = max(lines(p, radians(-38.0)), lines(p, radians(42.0)) * 0.9);
	c.rgb = mix(c.rgb, ink, h * dens);
	float a = max(c.a, edge * 0.95);
	COLOR = vec4(mix(ink, c.rgb, c.a / max(a, 1e-4)), a);
}

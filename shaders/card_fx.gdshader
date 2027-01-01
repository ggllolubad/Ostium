// Whole-card effects (2026-11-28), on a CanvasGroup holding one card: the Exhaust dissolve (burn = 0..1, a charred band and
// an ember edge eating the card) and the unplayable look (dim = 0..1, darkened and drained of colour).
shader_type canvas_item;
render_mode unshaded;

uniform sampler2D screen_texture : hint_screen_texture, repeat_disable, filter_linear;
uniform sampler2D noise : filter_linear, repeat_enable;
uniform float burn = 0.0;
// singe = 0..1: the card's edges burnt and left that way (2026-12-11): the rim nibbled, a thin line of ember in runs and a
// dusting of char just inside it, like the cards of the exhausted pile. For a card in the Ordo that will exhaust. Kept
// light (Cole, same day): it must not reach the card's words.
uniform float singe = 0.0;
uniform vec2 card_size = vec2(186.0, 252.0);
uniform float dim = 0.0;
uniform float turn = 0.0;                 // the card turned about its upright middle, in quarter turns: 0 facing us, 1 edge on. Seen as a stiff sheet is: the near side larger, and darker as it turns from the light
uniform vec4 ember : source_color = vec4(1.0, 0.6, 0.24, 1.0);

varying vec2 local;

void vertex() {
	local = VERTEX;
}

void fragment() {
	vec2 at = SCREEN_UV;
	float shade = 1.0;
	if (turn > 0.001) {
		const float EYE = 620.0;      // how far off one looks at it, its own px
		float a = min(turn, 0.999) * 1.5708, half_w = card_size.x * 0.5 + 6.0, grow = 1.0 - half_w * sin(a) / EYE;      // (drawn a little smaller, so that the near side stays inside what is drawn)
		vec2 p = local / max(grow, 0.2);
		float across = p.x * EYE / max(EYE * cos(a) + p.x * sin(a), 1.0);      // the point of the card one sees there
		float near_ = EYE / (EYE - across * sin(a));
		vec2 q = vec2(across, p.y / near_);
		if (abs(q.x) > card_size.x * 0.5 + 4.0 || abs(q.y) > card_size.y * 0.5 + 4.0 || EYE * cos(a) + p.x * sin(a) < 1.0) { discard; }
		mat2 to_screen = mat2(dFdx(SCREEN_UV), dFdy(SCREEN_UV)) * inverse(mat2(dFdx(local), dFdy(local)));
		at += to_screen * (q - local);
		shade = mix(1.0, 0.42, sin(a) * sin(a));
	}
	vec4 c = textureLod(screen_texture, at, 0.0);
	c.rgb *= shade;
	if (c.a > 0.0001) {
		c.rgb /= c.a;
	}
	if (dim > 0.0) {
		float l = dot(c.rgb, vec3(0.299, 0.587, 0.114));
		c.rgb = mix(c.rgb, vec3(l) * vec3(0.92, 0.88, 0.84), dim * 0.8) * (1.0 - 0.38 * dim);
	}
	if (singe > 0.0) {
		// the group's origin is the middle of the card (UiCard.body), so the rim is half a card from it each way
		float e = min(card_size.x * 0.5 - abs(local.x), card_size.y * 0.5 - abs(local.y)) / (card_size.x * 0.5);
		float n1 = texture(noise, local / 230.0 + vec2(0.13, 0.57)).g;
		float n2 = texture(noise, local / 70.0 + vec2(0.71, 0.29)).g;
		float b = e + (n1 - 0.5) * 0.06 + (n2 - 0.5) * 0.03;
		float gone = 0.022;
		float keep_s = smoothstep(gone - 0.012, gone + 0.012, b);
		float ch = 1.0 - smoothstep(gone + 0.006, gone + 0.085, b + (n2 - 0.5) * 0.05);
		float em = smoothstep(gone - 0.004, gone + 0.006, b) * (1.0 - smoothstep(gone + 0.010, gone + 0.028, b));
		em *= 1.0 - 0.92 * smoothstep(0.62, 0.70, n1);
		c.rgb = mix(c.rgb, vec3(0.07, 0.035, 0.02), ch * 0.62 * singe);
		c.rgb = mix(c.rgb, ember.rgb * 0.8, em * 0.8 * singe);
		c.a *= mix(1.0, keep_s, singe);
	}
	if (burn > 0.0) {
		float n = texture(noise, local / 420.0 + vec2(0.31, 0.17)).g * 0.96 + texture(noise, local / 260.0 + vec2(0.7, 0.2)).g * 0.04;
		float t = mix(0.2, 0.9, burn);
		float keep = smoothstep(t, t + 0.012, n);
		float charred = keep * (1.0 - smoothstep(t + 0.012, t + 0.07, n));
		float edge = (1.0 - smoothstep(0.0, 0.045, t - n)) * (1.0 - keep);
		c.rgb = mix(c.rgb, vec3(0.07, 0.035, 0.02), charred * 0.92);
		c.rgb = mix(c.rgb, mix(ember.rgb * 0.75, ember.rgb * 1.2, edge), edge);
		c.a *= max(keep, edge * step(0.0001, c.a));
	}
	COLOR *= c;
}

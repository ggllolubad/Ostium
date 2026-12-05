shader_type canvas_item;
// Fills whatever of the window nothing has drawn (scripts/stage.gd). The window clears to a key colour (magenta);
// every screen covers the 1600x1000 stage and bleeds out past it as far as its art goes, so the key only survives
// beyond the art on very wide or tall windows. There it becomes a blurred, darkened mirror of the stage's edge,
// fading toward the window's edge, so the scene seems to run on into shadow. Key under a translucent dark wash
// keeps the wash's darkening. Inside the stage, anything left undrawn is plain black.
uniform sampler2D scr : hint_screen_texture, filter_linear_mipmap, repeat_disable;
uniform vec2 vs = vec2(1600.0, 1000.0);
uniform vec2 off = vec2(0.0);
uniform vec2 stage = vec2(1600.0, 1000.0);

void fragment() {
	vec3 here = textureLod(scr, SCREEN_UV, 0.0).rgb;
	// the key, or the key under a dark wash: no green, red and blue equal
	if (here.g > 0.02 || abs(here.r - here.b) > 0.02 || here.r < 0.03) {
		discard;
	}
	float lit = here.r;
	vec2 p = UV * vs - off;   // stage coordinates
	if (p.x >= 0.0 && p.y >= 0.0 && p.x < stage.x && p.y < stage.y) {
		COLOR = vec4(vec3(0.02), 1.0);
	} else {
		float d = 0.0;
		vec2 m = p;
		if (m.x < 0.0) { d = max(d, -m.x); m.x = -m.x; }
		else if (m.x >= stage.x) { d = max(d, m.x - stage.x); m.x = 2.0 * stage.x - m.x; }
		if (m.y < 0.0) { d = max(d, -m.y); m.y = -m.y; }
		else if (m.y >= stage.y) { d = max(d, m.y - stage.y); m.y = 2.0 * stage.y - m.y; }
		m = clamp(m, vec2(16.0), stage - 16.0);
		vec3 c = vec3(0.0);
		float r = 18.0 + d * 0.12;
		float n = 0.0;
		for (int i = 0; i < 12; i++) {
			float t = 6.2831853 * float(i) / 12.0;
			vec2 q = clamp(m + vec2(cos(t), sin(t)) * r, vec2(16.0), stage - 16.0);
			vec3 s = textureLod(scr, (q + off) / vs, 3.0).rgb;
			c += s;
			n += 1.0;
		}
		c /= n;
		float l = dot(c, vec3(0.299, 0.587, 0.114));
		c = mix(vec3(l), c, 0.8);
		c *= mix(0.78, 0.34, smoothstep(0.0, 320.0, d));
		COLOR = vec4(c * lit, 1.0);
	}
}

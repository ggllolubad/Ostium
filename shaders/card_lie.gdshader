// The face of a card that lies in a scene (scripts/card_lie.gd): the room's light on it, the shade of its warp, a worn rim.
// COLOR carries the sheet's tilt (r, g) and its height (b).
shader_type canvas_item;
uniform sampler2D map : filter_linear, repeat_disable;
uniform vec4 map_rect = vec4(0.0, 0.0, 1600.0, 1000.0);
uniform bool mapped = false;
uniform vec3 plain : source_color = vec3(1.0);
uniform vec2 dir = vec2(0.6, -0.5);
uniform float up = 0.0;
uniform vec3 held = vec3(1.04, 0.93, 0.765);      // held up to the eye it is still by the lamp it lay under, only nearer
uniform float least = 0.36;       // words stay readable in the darkest room
uniform vec2 size = vec2(0.33, 0.447);
uniform vec2 seed = vec2(0.0);
uniform sampler2D noise : filter_linear, repeat_enable;
uniform vec3 tint = vec3(1.0);     // the colour of the place (not the node's modulate: COLOR carries the sheet's tilt)
// struck with the knife: it burns outward from the wound (0 whole, 1 gone)
uniform float burn = 0.0;
uniform vec2 wound = vec2(0.5);
varying vec2 at;
varying vec4 bent;

void vertex() {
	at = VERTEX;
	bent = COLOR;
}

// smooth noise of our own: the game's noise picture has a grain that shows as loose pixels along a line
float lump(vec2 p) {
	vec2 i = floor(p);
	vec2 f = p - i;
	f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
	vec4 h = fract(sin(vec4(dot(i, vec2(127.1, 311.7)), dot(i + vec2(1.0, 0.0), vec2(127.1, 311.7)), dot(i + vec2(0.0, 1.0), vec2(127.1, 311.7)), dot(i + vec2(1.0, 1.0), vec2(127.1, 311.7)))) * 43758.5453);
	return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y);
}
float lumps(vec2 p) {
	return lump(p) * 0.57 + lump(p * 2.1 + 7.3) * 0.28 + lump(p * 4.3 + 3.1) * 0.15;
}

// Where the card is burning (the same in card_lie.gdshader and card_flames.gdshader): 0 on the line, more where it is still whole.
float line(vec2 uv) {
	float r = length((uv - wound) * size) / length(size);
	return r + 0.24 * (lumps(uv * vec2(4.2, 5.6) + seed * 31.0) - 0.5) - burn * 1.06 + 0.07;
}

void fragment() {
	vec4 c = texture(TEXTURE, UV);
	vec2 tilt = bent.rg * 2.0 - 1.0;
	vec3 L = mapped ? texture(map, (at - map_rect.xy) / map_rect.zw).rgb : plain * bent.a;
	float g = dot(L, vec3(0.333));
	// paper takes the colour of the light twice: off the lamp and off the ground beside it
	L = mix(vec3(g), L, 1.2);
	L = vec3(least) * mix(vec3(1.0), L / max(g, 0.05), 0.8) + (0.94 - least) * L;
	// a slope that faces the light is brighter, one that turns away is darker
	float s = -dot(tilt, normalize(dir + vec2(1e-4)));
	L *= 1.0 + clamp(s * 1.15, -0.42, 0.20);
	// its rim: rubbed pale where fingers held it, dirt behind that, small bites
	vec2 e = min(UV, 1.0 - UV) * size;
	float d = min(e.x, e.y);
	float cr = length(max(vec2(0.022) - e, 0.0)) / 0.022;
	// smooth noise, and one pixel measured on the sheet itself: the grain of the noise picture is finer than a pixel here, and along a slanted side it showed as a row of teeth
	float n = lumps(UV * vec2(11.0, 15.0) + seed * 31.0);
	float n2 = lumps(UV * vec2(15.0, 20.0) + seed.yx * 31.0 + 5.0);
	vec2 m_ = UV * size;
	float px = max(max(length(vec2(dFdx(m_.x), dFdy(m_.x))), length(vec2(dFdx(m_.y), dFdy(m_.y)))), 0.00005);
	float rub = smoothstep(0.0036 + px, 0.0006, d - 0.0030 * (n2 - 0.35)) * smoothstep(0.35, 0.62, n + 0.35 * cr);
	c.rgb = mix(c.rgb, vec3(0.74, 0.67, 0.53) * (0.75 + 0.5 * n2), rub * 0.8 * c.a);
	c.rgb *= 1.0 - 0.20 * smoothstep(0.02, 0.0, d) * n;
	c.a *= smoothstep(0.0, max(px * 1.9, 0.0008), d - 0.0010 * smoothstep(0.56, 0.76, n2 + 0.2 * cr) - 0.0018 * max(cr - 0.9, 0.0) * 8.0);
	c.rgb *= mix(L, held * (1.02 - 0.12 * UV.y), up) * tint;
	if (burn > 0.0) {
		float m = line(UV);
		float brown = 1.0 - smoothstep(0.03, 0.13, m);
		float black = 1.0 - smoothstep(0.012, 0.045, m);
		float pen = max(fwidth(m), 0.0015);
		float ember = 1.0 - smoothstep(0.006, 0.006 + pen * 2.0 + 0.006, m);
		c.rgb = mix(c.rgb, c.rgb * vec3(0.52, 0.33, 0.18), brown);
		c.rgb = mix(c.rgb, vec3(0.045, 0.028, 0.022), black * 0.94);
		c.rgb = mix(c.rgb, mix(vec3(0.95, 0.24, 0.04), vec3(1.0, 0.80, 0.36), 0.5 + 0.5 * sin(TIME * 9.0 + UV.y * 40.0)), ember);
		c.a *= smoothstep(-pen, pen, m);
	}
	COLOR = c;
}

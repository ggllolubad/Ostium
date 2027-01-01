// The edge of a card that lies in a scene: pressed sheets of paper, dark along the ground. UV.x metres round the card, UV.y 0 at the face, 1 below.
shader_type canvas_item;
uniform sampler2D map : filter_linear, repeat_disable;
uniform vec4 map_rect = vec4(0.0, 0.0, 1600.0, 1000.0);
uniform bool mapped = false;
uniform vec3 plain : source_color = vec3(1.0);
uniform vec2 dir = vec2(0.6, -0.5);
uniform float up = 0.0;
uniform vec3 tint = vec3(1.0);
varying vec2 at;
varying vec4 side;

void vertex() {
	at = VERTEX;
	side = COLOR;
}

void fragment() {
	vec3 L = mapped ? texture(map, (at - map_rect.xy) / map_rect.zw).rgb : plain;
	float px = max(fwidth(UV.y), 0.001);                                             // how much of the edge one pixel covers: single sheets are seen only where there is room for them
	float ply = mix(0.5, 0.5 + 0.5 * sin(UV.y * 25.0 + sin(UV.x * 90.0) * 0.8), 1.0 - smoothstep(0.05, 0.13, px));
	vec3 c = mix(vec3(0.44, 0.37, 0.27), vec3(0.80, 0.73, 0.58), 0.35 + 0.65 * ply);
	float s = -dot(side.rg * 2.0 - 1.0, normalize(dir + vec2(1e-4)));
	c *= (0.40 + 0.60 * L) * (0.74 + 0.34 * s);
	c *= 1.0 - 0.80 * smoothstep(0.30, 1.0, UV.y);
	COLOR = vec4(c * tint, side.a * smoothstep(1.0, 1.0 - max(0.14, px * 1.5), UV.y) * smoothstep(0.7, 2.4, 1.0 / px));      // thinner than a pixel or two it is no edge but a row of teeth: it fades
}

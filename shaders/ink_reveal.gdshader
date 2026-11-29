// Titles written in (2026-11-28): the text appears left to right behind a ragged, wet ink front that dries as it passes.
shader_type canvas_item;

uniform float progress = 1.0;
uniform vec2 box = vec2(400.0, 60.0);
uniform sampler2D noise : filter_linear, repeat_enable;
varying vec2 local;

void vertex() {
	local = VERTEX;
}

void fragment() {
	float x = local.x / max(box.x, 1.0) + (local.y / max(box.y, 1.0)) * 0.06;
	x += (texture(noise, local / 90.0).g - 0.5) * 0.08;
	float front = progress * 1.25 - 0.1;
	float a = 1.0 - smoothstep(front - 0.06, front, x);
	float wet = (1.0 - smoothstep(0.0, 0.12, front - x)) * a;
	COLOR.rgb = mix(COLOR.rgb, COLOR.rgb * 0.55, wet * 0.6);
	COLOR.a *= a;
}

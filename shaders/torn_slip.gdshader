shader_type canvas_item;
// a strip torn from a page: its picture, with an uneven paper edge (scripts/ui_feel.gd)
uniform sampler2D noise : filter_linear, repeat_enable;
uniform vec2 box = vec2(400.0, 80.0);
void fragment() {
	vec2 p = UV * box;
	float d = min(min(p.x, p.y), min(box.x - p.x, box.y - p.y));
	float n = texture(noise, p / 90.0).g * 7.0 + texture(noise, p / 23.0).g * 3.0;
	float e = d - n;
	COLOR.a *= smoothstep(-0.7, 0.7, e);
	COLOR.rgb = mix(vec3(0.17, 0.11, 0.07), COLOR.rgb, smoothstep(0.4, 1.9, e));
}

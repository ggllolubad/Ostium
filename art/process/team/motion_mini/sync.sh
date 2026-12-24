W=/home/claude/ostium; cd /home/claude/team/tmp/motionB/mini
rsync -a --delete $W/data/motions/ data/motions/ 2>/dev/null || { rm -rf data/motions; cp -r $W/data/motions data/motions; }; mkdir -p data/rigs_li; cp -u $W/data/rigs_li/*.json data/rigs_li/
cp ${MG:-$W/scripts}/motion.gd ${MG:-$W/scripts}/motion_player.gd scripts/
python3 - <<'P'
import re,os
s=open(os.environ.get('MG','/home/claude/ostium/scripts')+'/bone_rig.gd').read()
s=s.replace('const RIG_LIT := preload("res://shaders/rig_lit.gdshader")','').replace('material = RoomLight.material(RIG_LIT)','pass')
i=s.index('func _layer_texture');j=s.index('static var _neutral_tex')
s=s[:i]+'''func _layer_texture(file: String) -> Texture2D:
	var p := "/home/claude/ostium/assets/art/rigs_li/%s/%s.webp" % [key, file]
	if not FileAccess.file_exists(p):
		return null
	return ImageTexture.create_from_image(Image.load_from_file(p))

'''+s[j:]
open('/home/claude/team/tmp/motionB/mini/scripts/bone_rig.gd','w').write(s)
P

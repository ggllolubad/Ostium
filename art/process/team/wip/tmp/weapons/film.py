from PIL import Image
import subprocess,glob
B=(420,240,1500,940)
f=[Image.open(p).convert('RGB').crop(B) for p in sorted(glob.glob('blow/blow_*.png'))]
seq=[f[0]]*20+f+[f[-1]]*20+[x for x in f[:60] for _ in range(4)]+[f[59]]*20
p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x700','-r','60','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','18','p3_blow.mp4'],stdin=subprocess.PIPE)
for x in seq:p.stdin.write(x.tobytes())
p.stdin.close();p.wait()
o=Image.new('RGB',(2340,1310))
for k,i in enumerate([0,20,30,32,36,48]):
    c=f[i].crop((130,0,930,672)).resize((775,651),Image.LANCZOS);o.paste(c,((k%3)*782,(k//3)*658))
o.save('p3_blow_strip.jpg',quality=88)

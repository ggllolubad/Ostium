from PIL import Image
import subprocess,glob
B=(420,240,1500,940)
f=[Image.open(p).convert('RGB').crop(B) for p in sorted(glob.glob('bwf/**/blow_*.jpg',recursive=True))];print(len(f))
seq=[f[0]]*20+f+[f[-1]]*24+[x for x in f[:100] for _ in range(4)]+[f[99]]*20
p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x700','-r','60','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','18','heavy.mp4'],stdin=subprocess.PIPE)
for x in seq:p.stdin.write(x.tobytes())
p.stdin.close();p.wait()
o=Image.new('RGB',(4*560,3*400))
for k,i in enumerate([0,10,30,40,45,48,51,54,58,66,74,82]):o.paste(f[i].crop((60,0,860,571)).resize((560,400),Image.LANCZOS),((k%4)*560,k//4*400))
o.save('heavy.jpg',quality=88)

"""Puts the element films together with the name of each written on it: Ostium_elements.mp4"""
import subprocess,re,glob
import sys
S=sys.argv[1].rstrip('/')+'/'      # the folder the films are in: F_six, F_foundry, F_c1, F_c2 (.mp4 and .log)
font=[f for f in glob.glob('assets/fonts/**/*.ttf',recursive=True)][0]
N={"void+water":"Drown","fire+frost":"Thermal Shock","fire+lightning":"Plasma","fire+water":"Scald","fire+toxin":"Combust","fire+void":"Hollow Flame","frost+lightning":"Lockdown","frost+water":"Freeze","frost+toxin":"Cryo-rot","frost+void":"Absolute Zero","lightning+water":"Electrocute","lightning+toxin":"Neurotoxin","lightning+void":"Discharge","toxin+water":"Toxic Pool","toxin+void":"Blight"}
def lab(src,cut=20):
    ev=[l.split() for l in open(S+src+'.log') if re.match(r'^[a-z+]+ \d+$',l)]
    fs=[int(b) for _,b in ev]+[10**6]; v=[]
    for (a,b),e in zip(ev,fs[1:]): v.append(f"drawtext=fontfile={font}:text='{N.get(a,a.capitalize())}':x=40:y=96:fontsize=44:fontcolor=white:borderw=4:bordercolor=black:enable='between(n,{b},{e-1})'")
    subprocess.run(['ffmpeg','-v','error','-y','-i',S+src+'.mp4','-vf',','.join(v)+f",trim=start_frame={cut},setpts=PTS-STARTPTS,crop=1600:660:0:80",'-r','30','-c:v','libx264','-crf','21','-pix_fmt','yuv420p',S+'L_'+src+'.mp4'],check=True)
A=('F_six','F_foundry','F_c1','F_c2')
for a in A: lab(a)
open(S+'cc.txt','w').write(''.join(f"file '{S}L_{a}.mp4'\n" for a in A))
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',S+'cc.txt','-c','copy',S+'Ostium_elements.mp4'],check=True)

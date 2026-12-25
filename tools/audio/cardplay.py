"""New options for the one shared card sound: writes the recipe, renders to the work dir only, adds them to the listening page's list."""
import sys,json,os,subprocess,numpy as np,soundfile as sf
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import callings2 as c, dsp
b1='Sonniss.com-GDC2026-GameAudioBundle2of5/Epic Stock Media - Board Game - Sound Set Kit for Tabletop and Digital Games/'
c.SRC.update(card=b1+'PAPRHndl_Game Play Cards Dry Show Flip Toss Disgard Near 12_ESM_BG.wav',piece=b1+'GAMEBoard_Game Play Piece Action Organic Connect Dots Fall Bounce 04_ESM_BG.wav',
 wood='Sonniss.com-GDC2023-GameAudioBundle1of14/344 Audio - Ultimate Chess SFX/Castling Movements 08.wav',leaf='Sonniss.com-GDC2026-GameAudioBundle2of5/Cinematic Sound Design - Paper Foley/Encyclopedia Glossy Page Turn Muted.wav')
L=c.L
T=[('A quick slide, then a firm tap on the table',[L('card',0,.1,0,-5,-2,200,4500,atk=.02,hold=.05,dec=.06),L('wood',.326,.55,.085,0,-2,110,5000,hold=.02,dec=.12),L('card',.1,.135,.085,-6,-2,300,5000,hold=.02,dec=.03)]),
 ('Soft: a page-like slide and a muffled set-down',[L('leaf',.155,.36,0,0,-1,140,4500,hold=.12,dec=.1),L('wood',.697,.9,.055,-6,-6,90,2200,hold=.02,dec=.12)]),
 ('Heavy: slapped flat on oak',[L('piece',.006,.1,0,-4,-8,150,4000,hold=.02,dec=.07),L('wood',1.625,1.9,.002,0,-6,85,3800,hold=.03,dec=.17),L('card',.04,.16,.0,-9,-3,200,4000,hold=.03,dec=.09)])]
r=dict(event='card.play',bus='sfx',variants=3,seed=1300,lufs=-19,layers=[dict(l,only=[v]) for v,(t,ls) in enumerate(T) for l in ls],chain=[dict(fx='hpf',hz=60),dict(fx='comp',thresh=-18,ratio=2.5,attack=6,release=80)],tail=.12,max_len=.45,fade_out=.05,takes=[t for t,_ in T],by='cardplay')
rec=os.path.join(c.config.WORK_DIR,'rec'); os.makedirs(rec,exist_ok=True); rp=os.path.join(rec,'card.play.json'); json.dump(r,open(rp,'w'),indent=1); subprocess.check_call([sys.executable,os.path.join(c.H,'render.py'),'--audition',rp])
D=sys.argv[1].rstrip('/')+'/'; W=os.path.join(c.config.WORK_DIR,'audition/card/play/play_0%d.wav')      # D: the page folder that callings2.py page made
def put(f,n):
    x,rr=sf.read(f,always_2d=True); sf.write(D+n,x,rr,subtype='PCM_16'); m=x.mean(1);s=abs(np.fft.rfft(m));q=np.fft.rfftfreq(len(m),1/rr);e=abs(x).max(1)
    print(n,round(len(m)/rr,2),'cent',int((s*q).sum()/s.sum()),'pk',round(e.max(),2),'peak at ms',int(e.argmax()/rr*1000),'lufs',round(dsp.lufs(x.T.astype('float32')),1),'>6k',round(float((s[q>6000]**2).sum()/(s**2).sum()),2),'<100',round(float((s[q<100]**2).sum()/(s**2).sum()),2))
    return dict(file=n,dur=round(len(x)/rr,2),wave=[round(float(abs(z).max()),3) for z in np.array_split(x,56)])
J=[e for e in json.load(open(D+'takes.json')) if e['id']!='card.play']
tk=[dict(k='A',text='What the game plays now: a dry card flick',**put(os.path.join(c.config.GAME_AUDIO_DIR,'card/play/play_04.wav'),'v_card.wav'))]+[dict(k=k,text=t,**put(W%(i+1),f'p_card_play_shared_{k}.wav')) for i,(k,(t,_)) in enumerate(zip('BCD',T))]
json.dump([dict(id='card.play',who='Every hero',name='Playing a card',when='each time any card is played, whoever plays it',now=None,takes=tk)]+J,open(D+'takes.json','w'),indent=1)

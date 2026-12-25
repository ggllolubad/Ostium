"""Takes for the Billman's and the Pursuivant's own sounds (2026-12-24): three of each, for Cole to choose from on the listening page. RECORDINGS ONLY, nothing synthesized (Cole, 2026-12-24,
20:19: "use the sound packages don't synthesize sound entirely yourself"). Their layers: the game's own finished sounds (cut from the Sonniss packages on his PC) and the CC0 orchestra
library of the music (a real ratchet, claves, a plucked contrabass, chain, anvil). When his PC is linked, the same recipes can be cut from the packages' own files.
    python3 tools/audio/callings2.py <out dir>     writes <event>_<A|B|C>.wav, now_<event>.wav (what plays today) and takes.json"""
import json, os, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
A_ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/audio/'); SR = 48000
def load(p, a=0.0, b=None):
    d, r = sf.read(A_ + p); d = d if d.ndim > 1 else np.stack([d, d], 1); d = d if r == SR else resample_poly(d, SR, r, axis=0); return d[int(a * SR):None if b is None else int(b * SR)]
def bp(d, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), d, axis=0)
def st(d, s): return resample_poly(d, 1000, int(round(1000 * 2 ** (s / 12))), axis=0)      # pitched and as much longer or shorter
def env(d, i=.001, o=.04): t = np.arange(len(d)) / SR; return d * (np.clip(t / max(i, 1e-4), 0, 1) * np.clip((len(d) / SR - t) / o, 0, 1))[:, None]
def mix(ln, *ls):
    o = np.zeros((int(ln * SR), 2))
    for d, at, db in ls: i = int(at * SR); d = d[:len(o) - i]; o[i:i + len(d)] += d / max(abs(d).max(), 1e-6) * 10 ** (db / 20)
    return env(o, .0008, min(.08, ln / 4))
# ---- recordings of the VS Chamber Orchestra Community Edition (CC0, the library the music is played on): github.com/sgossner/VSCO-2-CE
V_ = os.environ.get('OSTIUM_VSCO', '/home/claude/team/tmp/vsco') + '/'
def rec(p, ln, st_=0.0, lo=60, hi=9000, at=0, o=.05):
    """a recording from where its at-th blow begins, pitched, ln seconds long"""
    d, r = sf.read(V_ + p); d = resample_poly(d, SR, r, axis=0); e = np.abs(d).max(1); w = int(.003 * SR); e = np.convolve(e, np.ones(w) / w, 'same'); th = .25 * e.max(); on = [i for i in np.flatnonzero((e[1:] > th) & (e[:-1] <= th))]; k = []
    for i in on:
        if not k or i - k[-1] > .035 * SR: k.append(int(i))
    i = max(0, (k[min(at, len(k) - 1)] if k else 0) - int(.004 * SR)); return env(bp(st(d[i:i + int(ln * SR * 2.2)], st_), lo, hi)[:int(ln * SR)], .0005, o)
string = lambda note, ln, s=0, rr=1: rec(f'Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_{note}_v3_rr{rr}.wav', ln, s, 45, 7000, o=ln * .7)      # a heavy gut string let go
knock = lambda s=-12, ln=.13, v=3, rr=1: rec(f'Percussion/Claves1_Hit_v{v}_rr{rr}_Sum.wav', ln, s, 90, 6500, o=ln * .6)      # hardwood on hardwood, deep enough to be a pole
crank = lambda ln, s=0, rr=1: rec('Percussion/Ratchet1-Fast_v1_rr1_Sum.wav', ln, s, 180, 6000, at=3, o=.04)
pawl = lambda s=0, at=0: rec('Percussion/Ratchet1-Slow_v1_rr1_Sum.wav', .06, s, 250, 7000, at=at, o=.03)      # one tooth of a real ratchet
rattle = lambda ln, s=-8: rec('Percussion/Guiro-Fast_v1_Sum.wav', ln, s, 120, 4000, o=ln * .7)
chain = lambda ln, s=0: rec('Miscellania Raw/Misc 1/chain_grind.wav', ln, s, 300, 8000, o=ln * .5)
anvil = lambda ln, s=0, v=1: rec(f'Percussion/Anvil_Hit1_v{v}_Sum.wav', ln, s, 200, 7000, o=ln * .7)
card, toggle, reel, lock, thrust, cleave, swing, raise_, grab, lash, pierce, blunt, blade, move, toss = [load(p) for p in ('card/play/play_04.wav', 'ui/toggle/toggle_02.wav', 'act/reel/reel_03.wav', 'status/lockdown/lockdown_02.wav', 'act/thrust/thrust_01.wav', 'act/cleave/cleave_03.wav', 'act/swing/swing_01.wav', 'act/raise/raise_02.wav', 'act/grab/grab_03.wav', 'act/lash/lash_02.wav', 'hit/pierce/pierce_01.wav', 'hit/blunt/blunt_03.wav', 'hit/blade/blade_04.wav', 'move/move_02.wav', 'act/throw/throw_04.wav')]
steel = bp(st(load('card/play/duelist/duelist_04.wav', .03), -5), 700, 5000); bell = load('card/play/oracle/oracle_01.wav', .02); mur1, mur2 = load('voice/hero_male/cast/cast_01.wav'), load('voice/hero_male/cast/cast_04.wav'); mailed = load('armor/gain/gain_03.wav'); page = load('ui/tab/' + [x for x in sorted(os.listdir(A_ + 'ui/tab')) if x.endswith('.wav')][0]); seal = env(load('ordo/commit/commit_02.wav')[:int(.34 * SR)], .001, .12)
def teeth(n, t0, t1, up=3): return [(pawl(up * i / n, i), t0 + (t1 - t0) * (i / max(1, n - 1)) ** .85, -6 + 3 * i / n) for i in range(n)]
loose = lambda note, s=0, dk=-3: [(knock(-7, .1), 0, -3), (env(bp(st(lock, 1), 300, 5000), .0005, .05)[:int(.09 * SR)], 0, -5), (string(note, .34, s), .003, dk)]
S = [
 dict(id='card.play.billman', who='Billman', name='Playing a card', now='card/play/play_04.wav', when='each time a Billman card is played', takes=[
  ('The butt of the bill knocked on boards, a breath of steel', lambda: mix(.32, (card, 0, 0), (knock(-13), .012, -3), (env(steel, .02, .1), .05, -11))),
  ('Two knocks of the pole, wood only', lambda: mix(.34, (card, 0, 0), (knock(-14), .01, -3), (knock(-11, .12, 2, 2), .12, -8))),
  ('Steel first: the blade drawn past a sleeve', lambda: mix(.36, (card, 0, -1), (env(st(steel, 2), .03, .12), .02, -5), (knock(-13), .02, -11)))]),
 dict(id='act.bill', who='Billman', name='Swinging the bill', now='act/swing/swing_01.wav', when='every sweeping blow, before it lands', takes=[
  ('Long and heavy, one slow pass', lambda: mix(.46, (st(cleave, -5), 0, 0), (env(st(raise_, -2), .02, .15), 0, -10))),
  ('Leather creaks, then the blade comes round', lambda: mix(.50, (env(bp(raise_, 200, 4000), .01, .12), 0, -5), (st(swing, -6), .14, 0))),
  ('Quicker, with an edge to it', lambda: mix(.38, (st(cleave, -2), 0, 0), (env(steel, .06, .12), .08, -13)))]),
 dict(id='act.hook', who='Billman', name='Hooking a foe and pulling', now='move/move_02.wav', when='each time a card pulls a foe forward', takes=[
  ('The hook bites on metal, a chain drags, feet slide', lambda: mix(.62, (env(bp(st(lock, -1), 250, 6000), .0005, .08), 0, -2), (chain(.34, -3), .06, -9), (move, .13, -1))),
  ('Caught in cloth and strap, a hard tug', lambda: mix(.56, (grab, 0, -1), (env(st(raise_, -4), .02, .12), .08, -5), (move, .17, -4))),
  ('A clean catch and a short haul on the pole', lambda: mix(.54, (anvil(.14, -4), 0, -7), (knock(-9, .1), .005, -3), (st(swing, -4), .07, -3), (move, .18, -7)))]),
 dict(id='armor.break', who='Billman', name='Tearing armour off', now=None, when='each time a foe loses Armor (any hero can do it, the Billman most)', takes=[
  ('A strap snaps, a plate scrapes loose', lambda: mix(.52, (env(bp(lash, 500, 7000), .0005, .06), 0, -4), (env(bp(st(lock, -2), 220, 5500), .0005, .1), .05, -1), (env(st(steel, -6), .01, .2), .08, -7))),
  ('Mail torn: links dragged apart', lambda: mix(.52, (env(bp(lash, 500, 7000), .0005, .06), 0, -8), (chain(.42, 2), .02, 0), (env(st(mailed, 1), .002, .12), .05, -5))),
  ('A dented plate wrenched off and dropped', lambda: mix(.72, (env(bp(st(raise_, -3), 160, 3500), .02, .1), 0, -5), (env(st(mailed, -4), .001, .15), .18, 0), (anvil(.22, -7), .40, -9)))]),
 dict(id='card.play.pursuivant', who='Pursuivant', name='Playing a card', now='card/play/play_04.wav', when='each time a Pursuivant card is played', takes=[
  ('Three teeth of the windlass, then the catch', lambda: mix(.38, (card, 0, 0), *teeth(3, .05, .15), (env(bp(st(lock, 0), 200, 4500), .0005, .06)[:int(.12 * SR)], .21, -5))),
  ('One solid catch of the lock', lambda: mix(.28, (card, 0, 0), (env(bp(st(lock, -2), 180, 4200), .0005, .08)[:int(.15 * SR)], .05, -3), (knock(-10, .1), .05, -9))),
  ('The string touched with a thumb', lambda: mix(.42, (card, 0, 0), (string('E1', .34), .045, -7), (pawl(-2), .05, -10)))]),
 dict(id='bow.span', who='Pursuivant', name='Spanning the bow', now=None, when='each time the bow is Spanned', takes=[
  ('Windlass turned tooth by tooth, a creak, the nut drops in', lambda: mix(.80, *teeth(6, 0, .46, 3), (env(bp(st(raise_, -7), 120, 2600), .06, .2), .05, -9), (env(bp(st(lock, -3), 180, 4500), .0005, .09), .56, 0))),
  ('One fast turn of the crank, a heavy catch', lambda: mix(.62, (crank(.36), 0, -3), (env(bp(st(lock, -4), 150, 4200), .0005, .1), .37, 0))),
  ("Goat's-foot lever: a long groan, then wood on wood", lambda: mix(.72, (env(bp(st(raise_, -10), 90, 2200), .08, .15), 0, -3), (knock(-14), .48, -2), (env(bp(st(lock, -2), 200, 4500), .0005, .06), .485, -3)))]),
 dict(id='act.shot', who='Pursuivant', name='Loosing a bolt', now='act/thrust/thrust_01.wav', when='every Shot, as the bolt leaves', takes=[
  ('Heavy arbalest: a hard clack, a deep string, the bolt gone', lambda: mix(.46, *loose('E1'), (env(st(thrust, 3), .002, .08), .015, -7))),
  ('Lighter bow: a tighter, higher string', lambda: mix(.36, *loose('E1', 8, -4), (env(st(thrust, 5), .002, .06), .012, -8))),
  ('Mostly wood and air, hardly any string', lambda: mix(.40, *loose('C1', 0, -14), (env(st(toss, 4), .002, .08), .01, -3), (env(bp(blunt, 90, 1400), .0005, .08), 0, -7)))]),
 dict(id='hit.bolt', who='Pursuivant', name='A bolt striking home', now='hit/pierce/pierce_01.wav', when='when a Shot lands', takes=[
  ('A thock into wood, and the shaft rattles', lambda: mix(.44, (pierce, 0, 0), (knock(-12), .002, -3), (rattle(.2), .03, -14))),
  ('Deep and short', lambda: mix(.34, (st(pierce, -3), 0, 0), (env(bp(blunt, 80, 2600), .0005, .1), 0, -4))),
  ('Through mail: links snap, then the thock', lambda: mix(.44, (chain(.14, 4), 0, -6), (env(bp(st(blade, 3), 900, 8000), .0005, .08), 0, -9), (pierce, .012, -1), (knock(-12), .02, -4)))]),
 dict(id='confess', who='Pursuivant', name='A foe made to Confess', now=None, when='each time a foe Confesses', takes=[
  ('A low murmur under one far bell', lambda: mix(1.0, (env(bp(st(mur1, -4), 120, 3200), .04, .25), .05, -2), (env(st(bell, -7), .001, .4), 0, -4))),
  ('The words written down: a page turned, a scratch, the seal', lambda: mix(.86, (bp(page, 200, 4500), 0, -5), (env(bp(st(card, 5), 900, 4200), .002, .05), .22, -8), (env(bp(st(card, 3), 800, 4000), .002, .05), .34, -8), (bp(seal, 90, 6000), .5, 0))),
  ('Whisper only, close to the ear', lambda: mix(.86, (env(bp(mur2, 700, 6500), .05, .25), 0, 0), (env(bp(st(mur1, 2), 900, 6000), .08, .25), .10, -7)))]),
]
def level(o, tgt=-19.):
    a = np.abs(o).max(1); q = o[a > .03 * a.max()]; o = o * 10 ** (tgt / 20) / np.sqrt((q ** 2).mean()); p = np.abs(o).max(); return o * min(1, .85 / p)
if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); J = []
    for e in S:
        n = e['id'].replace('.', '_'); r = dict(id=e['id'], who=e['who'], name=e['name'], when=e['when'], now=None, takes=[])
        def put(f, d): sf.write(os.path.join(out, f), d, SR, subtype='PCM_16'); s = np.abs(np.fft.rfft(d.mean(1))); q = np.fft.rfftfreq(len(d), 1 / SR); return dict(file=f, dur=round(len(d) / SR, 2), wave=[round(float(np.abs(x).max()), 3) for x in np.array_split(d, 56)]), int((s * q).sum() / s.sum()), round(float(np.abs(d).max()), 2), round(float((s[q < 120] ** 2).sum() / (s ** 2).sum()), 2)
        if e['now']: r['now'] = put('now_' + n + '.wav', level(load(e['now'])))[0]
        for k, (t, f) in zip('ABC', e['takes']): m, c, p, sub = put(f'{n}_{k}.wav', level(f())); r['takes'].append(dict(k=k, text=t, **m)); print(f'{n}_{k}', m['dur'], 's  middle', c, 'Hz  peak', p, ' below 120 Hz', sub)
        J.append(r)
    json.dump(J, open(os.path.join(out, 'takes.json'), 'w'), indent=1)

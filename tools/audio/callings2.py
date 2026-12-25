"""The Billman's and the Pursuivant's own sounds (2026-12-25), cut from the recordings in C:\\Ostium Audio Files on Cole's PC (Sonniss GDC bundles; nothing synthesized, Cole 2026-12-24).
Ten sounds, three takes each. Writes the recipes, so render.py makes the takes, keep.py locks the ones Cole picks and assets/audio/sources.json logs every recording, as for every other sound.

    OSTIUM_SFX_LIBS="<staged copy of Ostium Audio Files>" python3 tools/audio/callings2.py          recipes + takes into assets/audio, one take of each playing in the game
    python3 tools/audio/callings2.py page <dir>                                                    the listening page's files (page: listen_callings2/index.html)
    python3 tools/audio/callings2.py pick act.bolt=B hit.bolt=A ...                                 Cole's picks: that take plays, the others are deleted, the recipe is locked
The first run needs the recordings staged; the other two need only the rendered takes. Until he picks, take A plays."""
import json, os, shutil, subprocess, sys
import numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import config  # noqa: E402
B1, B2, B3 = 'Sonniss.com - GDC - Game Audio Bundle ', 'Sonniss.com-GDC2023-GameAudioBundle', 'Sonniss.com-GDC2026-GameAudioBundle'
DD1, DD2, HW = B2 + '2of14/David Dumais Audio - Melee Weapons Sound Effects Pack 1/', B3 + '2of5/David Dumais Audio - Melee Weapons Sound Effects Pack 2/', B3 + '1of5/344 Audio - Historical Weapons Vol. 2/'
SRC = dict(
    card=B3 + '2of5/Epic Stock Media - Board Game - Sound Set Kit for Tabletop and Digital Games/PAPRHndl_Game Play Cards Dry Show Flip Toss Disgard Near 12_ESM_BG.wav',
    pole=HW + 'WEAPBlnt_Spear And Stick Impact, Wooden MKH 2_344 Audio_Medieval Weapons Vol 2.wav',            # a spear shaft struck, sixteen times
    slide=HW + 'WEAPSwrd_Sword Slide Cuts, Metallic, Impact CM4 2_344 Audio_Medieval Weapons Vol 2.wav',       # steel cutting along steel
    shing=B1 + '4of5/Soundopolis - Blades/Knife_Sword_Shing_Fienup_001.wav', clash=B1 + '4of5/Soundopolis - Blades/Knife_Sword_Hit_Multiple_Fienup_003.wav', ring=B1 + '4of5/Soundopolis - Blades/Machete_Hit_Ring_Fienup_001.wav',
    sheath=DD1 + 'METLFric_Designed Metal Sword Sheath 04_DDUMAIS_NONE.wav', large=DD1 + 'SWSH_Swing 3 Large 03_DDUMAIS_NONE.wav', slash=DD1 + 'SWSH_Sword Slash Impact V2 Assorted 18_DDUMAIS_NONE.wav', crack=DD1 + 'WOODImpt_Impact Wood 23_DDUMAIS_NONE.wav',
    long=DD2 + 'METLFric_SWING SCRAPE Swift Melee Weapon Swing With A Long Blade 14_DDUMAIS_MWP2.wav', body=DD2 + 'METLImpt_METAL SWING HIT Weapon Swing To Metallic Body Impact And Resonant Tail 01_DDUMAIS_MWP2.wav', thud=DD2 + 'SWSH_SWING IMPACTS Quick Heavy Weapon Swing To Thud Impact Var 01_DDUMAIS_MWP2.wav',
    stick=B2 + '3of14/Justsoundeffects - Transition Whooshes Vol. 1/SWSH_Woodstick Swish 03_JSE_TW1.wav', rod=B1 + '4of5/Soundopolis - Gore Toolkit HD/Whoosh_Swing_Fishing Pole_Full_Fienup_CLASSIC_001.wav', foil=B1 + '2of5/Eiravaein Works - Vaeyan II/FencingFoil,swoosh,roomambience,lively,quick,aggressive.M.wav',
    leather=B1 + '3of5/RDGSFX005 - Squeaks and Creaks_v2/SQUEAKS AND CREAKS Leather Jacket Creaks 05.M.wav', rope=B3 + '1of5/344 Audio - Climbing Gear Foley Vol. 1/EQUISprt_Climbing Gear, Flicking Carabiner On Rope_344 Audio_Climbing Gear Foley Vol 1.wav',
    links=B2 + '2of14/InspectorJ - Essentials 04 Chains/CHAINMvmt_InsJ_Chains_Metal_Movement_Distant_Very-Short_03-01.wav', chain=B2 + '2of14/InspectorJ - Essentials 04 Chains/CHAINImpt_InsJ_Chains_Metal_Dropping_Close_01-03.wav', plate=B2 + '12of14/Sonic Bat - Videogame Foley Essentials Vol. I/SBvfe1_Dragging Metal Plate 012.wav',
    ratchet=B2 + '1of14/344 Audio - Nuts And Bolts/Ratchet Clicking, Spin Once To Slow, Spin Twice To Slow, Spin Intermittent.wav', latch=B2 + '1of14/344 Audio - Ultimate Chess SFX/Closing Latches 4.wav', thunk=B3 + '2of5/Epic Stock Media - HD Lock And Mechanism Sound Design Kit/MECHLtch_Click Deep Mechanism Latch Button Nearfield Thunk 02_ESM_HDLM.wav',
    creak=B2 + '2of14/BluezoneCorp - Forest Textures/Bluezone_BC0279_forest_tree_wood_texture_creaking_016.wav', slot=B1 + '5of5/TheLibrarybyEmptySea - Gateway Part1/wood_door_viewing_slide_speakeasy_open_close_01.wav', pulley=B1 + '4of5/Secret Source - 001 Boat Pulley/BOAT_042-PU011_Fast_Pulley_Tension_Release_w_Wood_Creaks_Series.wav',
    string=B1 + '3of5/RDGSFX009 - Twisted Zither/ZITHER String Plucks 10 CNTCT.wav', quiver=B1 + '3of5/Membrans - Cartoon Arrow Sound Pack 01/Cartoon Arrow 44.wav',
    pencil=B2 + '1of14/344 Audio - Ultimate Chess SFX/Writing With Pencil 04.wav', pages=B3 + '1of5/344 Audio - Antique Books/PAPRMisc_Antique Books Slow Page Turns 6_344 Audio_Antiques - Books.wav',
    step='asset:move/move_02.wav', words='asset:voice/hero_male/cast/cast_01.wav', words2='asset:voice/hero_male/cast/cast_04.wav')
POLE = [.02, .63, 1.31, 1.97, 2.55, 3.45, 4.35, 5.03, 5.78]      # where the shaft is struck
TOOTH = [8.233, 8.571, 8.955, 9.343, 9.959]                        # single teeth of the ratchet as it runs down
def L(src, a, b, at=0., db=0., st=0., lo=80, hi=9000, atk=0., hold=.04, dec=.15, **k):
    """one cut: seconds a to b of a recording, laid at `at`, db against the loudest, st semitones, between lo and hi Hz, then its envelope"""
    c = [dict(fx='hpf', hz=lo)] * 2 + [dict(fx='lpf', hz=hi)] * 2 + [dict(fx='env', attack=atk, hold=hold, decay=dec, curve=1.5)]
    return dict(src=SRC[src], region=[a, b], start=at, gain_db=db, pitch=[st, st + .01], chain=([dict(fx='width', amount=.5)] if k.get('narrow') else []) + c)
card = lambda db=0: L('card', 0, .17, 0, db, -2, 200, 6000, hold=.05, dec=.12)
pole = lambda i, at, db, st, hi=5000, dec=.12: L('pole', POLE[i], POLE[i] + .3, at, db, st, 70, hi, hold=.02, dec=dec)
tooth = lambda i, at, db, st: L('ratchet', TOOTH[i % 5] - .012, TOOTH[i % 5] + .09, at, db, st, 220, 4200, hold=.012, dec=.06, narrow=1)
thunk = lambda at, db, st=-3, hi=5000: L('thunk', 0, .2, at, db, st, 90, hi, hold=.03, dec=.16, narrow=1)
thud = lambda n, at, db, st=0: L('thud', n, n + .6, at, db, st, 110, 6000, hold=.04, dec=.22)      # only the blow of a swing, after its whoosh
S = [
 dict(id='card.play.billman', who='Billman', name='Playing a card', now='card/play/play_04.wav', when='each time a Billman card is played', lufs=-19, max=.42, desc='A Billman card: laid down with the butt of a long bill knocked on boards, and a breath of its steel.', takes=[
  ('The butt of the bill knocked on boards, a breath of steel', [card(-3), pole(1, .07, 0, -6), L('shing', .11, .55, .09, -11, -6, 600, 5000, atk=.03, hold=.06, dec=.24)]),
  ('Two knocks of the shaft, wood only', [card(-3), pole(3, .06, 0, -7), pole(4, .19, -6, -5)]),
  ('Steel first: the long blade drawn past a sleeve', [card(-3), L('sheath', .02, .4, .06, -4, -7, 400, 4800, atk=.03, hold=.14, dec=.18), pole(5, .07, -7, -6)])]),
 dict(id='act.bill', who='Billman', name='Swinging the bill', now='act/swing/swing_01.wav', when='every thrust and sweep, before it lands', lufs=-21, max=.6, desc='The bill brought round: a long, heavy pass of a pole through air, with leather or a little steel in it.', takes=[
  ('Heavy: one big pass, leather creaking under it', [L('large', .08, .6, 0, 0, -4, 70, 6000, atk=.02, hold=.25, dec=.2), L('leather', 4.02, 4.5, 0, -15, -3, 250, 4500, atk=.03, hold=.12, dec=.2)]),
  ('A long wooden pole whipped round', [L('stick', 2.03, 2.22, .1, 0, -9, 70, 6500, hold=.16, dec=.2), L('leather', 7.9, 8.2, 0, -13, -3, 250, 4500, atk=.03, hold=.08, dec=.12)]),
  ('The edge heard in it: air, then a thin run of steel', [L('large', .1, .6, 0, 0, -2, 80, 7000, atk=.02, hold=.2, dec=.2), L('long', .02, .5, .06, -13, -5, 900, 6000, atk=.05, hold=.1, dec=.25)])]),
 dict(id='act.hook', who='Billman', name='Hooking a foe and pulling', now='act/swing/swing_01.wav', when='each card that hooks with the bill, usually to pull a foe forward', lufs=-20, max=.75, desc='The hook of the bill catching and hauling: a bite of metal, then a drag.', takes=[
  ('The hook bites on metal, mail drags', [L('latch', .29, .5, 0, 0, -6, 180, 5000, hold=.03, dec=.12), L('links', .4, .95, .07, -8, -5, 300, 4800, atk=.02, hold=.2, dec=.25), L('plate', 2.9, 3.6, .1, -7, -4, 120, 4000, atk=.05, hold=.2, dec=.3)]),
  ('Caught in cloth and strap, a hard tug', [L('rope', 3.15, 3.5, 0, 0, -3, 220, 5000, hold=.1, dec=.2), L('leather', 8.6, 9.2, .06, -6, -4, 200, 4500, atk=.03, hold=.15, dec=.25), pole(5, .02, -9, -6)]),
  ('Steel on steel, then the shaft hauled back', [L('clash', .3, .55, 0, -4, -6, 300, 6500, hold=.03, dec=.12), pole(6, .01, -3, -5), L('stick', 3.92, 4.15, .1, -2, -10, 70, 5000, hold=.16, dec=.3), L('leather', 8.0, 8.5, .16, -10, -4, 200, 4000, atk=.03, hold=.12, dec=.25)])]),
 dict(id='hit.bill', who='Billman', name='The bill landing', now='hit/blade/blade_04.wav', when='every blow of the bill that does damage', lufs=-17, max=.65, desc='A heavy polearm blade landing: a chop with weight behind it and a short ring.', takes=[
  ('A chop with weight: edge, body, a short ring', [L('slash', .17, .8, 0, 0, -3, 180, 9000, hold=.08, dec=.3), thud(3.17, 0, -5), L('ring', 1.7, 2.2, .01, -13, -6, 800, 8000, hold=.03, dec=.3)]),
  ('The edge bites and the shaft jars', [L('slide', 4.335, 4.8, 0, 0, -4, 250, 8500, hold=.05, dec=.2, narrow=1), pole(6, .005, -3, -7, 4500), thud(9.15, 0, -6)]),
  ('Into armor: plate rings under it', [L('body', .41, 1.1, 0, 0, -2, 160, 8000, hold=.07, dec=.35), L('clash', .72, .95, 0, -8, -5, 500, 8000, hold=.02, dec=.12), thud(15.18, 0, -8)])]),
 dict(id='armor.break', who='Billman', name='Tearing armor off', now=None, when='each time a foe loses Armor (any hero can do it, the Billman most)', lufs=-19, max=.8, desc='Armor torn loose: a strap gives, metal scrapes or drops.', takes=[
  ('A strap snaps, a plate scrapes loose', [L('rope', 4.62, 4.9, 0, -2, 0, 250, 6500, hold=.03, dec=.1), L('plate', .23, .85, .05, 0, -1, 150, 6000, hold=.12, dec=.35)]),
  ('Mail torn: links pulled apart and falling', [L('rope', 4.62, 4.9, 0, -5, -2, 250, 5500, hold=.03, dec=.1), L('links', .38, 1.0, .02, 0, -7, 250, 4600, hold=.25, dec=.3), L('chain', .86, 1.35, .22, -4, -7, 250, 4600, hold=.1, dec=.3)]),
  ('A plate wrenched off and dropped', [L('leather', 9.4, 9.9, 0, -9, -4, 200, 4500, atk=.02, hold=.1, dec=.15), L('plate', 3.35, 3.75, 0, -3, -2, 150, 5500, atk=.03, hold=.15, dec=.12), L('body', .41, .9, .27, 0, 1, 200, 7000, hold=.03, dec=.3)])]),
 dict(id='card.play.pursuivant', who='Pursuivant', name='Playing a card', now='card/play/play_04.wav', when='each time a Pursuivant card is played', lufs=-19, max=.42, desc='A Pursuivant card: laid down as a windlass clicks over and the lock of a crossbow catches.', takes=[
  ('Three teeth of the windlass, then the catch', [card(-3), tooth(0, .08, -7, -5), tooth(1, .135, -6, -4), tooth(2, .19, -5, -3), thunk(.25, 0)]),
  ('One solid catch of the lock', [card(-3), thunk(.08, 2, -5), pole(5, .085, -5, -7)]),
  ('The string touched with a thumb', [card(-3), L('string', .02, .6, .08, 0, 5, 120, 3000, hold=.06, dec=.32, narrow=1), tooth(3, .08, -9, -4)])]),
 dict(id='status.spanned', who='Pursuivant', name='Spanning the bow', now=None, when='each time the bow is Spanned', lufs=-20, max=.95, desc='A crossbow spanned: the windlass or lever, a creak of the prod, and the string dropping into the nut.', takes=[
  ('Windlass, tooth by tooth, then the string drops in', [*[tooth(i, .085 * i, -7 + i * .6, -5 + i * .6) for i in range(6)], L('leather', 13.3, 13.9, .05, -14, -7, 120, 2500, atk=.06, hold=.25, dec=.2), thunk(.56, 0, -4), pole(2, .565, -7, -6)]),
  ('One fast turn of the crank, a heavy catch', [L('ratchet', 5.5, 5.98, 0, -4, -6, 220, 4200, atk=.02, hold=.36, dec=.08, narrow=1), thunk(.42, 0, -5), L('latch', .29, .45, .425, -5, -5, 180, 5000, hold=.02, dec=.08)]),
  ("Goat's-foot lever: wood groans, slides and locks", [L('slot', 3.05, 3.85, 0, 0, -3, 110, 5000, atk=.03, hold=.7, dec=.12, narrow=1), L('creak', 1.18, 1.75, .02, -8, -6, 120, 3500, atk=.04, hold=.4, dec=.15), thunk(.78, -3, -5)])]),
 dict(id='act.bolt', who='Pursuivant', name='Loosing a bolt', now='act/thrust/thrust_01.wav', when='every Shot, as the bolt leaves', lufs=-18, max=.5, desc='A heavy crossbow let off: the nut turns, the string slams home, the bolt is gone.', takes=[
  ('Heavy: a hard clack, a deep string, the bolt gone', [thunk(0, -2, -2), pole(6, .002, -4, -4, 5500), L('string', .02, .7, .004, 0, 0, 70, 2600, hold=.07, dec=.34, narrow=1), L('rod', .75, .97, .03, -8, -4, 400, 6500, hold=.08, dec=.18)]),
  ('Lighter: a tighter string, a quick hiss of air', [L('latch', .295, .45, 0, -3, -2, 250, 6000, hold=.02, dec=.07), L('string', .02, .6, .004, 0, 8, 120, 3800, hold=.05, dec=.24, narrow=1), L('foil', .05, .4, .01, -6, -1, 400, 6500, hold=.08, dec=.2)]),
  ('Mostly wood and rope: the tension let go at once', [L('pulley', .82, 1.3, 0, 0, -3, 110, 5500, hold=.12, dec=.25, narrow=1), pole(1, 0, -3, -7), L('rod', .03, .24, .04, -7, -5, 400, 6500, hold=.08, dec=.16)])]),
 dict(id='hit.bolt', who='Pursuivant', name='A bolt striking home', now='hit/pierce/pierce_01.wav', when='when a Shot does damage', lufs=-17, max=.55, desc='A crossbow bolt striking home: a hard, deep thock, and the shaft shivering.', takes=[
  ('A hard thock, and the shaft shivers', [pole(6, 0, 0, -4, 7000), thud(6.2, 0, -3), L('quiver', .24, .75, .03, -16, -3, 200, 3000, hold=.05, dec=.28)]),
  ('Deep and short', [pole(5, 0, 0, -8, 6500), thud(12.18, 0, -4, 0)]),
  ('Through mail: links snap, then the thock', [L('links', .6, .85, 0, -5, 0, 500, 8000, hold=.03, dec=.12), L('clash', .31, .5, 0, -10, -3, 600, 8000, hold=.015, dec=.06), pole(4, .012, 0, -4, 6500), thud(18.17, .01, -4)])]),
 dict(id='confess', who='Pursuivant', name='A foe made to Confess', now=None, when='each time a foe Confesses', lufs=-21, max=1.1, desc='A confession taken down: a murmur, a pen, a page, the seal.', takes=[
  ('Taken down: a murmur, the pen, the seal set', [L('words', 0, .7, 0, -4, -3, 150, 3200, atk=.04, hold=.4, dec=.25), L('pencil', 2.22, 2.68, .3, -6, -2, 500, 6000, atk=.01, hold=.4, dec=.08), thunk(.84, 0, -8, 3000)]),
  ('Pen and paper only: written, the leaf turned', [L('pencil', 1.34, 1.54, 0, -2, -2, 400, 6000, hold=.15, dec=.06), L('pencil', 2.22, 2.68, .2, -1, -2, 400, 6000, hold=.4, dec=.08), L('pages', 4.8, 5.3, .62, 0, -1, 250, 6000, atk=.03, hold=.2, dec=.2)]),
  ('Whispered close to the ear', [L('words2', 0, .8, 0, 0, -1, 600, 6000, atk=.05, hold=.4, dec=.3), L('words', 0, .7, .12, -7, 1, 700, 6000, atk=.08, hold=.3, dec=.3)])]),
]
def recipes():
    out = []
    for i, e in enumerate(S):
        la = []
        for v, (t, ls) in enumerate(e['takes']): la += [dict(l, only=[v]) for l in ls]
        r = dict(event=e['id'], bus='sfx', variants=3, seed=1200 + i, lufs=e['lufs'], note=e['desc'], takes=[t for t, _ in e['takes']], layers=la, chain=[dict(fx='hpf', hz=60), dict(fx='comp', thresh=-18, ratio=2.5, attack=6, release=80)], tail=.15, max_len=e['max'], fade_out=.06, by='callings2')
        p = os.path.join(H, 'recipes', e['id'] + '.json'); json.dump(r, open(p, 'w'), indent=1); out.append(p)
    return out
def page(d):
    A = config.GAME_AUDIO_DIR; os.makedirs(d, exist_ok=True); J = []
    def put(f, name):
        x, r = sf.read(os.path.join(A, f), always_2d=True); sf.write(os.path.join(d, name), x, r, subtype='PCM_16'); return dict(file=name, dur=round(len(x) / r, 2), wave=[round(float(abs(q).max()), 3) for q in np.array_split(x, 56)])
    for e in S:
        n = e['id'].replace('.', '_'); base = e['id'].replace('.', '/') + '/' + e['id'].split('.')[-1]
        J.append(dict(id=e['id'], who=e['who'], name=e['name'], when=e['when'], now=put(e['now'], 'now2_' + n + '.wav') if e['now'] else None, takes=[dict(k=k, text=t, **put(f'{base}_0{i + 1}.wav', f'p_{n}_{k}.wav')) for i, (k, (t, _)) in enumerate(zip('ABC', e['takes']))]))
    put('voice/hero_male/attack/attack_02.wav', 'v_grunt.wav')      # the shared man's grunt, for the whole turns
    json.dump(J, open(os.path.join(d, 'takes.json'), 'w'), indent=1); shutil.copy(os.path.join(H, 'listen_callings2/index.html'), d)
def events(change):
    J = json.load(open(config.EVENTS_JSON)); change(J['events']); json.dump(J, open(config.EVENTS_JSON, 'w'), indent=1, ensure_ascii=False)
def play_a(E):
    for e in S:
        v = E[e['id']]; v.update(bus='SFX', files=v['files'][:1], status='draft', desc=e['desc'])      # three takes of one sound are three ideas, not three variations: only one plays
        for k, x in dict(vol_db=0.0, pitch=[0.96, 1.04], vol_jitter_db=1.5, max_poly=4, cooldown=0.03).items(): v.setdefault(k, x)
def pick(l):
    import keep
    for x in l:
        i, k = x.split('='); n = i.split('.')[-1]; events(lambda E: E[i].update(files=[f"{i.replace('.', '/')}/{n}_0{j}.wav" for j in (1, 2, 3)])); keep.keep(i, [f"{n}_0{'ABC'.index(k) + 1}"])
if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['page']: page(a[1])
    elif a[:1] == ['pick']: pick(a[1:])
    else: subprocess.check_call([sys.executable, os.path.join(H, 'render.py'), *recipes()]); events(play_a)

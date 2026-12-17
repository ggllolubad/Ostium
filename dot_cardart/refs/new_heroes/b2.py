import math
D=open('h.svg').read(); defs=D[D.index('<defs>'):D.index('</defs>')+7]
defs=defs.replace('</defs>','''<linearGradient id="russet" x1="0" x2="1"><stop offset="0" stop-color="#9a4a32"/><stop offset=".55" stop-color="#7a3424"/><stop offset="1" stop-color="#42190f"/></linearGradient>
<linearGradient id="quilt" x1="0" x2="1"><stop offset="0" stop-color="#c2783e"/><stop offset=".6" stop-color="#94562a"/><stop offset="1" stop-color="#583014"/></linearGradient>
<linearGradient id="linen" x1="0" x2="1"><stop offset="0" stop-color="#d8cbb0"/><stop offset="1" stop-color="#8f826a"/></linearGradient>
<linearGradient id="brass" x1="0" x2="1"><stop offset="0" stop-color="#e8c878"/><stop offset="1" stop-color="#8a6a2a"/></linearGradient></defs>''')
def man(cx, helm):
    o=[]; a=o.append; X=lambda x: x+cx-300
    g=f'<g transform="translate({cx-300},0)">'
    a(g)
    # bill (behind body, held at his left side = viewer right)
    a('<path d="M402 80 L388 690" fill="none" stroke="#120e0b" stroke-width="14"/><path d="M402 80 L388 690" fill="none" stroke="url(#wood)" stroke-width="8"/>')
    a('<path d="M386 686 L384 708 L392 688Z" fill="url(#steelD)"/>')
    # English bill head: socket, top spike, forward hooked blade, back spur
    a('<path d="M397 100 L407 100 L405 190 L395 190Z" fill="url(#steelD)"/>')
    a('<path d="M398 102 L403 30 L407 102Z" fill="url(#steel)"/>')
    a('<path d="M406 108 Q440 104 452 76 Q460 58 446 44 Q444 70 428 80 Q416 86 406 86Z" fill="url(#steel)"/>')  # forward hook curling up
    a('<path d="M406 108 L432 112 Q440 150 420 186 L406 182Z" fill="url(#steel)"/>')  # blade body down the front
    a('<path d="M396 120 L370 112 L376 124 L396 132Z" fill="url(#steel)"/>')  # back spur
    a('<path d="M430 118 Q436 150 422 178" fill="none" stroke="#e8ecea" stroke-width="2"/>')
    # legs: hose, poleyns, boots
    a('<path d="M262 500 L256 640 L282 642 L292 500Z" fill="#5a3a26"/><path d="M304 500 L312 642 L338 640 L334 500Z" fill="#4d3120"/>')
    a('<path d="M256 552 q16 -14 32 0 l-2 26 q-14 8 -28 0Z" fill="url(#steel)"/><path d="M306 552 q16 -14 32 0 l-2 26 q-14 8 -28 0Z" fill="url(#steel)"/>')
    a('<path d="M252 630 L248 666 L218 672 L222 680 L286 680 L284 630Z" fill="#2b221b"/><path d="M310 630 L310 668 L304 680 L360 680 L362 670 L338 664 L340 630Z" fill="#2b221b"/>')
    # mail skirt
    a('<path d="M240 420 L354 420 L366 524 Q298 540 228 524Z" fill="url(#mail)"/>')
    # padded linen tassets with points
    a('<path d="M244 432 L294 430 L290 500 L238 494Z" fill="url(#linen)"/><path d="M302 430 L352 432 L358 494 L306 500Z" fill="url(#linen)"/>')
    a('<path d="M252 440 v50 M266 438 v54 M280 438 v54 M314 438 v54 M328 438 v54 M342 440 v50" stroke="#7a6e58" stroke-width="1.5"/>')
    a('<path d="M262 494 l-4 16 M286 498 l2 14 M318 498 l-2 14 M342 494 l4 16" stroke="#7a3424" stroke-width="3"/>')
    # padded jack sleeves (quilted)
    a('<path d="M244 236 Q206 258 206 330 Q206 372 216 400 L244 396 Q240 350 248 300Z" fill="url(#quilt)"/>')
    a('<path d="M208 282 q18 6 38 0 M208 312 q18 6 38 0 M210 342 q18 6 36 0 M212 372 q16 5 32 0" fill="none" stroke="#4a2410" stroke-width="2"/>')
    a('<path d="M350 236 Q388 256 390 318 L388 352 L360 348 L352 300Z" fill="url(#quilt)"/>')
    a('<path d="M356 282 q16 4 32 -2 M358 312 q14 4 30 -2" fill="none" stroke="#4a2410" stroke-width="2"/>')
    # brigandine: russet cloth over plates, brass rivets in curved rows, plate edges as faint bands
    a('<path d="M244 228 L350 228 Q364 320 354 424 L240 424 Q232 320 244 228Z" fill="url(#russet)"/>')
    for i,y in enumerate(range(250,420,22)):
        a(f'<path d="M244 {y+6} Q297 {y+14} 352 {y+6}" fill="none" stroke="#2a0e08" stroke-opacity=".35" stroke-width="2"/>')
        for j in range(7):
            t=j/6; x=248+t*100; yy=y+math.sin(t*math.pi)*8
            if 262<x<282 and y<300: continue
            a(f'<circle cx="{x:.1f}" cy="{yy:.1f}" r="2.6" fill="url(#brass)" stroke="#2a1a08" stroke-width="1"/>')
    a('<path d="M297 232 L297 424" fill="none" stroke="#2a0e08" stroke-opacity=".5" stroke-width="2"/>')
    # livery badge on left chest
    a('<path d="M254 258 h28 v24 q-14 15 -28 0Z" fill="#7a1f18" stroke="#120e0b" stroke-width="2"/><path d="M268 260 v28 M257 270 h22" stroke="#d8b860" stroke-width="3.5"/>')
    # mail collar (tippet) + small steel spaulders
    a('<path d="M248 222 Q297 204 346 222 L352 250 Q297 262 242 250Z" fill="url(#mail)" stroke="#120e0b" stroke-width="2.5"/>')
    a('<path d="M236 236 Q222 246 220 272 Q236 280 252 270 Q252 250 246 236Z" fill="url(#steel)"/><path d="M356 236 Q372 246 374 272 Q358 280 344 270 Q344 250 350 236Z" fill="url(#steel)"/>')
    # belt, falchion, pouch
    a('<path d="M238 404 L356 404 L356 420 L238 420Z" fill="#3b2a1c"/><rect x="288" y="403" width="16" height="18" fill="url(#steelD)" stroke="#120e0b" stroke-width="2"/>')
    a('<path d="M244 414 L214 520 Q204 548 228 540 L252 420Z" fill="url(#steel)"/><path d="M240 404 L254 420" stroke="#3b2a1c" stroke-width="8"/>')
    a('<path d="M322 420 q-2 26 10 30 q16 -2 14 -30Z" fill="#5a3d24"/>')
    # couters + gauntlets
    a('<circle cx="218" cy="352" r="15" fill="url(#steel)"/><circle cx="376" cy="316" r="14" fill="url(#steel)"/>')
    a('<path d="M212 396 q16 -8 34 0 q4 22 -14 30 q-20 -4 -20 -30Z" fill="url(#steelD)"/>')
    a('<path d="M380 338 q16 -6 28 2 q4 22 -14 30 q-18 -4 -14 -32Z" fill="url(#steelD)"/>')  # gauntlet on the haft
    # face
    a('<path d="M274 146 Q297 134 320 146 L318 196 Q297 214 276 196Z" fill="url(#skin)"/>')
    a('<path d="M278 190 Q297 206 316 190 L318 176 Q297 190 276 176Z" fill="#5a4030" opacity=".55"/>')
    a('<path d="M284 166 h10 M302 166 h10" stroke="#120e0b" stroke-width="3"/><path d="M290 188 h14" stroke="#5a3020" stroke-width="2"/>')
    if helm=='kettle':
        a('<path d="M270 156 Q270 104 297 100 Q324 104 324 156Z" fill="url(#steel)"/>')
        a('<path d="M297 100 L297 152" stroke="#5c605f" stroke-width="2"/>')
        a('<path d="M236 158 Q297 140 358 158 Q297 176 236 158Z" fill="url(#steelD)"/>')
        a('<path d="M240 158 Q297 146 354 158" fill="none" stroke="#e8ecea" stroke-width="1.5"/>')
    else:
        a('<path d="M266 154 Q268 100 304 96 Q338 98 334 150 Q360 160 376 174 Q344 168 328 160 L326 150 Q298 140 272 152Z" fill="url(#steel)"/>')
        a('<path d="M268 146 Q300 132 332 146" fill="none" stroke="#5c605f" stroke-width="2"/>')
    a('</g>')
    return ''.join(o)
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="720" viewBox="0 0 1120 720">{defs}
<rect width="1120" height="720" fill="url(#bg)"/><path d="M0 640 L1120 640 L1120 720 L0 720Z" fill="#231d18"/>
<ellipse cx="320" cy="672" rx="120" ry="14" fill="#000" opacity=".45"/><ellipse cx="800" cy="672" rx="120" ry="14" fill="#000" opacity=".45"/>
<g stroke="#120e0b" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" filter="url(#sh)">{man(320,'kettle')}{man(800,'sallet')}</g>
<g font-family="Georgia, serif" fill="#e9dcc4" font-size="24" text-anchor="middle"><text x="320" y="40">A: kettle hat (as in Ref C)</text><text x="800" y="40">B: tailed sallet (as in the spec)</text></g></svg>'''
open('b2.svg','w').write(svg)

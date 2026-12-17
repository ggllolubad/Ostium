import math
D=open('h.svg').read(); defs=D[D.index('<defs>'):D.index('</defs>')+7]
defs=defs.replace('</defs>','''<linearGradient id="russet" x1="0" x2="1"><stop offset="0" stop-color="#9a4a32"/><stop offset=".55" stop-color="#7a3424"/><stop offset="1" stop-color="#42190f"/></linearGradient>
<linearGradient id="quilt" x1="0" x2="1"><stop offset="0" stop-color="#c2783e"/><stop offset=".6" stop-color="#94562a"/><stop offset="1" stop-color="#583014"/></linearGradient>
<linearGradient id="linen" x1="0" x2="1"><stop offset="0" stop-color="#d8cbb0"/><stop offset="1" stop-color="#8f826a"/></linearGradient>
<linearGradient id="brass" x1="0" x2="1"><stop offset="0" stop-color="#e8c878"/><stop offset="1" stop-color="#8a6a2a"/></linearGradient></defs>''')
def man(cx, helm, v='base'):
    o=[]; a=o.append; X=lambda x: x+cx-300
    g=f'<g transform="translate({cx-300},0)">'
    a(g)
    if v=='break':
        a('<path d="M196 206 L372 476" stroke="#120e0b" stroke-width="12"/><path d="M196 206 L372 476" stroke="url(#wood)" stroke-width="7"/>')
        a('<g transform="rotate(32 196 196)"><rect x="164" y="176" width="60" height="38" rx="6" fill="#5b5e60" stroke="#120e0b" stroke-width="3"/><path d="M168 182 h52" stroke="#9aa09d" stroke-width="2"/></g>')
    # bill (behind body, held at his left side = viewer right)
    a('<path d="M402 80 L388 690" fill="none" stroke="#120e0b" stroke-width="14"/><path d="M402 80 L388 690" fill="none" stroke="url(#wood)" stroke-width="8"/>')
    a('<path d="M386 686 L384 708 L392 688Z" fill="url(#steelD)"/>')
    # English bill head (one flat narrow plate): socket, flat top spike, edge down the front with a forward hook at its top, small back spike
    a('<path d="M396 104 L407 104 L405 196 L395 196Z" fill="url(#steelD)"/>')
    a('<path d="M398 106 L402 22 L408 106Z" fill="url(#steel)"/>')
    if v=='hook':
        a('<path d="M406 112 Q432 108 444 86 Q452 66 436 44 Q466 52 466 88 Q462 128 430 144 Q424 162 430 180 L406 186Z" fill="url(#steel)"/>')
    else:
        a('<path d="M406 112 Q426 108 436 92 Q444 78 438 62 Q452 70 452 92 Q450 122 428 140 Q424 160 430 178 L406 186Z" fill="url(#steel)"/>')
    if v=='break':
        a('<path d="M432 150 l6 6 l-6 6 M428 120 l6 4 l-5 6" fill="none" stroke="#120e0b" stroke-width="2"/>')
    a('<path d="M438 64 Q448 74 448 92" fill="none" stroke="#e8ecea" stroke-width="2"/><path d="M430 142 Q426 160 430 176" fill="none" stroke="#e8ecea" stroke-width="2"/>')
    a('<path d="M396 128 L378 120 L382 132 L396 138Z" fill="url(#steel)"/>')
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
    if v=='hook':
        a('<path d="M244 228 L350 228 Q364 320 354 424 L240 424 Q232 320 244 228Z" fill="url(#quilt)"/>')
        for y in range(246,420,18): a(f'<path d="M244 {y} Q297 {y+8} 352 {y}" fill="none" stroke="#4a2410" stroke-width="2"/>')
        a('<path d="M297 232 L297 424" fill="none" stroke="#4a2410" stroke-width="2"/>')
        # rope coil over the shoulder, across the body
        a('<path d="M246 236 Q300 330 352 418" fill="none" stroke="#120e0b" stroke-width="16"/><path d="M246 236 Q300 330 352 418" fill="none" stroke="#b89a62" stroke-width="10"/>')
        for t in range(8): a(f'<path d="M{252+t*13} {246+t*22} l8 -8" stroke="#6b5530" stroke-width="2"/>')
    else:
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

    if v=='break':
        a('<path d="M244 228 L290 228 L286 262 Q262 276 244 262Z" fill="url(#steelD)"/>')
        a('<path d="M248 238 h34 M250 250 h32" stroke="#2a2a2a" stroke-width="2"/><path d="M286 230 l-6 12 l8 8 l-4 14" fill="none" stroke="#42190f" stroke-width="2"/>')
    if v=='shield':
        a('<path d="M262 232 L332 232 L328 420 L266 420Z" fill="#cfc4a8"/><path d="M262 232 L332 232 L328 420 L266 420Z" fill="url(#weave)"/>')
        a('<path d="M290 260 h14 v34 h22 v14 h-22 v60 h-14 v-60 h-22 v-14 h22Z" fill="#8a2a1c" stroke-width="2"/>')
    # mail collar (tippet) + small steel spaulders
    a('<path d="M248 222 Q297 204 346 222 L352 250 Q297 262 242 250Z" fill="url(#mail)" stroke="#120e0b" stroke-width="2.5"/>')
    if v=='shield':
        a('<path d="M230 230 Q210 246 208 286 Q232 296 256 280 Q256 248 246 230Z" fill="url(#steel)"/><path d="M362 230 Q384 246 386 286 Q362 296 338 280 Q338 248 348 230Z" fill="url(#steel)"/>')
        a('<path d="M262 206 L332 206 L338 232 Q297 244 256 232Z" fill="url(#steel)"/>')
    elif v=='break':
        a('<path d="M352 226 Q392 236 396 290 Q370 302 344 286 Q340 252 348 226Z" fill="url(#steel)"/><path d="M356 250 q20 4 34 18 M352 268 q18 4 32 16" fill="none" stroke="#4c5150" stroke-width="2"/>')
    elif v!='hook':
        a('<path d="M236 236 Q222 246 220 272 Q236 280 252 270 Q252 250 246 236Z" fill="url(#steel)"/><path d="M356 236 Q372 246 374 272 Q358 280 344 270 Q344 250 350 236Z" fill="url(#steel)"/>')
    # belt, falchion, pouch
    a('<path d="M238 404 L356 404 L356 420 L238 420Z" fill="#3b2a1c"/><rect x="288" y="403" width="16" height="18" fill="url(#steelD)" stroke="#120e0b" stroke-width="2"/>')
    if v!='hook': a('<path d="M244 414 L214 520 Q204 548 228 540 L252 420Z" fill="url(#steel)"/><path d="M240 404 L254 420" stroke="#3b2a1c" stroke-width="8"/>')
    a('<path d="M322 420 q-2 26 10 30 q16 -2 14 -30Z" fill="#5a3d24"/>')
    if v=='hook':
        a('<path d="M210 370 L242 374 L240 400 L212 398Z" fill="url(#skin)"/>')
        a('<path d="M330 440 l0 40 M330 480 q-14 2 -16 -12 M330 480 q14 2 16 -12 M330 480 q0 14 -2 18" fill="none" stroke="#3a3a3a" stroke-width="5"/>')
        a('<path d="M330 420 l0 22" stroke="#b89a62" stroke-width="4"/>')
    if v=='shield':
        a('<circle cx="208" cy="380" r="34" fill="url(#steel)"/><circle cx="208" cy="380" r="12" fill="url(#steelD)"/><circle cx="208" cy="380" r="34" fill="none" stroke="#4c5150" stroke-width="3"/>')
    if v=='breakX':
        # lead maul slung across the back
        a('<path d="M210 196 L380 470" stroke="#120e0b" stroke-width="12"/><path d="M210 196 L380 470" stroke="url(#wood)" stroke-width="7"/>')
        a('<g transform="rotate(32 204 186)"><rect x="176" y="168" width="56" height="34" rx="6" fill="#5b5e60"/><path d="M180 172 h48" stroke="#9aa09d" stroke-width="2"/></g>')
    # couters + gauntlets
    a('<circle cx="218" cy="352" r="15" fill="url(#steel)"/><circle cx="376" cy="316" r="14" fill="url(#steel)"/>')
    a('<path d="M212 396 q16 -8 34 0 q4 22 -14 30 q-20 -4 -20 -30Z" fill="url(#steelD)"/>')
    a('<path d="M380 338 q16 -6 28 2 q4 22 -14 30 q-18 -4 -14 -32Z" fill="url(#steelD)"/>')  # gauntlet on the haft
    # face
    a('<path d="M274 146 Q297 134 320 146 L318 196 Q297 214 276 196Z" fill="url(#skin)"/>')
    a('<path d="M278 190 Q297 206 316 190 L318 176 Q297 190 276 176Z" fill="#5a4030" opacity=".55"/>')
    a('<path d="M284 166 h10 M302 166 h10" stroke="#120e0b" stroke-width="3"/><path d="M290 188 h14" stroke="#5a3020" stroke-width="2"/>')
    if helm=='kettle':
        a('<path d="M272 150 Q270 104 297 100 Q324 104 324 150Z" fill="url(#steel)"/>')
        a('<path d="M297 100 L297 152" stroke="#5c605f" stroke-width="2"/>')
        a('<path d="M252 152 Q297 138 342 152 Q297 166 252 152Z" fill="url(#steelD)"/>')
        a('<path d="M256 152 Q297 142 338 152" fill="none" stroke="#e8ecea" stroke-width="1.5"/>')
    else:
        a('<path d="M266 154 Q268 100 304 96 Q338 98 334 150 Q360 160 376 174 Q344 168 328 160 L326 150 Q298 140 272 152Z" fill="url(#steel)"/>')
        a('<path d="M268 146 Q300 132 332 146" fill="none" stroke="#5c605f" stroke-width="2"/>')
    a('</g>')
    return ''.join(o)
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" width="1680" height="760" viewBox="0 0 1680 760">{defs}
<rect width="1680" height="760" fill="url(#bg)"/><path d="M0 640 L1680 640 L1680 760 L0 760Z" fill="#231d18"/>
<ellipse cx="230" cy="672" rx="110" ry="13" fill="#000" opacity=".45"/><ellipse cx="640" cy="672" rx="110" ry="13" fill="#000" opacity=".45"/><ellipse cx="1050" cy="672" rx="110" ry="13" fill="#000" opacity=".45"/><ellipse cx="1460" cy="672" rx="110" ry="13" fill="#000" opacity=".45"/>
<g stroke="#120e0b" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" filter="url(#sh)">{man(230,'kettle')}{man(640,'kettle','hook')}{man(1050,'kettle','shield')}{man(1460,'kettle','break')}</g>
<g font-family="Georgia, serif" fill="#e9dcc4" font-size="24" text-anchor="middle"><text x="230" y="34">Billman (base)</text><text x="230" y="58" font-size="15" fill="#b8aa90">brigandine, kettle hat, English bill</text><text x="640" y="34">Hookman</text><text x="640" y="58" font-size="15" fill="#b8aa90">padded jack, rope, grapnel, big hook</text><text x="1050" y="34">Shieldmate</text><text x="1050" y="58" font-size="15" fill="#b8aa90">livery coat, spaulders, gorget, buckler</text><text x="1460" y="34">Breaker</text><text x="1460" y="58" font-size="15" fill="#b8aa90">pauldron, torn brigandine, lead maul</text></g></svg>'''
open('b4.svg','w').write(svg)

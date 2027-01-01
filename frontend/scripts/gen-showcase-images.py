#!/usr/bin/env python3
"""Generates the temporary product illustrations used by the theme demos.

Run from the frontend folder:  python3 scripts/gen-showcase-images.py
Output: public/showcase/<theme>/<product-id>.svg  (one sneaker per product,
drawn in each theme's own illustration style). Replace with real photos later.
"""
import os

OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'showcase')
IDS = ['shoe-1', 'shoe-2', 'shoe-3', 'shoe-4', 'shoe-5', 'shoe-6']

# (main, accent, background tint) per product, per theme
PAL = {
    'original': [('#3f5f7a', '#c8572b', '#eadfcf'), ('#f3ece2', '#a8754f', '#e6d6c0'), ('#6b7a4b', '#c8572b', '#e3d5bd'),
                 ('#9aa08f', '#d9b99b', '#ebe0cf'), ('#2b2622', '#b9452a', '#e8dac5'), ('#efe6d6', '#2f3e5c', '#e7d9c3')],
    'street': [('#1c1c1f', '#d4ff3a', '#0d0d10'), ('#e8e8e8', '#ff3a6e', '#101013'), ('#2e3a2a', '#d4ff3a', '#0d0d10'),
               ('#555', '#3affe1', '#101013'), ('#0a0a0a', '#ff3a3a', '#0d0d10'), ('#d9d9d9', '#d4ff3a', '#101013')],
    'minimal': [('#3a3a3c', '#bdbdbd', '#f1f1ef'), ('#fafafa', '#cfcfcf', '#ececea'), ('#8b8f86', '#c9c9c4', '#efeeeb'),
                ('#b7b7b2', '#e0e0dc', '#f3f3f1'), ('#222', '#9a9a9a', '#ededeb'), ('#e9e7e1', '#8d8d8d', '#f4f3f0')],
    'pop': [('#4f8bff', '#ffe066', '#ffd6e8'), ('#ff4f9a', '#ffffff', '#d6f0ff'), ('#34c98b', '#ffe066', '#fff0b8'),
            ('#a17bff', '#ff9ad0', '#d9f7d0'), ('#ff8a3d', '#2b1b4a', '#e6d9ff'), ('#38c6ff', '#ff4f9a', '#ffe0c7')],
}

def shade(hexcol, f):
    h = hexcol.lstrip('#')
    if len(h) == 3:
        h = ''.join(c * 2 for c in h)
    r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    r, g, b = (max(0, min(255, int(c * f))) for c in (r, g, b))
    return f'#{r:02x}{g:02x}{b:02x}'

UPPER = 'M100 392 L96 292 Q98 250 132 245 L214 240 Q242 240 262 262 L300 292 Q352 302 420 316 Q500 336 523 392 Z'
SOLE = 'M78 390 H526 Q540 392 533 414 Q522 444 480 446 H140 Q92 446 80 416 Z'
TOECAP = 'M430 322 Q500 340 523 392 L440 392 Q440 350 430 322 Z'
HEEL = 'M96 292 Q98 252 132 247 L150 247 Q136 300 142 392 L100 392 Z'
TONGUE = 'M208 236 Q218 206 252 212 Q268 230 268 262 L240 244 Z'
STRIPE = 'M150 372 Q260 336 372 344'

def laces(stroke):
    out = []
    for i in range(4):
        x = 268 + i * 24
        y = 268 + i * 10
        out.append(f'<line x1="{x}" y1="{y}" x2="{x + 24}" y2="{y - 20}" stroke="{stroke}" stroke-width="7" stroke-linecap="round"/>')
    return ''.join(out)

def shoe(main, accent, *, outline=None, ow=0, face=False, sole='#fff', gloss=True):
    o = f'stroke="{outline}" stroke-width="{ow}" stroke-linejoin="round"' if outline else ''
    g = f'<path d="M135 262 Q200 250 262 268" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="8" stroke-linecap="round"/>' if gloss else ''
    f = ''
    if face:
        f = ('<circle cx="438" cy="350" r="11" fill="#fff" stroke="#2b1b4a" stroke-width="4"/><circle cx="441" cy="352" r="5" fill="#2b1b4a"/>'
             '<circle cx="478" cy="360" r="11" fill="#fff" stroke="#2b1b4a" stroke-width="4"/><circle cx="481" cy="362" r="5" fill="#2b1b4a"/>'
             '<path d="M448 374 Q462 390 476 378" fill="none" stroke="#2b1b4a" stroke-width="5" stroke-linecap="round"/>'
             '<ellipse cx="428" cy="372" rx="8" ry="5" fill="#ff4f9a" opacity=".6"/>')
    return (f'<path d="{SOLE}" fill="{sole}" {o}/>'
            f'<path d="M84 422 Q300 436 528 420" fill="none" stroke="{shade(sole, .8) if sole != "#fff" else "#d8d8d8"}" stroke-width="5"/>'
            f'<path d="{UPPER}" fill="{main}" {o}/>'
            f'<path d="{TOECAP}" fill="{shade(main, .82)}"/>'
            f'<path d="{HEEL}" fill="{accent}"/>'
            f'<path d="{TONGUE}" fill="{shade(main, 1.15)}" {o}/>'
            f'<path d="{STRIPE}" fill="none" stroke="{accent}" stroke-width="16" stroke-linecap="round"/>'
            f'{laces("#fff")}{g}{f}')

def wrap(bg, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">{bg}<g transform="translate(-24,-48) scale(1.05)">{body}</g></svg>'

def original(i):
    m, a, bg = PAL['original'][i]
    defs = (f'<defs><radialGradient id="g" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="{shade(bg, 1.08)}"/>'
            f'<stop offset="1" stop-color="{shade(bg, .88)}"/></radialGradient></defs>')
    bgs = f'{defs}<rect width="600" height="600" fill="url(#g)"/><rect y="452" width="600" height="148" fill="{shade(bg, .8)}" opacity=".35"/>'
    shadow = '<ellipse cx="310" cy="452" rx="235" ry="20" fill="#3a2a1a" opacity=".22"/>'
    return wrap(bgs, shadow + '<g transform="translate(0,-10)">' + shoe(m, a, sole='#f6f0e6') + '</g>')

def street(i):
    m, a, bg = PAL['street'][i]
    stripes = ''.join(f'<rect x="{x}" y="0" width="26" height="700" fill="{a}" opacity=".07" transform="rotate(20 300 300)"/>' for x in range(-200, 800, 70))
    bgs = (f'<rect width="600" height="600" fill="{bg}"/>{stripes}'
           f'<text x="300" y="250" font-family="Impact,Arial Black,sans-serif" font-size="190" text-anchor="middle" fill="none" stroke="{a}" stroke-width="2.5" opacity=".55">0{i + 1}</text>'
           f'<rect x="28" y="28" width="544" height="544" fill="none" stroke="#f2f2f2" stroke-width="2"/>'
           f'<rect x="28" y="520" width="190" height="36" fill="{a}"/><text x="40" y="546" font-family="Arial Black,sans-serif" font-size="18" fill="#0d0d10">DROP 04 / 0{i + 1}</text>')
    shadow = f'<ellipse cx="310" cy="452" rx="235" ry="14" fill="{a}" opacity=".35"/>'
    return wrap(bgs, shadow + shoe(m, a, outline='#f2f2f2', ow=4, sole='#2a2a2e', gloss=False))

def minimal(i):
    m, a, bg = PAL['minimal'][i]
    bgs = f'<rect width="600" height="600" fill="{bg}"/>'
    shadow = '<ellipse cx="310" cy="452" rx="220" ry="12" fill="#000" opacity=".12"/>'
    return wrap(bgs, shadow + '<g transform="translate(0,-10)">' + shoe(m, a, sole='#ffffff', gloss=False) + '</g>')

def pop(i):
    m, a, bg = PAL['pop'][i]
    blobs = (f'<circle cx="110" cy="120" r="90" fill="{a}" opacity=".35"/><circle cx="520" cy="110" r="60" fill="#fff" opacity=".6"/>'
             f'<circle cx="500" cy="500" r="110" fill="{m}" opacity=".18"/>')
    dots = ''.join(f'<circle cx="{x}" cy="{y}" r="6" fill="#2b1b4a" opacity=".25"/>' for x, y in [(60, 300), (80, 340), (540, 260), (520, 300), (300, 80), (340, 60)])
    star = lambda cx, cy, s, c: (f'<path transform="translate({cx} {cy}) scale({s})" d="M0 -22 L6 -6 L23 -6 L9 4 L14 21 L0 11 L-14 21 L-9 4 L-23 -6 L-6 -6 Z" fill="{c}" stroke="#2b1b4a" stroke-width="3" stroke-linejoin="round"/>')
    stars = star(90, 470, 1.2, '#ffe066') + star(520, 190, 1, '#ff4f9a') + star(470, 70, .7, '#fff') + star(200, 90, .8, '#ffe066')
    bgs = f'<rect width="600" height="600" fill="{bg}"/>{blobs}{dots}{stars}'
    shadow = '<ellipse cx="310" cy="456" rx="230" ry="18" fill="#2b1b4a" opacity=".28"/>'
    return wrap(bgs, shadow + '<g transform="translate(0,-12) rotate(-4 300 300)">' + shoe(m, a, outline='#2b1b4a', ow=7, face=True, sole='#fff') + '</g>')

for theme, fn in [('original', original), ('street', street), ('minimal', minimal), ('pop', pop)]:
    d = os.path.join(OUT, theme)
    os.makedirs(d, exist_ok=True)
    for i, pid in enumerate(IDS):
        with open(os.path.join(d, f'{pid}.svg'), 'w') as f:
            f.write(fn(i))
print('done')

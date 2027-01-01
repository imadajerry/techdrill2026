#!/usr/bin/env python3
"""Generates the temporary product illustrations used by the theme demos.

Run from the frontend folder:  python3 scripts/gen-showcase-images.py
Output: public/showcase/<theme>/<product-id>.svg and <product-id>-detail.svg.
Six different sneaker silhouettes (runner, court, trek boot, chunky, trainer,
canvas) are drawn in each theme's own art direction. Replace with real photos.
"""
import math
import os

OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'showcase')
IDS = ['shoe-1', 'shoe-2', 'shoe-3', 'shoe-4', 'shoe-5', 'shoe-6']

# (main, accent, background tint) per product, per theme
PAL = {
    'original': [('#3f5f7a', '#c8572b', '#eadfcf'), ('#f3ece2', '#a8754f', '#e6d6c0'), ('#6b7a4b', '#c8572b', '#e3d5bd'),
                 ('#9aa08f', '#d9b99b', '#ebe0cf'), ('#2b2622', '#b9452a', '#e8dac5'), ('#efe6d6', '#2f3e5c', '#e7d9c3')],
    'street': [('#1a1a1a', '#ff5a1f', '#dedcd5'), ('#f4f2ea', '#1a1a1a', '#d3d1c9'), ('#4b5240', '#ff5a1f', '#d8d6ce'),
               ('#8a8a86', '#1a1a1a', '#e2e0d9'), ('#262626', '#ff5a1f', '#d5d3cb'), ('#e7e3d6', '#1a1a1a', '#dddbd3')],
    'minimal': [('#3a3a3c', '#bdbdbd', '#f1f1ef'), ('#fafafa', '#cfcfcf', '#ececea'), ('#8b8f86', '#c9c9c4', '#efeeeb'),
                ('#b7b7b2', '#e0e0dc', '#f3f3f1'), ('#222222', '#9a9a9a', '#ededeb'), ('#e9e7e1', '#8d8d8d', '#f4f3f0')],
    'pop': [('#ff6b4a', '#ffc83d', '#fff1c9'), ('#4cb8f5', '#ffffff', '#fff1c9'), ('#ffc83d', '#ff6b4a', '#fff1c9'),
            ('#2b3a67', '#ffc83d', '#fff1c9'), ('#ff6b4a', '#2b3a67', '#fff1c9'), ('#4cb8f5', '#ff6b4a', '#fff1c9')],
}


def shade(c, f):
    h = c.lstrip('#')
    if len(h) == 3:
        h = ''.join(x * 2 for x in h)
    r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    return '#%02x%02x%02x' % tuple(max(0, min(255, int(v * f))) for v in (r, g, b))


def laces(x0, y0, x1, y1, n, col='#fff', w=7, spread=22):
    """Short bars across a diagonal lace line from (x0,y0) to (x1,y1)."""
    out = []
    dx, dy = x1 - x0, y1 - y0
    ln = math.hypot(dx, dy)
    nx, ny = -dy / ln, dx / ln  # normal
    for i in range(n):
        t = (i + .5) / n
        cx, cy = x0 + dx * t, y0 + dy * t
        out.append(f'<line x1="{cx - nx * spread / 2 - dx / ln * 6:.0f}" y1="{cy - ny * spread / 2 - dy / ln * 6:.0f}" '
                   f'x2="{cx + nx * spread / 2 + dx / ln * 6:.0f}" y2="{cy + ny * spread / 2 + dy / ln * 6:.0f}" '
                   f'stroke="{col}" stroke-width="{w}" stroke-linecap="round"/>')
    return ''.join(out)


def P(d, fill, extra=''):
    return f'<path d="{d}" fill="{fill}" {extra}/>'


# Each silhouette returns (svg, face_anchor). `o` is an outline attribute string.
def runner(m, a, sole, o):
    s = P('M76 384 L170 392 H505 Q536 398 534 422 Q526 446 486 446 H118 Q80 446 76 416 Z', sole, o)
    s += P('M80 414 Q300 432 532 418', 'none', 'stroke="#0002" stroke-width="4"')
    s += P('M92 384 L88 300 Q90 270 116 266 L178 262 Q212 260 236 284 L270 306 Q340 316 412 338 Q498 362 524 400 L170 392 Z', m, o)
    s += P('M330 324 Q440 346 508 392 L380 392 Z', shade(m, .82))
    s += P('M136 384 Q226 330 362 338 Q300 374 136 384 Z', a)
    s += P('M86 296 Q84 262 104 258 L118 262 L112 298 Z', a)
    s += P('M196 268 Q208 244 236 252 L246 280 Z', shade(m, 1.25), o)
    s += laces(240, 292, 318, 316, 4)
    return s, (440, 372)


def court(m, a, sole, o):
    s = P('M80 410 H528 Q540 414 536 428 Q528 446 494 446 H120 Q86 446 80 428 Z', sole, o)
    s += P('M88 430 H532', 'none', 'stroke="#0003" stroke-width="3" stroke-dasharray="7 6"')
    s += P('M96 410 L92 318 Q94 268 128 262 L190 258 Q222 256 244 278 L286 300 Q340 306 400 322 Q470 340 512 372 Q530 392 528 410 Z', m, o)
    s += P('M420 330 Q490 346 512 372 Q530 392 528 410 L430 410 Q440 360 420 330 Z', shade(m, .93))
    s += ''.join(f'<circle cx="{x}" cy="{y}" r="3" fill="{shade(m, .6)}"/>' for x, y in [(470, 372), (486, 384), (462, 388), (478, 398), (494, 396)])
    s += ''.join(P(f'M{x} 408 L{x + 34} 328', 'none', f'stroke="{a}" stroke-width="9" stroke-linecap="round"') for x in (196, 220, 244))
    s += P('M92 332 Q92 300 106 296 L140 296 L140 352 Q110 354 92 332 Z', a)
    s += P('M198 240 Q210 198 252 206 Q266 240 264 270 Z', shade(m, 1.12), o)
    s += laces(250, 282, 330, 308, 4)
    return s, (466, 362)


def trek(m, a, sole, o):
    s = P('M80 412 H532 Q542 418 536 432 Q530 446 500 446 H118 Q84 446 80 426 Z', shade(sole, .55), o)
    s += ''.join(P(f'M{x} 444 l12 12 l12 -12 Z', shade(sole, .55)) for x in range(96, 516, 24))
    s += P('M100 412 L96 232 Q98 190 128 184 L186 180 Q214 184 222 210 L240 262 L286 296 Q350 308 410 326 Q490 346 516 384 Q524 398 522 412 Z', m, o)
    s += P('M140 340 Q200 304 300 312 L350 336 L160 412 Z', shade(m, 1.14))
    s += P('M96 234 Q98 190 128 184 L186 180 Q214 184 222 210 L224 236 Q160 250 96 234 Z', shade(m, .72))
    s += P('M428 332 Q492 352 516 384 Q524 398 522 412 L436 412 Q446 366 428 332 Z', shade(m, .45))
    s += P('M96 232 Q78 230 82 256 L96 260 Z', a)
    s += ''.join(f'<circle cx="{x}" cy="{y}" r="6" fill="#e9e9e9" stroke="{shade(m, .4)}" stroke-width="2"/>' for x, y in [(236, 248), (254, 268), (272, 284), (294, 296)])
    s += laces(232, 240, 300, 294, 4, col=a, w=6)
    return s, (454, 382)


def chunky(m, a, sole, o):
    s = P('M72 392 Q74 372 104 372 H500 Q542 376 540 410 Q532 446 490 448 H120 Q80 448 72 420 Z', sole, o)
    s += P('M76 412 H536', 'none', 'stroke="#0003" stroke-width="3" stroke-dasharray="4 7"')
    s += f'<rect x="128" y="392" width="88" height="34" rx="17" fill="{a}" opacity=".85"/>'
    s += P('M96 372 L94 300 Q98 266 128 262 L188 260 Q218 260 238 282 L270 304 Q340 312 410 324 Q500 344 526 376 L526 380 L96 380 Z', m, o)
    s += P('M96 372 L94 300 Q96 280 112 274 L150 272 L150 380 L96 380 Z', shade(m, .8))
    s += P('M200 380 L250 310 L330 318 L360 380 Z', shade(m, 1.2))
    s += P('M400 326 Q500 346 526 376 L440 380 Q440 350 400 326 Z', a)
    s += P('M196 250 Q206 214 246 220 Q262 240 262 272 Z', shade(m, 1.25), o)
    s += laces(246, 284, 318, 304, 3, w=8)
    return s, (470, 356)


def trainer(m, a, sole, o):
    s = P('M82 408 H528 Q540 412 538 428 Q530 446 496 446 H122 Q88 446 82 428 Z', sole, o)
    s += ''.join(f'<line x1="{x}" y1="430" x2="{x + 10}" y2="440" stroke="#0003" stroke-width="3"/>' for x in range(110, 520, 22))
    s += P('M98 408 L94 268 Q96 232 126 226 L186 222 Q216 222 232 246 L252 276 Q280 298 330 304 Q420 314 484 348 Q522 370 526 408 Z', m, o)
    s += P('M98 408 L94 268 Q100 236 126 230 L150 228 Q160 300 220 330 L250 408 Z', shade(m, .8))
    s += P('M440 332 Q510 356 526 408 L450 408 Q458 366 440 332 Z', shade(m, .65))
    s += P('M200 222 Q212 190 246 196 Q258 226 256 252 Z', shade(m, 1.2), o)
    s += P('M246 282 L336 298 L326 344 L240 328 Z', a, o)
    s += ''.join(f'<line x1="{250 + i * 20}" y1="{292 + i * 3}" x2="{246 + i * 20}" y2="{326 + i * 3}" stroke="#0003" stroke-width="3"/>' for i in range(4))
    s += '<rect x="322" y="300" width="18" height="40" rx="4" fill="#ddd" stroke="#0004" stroke-width="2" transform="rotate(10 330 320)"/>'
    return s, (474, 378)


def canvas(m, a, sole, o):
    s = P('M84 414 H526 Q538 418 534 430 Q526 446 496 446 H118 Q88 446 84 430 Z', '#fff', o)
    s += P('M84 428 H534', 'none', f'stroke="{a}" stroke-width="6"')
    s += P('M100 414 L96 316 Q98 270 130 264 L188 260 Q216 258 236 280 L270 302 Q330 310 390 326 Q470 346 512 380 Q526 398 526 414 Z', m, o)
    s += P('M430 330 Q500 352 526 392 Q530 414 526 414 L432 414 Q452 370 430 330 Z', '#fff', o)
    s += P('M440 352 Q490 364 520 396', 'none', f'stroke="{a}" stroke-width="4"')
    s += f'<circle cx="150" cy="346" r="24" fill="{a}"/><path d="M150 330 L155 342 L168 342 L158 350 L162 363 L150 355 L138 363 L142 350 L132 342 L145 342 Z" fill="#fff"/>'
    s += P('M208 242 Q220 210 254 216 Q266 240 264 268 Z', shade(m, 1.06), o)
    s += ''.join(f'<circle cx="{x}" cy="{y}" r="5" fill="#ddd" stroke="#0005" stroke-width="2"/>' for x, y in [(240, 270), (262, 284), (284, 296), (306, 304)])
    s += laces(236, 264, 312, 302, 4, col='#fff', w=5)
    s += P('M100 330 Q160 352 230 354', 'none', 'stroke="#0002" stroke-width="3" stroke-dasharray="6 6"')
    return s, (462, 374)


SHOES = [runner, court, trek, chunky, trainer, canvas]


def face(fx, fy):
    return (f'<circle cx="{fx - 14}" cy="{fy - 16}" r="11" fill="#fff" stroke="#2b1b4a" stroke-width="4"/><circle cx="{fx - 11}" cy="{fy - 14}" r="5" fill="#2b1b4a"/>'
            f'<circle cx="{fx + 22}" cy="{fy - 8}" r="11" fill="#fff" stroke="#2b1b4a" stroke-width="4"/><circle cx="{fx + 25}" cy="{fy - 6}" r="5" fill="#2b1b4a"/>'
            f'<path d="M{fx - 6} {fy + 8} Q{fx + 8} {fy + 24} {fx + 22} {fy + 12}" fill="none" stroke="#2b1b4a" stroke-width="5" stroke-linecap="round"/>'
            f'<ellipse cx="{fx - 26}" cy="{fy + 6}" rx="8" ry="5" fill="#ff4f9a" opacity=".6"/>')


def svg(bg, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">{bg}{body}</svg>'


def star(cx, cy, s, c):
    return (f'<path transform="translate({cx} {cy}) scale({s})" d="M0 -22 L6 -6 L23 -6 L9 4 L14 21 L0 11 L-14 21 L-9 4 L-23 -6 L-6 -6 Z" '
            f'fill="{c}" stroke="#2b1b4a" stroke-width="3" stroke-linejoin="round"/>')


def compose(theme, i, detail=False):
    m, a, bg = PAL[theme][i]
    fn = SHOES[i]
    if theme == 'original':
        sole = '#f6f0e6'
        sh, _ = fn(m, a, sole, '')
        defs = (f'<defs><radialGradient id="g" cx=".5" cy=".3" r=".9"><stop offset="0" stop-color="{shade(bg, 1.1)}"/>'
                f'<stop offset="1" stop-color="{shade(bg, .86)}"/></radialGradient></defs>')
        bgs = f'{defs}<rect width="600" height="600" fill="url(#g)"/>'
        bgs += f'<rect y="470" width="600" height="130" fill="{shade(bg, .78)}" opacity=".45"/>'
        plinth = (f'<rect x="120" y="446" width="360" height="30" rx="6" fill="{shade(bg, .72)}"/><rect x="120" y="446" width="360" height="8" fill="{shade(bg, .9)}"/>')
        shadow = '<ellipse cx="310" cy="448" rx="200" ry="12" fill="#2a1a0c" opacity=".25"/>'
        body = plinth + shadow + f'<g transform="translate(-4,0) rotate(-2 300 440)">{sh}</g>'
        scale = '<g transform="translate(-18,-58) scale(1.06)">'
    elif theme == 'street':
        sh, _ = fn(m, a, '#f4f2ea', '')
        bgs = (f'<rect width="600" height="600" fill="{bg}"/>'
               f'<rect y="462" width="600" height="138" fill="{shade(bg, .93)}"/>'
               f'<text x="32" y="56" font-family="Arial,sans-serif" font-size="15" font-weight="700" fill="#141414" letter-spacing="3">0{i + 1}</text>'
               f'<text x="568" y="56" font-family="Arial,sans-serif" font-size="13" font-weight="700" text-anchor="end" fill="#141414" letter-spacing="3">DROP 04</text>')
        body = (f'<ellipse cx="310" cy="454" rx="215" ry="12" fill="#141414" opacity=".22"/>'
                f'<g transform="rotate(-5 300 420)">{sh}</g>')
        scale = '<g transform="translate(-16,-62) scale(1.05)">'
    elif theme == 'minimal':
        sh, _ = fn(m, a, '#ffffff', '')
        bgs = (f'<rect width="600" height="600" fill="{bg}"/>'
               f'<text x="36" y="56" font-family="Helvetica,Arial,sans-serif" font-size="15" fill="#777" letter-spacing="3">NO. 0{i + 1}</text>'
               '<line x1="60" y1="462" x2="540" y2="462" stroke="#00000018" stroke-width="2"/>')
        body = '<ellipse cx="310" cy="462" rx="190" ry="8" fill="#000" opacity=".1"/>' + f'<g transform="translate(0,14)">{sh}</g>'
        scale = '<g transform="translate(40,18) scale(.86)">'
    else:  # pop
        sh, (fx, fy) = fn(m, a, '#ffffff', 'stroke="#1f2a44" stroke-width="6" stroke-linejoin="round"')
        blobs = (f'<circle cx="120" cy="130" r="86" fill="#ffc83d" opacity=".35"/>'
                 f'<circle cx="500" cy="490" r="100" fill="#ff6b4a" opacity=".16"/>')
        words = ['NEW!', 'WOW!', 'HOT!', 'YAY!', 'ZOOM!', 'COOL!'][i]
        sticker = (f'<g transform="translate(506 120) rotate(12)"><circle r="50" fill="#ff6b4a"/>'
                   f'<text y="8" font-family="Arial Black,sans-serif" font-size="22" text-anchor="middle" fill="#fff">{words}</text></g>')
        bgs = f'<rect width="600" height="600" fill="{bg}"/>{blobs}'
        body = (f'<ellipse cx="310" cy="456" rx="225" ry="16" fill="#1f2a44" opacity=".2"/>'
                f'<g transform="rotate(-4 300 400)">{sh}{face(fx, fy).replace("#2b1b4a", "#1f2a44").replace("#ff4f9a", "#ff6b4a")}</g>{sticker}')
        scale = '<g transform="translate(-22,-94) scale(1.05)">'
    if detail:
        if theme in ('street', 'minimal'):
            import re
            bgs = re.sub(r'<text.*?</text>', '', bgs)
        # a close-up crop of the laces and toe for the product page's second image
        body = '<g transform="translate(-520,-560) scale(2.4)">' + body + '</g>'
        if theme == 'pop':
            body = body  # sticker scales with it, fine
        return svg(bgs, body)
    return svg(bgs, scale + body + '</g>') if theme != 'pop' else svg(bgs, scale + body.replace(sticker, '') + '</g>' + sticker)


for theme in PAL:
    d = os.path.join(OUT, theme)
    os.makedirs(d, exist_ok=True)
    for i, pid in enumerate(IDS):
        with open(os.path.join(d, f'{pid}.svg'), 'w') as f:
            f.write(compose(theme, i))
        with open(os.path.join(d, f'{pid}-detail.svg'), 'w') as f:
            f.write(compose(theme, i, detail=True))
print('done')

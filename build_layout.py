"""Keeps the "eyes first" layout of the country pages. Safe to run again.   python3 build_layout.py
Order on every page: picture, name, key facts, Kuri's own films and photos (if any), things to do as
picture cards, when to go, good to know, questions. Reading text sits lower down or behind a tap.
- No main photo yet? The page shows the country's own outline (assets/shapes, made by tools/make_shapes.js).
- Films come from content/videos.json, photos from content/gallery.json, matched by country name."""
import glob, html, json, os, re

e = lambda s: html.escape(str(s or ''), quote=True)
DUR = {'half': 'Half day', 'full': 'Full day', 'multi': 'Several days', 'evening': 'Evening', 'morning': 'Morning'}
KEY = ['Budget', 'Best for', 'Typical lodging', 'Capital']
NAMES = {'Best for': 'How long', 'Typical lodging': 'Where to sleep'}


def yt(u):
    m = re.search(r'(?:youtu\.be/|v=|embed/|shorts/)([\w-]{11})', u or '')
    return m[1] if m else ''


def shape(slug, place):
    svg = open('assets/shapes/%s.svg' % slug, encoding='utf-8').read()
    svg = svg.replace('<svg ', '<svg aria-hidden="true" ', 1).replace('<path ', '<path pathLength="1" ', 1)
    return '<div class="pc-hero pc-hero-map"><div class="pc-hero-inner">%s</div></div>' % svg


def facts(block):
    items = re.findall(r'<div class="pc-snap-item"><span>(.*?)</span><b>(.*?)</b></div>', block, re.S)
    d = dict(items)
    row = lambda k, v: '<div class="pc-snap-item"><span>%s</span><b>%s</b></div>' % (NAMES.get(html.unescape(k), k), v)
    stars = re.search(r'<div class="pc-snap-stars">.*?</div>', block, re.S)
    cav = re.search(r'<p class="pc-snap-caveat">.*?</p>', block, re.S)
    out = '<div class="pc-snap"><div class="pc-snap-card"><div class="pc-snap-grid pc-key">%s</div>' % ''.join(row(k, d[k]) for k in KEY if k in d)
    if 'Visa' in d:
        out += '<div class="pc-visa"><span>Visa</span><b>%s</b><em>Rules change. Check for your own passport before you book.</em></div>' % d['Visa']
    rest = ''.join(row(k, v) for k, v in items if k not in KEY + ['Visa'])
    if rest or stars:
        out += '<details class="pc-more"><summary>More facts: money, plugs, language</summary><div class="pc-snap-grid">%s</div>%s%s</details>' % (rest, stars[0] if stars else '', cav[0] if cav else '')
    return out + '</div></div>'


def card(m):
    a = m[0]
    if 'pc-v2' in a: return a
    a = a.replace('class="pc-card', 'class="pc-card pc-v2', 1)
    cat = (re.search(r'<div class="pc-meta"><span>(culture|nature|food|adventure)</span>', a) or [0, 'adventure'])[1]
    a = re.sub(r'(<div class="pc-meta">)<span>(?:culture|nature|food|adventure)</span>', r'\1', a)
    a = re.sub(r'<span>(half|full|multi|evening|morning)</span>', lambda x: '<span>%s</span>' % DUR[x[1]], a)
    a = re.sub(r'<span class="pc-dot"[^>]*></span>', '<span class="pc-ic pc-ic-%s" aria-hidden="true"></span>' % cat, a)
    return a


def picture(m):
    """The card photos are bigger now, so ask for a bigger file (and fall back to the small one)."""
    t = m[0]
    t = re.sub(r' (?:srcset|sizes|onerror)="[^"]*"', '', t)
    u = re.search(r' src="([^"]+)"', t)[1]
    if 'images.unsplash.com' in u:
        b = lambda w: re.sub(r'w=\d+', 'w=%d' % w, u)
        return t.replace(' src="%s"' % u, ' src="%s" srcset="%s" sizes="(max-width:700px) 74vw, 340px"' % (b(640), ', '.join('%s %dw' % (b(w), w) for w in (320, 480, 640, 828))))
    if '/thumb/' in u and 'wikimedia' in u:
        small = re.sub(r'/(?:250|330|500)px-', '/330px-', u); big = re.sub(r'/(?:250|330|500)px-', '/500px-', u)
        return t.replace(' src="%s"' % u, ' src="%s" onerror="this.onerror=null;this.src=\'%s\'"' % (big, small.replace("'", '%27')))
    return t


def group(m):
    g = re.sub(r'<article class="pc-card.*?</article>', card, m[0], flags=re.S)
    g = g.replace('pc-group closed', 'pc-group').replace('<span class="pc-caret">▾</span><h3>', '<h3>')
    arts = re.findall(r'<article class="pc-card.*?</article>', g, re.S)
    pics = [a for a in arts if 'pc-thumb' in a]
    g = g.replace('class="pc-group has-pics"', 'class="pc-group"')
    if pics:
        g = g.replace(''.join(arts), ''.join(pics + [a for a in arts if 'pc-thumb' not in a])).replace('class="pc-group"', 'class="pc-group has-pics"', 1)
    return g


def mine(place, films, shots):
    v = [x for x in films if x.get('country') == place and yt(x.get('youtube'))]
    p = [x for x in shots if x.get('country') == place]
    if not v and not p: return ''
    out = ''.join('<button type="button" class="pc-film" data-yt="%s" aria-label="Play: %s"><img src="https://i.ytimg.com/vi/%s/hqdefault.jpg" alt="" loading="lazy" decoding="async"><i aria-hidden="true"></i><b>%s</b></button>' % (
        yt(x['youtube']), e(x['title'].strip(' |')), yt(x['youtube']), e(re.split(r'\s*[|:]\s*', x['title'].strip(' |'))[0] if len(x['title']) > 44 else x['title'].strip(' |'))) for x in v)
    k = 0
    for i in range(3):                         # take turns between places, up to 8 photos
        for x in p:
            im = x.get('images') or [x.get('image')]
            if i < len(im) and im[i] and k < 8:
                t = 'assets/thumbs/%s' % os.path.splitext(os.path.basename(im[i]))[0]
                if os.path.exists(t + '-640.webp'):
                    out += '<a class="pc-shot" href="../gallery.html"><img src="../%s-640.webp" alt="%s, %s" loading="lazy" decoding="async"><b>%s</b></a>' % (t, e(x.get('place')), e(place), e(x.get('place')))
                    k += 1
    return ('<!--pmine--><section class="pc-mine"><h2>%s through my camera</h2><p>%s</p><div class="pc-reel">%s</div></section><!--/pmine-->' % (
        e(place), 'Filmed and photographed by me, Kuri. Tap a film to play it.' if v else 'Photographed by me, Kuri.', out))


def page(f, films, shots, skip):
    s = o = open(f, encoding='utf-8').read()
    slug = os.path.basename(f)[:-5]
    place = html.unescape(re.search(r'data-place="([^"]*)"', s)[1])
    if '<!--eyes-first-->' not in s:
        a, b = s.index('<div class="pc-snap">'), s.index('<div class="pc-filter"')
        c = s.index('<div class="pc-faq">')
        top, acts = s[a:b], s[b:c]
        smart = re.search(r'<div class="pc-smart">.*?</p></div>', top, re.S)
        uniq = re.search(r'<div class="pc-unique">.*?</p></div>', top, re.S)
        when = re.search(r'<div class="pc-when">.*?</p></div></div></div>', top, re.S)
        assert when and uniq, f
        lost = re.sub(r'<[^>]+>', '', top)
        s = (s[:a] + '<!--eyes-first-->' + facts(top[:top.index('<div class="pc-unique">')]) + '<!--pmine--><!--/pmine-->' + acts + when[0] +
             '<div class="pc-good"><h2>Good to know</h2><div class="pc-good-in">' + uniq[0] + (smart[0] if smart else '') + '<!--pchk--><!--/pchk--></div></div>' + s[c:])
        for t in re.findall(r'<(?:p|b)>([^<]{12,})</(?:p|b)>', top): assert t in s, (f, t)      # nothing may get lost
        # the first link on the page led to the empty stories page
        s = s.replace('<a href="../experiences.html">Destinations</a>', '<a href="../index.html">Destinations</a>')
        s = s.replace('"name": "Destinations", "item": "https://diskoverus.com/experiences"', '"name": "Destinations", "item": "https://diskoverus.com/"')
        s = s.replace('<a class="map-cta" href="../index.html">', '<a class="map-cta pc-plan" href="../index.html#ask=%s">Plan my trip</a> <a class="map-cta" href="../index.html">' % e('Plan%205%20days%20in%20' + re.sub(' ', '%20', place)), 1)
    if 'class="pc-hero"' not in s or 'pc-hero-map' in s:
        s = re.sub(r'<div class="pc-hero pc-hero-map">.*?</svg></div></div>', '', s, flags=re.S)
        if 'class="pc-hero"' not in s: s = s.replace('<section class="place-hero">', shape(slug, place) + '<section class="place-hero">', 1)
    s = re.sub(r'<!--pmine-->.*?<!--/pmine-->', lambda m: mine(place, films, shots) or '<!--pmine--><!--/pmine-->', s, flags=re.S)
    s = re.sub(r'<section class="pc-group.*?</section>', group, s, flags=re.S)
    s = re.sub(r'<img [^>]*class="pc-thumb"[^>]*>', picture, s)
    s = re.sub(r'(<a class="pc-nearby-card" href="([\w-]+)\.html">)<span class="pc-nearby-noimg"></span>', r'\1<img class="pc-nearby-map" src="../assets/shapes/\2.svg" alt="" loading="lazy" decoding="async">', s)
    if place in skip: s = re.sub(r'<a class="map-cta pc-plan".*?</a> ', '', s)      # no push to plan a trip where many governments warn against going
    if s != o: open(f, 'w', encoding='utf-8').write(s); return 1
    return 0


def main():
    films = json.load(open('content/videos.json', encoding='utf-8'))['items']
    shots = json.load(open('content/gallery.json', encoding='utf-8'))['items']
    skip = set(re.findall(r"'([^']+)'", re.search(r'NO_SUGGEST = new Set\(\[(.*?)\]\)', open('index.html', encoding='utf-8').read(), re.S)[1]))
    print('layout updated on %d country pages' % sum(page(f, films, shots, skip) for f in sorted(glob.glob('places/*.html'))))


if __name__ == '__main__':
    main()

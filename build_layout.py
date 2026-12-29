"""Keeps the "eyes first" layout of the country pages. Safe to run again.   python3 build_layout.py
Order on every page: picture, name, key facts, Kuri's own films and photos (if any), things to do as
picture cards, when to go, good to know, questions. Reading text sits lower down or behind a tap.
- No main photo yet? The page shows the country's own outline (assets/shapes, made by tools/make_shapes.js).
- Films come from content/videos.json, photos from content/gallery.json, matched by country name.
ONE SOURCE FOR PHOTOS: content/places.json. Each activity has image, imageCredit, imageLicence, imageSource and each
country heroImage, heroCredit, heroLicence, heroSource, heroPlace. Change a photo there, run build_site.py, and it changes on the country
page, homepage, map, search, chat, trips, nearby cards and the credits page (build_credits.py)."""
import urllib.parse, glob, html, json, os, re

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


def bare(t):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', t))).strip()


def credit(who, lic, url, cls='pc-credit'):
    return '<a class="%s" href="%s" target="_blank" rel="noopener">Photo: %s%s</a>' % (cls, e(url), e(who), ', ' + e(lic) if lic else '')


def sync_photo(a, acts):
    """Puts the photo and credit from places.json on one activity card (or takes an old one off)."""
    x = acts.get(html.unescape(re.search(r'data-title="([^"]*)"', a)[1]))
    if not x: return a
    im = (x.get('image') or '').strip()
    a = re.sub(r'<a class="pc-credit".*?</a>', '', a, flags=re.S)
    cat = x.get('category') if x.get('category') in ('culture', 'nature', 'food', 'adventure') else 'adventure'
    a = re.sub(r'<img [^>]*class="pc-thumb"[^>]*>|<img class="pc-thumb"[^>]*>|<span class="pc-(?:ic|dot|mini)[^>]*></span>', '', a)
    a = a.replace(' has-thumb', '')
    if im:
        lead = '<img class="pc-thumb" decoding="async" src="%s" alt="%s" loading="lazy"><span class="pc-mini pc-ic-%s" aria-hidden="true"></span>' % (e(im), e(x['title']), cat)
        a = a.replace('class="pc-card', 'class="pc-card has-thumb', 1)
        if x.get('imageCredit'): a = re.sub(r'(</div>)(<button class="pc-add")', lambda m: credit(x['imageCredit'], x.get('imageLicence'), x.get('imageSource') or im) + m[1] + m[2], a, count=1)
    else: lead = '<span class="pc-ic pc-ic-%s" aria-hidden="true"></span>' % cat
    return re.sub(r'(<article [^>]*>)', lambda m: m[1] + lead, a, count=1)


def hero(c, slug):
    im = (c.get('heroImage') or '').strip()
    if not im: return shape(slug, c['name'])
    place = c.get('heroPlace') or ''
    cap = (credit(c['heroCredit'], c.get('heroLicence'), c.get('heroSource') or im, 'pc-hero-credit') if c.get('heroCredit') else '')
    return '<div class="pc-hero"><div class="pc-hero-inner"><img src="%s" alt="%s" fetchpriority="high">%s</div>%s</div>' % (
        e(im), e(place + ', ' + c['name'] if place else c['name'] + ' landscape'), '<b class="pc-hero-place">%s</b>' % e(place) if place else '', cap)


def group(m):
    g = re.sub(r'<article class="pc-card.*?</article>', card, m[0], flags=re.S)
    g = g.replace('pc-group closed', 'pc-group').replace('<span class="pc-caret">▾</span><h3>', '<h3>')
    arts = re.findall(r'<article class="pc-card.*?</article>', g, re.S)
    pics = [a for a in arts if 'pc-thumb' in a]
    g = g.replace('class="pc-group has-pics"', 'class="pc-group"')
    if pics:
        g = g.replace(''.join(arts), ''.join(pics + [a for a in arts if 'pc-thumb' not in a])).replace('class="pc-group"', 'class="pc-group has-pics"', 1)
    return g


def texts():
    """What each of Kuri's photos shows (content/photo-text.json)."""
    return json.load(open('content/photo-text.json', encoding='utf-8'))['photos']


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
                    out += '<a class="pc-shot" href="../gallery.html"><img src="../%s-640.webp" alt="%s" loading="lazy" decoding="async"><b>%s</b></a>' % (t, e(texts().get(im[i]) or '%s, %s' % (x.get('place'), place)), e(x.get('place')))
                    k += 1
    return ('<!--pmine--><section class="pc-mine"><h2>%s through my camera</h2><p>%s</p><div class="pc-reel">%s</div></section><!--/pmine-->' % (
        e(place), 'Filmed and photographed by me, Kuri. Tap a film to play it.' if v else 'Photographed by me, Kuri.', out))


def page(f, films, shots, warn, D):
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
    c = D[place]; acts = {x['title']: x for x in c['activities']}
    s = re.sub(r'<article class="pc-card.*?</article>', lambda m: sync_photo(m[0], acts), s, flags=re.S)
    i = s.index('<section class="place-hero">'); j = s.find('<div class="pc-hero')
    s = s[:j if j > -1 else i] + hero(c, slug) + s[i:]
    s = re.sub(r'<!--pmine-->.*?<!--/pmine-->', lambda m: mine(place, films, shots) or '<!--pmine--><!--/pmine-->', s, flags=re.S)
    s = re.sub(r'<section class="pc-group.*?</section>', group, s, flags=re.S)
    s = re.sub(r'<img [^>]*class="pc-thumb"[^>]*>', picture, s)
    def near(m):
        o = D.get(html.unescape(bare(m[3]))); im = o and (o.get('heroImage') or '').strip()
        return m[1] + ('<img decoding="async" src="%s" alt="%s" loading="lazy">' % (e(im), e(o['name'])) if im else '<img class="pc-nearby-map" src="../assets/shapes/%s.svg" alt="" loading="lazy" decoding="async">' % m[2]) + m[3]
    s = re.sub(r'(<a class="pc-nearby-card" href="([\w-]+)\.html">)(?:<img [^>]*>|<span class="pc-nearby-noimg"></span>)?(<span class="pc-nearby-name">[^<]*</span>)', near, s)
    # every country can be planned; an official warning comes first (content/warnings.json)
    s = re.sub(r'<!--warn-->.*?<!--/warn-->\s*', '', s, flags=re.S)
    if 'pc-plan' not in s: s = s.replace('<a class="map-cta" href="../index.html">', '<a class="map-cta pc-plan" href="../index.html#ask=%s">Plan my trip</a> <a class="map-cta" href="../index.html">' % urllib.parse.quote('Plan 5 days in ' + place), 1)
    w = warn.get(place)
    if w: s = s.replace('<a class="map-cta pc-plan"', '<!--warn--><div class="du-warn" role="note"><b>Before you plan</b><p>%s</p><a href="%s" target="_blank" rel="noopener">Read the full advice</a><span>%s, updated %s. I checked it on %s.</span></div><!--/warn-->\n    <a class="map-cta pc-plan"' % (e(w['text']), e(w['url']), e(w['source']), day(w['updated']), day(w['checked'])), 1)
    if s != o: open(f, 'w', encoding='utf-8').write(s); return 1
    return 0


def day(d):
    y, m, n = map(int, d.split('-')); return '%d %s %d' % (n, 'January February March April May June July August September October November December'.split()[m - 1], y)


def main():
    D = {c['name']: c for c in json.load(open('content/places.json', encoding='utf-8'))['countries']}
    films = json.load(open('content/videos.json', encoding='utf-8'))['items']
    shots = json.load(open('content/gallery.json', encoding='utf-8'))['items']
    warn = json.load(open('content/warnings.json', encoding='utf-8'))['countries']
    print('layout updated on %d country pages' % sum(page(f, films, shots, warn, D) for f in sorted(glob.glob('places/*.html'))))


if __name__ == '__main__':
    main()

"""Makes the light files that keep the site fast. Run after changing photos or content/places.json:
    python3 build_light.py
- content/home.json: the small part of places.json the homepage needs first
- content/search.json: what the search and the trip builder need (assets/site.js reads it by position)
- assets/thumbs/: small WebP copies of the gallery photos (the originals stay untouched)"""
import json, os, re
from PIL import Image, ImageOps

SIZES = (400, 640, 960, 1600)


def cover_order(items):
    """Order for the homepage photo board: takes turns between places and always picks the photo
    that looks least like the ones already chosen, so near-identical shots don't sit together."""
    sets = {}
    for x in items:
        for p in (x.get('images') or [x.get('image')]):
            t = 'assets/thumbs/%s-400.webp' % os.path.splitext(os.path.basename(p or ''))[0]
            if os.path.exists(t):
                im = Image.open(t).convert('RGB')
                sets.setdefault((x.get('added') or '', x.get('place') or x.get('country') or ''), []).append(
                    {'src': p, 'place': x.get('place') or x.get('country') or '', 'r': round(im.width / im.height, 3),
                     '_v': list(im.resize((6, 6), Image.BOX).tobytes())})
    groups, out = [sets[k] for k in sorted(sets, reverse=True)], []
    far = lambda a: min((sum((i - j) ** 2 for i, j in zip(a['_v'], b['_v'])) for b in out), default=sum(max(a["_v"][i:i+3]) - min(a["_v"][i:i+3]) for i in range(0, 108, 3)))
    while any(groups):
        for g in groups:
            if g:
                best = max(g, key=far); g.remove(best); out.append(best)
    return [{k: v for k, v in x.items() if k != '_v'} for x in out]


def short(u):
    """Photo address made short, so the search file stays small. assets/site.js turns it back into a full one."""
    m = re.match(r'https://upload\.wikimedia\.org/wikipedia/commons/thumb/(\w/\w\w/[^/]+)/\d+px-(.+)$', u or '')
    if m: return m[1] if m[2] == m[1].split('/')[-1] else m[1] + '|' + m[2]
    m = re.match(r'https://images\.unsplash\.com/(photo-[\w-]+)', u or '')
    return m[1] if m else (u or '')


def search_file(countries, posts, gallery):
    """Short lists instead of names for every field, so the file is small enough for a phone."""
    warn = json.load(open('content/warnings.json', encoding='utf-8'))['countries']
    assert not set(warn) - {c['name'] for c in countries}, 'unknown country in warnings.json'
    slug = lambda s: re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
    prices = {}
    for r in json.load(open('content/sample-itineraries.json', encoding='utf-8'))['items']:
        for i in (r.get('costs') or {}).get('items', []):
            if i.get('stop') and i.get('high'):
                lo, hi = i.get('low', 0), i['high']
                prices[r['country'], i['stop']] = '$%s' % format(hi, ',') if lo == hi else ('$%s–$%s' % (format(lo, ','), format(hi, ',')) if lo else 'Free to $%s' % format(hi, ','))
    themes, C, A = [], [], []
    for n, c in enumerate(countries):
        snap = c.get('snapshot') or {}; b = snap.get('dailyBudget') or {}
        best = sum(r.get('stars', 0) for r in snap.get('ratings') or [])
        s = slug(c['name'])
        C.append([c['name'], s if os.path.exists('places/%s.html' % s) else '', c.get('region') or '', (snap.get('practical') or {}).get('capital') or '',
                  (2 if warn[c['name']]['whole'] else 1) if c['name'] in warn else 0, b.get('low') or 0, b.get('high') or 0, best, short(c.get('heroImage'))])
        for a in c.get('activities') or []:
            if not (a.get('title') or '').strip(): continue
            t = a.get('theme') or ''
            if t not in themes: themes.append(t)
            A.append([n, a['title'], a.get('description') or '', themes.index(t), a.get('duration') or 'half', a.get('category') or '', prices.get((c['name'], a['title']), ''), short(a.get('image'))])
    J = [[p['title'], p.get('excerpt') or '', p['slug'], ' '.join(p.get('countries') or []), p.get('postDate') or ''] for p in posts if p.get('title') and p.get('slug')]
    P = [[g.get('place') or g.get('country') or 'Photo', g.get('country') or '', g.get('caption') or '', os.path.splitext(os.path.basename(((g.get('images') or [g.get('image')])[0]) or ''))[0]] for g in gallery]
    F = [[v['title'].strip(' |'), v['country'], re.search(r'(?:youtu\.be/|v=|shorts/|embed/)([\w-]{11})', v['youtube'])[1]] for v in json.load(open('content/videos.json', encoding='utf-8'))['items'] if v.get('youtube')]
    ans = json.load(open('content/answers.json', encoding='utf-8'))['countries']; at = {c['name']: n for n, c in enumerate(countries)}
    Q = [[at[k], t['id'], t['q'], t['short']] for k, v in ans.items() for t in v['topics']]
    json.dump({'q': Q, 'c': C, 'a': A, 'th': themes, 'j': J, 'p': P, 'f': F}, open('content/search.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))


def main():
    d = json.load(open('content/places.json', encoding='utf-8'))
    keep = ('name', 'region', 'blurb', 'heroImage', 'heroPlace', 'heroCredit', 'heroLicence', 'heroSource', 'snapshot')
    os.makedirs('assets/thumbs', exist_ok=True)
    g = json.load(open('content/gallery.json', encoding='utf-8'))['items']
    b = json.load(open('content/blog.json', encoding='utf-8'))['posts']
    photos = {m for p in b for m in re.findall(r'\]\((/assets/uploads/[^)\s]+)', p['body'])} | {s for x in g for s in (x.get('images') or [x.get('image')]) if s} | {p.get('image') or '' for p in b}
    new = 0
    for s in sorted(p for p in photos if p.startswith('/assets/uploads/')):
        name = os.path.splitext(os.path.basename(s))[0]
        for w in SIZES:
            out = 'assets/thumbs/%s-%d.webp' % (name, w)
            if os.path.exists(out) or not os.path.exists('.' + s): continue
            im = ImageOps.exif_transpose(Image.open('.' + s)).convert('RGB')
            im.thumbnail((w, w * 2), Image.LANCZOS)
            im.save(out, 'WEBP', quality={400: 56, 640: 58, 960: 64, 1600: 72}[w], method=6)
            new += 1
    light = {'countries': [{k: c[k] for k in keep if c.get(k)} for c in d['countries']]}
    json.dump(light, open('content/home.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    search_file(d['countries'], b, g)
    page = open('index.html', encoding='utf-8').read()
    photos = json.dumps(cover_order(g), ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
    new_page = re.sub(r'(id="coverPhotos">).*?(</script>)', lambda m: m[1] + photos + m[2], page, count=1, flags=re.S)
    warn = json.dumps(json.load(open('content/warnings.json', encoding='utf-8'))['countries'], ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
    new_page = re.sub(r'/\*warn\*/.*?/\*end\*/', lambda m: '/*warn*/' + warn + '/*end*/', new_page, count=1, flags=re.S)
    if new_page != page: open('index.html', 'w', encoding='utf-8').write(new_page)
    print('home.json %d KB, search.json %d KB, %d new small photos' % (os.path.getsize('content/home.json') // 1024, os.path.getsize('content/search.json') // 1024, new))


if __name__ == '__main__':
    main()

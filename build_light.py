"""Makes the light files that keep the site fast. Run after changing photos or content/places.json:
    python3 build_light.py
- content/home.json: the small part of places.json the homepage needs first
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


def main():
    d = json.load(open('content/places.json', encoding='utf-8'))
    keep = ('name', 'region', 'blurb', 'heroImage', 'snapshot')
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
    page = open('index.html', encoding='utf-8').read()
    photos = json.dumps(cover_order(g), ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
    new_page = re.sub(r'(id="coverPhotos">).*?(</script>)', lambda m: m[1] + photos + m[2], page, count=1, flags=re.S)
    if new_page != page: open('index.html', 'w', encoding='utf-8').write(new_page)
    print('home.json %d KB, %d new small photos' % (os.path.getsize('content/home.json') // 1024, new))


if __name__ == '__main__':
    main()

"""Makes the light files that keep the site fast. Run after changing photos or content/places.json:
    python3 build_light.py
- content/home.json: the small part of places.json the homepage needs first
- assets/thumbs/: small WebP copies of the gallery photos (the originals stay untouched)"""
import json, os, re
from PIL import Image, ImageOps

SIZES = (400, 960)


def main():
    d = json.load(open('content/places.json', encoding='utf-8'))
    keep = ('name', 'region', 'blurb', 'heroImage', 'snapshot')
    light = {'countries': [{k: c[k] for k in keep if c.get(k)} for c in d['countries']]}
    json.dump(light, open('content/home.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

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
            im.save(out, 'WEBP', quality=68 if w > 500 else 62, method=6)
            new += 1
    print('home.json %d KB, %d new small photos' % (os.path.getsize('content/home.json') // 1024, new))


if __name__ == '__main__':
    main()

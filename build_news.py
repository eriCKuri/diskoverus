"""Builds news.html, the update boxes on country pages, and the sitemap entry from content/news.json.
Also shows when each country was last checked, from content/checks.json.
Run from the repo root after every change to either file:  python3 build_news.py
Item fields: id, title, topic, area, countries (exact names from content/places.json), body (paragraphs),
tip, sources [{name, author, published, url}], added, checked, history [{date, note}] and optional
image {src, alt, credit, licence, url}. Only use an image whose licence allows it."""
import json, re, glob, html, datetime
e = lambda s: html.escape(str(s or ''), quote=True)
M = 'January February March April May June July August September October November December'.split()

def day(s):
    p = (s or '').split('-')
    if len(p) == 3: return '%d %s %s' % (int(p[2]), M[int(p[1]) - 1], p[0])
    if len(p) == 2: return '%s %s' % (M[int(p[1]) - 1], p[0])
    return s or ''

def source(s):
    who = [x for x in ['by ' + s['author'] if s.get('author') else '', day(s.get('published'))] if x]
    return '<li><a href="%s" target="_blank" rel="noopener">%s</a>%s</li>' % (e(s['url']), e(s['name']), e(', ' + ', '.join(who)) if who else '')

def card(n):
    im = n.get('image')
    pic = ''
    if im:
        if not (im.get('credit') and im.get('licence')): raise SystemExit('Image without credit and licence: ' + n['id'])
        pic = '<figure><img src="%s" alt="%s" loading="lazy"><figcaption>Photo: <a href="%s" target="_blank" rel="noopener">%s</a>, %s</figcaption></figure>' % tuple(e(im.get(k)) for k in ('src', 'alt', 'url', 'credit', 'licence'))
    hist = ''.join('<li><b>Updated %s:</b> %s</li>' % (e(day(h['date'])), e(h['note'])) for h in n.get('history', []))
    return ('<article class="nw-card" id="%s" data-area="%s">%s<p class="nw-meta">%s · %s</p><h2>%s</h2><p class="nw-tip"><b>What to do:</b> %s</p>'
            '<details class="nw-more"><summary>Read the details</summary>%s%s<div class="nw-src"><b>Source</b><ul>%s</ul><p>Added %s · Last checked %s</p></div></details></article>') % (
        e(n['id']), e(n['area']), pic, e(n['area']), e(n['topic']), e(n['title']), e(n['tip']), ''.join('<p>%s</p>' % e(p) for p in n['body']),
        '<ul class="nw-hist">%s</ul>' % hist if hist else '', ''.join(map(source, n['sources'])), e(day(n['added'])), e(day(n['checked'])))

def main():
    items = json.load(open('content/news.json', encoding='utf-8'))['items']
    names = {c['name'] for c in json.load(open('content/places.json', encoding='utf-8'))['countries']}
    ids = [n['id'] for n in items]
    assert len(ids) == len(set(ids)), 'duplicate id'
    for n in items:
        bad = [c for c in n['countries'] if c not in names]
        assert not bad, (n['id'], bad)
        assert n['sources'] and all(s['url'].startswith('https://') for s in n['sources']), n['id']
    items.sort(key=lambda n: max([n['added']] + [h['date'] for h in n.get('history', [])]), reverse=True)
    shell = open('news.html', encoding='utf-8').read()
    areas = list(dict.fromkeys(n['area'] for n in items))
    chips = '<button class="nw-chip on" data-a="">All</button>' + ''.join('<button class="nw-chip" data-a="%s">%s</button>' % (e(a), e(a)) for a in areas)
    new = '<!--news-->\n<div class="nw-chips">%s</div>\n<div class="nw-list">%s</div>\n<!--/news-->' % (chips, '\n'.join(map(card, items)))
    shell = re.sub(r'<!--news-->.*?<!--/news-->', lambda m: new, shell, flags=re.S)
    open('news.html', 'w', encoding='utf-8').write(shell)
    checks = json.load(open('content/checks.json', encoding='utf-8'))['countries']
    assert not [c for c in checks if c not in names], 'unknown country in checks.json'
    for f in glob.glob('places/*.html'):
        s = o = open(f, encoding='utf-8').read()
        place = html.unescape(re.search(r'data-place="([^"]*)"', s)[1])
        s = re.sub(r'<!--pnews-->.*?<!--/pnews-->\s*', '', s, flags=re.S)
        mine = [n for n in items if place in n['countries']][:3]
        ck = checks.get(place)
        s = re.sub(r'<!--pchk-->.*?<!--/pchk-->', '<!--pchk--><!--/pchk-->', s, flags=re.S)
        if ck:                                              # when I last checked: lower down, under Good to know
            s = s.replace('<!--pchk-->', '<!--pchk--><p class="pc-checked">I last checked the %s on %s.%s</p>' % (e(ck['what']), e(day(ck['checked'])),
                ''.join(' <a href="%s" target="_blank" rel="noopener">%s</a>' % (e(l['url']), e(l['name'])) for l in ck.get('links', []))), 1)
        if mine:
            box = '<!--pnews--><div class="pc-news"><b>Latest updates</b>'
            box += ''.join('<a href="../news.html#%s">%s <span>Checked %s →</span></a>' % (e(n['id']), e(n['title']), e(day(n['checked']))) for n in mine)
            box += '</div><!--/pnews-->\n  '
            s = s.replace('<!--eyes-first-->', box + '<!--eyes-first-->', 1)
        if s != o: open(f, 'w', encoding='utf-8').write(s)
    sm = open('sitemap.xml', encoding='utf-8').read()
    sm = re.sub(r'\s*<url><loc>https://diskoverus.com/news</loc>.*?</url>', '', sm, flags=re.S)
    last = max(n['checked'] for n in items)
    sm = sm.replace('</urlset>', '  <url><loc>https://diskoverus.com/news</loc><lastmod>%s</lastmod><changefreq>daily</changefreq><priority>0.8</priority></url>\n</urlset>' % last)
    open('sitemap.xml', 'w', encoding='utf-8').write(sm)
    print('Built', len(items), 'items')

if __name__ == '__main__':
    main()

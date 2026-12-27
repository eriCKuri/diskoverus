"""Builds credits.html: every photo on the site that someone else took, with photographer, licence and link.
Made from content/places.json, so it is always in step with the pages.   python3 build_credits.py"""
import html, json, re
e = lambda s: html.escape(str(s or ''), quote=True)
slug = lambda s: re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')


def main():
    C = json.load(open('content/places.json', encoding='utf-8'))['countries']
    out, n, who = '', 0, set()
    for c in sorted(C, key=lambda c: c['name']):
        rows = {}
        if c.get('heroCredit'): rows[c.get('heroSource')] = (c.get('heroPlace') or 'Main photo', c['heroCredit'], c.get('heroLicence'))
        for a in c['activities']:
            if a.get('image') and a.get('imageCredit'): rows[a.get('imageSource')] = (a['title'], a['imageCredit'], a.get('imageLicence'))
        if not rows: continue
        n += len(rows); who |= {r[1] for r in rows.values()}
        out += '<details><summary>%s <em>%d</em></summary><ul>%s</ul><p><a href="places/%s.html">Open the %s guide</a></p></details>' % (e(c['name']), len(rows), ''.join(
            '<li>%s: <a href="%s" target="_blank" rel="noopener">%s</a>%s</li>' % (e(t), e(u), e(w), ', ' + e(l) if l else '') for u, (t, w, l) in rows.items()), slug(c['name']), e(c['name']))
    s = open('terms.html', encoding='utf-8').read()
    s = s.replace('Terms of Use, Diskover Us', 'Photo credits, Diskover Us').replace('https://diskoverus.com/terms"', 'https://diskoverus.com/credits"')
    s = re.sub(r'(<meta (?:name="description"|property="og:description") content=")[^"]*', r'\1The photographers whose pictures you see on Diskover Us, with licences and links to the originals.', s)
    body = ('<section class="legal credits"><h1>Photo credits</h1><p>I film and photograph wherever I travel, and those pictures are mine. For places I haven\'t reached yet, '
            'I use photos by other people who chose to share them. Thank you to all %s of you.</p><p>Most come from Wikimedia Commons, each under the licence shown. Some main photos come from Unsplash. '
            'Photos are resized and cropped to fit the page. Is one of these yours and something is wrong? Write to <a href="mailto:contact@diskoverus.com">contact@diskoverus.com</a> and I\'ll fix it.</p>%s</section>') % (format(len(who), ','), out)
    s, k = re.subn(r'<section class="legal">.*?</section>', lambda m: body, s, count=1, flags=re.S)
    if not k: s, k = re.subn(r'(</header>(?:\s*<script>.*?</script>)?).*?(<footer\b)', lambda m: m[1] + body + m[2], s, count=1, flags=re.S)
    assert k
    s = re.sub(r'(<a [^>]*?)href="[^"]*#[^"]*"(?=[^>]*aria-current)', r'\1', s)
    open('credits.html', 'w', encoding='utf-8').write(s)
    m = open('sitemap.xml', encoding='utf-8').read()
    if '/credits<' not in m: open('sitemap.xml', 'w', encoding='utf-8').write(m.replace('</urlset>', '  <url><loc>https://diskoverus.com/credits</loc><priority>0.2</priority></url>\n</urlset>'))
    print('credits: %d photos by %d people' % (n, len(who)))


if __name__ == '__main__':
    main()

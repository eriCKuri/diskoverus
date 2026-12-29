"""One address per page for search engines. Runs inside build_site.py, never needs running by hand.
start(): links get their .html ending back, because the other build files look for it.
finish(): links to guides, journal posts and main pages use the clean address (/places/rwanda), the same one as in the
sitemap and the canonical tag. Also dates each country in sitemap.xml with the day it was last checked."""
import glob, json, os, re

MAIN = ('news', 'gallery', 'blog', 'experiences', 'credits', 'privacy', 'terms')
slugify = lambda s: re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
LINK = re.compile(r'(<a\b[^>]*?\bhref=")((?:\.\./|/)?(?:places/|journal/)?)([\w-]+)(\.html)?((?:#[^"]*)?")')


def known(folder, prefix, name):
    """Is this link one of our own pages with a clean address?"""
    base = '' if prefix.startswith('/') else folder
    path = os.path.normpath(os.path.join(base, prefix.lstrip('/'), name)).replace(os.sep, '/')
    if path in MAIN: return True
    return re.match(r'(places|journal)/', path) and os.path.exists(path + '.html')


def pages(ending):
    n = 0
    for f in glob.glob('*.html') + glob.glob('places/*.html') + glob.glob('journal/*.html'):
        if f == 'testAnimals.html': continue
        s = open(f, encoding='utf-8').read()
        new = LINK.sub(lambda m: m[1] + m[2] + m[3] + ending + m[5] if known(os.path.dirname(f), m[2], m[3]) else m[0], s)
        if new != s: open(f, 'w', encoding='utf-8').write(new); n += 1
    return n


def start(): pages('.html')


def finish():
    n = pages('')
    J = lambda f: json.load(open('content/%s.json' % f, encoding='utf-8'))
    A, C = J('answers'), J('checks')
    A, C = A.get('countries', A), C.get('countries', C)
    last = {}
    for src in (A, C):
        for name, x in src.items():
            if isinstance(x, dict) and x.get('checked'): last[slugify(name)] = max(last.get(slugify(name), ''), x['checked'])
    s = open('sitemap.xml', encoding='utf-8').read()
    new = re.sub(r'(/places/([\w-]+)</loc>\s*<lastmod>)([\d-]+)', lambda m: m[1] + max(m[3], last.get(m[2], '')), s)
    if new != s: open('sitemap.xml', 'w', encoding='utf-8').write(new)
    print('clean links on %d pages' % n)

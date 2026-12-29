"""Gives every journal post in content/blog.json its own page in journal/, and rebuilds the
journal list (blog.html), the "From the journal" links on country pages, and the sitemap.
Run from the repo root after every change to content/blog.json:  python3 build_posts.py
Post fields: title, date (label), postDate, image, excerpt, countries, body (markdown), and optional
youtube (video id), sources [{name, url}], and imageCaption, imageCredit, imageLicence, imageSource
(always fill these for a photo that isn't Kuri's own). 'slug' is written here once and never changes,
so links to a post keep working even if its title changes."""
import datetime, glob, html, json, os, re

e = lambda s: html.escape(str(s or ''), quote=True)
slugify = lambda s: re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
SITE = 'https://diskoverus.com'


def inline(t):
    t = e(t)
    t = re.sub(r'!\[([^\]]*)\]\(([^)\s]+)[^)]*\)', r'<img src="\2" alt="\1" loading="lazy">', t)
    t = re.sub(r'\[([^\]]+)\]\((https?:[^)\s]+)[^)]*\)', r'<a href="\2" target="_blank" rel="noopener">\1</a>', t)
    t = re.sub(r'\[([^\]]+)\]\((/[^)\s]*)\)', r'<a href="\2">\1</a>', t)
    t = re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', t)
    return re.sub(r'(^|[^*])\*([^*\n]+)\*', r'\1<em>\2</em>', t)


def md(src):
    out, lst, para = [], None, []

    def flush():
        nonlocal lst, para
        if para: out.append('<p>%s</p>' % inline(' '.join(para)))
        if lst: out.append('</%s>' % lst)
        lst, para = None, []
    for raw in (src or '').replace('\r', '').split('\n'):
        l = raw.strip()
        h, im = re.match(r'(#{1,6})\s+(.*)', l), re.fullmatch(r'!\[([^\]]*)\]\(([^)\s]+)[^)]*\)', l)
        q, ul, ol = re.match(r'>\s?(.*)', l), re.match(r'[-*+]\s+(.*)', l), re.match(r'\d+[.)]\s+(.*)', l)
        if l.startswith('|'): raise SystemExit('Tables are not supported yet: ' + l[:60])
        if not l: flush()
        elif re.fullmatch(r'-{3,}|_{3,}|\*{3,}', l): flush(); out.append('<hr>')
        elif h: flush(); n = max(2, len(h[1])); out.append('<h%d>%s</h%d>' % (n, inline(h[2]), n))
        elif im: flush(); out.append('<figure><img src="%s" alt="%s" loading="lazy"><figcaption>%s</figcaption></figure>' % (e(small(im[2], 960, '../')), e(im[1]), e(im[1])))
        elif q: flush(); out.append('<blockquote>%s</blockquote>' % inline(q[1]))
        elif ul or ol:
            kind = 'ul' if ul else 'ol'
            if lst != kind: flush(); out.append('<%s>' % kind); lst = kind
            out.append('<li>%s</li>' % inline((ul or ol)[1]))
        else:
            if lst: flush()
            para.append(l)
    flush()
    return '\n'.join(out)


def small(src, size, root):
    """The light copy of one of Kuri's photos, when build_light.py has made one."""
    m = re.fullmatch(r'/assets/uploads/(.+)\.\w+', src)
    f = m and 'assets/thumbs/%s-%d.webp' % (m[1], size)
    return root + f if f and os.path.exists(f) else src


def card(p, root):
    img = '<img src="%s" alt="" loading="lazy">' % e(small(p['image'], 960, root)) if p.get('image') else ''
    c = [x for x in p.get('countries') or [] if x]
    return ('<a class="jr-card" href="%sjournal/%s.html" data-countries="%s">%s<div><span>%s</span><h3>%s</h3><p>%s</p></div></a>'
            % (root, p['slug'], e('|'.join(c)), img, e(p.get('date')), e(p['title']), e(p.get('excerpt'))))


def page(p, posts, shell):
    head, header, foot = shell
    url, abs_ = '%s/journal/%s' % (SITE, p['slug']), lambda s: s if s.startswith('http') else SITE + s
    cs = [c for c in p.get('countries') or [] if c]
    img = abs_(p['image']) if p.get('image') else SITE + '/assets/og.png'
    body, desc = md(p['body']), p.get('excerpt') or p['title']
    mins = max(1, round(len(p['body'].split()) / 200))
    ld = [{"@context": "https://schema.org", "@type": "BlogPosting", "headline": p['title'], "description": desc, "image": img,
           "datePublished": p['postDate'], "dateModified": p.get('updated') or p['postDate'], "mainEntityOfPage": url,
           "author": {"@type": "Person", "name": "Kuri", "jobTitle": "Filmmaker", "url": SITE + "/#about", "homeLocation": {"@type": "Place", "name": "Kigali, Rwanda"}, "sameAs": ["https://www.youtube.com/@Diskover-Us", "https://www.instagram.com/diskover_us"]}, "publisher": {"@type": "Organization", "name": "Diskover Us", "logo": {"@type": "ImageObject", "url": SITE + "/assets/logo.png"}}},
          {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
              {"@type": "ListItem", "position": 1, "name": "Journal", "item": SITE + "/blog"}, {"@type": "ListItem", "position": 2, "name": p['title'], "item": url}]}]
    meta = ('<title>%s | Diskover Us</title>\n<meta name="description" content="%s">\n<link rel="canonical" href="%s">\n<meta property="og:site_name" content="Diskover Us">\n'
            '<meta property="og:type" content="article">\n<meta property="og:title" content="%s">\n<meta property="og:description" content="%s">\n<meta property="og:url" content="%s">\n'
            '<meta property="og:image" content="%s">\n<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:image" content="%s">\n<script type="application/ld+json">%s</script>'
            % (e(p['title']), e(desc), url, e(p['title']), e(desc), url, e(img), e(img), json.dumps(ld, ensure_ascii=False).replace('</', '<\\/')))
    tags = ''.join('<a class="post-tag" href="../places/%s.html">%s</a>' % (slugify(c), e(c)) for c in cs)
    video = ('<h2>Watch it</h2><div class="jr-video"><iframe src="https://www.youtube-nocookie.com/embed/%s" title="%s" loading="lazy" allowfullscreen allow="encrypted-media; picture-in-picture"></iframe></div>' % (e(p['youtube']), e(p['title']))) if p.get('youtube') else ''
    src = ('<div class="jr-src"><h2>Sources</h2><ul>%s</ul></div>' % ''.join('<li><a href="%s" target="_blank" rel="noopener">%s</a></li>' % (e(s['url']), e(s['name'])) for s in p['sources'])) if p.get('sources') else ''
    cta = ('<p class="jr-cta"><a href="../places/%s.html">See more things to do in %s →</a></p>' % (slugify(cs[0]), e(cs[0]))) if cs else '<p class="jr-cta"><a href="../index.html">Pick your next place on the map →</a></p>'
    author = ('<aside class="jr-author"><img src="../assets/logo.png" alt="" width="56" height="56" loading="lazy"><div><b>Written by Kuri</b><p>I\'m a filmmaker in Kigali, Rwanda. I\'ve filmed the wildlife in Akagera, the green hills of Bigogwe and the boats on Lake Ruhondo, and I built Diskover Us to make your next trip easier to plan.</p>'
              '<p>%s</p>' % ('The sources for this guide are listed above, so you can open them and check for yourself.' if p.get('sources') else 'Prices and rules change, so check them again before you book.') + '<a href="../index.html#about">About me</a> · <a href="https://www.youtube.com/@Diskover-Us" target="_blank" rel="noopener">Watch my films</a></div></aside>')
    rest = sorted((o for o in posts if o is not p), key=lambda o: -len(set(cs) & set(o.get('countries') or [])))[:3]
    return '''%s
%s
</head>
%s
  <main class="jr">
    <nav class="crumb" aria-label="Breadcrumb"><a href="../index.html">Home</a> › <a href="../blog.html">Journal</a></nav>
    <article class="post" id="post-%s">
      <h1>%s</h1>
      <p class="jr-by">By Kuri · %s · %d min read</p>
      %s
      <div class="post-body">%s%s%s%s
        <p class="post-tags">%s<button type="button" class="post-share" id="shareBtn">Share</button></p>
      </div>
    </article>
    <section class="jr-more"><h2>Read next</h2><div class="jr-grid">%s</div></section>
  </main>
  %s
</div>
<script>
document.addEventListener('DOMContentLoaded',function(){
  var b=document.getElementById('shareBtn');
  b.addEventListener('click',async function(){
    try{ if(navigator.share) await navigator.share({title:document.title,url:location.href}); else { await navigator.clipboard.writeText(location.href); b.textContent='Link copied'; } }catch(e){}
  });
});
window.addEventListener('load',function(){ document.dispatchEvent(new CustomEvent('du:postsRendered',{detail:{posts:[%s]}})); });
</script>
<script type="module" src="../assets/blog-comments.js"></script>
<script type="module" src="../assets/nav-auth.js"></script>
<script src="../assets/site.js" defer></script>
</body>
</html>
''' % (head, meta, header, p['slug'], e(p['title']), e(p.get('date')) + (' · Updated %d %s' % (lambda d: (d.day, d.strftime('%B %Y')))(datetime.date.fromisoformat(p['updated'])) if (p.get('updated') or '') > p['postDate'] else ''), mins,
       ('<img class="post-img" src="%s" alt="%s" fetchpriority="high">' % (e(small(p['image'], 960, '../')), e(p.get('imageAlt') or p.get('imageCaption') or p['title'])) + (
           '<p class="jr-credit">%s. Photo: <a href="%s" target="_blank" rel="noopener">%s</a>, %s</p>' % (e(p.get('imageCaption')), e(p['imageSource']), e(p['imageCredit']), e(p['imageLicence'])) if p.get('imageCredit') else '')) if p.get('image') else '',
       body, video, cta, src + author, tags, ''.join(card(o, '../') for o in rest), foot,
       json.dumps({'id': 'post-' + p['slug'], 'title': p['title']}, ensure_ascii=False).replace('</', '<\\/'))


def main():
    data = json.load(open('content/blog.json', encoding='utf-8'))
    names = {c['name'] for c in json.load(open('content/places.json', encoding='utf-8'))['countries']}
    today = datetime.date.today().isoformat()
    posts = [p for p in data['posts'] if (p.get('title') or '').strip() and (p.get('postDate') or '') <= today]
    for p in posts:
        assert p.get('postDate'), 'needs a date: ' + p['title']
        p.setdefault('slug', slugify(p['title']))
        assert not [c for c in p.get('countries') or [] if c and c not in names], ('unknown country', p['title'])
    assert len({p['slug'] for p in posts}) == len(posts), 'two posts share an address'
    posts.sort(key=lambda p: p['postDate'], reverse=True)
    json.dump(data, open('content/blog.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=2)

    # borrow the head, menu and footer from a country page so every page stays the same
    t = open('places/rwanda.html', encoding='utf-8').read()
    head = t[:t.index('</head>')]
    head = re.sub(r'<title>.*?</title>|<meta (?:name="(?:description|twitter:[^"]*)"|property="[^"]*")[^>]*>|<link rel="canonical"[^>]*>|<script type="application/ld\+json".*?</script>', '', head, flags=re.S)
    head = re.sub(r'\n\s*\n+', '\n', head).strip()
    body = t[t.index('<body'):]
    header = re.sub(r'<body[^>]*>', '<body>', body[:body.index('</script>', body.index('</header>')) + 9])
    foot = re.search(r'<footer\b.*?</footer>', t, re.S)[0]
    os.makedirs('journal', exist_ok=True)
    for p in posts:
        open('journal/%s.html' % p['slug'], 'w', encoding='utf-8').write(page(p, posts, (head, header, foot)))

    b = open('blog.html', encoding='utf-8').read()
    b, k = re.subn(r'<!--posts-->.*?<!--/posts-->', lambda m: '<!--posts-->\n' + '\n'.join(card(p, '') for p in posts) + '\n<!--/posts-->', b, flags=re.S)
    assert k == 1
    open('blog.html', 'w', encoding='utf-8').write(b)

    for f in glob.glob('places/*.html'):
        s = o = open(f, encoding='utf-8').read()
        place = html.unescape(re.search(r'data-place="([^"]*)"', s)[1])
        s = re.sub(r'<!--pjournal-->.*?<!--/pjournal-->\s*', '', s, flags=re.S)
        mine = [p for p in posts if place in (p.get('countries') or [])][:3]
        if mine:
            m = re.search(r'<(?:div|section)[^>]*class="pc-nearby[ "]', s)
            assert m, f
            s = s[:m.start()] + '<!--pjournal--><div class="jr-place"><h2>From the journal</h2><div class="jr-grid">' + ''.join(card(p, '../') for p in mine) + '</div></div><!--/pjournal-->\n  ' + s[m.start():]
        if s != o: open(f, 'w', encoding='utf-8').write(s)

    sm = open('sitemap.xml', encoding='utf-8').read()
    sm = re.sub(r'\s*<url><loc>%s/journal/[^<]*</loc>.*?</url>' % re.escape(SITE), '', sm, flags=re.S)
    sm = sm.replace('</urlset>', ''.join('  <url><loc>%s/journal/%s</loc><lastmod>%s</lastmod><priority>0.7</priority></url>\n' % (SITE, p['slug'], p.get('updated') or p['postDate']) for p in posts) + '</urlset>')
    open('sitemap.xml', 'w', encoding='utf-8').write(sm)
    print('Built', len(posts), 'posts')


if __name__ == '__main__':
    main()

"""Makes the photos on the ready-made pages load at the right size. Safe to run again and again.
    python3 build_images.py
Every Unsplash photo gets several sizes so the browser picks the smallest sharp one, the main photo of a
page loads first, and the browser connects to the photo server early."""
import glob, re

WIDTHS = (320, 480, 640, 828, 1080, 1400)


def sizes_for(before, tag):
    if 'pc-thumb' in tag: return '64px'
    if 'pc-hero-inner' in before[-60:] or 'post-img' in tag: return '(max-width:900px) 94vw, 900px'
    if 'pc-nearby-card' in before[-90:]: return '(max-width:700px) 46vw, 260px'
    return '(max-width:700px) 92vw, 380px'


def tune(html):
    def one(m):
        if 'pc-thumb' in m.group(0): return m.group(0)      # sized by build_layout.py
        tag, before = m.group(0), html[max(0, m.start() - 400):m.start()]
        main = 'pc-hero-inner' in before[-60:] or 'post-img' in tag
        if main:
            tag = tag.replace(' loading="lazy"', '')
            if 'fetchpriority' not in tag: tag = tag.replace('<img ', '<img fetchpriority="high" ', 1)
        elif 'decoding=' not in tag: tag = tag.replace('<img ', '<img decoding="async" ', 1)
        s = re.search(r' src="(https://images\.unsplash\.com/[^"]+?w=)(\d+)([^"]*)"', tag)
        if s and ' srcset=' not in tag:
            q = re.sub(r'q=\d+', 'q=55', s[3])
            widths = (120, 200) if 'pc-thumb' in tag else WIDTHS
            tag = tag.replace(s[0], ' src="%s%d%s" srcset="%s" sizes="%s"' % (
                s[1], widths[min(3, len(widths) - 1)], q, ', '.join('%s%d%s %dw' % (s[1], w, q, w) for w in widths), sizes_for(before, tag)), 1)
        w = re.search(r'(/thumb/[^"]+/)330(px-)', tag)
        if w and 'pc-thumb' in tag: tag = tag.replace(w[0], w[1] + '250' + w[2])
        return tag
    out = re.sub(r'<img [^>]*src="https://(?:images\.unsplash\.com|upload\.wikimedia\.org)[^>]*>', one, html)
    for host in ('images.unsplash.com', 'upload.wikimedia.org'):
        link = '<link rel="preconnect" href="https://%s">' % host
        if re.search(r'<img [^>]*src="https://' + re.escape(host), out) and link not in out:
            out = out.replace('<link rel="stylesheet"', link + '\n<link rel="stylesheet"', 1)
    return out


def main():
    n = 0
    for f in ['blog.html'] + glob.glob('journal/*.html') + glob.glob('places/*.html'):
        s = open(f, encoding='utf-8').read()
        t = tune(s)
        if t != s:
            open(f, 'w', encoding='utf-8').write(t); n += 1
    print('photos tuned on %d pages' % n)


if __name__ == '__main__':
    main()

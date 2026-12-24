"""One footer for every page. Edit FOOT below, then run from the repo root:
    python3 build_footer.py
The "Explore destinations" country links already in each page are kept as they are."""
import glob, re

SOCIAL = [('Instagram', 'instagram', 'https://www.instagram.com/diskover_us/'), ('YouTube', 'youtube', 'https://www.youtube.com/@Diskover-Us'),
          ('X', 'x', 'https://x.com/diskover_us'), ('Facebook', 'facebook', 'https://www.facebook.com/profile.php?id=61579535657840')]


def footer(root, dests, home):
    about = '<a href="#about" data-about-trigger>About us</a>' if home else f'<a href="{root}index.html#about">About us</a>'
    social = ''.join(f'<a href="{u}" target="_blank" rel="noopener"><span class="social-ic ic-{k}" aria-hidden="true"></span>{n}</a>' for n, k, u in SOCIAL)
    return f'''<footer class="site-foot">
    <div class="sf-top">
      <div class="sf-brand">
        <a class="sf-logo" href="{root}index.html"><img src="{root}assets/logo.png" alt="" width="34" height="34" loading="lazy">Diskover Us</a>
        <p>Built in Kigali for curious travelers everywhere. Pick a place, see what's worth doing, and go.</p>
      </div>
      <nav class="sf-col" aria-label="Explore">
        <h4>Explore</h4>
        <a href="{root}index.html">World map</a>
        <a href="{root}explore/kigali/">Explore Kigali in 3D</a>
        <a href="{root}news.html">Travel updates</a>
        <a href="{root}gallery.html">Gallery</a>
      </nav>
      <nav class="sf-col" aria-label="About">
        <h4>About</h4>
        {about}
        <a href="{root}blog.html">Journal</a>
        <a href="{root}experiences.html">Traveler stories</a>
        <a href="mailto:contact@diskoverus.com">Contact us</a>
      </nav>
      <div class="sf-col sf-follow">
        <h4>Follow</h4>
        <div class="sf-social">{social}</div>
      </div>
    </div>
    {dests}
    <div class="footer-bottom">
      <p>© 2026 Diskover Us · plan less, wander more.</p>
      <p><a href="{root}privacy.html">Privacy</a><a href="{root}terms.html">Terms</a><a href="#" data-to-top>Back to top ↑</a></p>
    </div>
  </footer>'''


n = 0
for f in glob.glob('*.html') + glob.glob('places/*.html'):
    s = open(f, encoding='utf-8').read()
    m = re.search(r'<footer\b.*?</footer>', s, re.S)
    if not m:
        continue
    d = re.search(r'<div class="foot-dests">.*?</div>\s*</div>', m[0], re.S)
    # the 404 page can be shown at any address, so its links start from the top of the site
    root = '../' if f.startswith('places/') else '/' if f == '404.html' else ''
    new = footer(root, d[0] if d else '', f == 'index.html')
    if new != m[0]:
        open(f, 'w', encoding='utf-8').write(s[:m.start()] + new + s[m.end():])
        n += 1
print('Updated', n, 'pages')

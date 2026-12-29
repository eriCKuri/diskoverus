"""Puts the traveler answers (content/answers.json) on the country pages. Safe to run again.   python3 build_answers.py
Every country uses the same questions in the same order (TOPICS), so a new country only needs its answers in the file.
A country or topic without answers simply shows nothing. The old common questions on the same subject are left out
on the page, so nobody reads two answers, and search engines get all questions in one list (FAQPage)."""
import html, json, os, re
from build_layout import day

e = lambda s: html.escape(str(s or ''), quote=True)
TOPICS = [('known', 'Known for'), ('safe', 'Safety'), ('visa', 'Visa'), ('cost', 'Prices'), ('arrive', 'Airport'), ('around', 'Getting around'), ('phone', 'SIM and eSIM'),
          ('money', 'Cards and cash'), ('health', 'Health'), ('stay', 'Where to stay'), ('book', 'Booking ahead'), ('manners', 'Local rules')]
SAME = {'known': r'^what (?:is|are) .+ (?:known|famous) for\?$', 'safe': r"^is (?:it safe to (?:visit|travel)|.+ safe (?:to visit|for tourists|right now|now))", 'visa': r'^do i need an? (?:e-?)?visa|\beta\b', 'cost': r'^is .* expensive', 'book': r'gorilla trekking cost|cost to visit the eiffel'}
slugify = lambda s: re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')


def check(name, c):
    ids = [t['id'] for t in c['topics']]
    assert ids == [i for i, _ in TOPICS if i in ids], ('topic order', name)
    for t in c['topics']:
        assert t['q'] and t['short'] and t['sources'], (name, t['id'])
        assert all(s['url'].startswith('https://') and s['name'] for s in t['sources']), (name, t['id'])
        assert all(len(r) == 2 for r in t.get('table') or []), (name, t['id'])


def topic(t):
    out = '<details class="pa" id="answer-%s"><summary><h3>%s</h3><p>%s</p></summary><div class="pa-in">' % (t['id'], e(t['q']), e(t['short']))
    if t.get('points'): out += '<ul>%s</ul>' % ''.join('<li>%s</li>' % e(p) for p in t['points'])
    if t.get('table'): out += '<table>%s</table>' % ''.join('<tr><th scope="row">%s</th><td>%s</td></tr>' % (e(a), e(b)) for a, b in t['table'])
    if t.get('tip'): out += '<p class="pa-tip"><b>My tip</b> %s</p>' % e(t['tip'])
    return out + '<p class="pa-src">Sources: %s</p></div></details>' % ', '.join('<a href="%s" target="_blank" rel="noopener">%s</a>' % (e(s['url']), e(s['name'])) for s in t['sources'])


def section(name, c):
    return ('<section class="pc-ans" id="answers"><h2>Your %s questions, answered</h2><p class="pa-lead">Tap a question for the details. I checked these on %s. %s Prices can change, and some you can negotiate.</p>%s</section>'
            % (e(name), day(c['checked']), e(c.get('rate')), ''.join(topic(t) for t in c['topics'])))


def jump(c):
    names = dict(TOPICS)
    return '<nav class="pa-jump" aria-label="Quick answers"><b>Quick answers</b><div>%s</div></nav>' % ''.join('<a href="#answer-%s">%s</a>' % (t['id'], names[t['id']]) for t in c['topics'])


def facts(s, snap):
    """The key facts on the page always say what content/places.json says."""
    pr = snap.get('practical') or {}
    for label, v in (('Internet', snap.get('internet')), ('Currency', snap.get('currency')), ('Languages', snap.get('languages')), ('Emergency number', pr.get('emergency'))):
        if v: s = re.sub(r'(<div class="pc-snap-item"><span>%s</span><b>).*?(</b>)' % label, lambda m: m[1] + e(v) + m[2], s, count=1, flags=re.S)
    if snap.get('visa'): s = re.sub(r'(<div class="pc-visa"><span>Visa</span><b>).*?(</b>)', lambda m: m[1] + e(snap['visa']) + m[2], s, count=1, flags=re.S)
    if snap.get('travelSmart'): s = re.sub(r'(<span class="pc-smart-label">Travel smart</span><p>).*?(</p>)', lambda m: m[1] + e(snap['travelSmart']) + m[2], s, count=1, flags=re.S)
    return s


def page(f, name, c, faq, snap):
    s = o = open(f, encoding='utf-8').read()
    s = facts(s, snap)
    s = re.sub(r'<!--ans-->.*?<!--/ans-->|<!--ajump-->.*?<!--/ajump-->', '', s, flags=re.S)
    if c:
        have = {t['id'] for t in c['topics']}
        keep = [q for q in faq if not any(i in have and re.search(r, q['q'], re.I) for i, r in SAME.items())]
        s = s.replace('<!--pmine-->', '<!--ajump-->%s<!--/ajump--><!--pmine-->' % jump(c), 1)
        assert '<div class="pc-when">' in s and '<!--ajump-->' in s, f
        s = s.replace('<div class="pc-when">', '<!--ans-->%s<!--/ans--><div class="pc-when">' % section(name, c), 1)
        items = ''.join('<div class="pc-faq-item" data-i="%d"><div class="pc-faq-q"><span class="pc-caret">▾</span>%s</div><div class="pc-faq-a"><p>%s</p></div></div>' % (i, e(q['q']), e(q['a'])) for i, q in enumerate(keep))
        s, n = re.subn(r'<div class="pc-faq">.*?</p></div></div></div>', lambda m: '<div class="pc-faq"><h2>More questions</h2>%s</div>' % items, s, count=1, flags=re.S)
        assert n == 1, ('faq', f)
        every = [(t['q'], ' '.join([t['short']] + (t.get('points') or []))) for t in c['topics']] + [(q['q'], q['a']) for q in keep]
        ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in every]}
        s, n = re.subn(r'(<script type="application/ld\+json" id="pcFaqLd">).*?(</script>)', lambda m: m[1] + json.dumps(ld, ensure_ascii=False).replace('</', '<\\/') + m[2], s, count=1, flags=re.S)
        assert n == 1, ('faq list', f)
    if s != o: open(f, 'w', encoding='utf-8').write(s); return 1
    return 0


def main():
    A = json.load(open('content/answers.json', encoding='utf-8'))['countries']
    P = {c['name']: c for c in json.load(open('content/places.json', encoding='utf-8'))['countries']}
    assert not set(A) - set(P), 'unknown country in answers.json'
    for n, c in A.items(): check(n, c)
    os.makedirs('content/answers', exist_ok=True)      # made from answers.json: Ask Diskover opens only the country it needs
    for n, c in A.items(): json.dump(c, open('content/answers/%s.json' % slugify(n), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    k = sum(page('places/%s.html' % slugify(n), n, c, P[n]['faq'], P[n]['snapshot']) for n, c in A.items())
    print('traveler answers: %d countries, %d pages changed' % (len(A), k))


if __name__ == '__main__':
    main()

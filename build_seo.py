"""Titles, descriptions and photo texts that Google and screen readers use. Runs inside build_site.py.
Country page title: what people search for. Description: the "What is ... known for?" answer from content/answers.json."""
import glob, html, json, os, re

e = lambda s: html.escape(str(s or ''), quote=True)
slugify = lambda s: re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')


def title(name):
    for t in ('Things to Do in %s: Visa, Costs and Safety Tips', 'Things to Do in %s: Visa, Costs and Safety', 'Things to Do in %s: Visa and Costs', 'Things to Do in %s'):
        for end in (' | Diskover Us', ''):
            if len(t % name + end) <= 65: return t % name + end
    return 'Things to Do in ' + name


def main():
    A = json.load(open('content/answers.json', encoding='utf-8'))['countries']
    n = 0
    for name, c in A.items():
        f = 'places/%s.html' % slugify(name)
        known = next((t for t in c['topics'] if t['id'] == 'known'), None)
        if not known or not os.path.exists(f): continue
        the = re.match(r'What (?:is|are) (.+) known for\?', known['q'])[1]
        desc = known['short'] + (' Things to do, visa and prices.' if len(known['short']) <= 124 else '')
        s = o = open(f, encoding='utf-8').read()
        s = re.sub(r'<title>.*?</title>', lambda m: '<title>%s</title>' % e(title(the)), s, count=1, flags=re.S)
        s = re.sub(r'(<meta (?:name="description"|property="og:description") content=")[^"]*', lambda m: m[1] + e(desc), s)
        # an activity photo says where it was taken, unless the title already does
        s = re.sub(r'(<img class="pc-thumb"[^>]*? alt=")([^"]*)"', lambda m: m[0] if e(name) in m[2] else '%s%s, %s"' % (m[1], m[2], e(name)), s)
        if s != o: open(f, 'w', encoding='utf-8').write(s); n += 1
    print('titles and photo texts: %d country pages changed' % n)


if __name__ == '__main__':
    main()

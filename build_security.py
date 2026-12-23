"""Puts the security rules (Content Security Policy) in every public page. Safe to run again.
    python3 build_security.py
The rule lists the only places a page may load code from or send data to, so injected code from
anywhere else is refused by the browser. When a new outside service is added, add its address here.
The admin page is left out on purpose: its editor needs looser rules."""
import glob, re

POLICY = "; ".join([
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' https://www.gstatic.com https://apis.google.com",
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    "img-src 'self' data: blob: https:",
    "media-src 'self' https:",
    "connect-src 'self' data: blob: https://*.googleapis.com https://www.gstatic.com https://apis.google.com https://api.cloudinary.com https://opensheet.elk.sh",
    "frame-src 'self' https://diskover-us.firebaseapp.com https://apis.google.com https://www.youtube.com https://www.youtube-nocookie.com https://www.google.com",
    "form-action 'self'", "base-uri 'self'", "object-src 'none'"])
TAG = '<meta http-equiv="Content-Security-Policy" content="%s">' % POLICY


def main():
    n = 0
    for f in glob.glob('*.html') + glob.glob('journal/*.html') + glob.glob('places/*.html'):
        s = open(f, encoding='utf-8').read()
        t = re.sub(r'\n?<meta http-equiv="Content-Security-Policy"[^>]*>', '', s)
        t = re.sub(r'(<meta charset=[^>]*>)', lambda m: m[1] + '\n' + TAG, t, count=1, flags=re.I)
        if 'Content-Security-Policy' not in t: print('NO CHARSET TAG', f)
        if t != s: open(f, 'w', encoding='utf-8').write(t); n += 1
    print('security rules on %d changed pages' % n)


if __name__ == '__main__':
    main()

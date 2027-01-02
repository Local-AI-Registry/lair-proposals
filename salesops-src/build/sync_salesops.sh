#!/bin/bash
# Copy the built onboarding pages from lair-proposals/upside-salary into the salesops repo layout.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LP=$(cd "$HERE/../.." && pwd)
S=${SALESOPS_DIR:-$(cd "$LP/.." && pwd)/salesops}; U=$LP/upside-salary
export S U
mkdir -p $S/join
cp -r $U/index.html $U/ob.js $U/terms.js $U/sign.js $U/rep.js $U/icons.js $U/kit.js $U/social.js $U/pay.js $U/training.js $U/manifest.json $U/icon-180.png $U/icon-192.png $U/icon-512.png $U/a2h $U/company $U/compensation $U/agreement $U/playbook $S/join/
cp -r $U/corporate $S/
cp $U/sw.js $S/sw.js
cp $U/robots.txt $U/sitemap.xml $S/
cp $U/zara.jpg $S/zara.jpg; cp $U/zara.jpg $S/join/zara.jpg
rm -rf $S/zara; cp -r $U/zara $S/zara
# Her resume is the one on lumiscognition.com/agents: same facts, logos and type. It's copied from there on every build, so there is only 1.
python3 - "$LP/lumis/agents" "$S/zara/cv" <<'PY'
import hashlib, os, re, shutil, sys
A, C = sys.argv[1:]; os.makedirs(C + '/art', exist_ok=True); os.makedirs(C + '/fonts', exist_ok=True)
h = open(A + '/index.html').read(); css = re.search(r'href="(style-\w+\.css)"', h).group(1); js = re.search(r'src="(people-\w+\.js)"', h).group(1)
shutil.copy(f'{A}/{css}', C + '/style.css'); shutil.copy(f'{A}/{js}', C + '/people.js')
for f in ['zara.webp', 'logos.webp']: shutil.copy(f'{A}/art/{f}', f'{C}/art/{f}')
for f in ['garamond.woff2', 'garamondb.woff2']: shutil.copy(f'{A}/fonts/{f}', f'{C}/fonts/{f}')
PY
rm -rf $S/hire; cp -r $U/hire $S/hire   # the preview of a business hiring its own agent
for f in hire.js hire.css; do v=$(md5sum $S/hire/$f | cut -c1-8); sed -i "s/$f?v=[0-9a-z]*/$f?v=$v/" $S/hire/index.html; done; v=$(md5sum $S/zara/cv/people.js | cut -c1-8); sed -i "s/people.js?v=[0-9a-z]*/people.js?v=$v/" $S/hire/index.html $S/zara/index.html   # a new file name each change, so nobody sees an old copy
python3 - "$S/zara" <<'PY'
# Every file her page loads gets a version made from what's inside it, so nobody is ever left on an old copy.
import hashlib, os, re, sys
z = sys.argv[1]; h = open(z + '/index.html').read()
def v(m): f = os.path.join(z, m[1]); return f'"{m[1]}?v={hashlib.md5(open(f, "rb").read()).hexdigest()[:8]}"' if os.path.exists(f) else m[0]
open(z + '/index.html', 'w').write(re.sub(r'"([\w./-]+\.(?:js|css))\?v=\w+"', v, h))
PY
rm -rf $S/jobs; cp -r $U/jobs $S/jobs
rm -rf $S/book; cp -r $U/book $S/book; for f in book.js book.css; do v=$(md5sum $S/book/$f | cut -c1-8); sed -i "s/$f?v=[0-9a-z]*/$f?v=$v/" $S/book/index.html; done
rm -f $S/team.js; python3 - "$U/home" "$S" <<'PY'
# The front page: Sales Ops for people. Zara's office is a separate place at /zara/.
import hashlib, re, sys
U, S = sys.argv[1:]; h = open(U + '/index.html').read(); j = open(S + '/join/index.html').read(); logo = re.search(r'<svg class="lairlk".*?</svg>', j, re.S).group(0)
for f in ('home.js', 'home.css'): open(f'{S}/{f}', 'w').write(open(f'{U}/{f}').read())
v = lambda m: f'"{m[1]}?v={hashlib.md5(open(S + "/" + m[1], "rb").read()).hexdigest()[:8]}"'
import os; os.makedirs(S + '/quiet', exist_ok=True); open(S + '/quiet/index.html', 'w').write(open(U + '/../quiet/index.html').read().replace('{{LOGO}}', logo).replace('home.css?v=1', 'home.css?v=' + hashlib.md5(open(S + '/home.css', 'rb').read()).hexdigest()[:8]))
open(S + '/index.html', 'w').write(re.sub(r'"([\w./-]+\.(?:js|css))\?v=\w+"', v, h.replace('{{LOGO}}', logo)))
PY
cd $S && python3 - <<'PY'
import glob
for f in glob.glob('join/**/*.html',recursive=True)+glob.glob('corporate/*.html'):
    s=open(f).read().replace("'upside-salary","'salesops-join").replace('<meta name="robots" content="noindex">','<meta name="robots" content="noindex,nofollow">'); open(f,'w').write(s)
PY
grep -rl "proposals.localairegistry.com" $S && echo "WARNING old URLs" || echo synced

# Old proposals URLs now redirect to salesops (keeps ?t= links and #anchors working).
python3 - <<'PY'
import os
U=os.environ['U']
m={'index.html':'join/','company/index.html':'join/company/','compensation/index.html':'join/compensation/','agreement/index.html':'join/agreement/','playbook/index.html':'join/playbook/','team/index.html':'','corporate/index.html':'corporate/'}
for f,t in m.items():
    dest='https://salesops.localairegistry.com/'+t
    html=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Moved to Sales Ops | Local AI Registry</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url={dest}"><link rel="canonical" href="{dest}"><script>location.replace("{dest}"+location.search+location.hash)</script></head><body><p>This page moved to <a href="{dest}">{dest}</a>.</p></body></html>
'''
    open(os.path.join(U,f),'w').write(html)
print('redirects written')
PY

# Cache-bust: stamp each script tag with a hash of the file it loads, so browsers never run a stale copy.
python3 - <<'PY'
import hashlib, os, re
root = os.environ['S']
for dp, _, fs in os.walk(root):
    if '.git' in dp: continue
    for f in fs:
        if not f.endswith('.html'): continue
        p = os.path.join(dp, f); s = open(p).read()
        def stamp(m):
            src = m.group(1); path = os.path.normpath(os.path.join(dp, src))
            if not os.path.exists(path): return m.group(0)
            h = hashlib.sha1(open(path, 'rb').read()).hexdigest()[:8]
            return 'src="%s?v=%s"' % (src, h)
        n = re.sub(r'src="([^"?:]+\.js)\?v=[^"]*"', stamp, s)
        n = re.sub(r'href="((?:\.\./)*(?:zara/)?(?:zara|doc|top|material)\.css)\?v=[^"]*"', lambda m: 'href="%s?v=%s"' % (m.group(1), hashlib.sha1(open(os.path.normpath(os.path.join(dp, m.group(1))), 'rb').read()).hexdigest()[:8]) if os.path.exists(os.path.normpath(os.path.join(dp, m.group(1)))) else m.group(0), n)
        if n != s: open(p, 'w').write(n)
PY

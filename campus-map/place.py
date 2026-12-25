"""Puts each new proposal on the campus map (lumiscognition.com/campus).

A new folder in this repo with "proposal", "audit" or "plan for" in its page title
becomes 1 building in lumis/campus/places.json: [x, z, town, day, on_island].
No names and no links are written. The page itself makes it fall apart after 30 days.
To keep a folder off the map, add its name to campus-map/leave-out.txt.
"""
import collections, html, json, math, os, re, subprocess
import geonamescache

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, 'lumis/campus/places.json'); DONE = os.path.join(HERE, 'placed.json')
B = json.load(open(os.path.join(HERE, 'base.json')))
done = json.load(open(DONE)) if os.path.exists(DONE) else {}
lo = os.path.join(HERE, 'leave-out.txt')
leave = {l.strip() for l in open(lo) if l.strip() and l[0] != '#'} if os.path.exists(lo) else set()
ST = set('AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY DC'.split())
# towns that show up on every page because our own team lives there
OURS = {'Irvine, CA', 'West Palm Beach, FL', 'San Diego, CA', 'Fort Worth, TX', 'Mountain View, CA', 'San Francisco, CA'}
CITY = {}
for c in geonamescache.GeonamesCache(min_city_population=1000).get_cities().values():
    if c['countrycode'] == 'US':
        k = (c['name'].lower(), c['admin1code'])
        if k not in CITY or c['population'] > CITY[k][2]: CITY[k] = (c['latitude'], c['longitude'], c['population'])

def xz(la, lon):
    r = math.radians; n = (math.sin(r(29.5)) + math.sin(r(45.5))) / 2; K = math.cos(r(29.5))**2 + 2*n*math.sin(r(29.5))
    q = lambda f: math.sqrt(K - 2*n*math.sin(r(f))) / n
    t = n*r(lon+96); x = q(la)*math.sin(t); y = q(23) - q(la)*math.cos(t)
    return 2599.99*x - 1.58*y + 906.5, 1.1*x - 2596.77*y + 366.19

def land(x, z):
    for l in B['land']:
        p = [(l[k], l[k+1]) for k in range(0, len(l), 2)]; ins = False; j = len(p) - 1
        for i in range(len(p)):
            (a, b), (c, d) = p[i], p[j]
            if (b > z) != (d > z) and x < (c-a)*(z-b)/(d-b) + a: ins = not ins
            j = i
        if ins: return True
    return False

taken = [tuple(t) for t in B['taken']] + [(v[0], v[1], 9) for v in done.values() if not v[4]]
def place(x, z, R=9):
    for r in range(150):
        for k in range(max(1, r*5)):
            a = 2*math.pi*k/max(1, r*5) + r*.7; X = x + math.cos(a)*r*2.6; Z = z + math.sin(a)*r*2.6
            if land(X, Z) and all((X-u)**2 + (Z-v)**2 >= (R+q)**2 for u, v, q in taken):
                taken.append((X, Z, R)); return round(X, 1), round(Z, 1)

def town(text):
    n = collections.Counter()
    for c, s in re.findall(r"((?:[A-Z][a-z'.]+ ){0,2}[A-Z][a-z'.]+), ([A-Z]{2})\b", text):
        if s not in ST: continue
        w = c.split()
        for i in range(len(w)):
            t = ' '.join(w[i:])
            if (t.lower(), s) in CITY:
                if f'{t}, {s}' not in OURS: n[(t, s)] += 1
                break
    return n.most_common(1)[0][0] if n else None

skip = set(B['skip']) | leave
for d in sorted(os.listdir(ROOT)):
    f = os.path.join(ROOT, d, 'index.html')
    if d[0] == '.' or d in skip or d in done or not os.path.isfile(f): continue
    raw = open(f, errors='ignore').read(); m = re.search(r'<title[^>]*>(.*?)</title>', raw, re.S | re.I)
    if not re.search(r'proposal|audit|plan for', m.group(1) if m else '', re.I): continue
    text = html.unescape(re.sub(r'<[^>]+>', ' ', re.sub(r'<(script|style)\b.*?</\1>', ' ', raw, flags=re.S | re.I)))
    day = subprocess.run(['git', '-C', ROOT, 'log', '--format=%ad', '--date=short', '--reverse', '--', d], capture_output=True, text=True).stdout.split()
    t = town(text); p = place(*xz(*CITY[(t[0].lower(), t[1])][:2])) if t else None
    if p: done[d] = [p[0], p[1], f'{t[0]}, {t[1]}', day[0] if day else '', 0]
    else:
        used = {(v[0], v[1]) for v in done.values()}; free = [c for c in B['free'] if tuple(c) not in used]
        if not free: print('no room on the island for', d); continue
        done[d] = [free[0][0], free[0][1], 'No address yet', day[0] if day else '', 1]
    print('new building:', d, done[d][2])
for d in [d for d in done if d in leave or not os.path.isfile(os.path.join(ROOT, d, 'index.html'))]: del done[d]
json.dump(done, open(DONE, 'w'), indent=1, sort_keys=True)
json.dump([done[k] for k in sorted(done)], open(OUT, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(done), 'new since the first load')

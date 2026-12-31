"""Checks her page for whole kinds of mistakes, on made-up people. Run after run.ts:
   DASH=/path/dash.json SITE=/path/salesops python3 tests/zara/page.py
1. The badge, the note on Home and the tray always agree, in every mix of asks, a live job post and an AI credit problem.
2. No page shows undefined, NaN, null or [object.
3. Every time in someone's history says whose clock it's on.
4. A tab left open, a robot or our own look never counts as reading.
5. Class names shared by 2 parts of the page don't leak (the top bar only uses lt- names).
6. Nothing says "at my desk" as if it were work."""
import copy, datetime, itertools, json, os, re, sys
from playwright.sync_api import sync_playwright
SITE = os.environ.get('SITE', '/home/claude/salesops').rstrip('/') + '/'; D0 = json.load(open(os.environ.get('DASH', '/tmp/t/dash.json')))
now = datetime.datetime.now(datetime.timezone.utc); ago = lambda m: (now - datetime.timedelta(minutes=m)).isoformat(); bad = 0
def ok(c, t, x=''):
    global bad
    if not c: bad += 1
    print('ok  ' if c else 'FAIL', t, '' if c else x)
INV = dict(id='i1', name='Pat Lane', first_name='Pat', email='pat@example.com', phone='+16025550901', signed_at=None, sent_at=ago(9000), first_open_at=ago(300), email_sent=True, invited_by_name='Steve Lee', terms={}, pages=dict(agreement=dict(opens=1, ms=60000, depth=60)), emp_type='1099', refs={}, milestones=[])
def ev(t, m, sid='a', ms=0, **d): return dict(sid=sid, page='agreement', type=t, at=ago(m), ms=ms, data=d, ua='Macintosh' if t.endswith('open') else None, city=None)
EV = [ev('open', 300, tz='America/Phoenix')] + [ev('tick', 299, ms=5000, sec='x:Your agreement', idle=False)] * 60 + [ev('tick', 250, ms=5000, idle=True)] * 1500 + [ev('x_open', 200, 'b', tz='America/Los_Angeles')] + [ev('x_tick', 199, 'b', ms=5000, idle=False)] * 900 + [dict(sid='sms', page='', type='sms_out', at=ago(400), ms=0, data=dict(text='Hi Pat', by='coach'), ua=None, city=None)]
DET = dict(invite=INV, events=EV, streak=0, streak_max=4, leads=[], groups=[], marcus={}, audit=None, usage=None, pv='', signature=None, link='')
P1 = dict(id='p1', name='Pat Lane', role='rep', phone=INV['phone'], email=INV['email'], invite_id='i1', profile={}, mem={}, mood={}, stage='Opened')
def dash(asks=0, job=False, credit=False, **k):
    d = copy.deepcopy(D0); d['boss'] = True; d['cust'] = False; d['people'] = [P1] + [p for p in d['people'] if not p.get('invite_id')]; d['desk'] = {**d['desk'], 'people': []}; d['reviewDue'] = False
    d['asks'] = [dict(id=900 + n, at=ago(5), title=f'Can I text person {n}?', body='Hi', person_id='zz', type='text', asked=[]) for n in range(asks)]
    d['files'] = [dict(id=1, title='Partner', type='Job post', state='ready', ver=1, live='https://x/jobs/?j=1', body='## Hi', at=ago(90), seen=[], cmts=[], cast=[])] if job else []
    d['desk']['hire'] = {**d['desk']['hire'], 'steps': [['a', True], ['b', True], ['c', job], ['d', False], ['e', False]]}
    d['can'] = [c for c in d['can'] if not c.get('urgent')] + ([dict(id='ai', name='AI credit', why='Out', on=False, urgent=True, btn='Add', link='https://x')] if credit else []); d.update(k); return d
JUNK = re.compile(r'undefined|NaN|\bnull\b|\[object')
with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    def page(d, u='zara/', w=1440):
        g = b.new_page(viewport=dict(width=w, height=900)); g.errs = []; g.on('pageerror', lambda e: None if 'localStorage' in str(e) else g.errs.append(str(e)))
        def rt(r):
            x = r.request.url
            if 'functions/v1' in x: return r.fulfill(json=DET if 'ob-detail' in x else dict(invites=[INV], me=dict(name='Steve')) if 'ob-list' in x else dict(agents=[]) if 'ob-agents' in x else d)
            if x.startswith('http://s/'):
                f = SITE + x[9:].split('?')[0]; f = f + 'index.html' if f.endswith('/') else f
                return r.fulfill(path=f) if os.path.exists(f) else r.fulfill(status=404)
            return r.abort()
        g.route('**/*', rt); g.add_init_script("localStorage.setItem('ob_sess','t');sessionStorage.setItem('zin',Date.now())"); g.goto('http://s/' + u); g.wait_for_function("document.querySelector('#gate').hidden", timeout=20000); g.wait_for_timeout(300); return g
    for a, j, c in itertools.product((0, 1, 3), (False, True), (False, True)):
        n = a + j + c; g = page(dash(a, j, c)); badge = g.inner_text('.gd .lt-n') if g.is_visible('.gd .lt-n') else '0'; note = g.locator('#mine .nb1').count(); g.goto('http://s/zara/?v=needs'); g.wait_for_function("document.querySelector('#gate').hidden"); g.wait_for_timeout(200)
        cards = g.locator('#needs .ask').count() + g.locator('#needs .cap.urg').count(); empty = 'Nothing needs you.' in g.inner_text('#needs'); ok(int(badge) == n == cards and bool(note) == bool(n) and empty == (n == 0), f'tray agrees: {a} asks, job {j}, credit {c}', [badge, cards, note, empty]); g.close()
    # one record of everything said, newest talk on top, and no old page left inside hers
    D9 = dash(); two = copy.deepcopy(D9); two['people'] = [dict(id='p1', name='Pat Lane', role='rep', phone='+16025550901', invite_id='i1', profile={}, mood={}, mem={}, stage='Started'), dict(id='p2', name='Sam Early', role='boss', phone='+16025550902', invite_id=None, profile={}, mood={}, mem={}, stage='')]
    two['groups'] = []; two['feed'] = [dict(id=1, at=ago(5), kind='text_out', title='', body='Only in her record', person_id='p1', data={}), dict(id='s9', at=ago(400), kind='text_out', title='', body='Hi Pat', person_id='p1', data={}), dict(id=2, at=ago(2000), kind='text_in', title='', body='Older and unread', person_id='p2', data={})]
    g = page(two, 'zara/'); ok([x for x in g.eval_on_selector_all('#people [data-p]', 'l=>l.map(x=>x.dataset.p)')] == ['p1', 'p2'], 'newest talk is on top, unread or not'); g.click('#people [data-p=p1]'); g.wait_for_timeout(700); t = g.inner_text('#talk'); ok('Only in her record' in t and t.count('Hi Pat') == 1 and 'Read' not in t and 'invited' not in t, 'both records show, once each', t[:600]); g.close()
    g = page(dash(), 'zara/'); g.evaluate("document.querySelector('#add').click()"); g.wait_for_timeout(200); a = g.evaluate("document.querySelector('#addd').open"); g.click('#addx'); g.wait_for_timeout(100); ok(a and not g.evaluate("document.querySelector('#addd').open") and g.locator('#addd iframe').count() == 0, 'Add opens, X closes it, no frame'); ok(not re.search(r'\.\./\?(view|invite)', open(SITE + 'zara/zara.js').read() + open(SITE + 'zara/top.js').read().split('const url')[0]), 'nothing links to the old console'); g.close()
    # her card goes to 1 place: her desk, her live screen and her hours. Never the resume.
    for sel in ('#tile', '.zt h2', '#zwh'):
        g = page(dash(), 'zara/'); g.click(sel, position=dict(x=20, y=8)); g.wait_for_timeout(300); ok(g.inner_text('#room h2 >> nth=0') == 'Work habits' and g.locator('#ovs .mo').count() == 1 and g.locator('#hrS').count() == 1 and not g.errs, f'{sel} opens Work habits', g.errs); g.close()
    g = page(dash(), 'zara/?v=resume'); ok(g.locator('#hrS').count() == 0 and g.locator('[data-skadd]').count() == 2, 'The resume takes new skills and has no hours'); g.click('[data-skadd=skill]'); ok(g.is_visible('#skn'), 'Add expertise opens a form'); g.close()
    # phones: menus open on top of everything, nothing floats over buttons, and the 2 new alerts show in the same places
    d = dash(); d['can'] = [dict(id='phone', name='Phone calls', t='My phone is out of credit', why='Add some.', on=False, urgent=True, btn='Add credit', link='https://x')]; d['unseen'] = [dict(inv='i1', pid=d['people'][0]['id'], name='Pat Lane', line='Text arrived, not marked read. Email arrived.', lost=False, bad=False)]
    for w, h in ((390, 844), (360, 640), (820, 1180)):
        g = page(d, 'zara/', w); g.set_viewport_size(dict(width=w, height=h)); t = g.inner_text('#mine'); ok('My phone is out of credit' in t and 'Pat hasn’t opened the link' in t and g.inner_text('.gd .lt-n') == '2', f'{w} credit and unopened links are under Needs you', t)
        for k in ('apps', 'me'):
            g.click(f'[data-pop={k}]'); g.wait_for_timeout(400); r = g.evaluate("(()=>{const p=document.querySelector('.lt-p'),b=p.getBoundingClientRect(),hit=(x,y)=>p.contains(document.elementFromPoint(x,y));return{top:hit(b.x+b.width/2,b.y+20),mid:hit(b.x+20,b.y+b.height/2),low:hit(b.x+b.width/2,b.bottom-20),side:b.x>=0&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1&&b.top>=0}})()"); ok(all(r.values()), f'{w} {k} menu is on top, whole', r); g.mouse.click(5, 5) if w < 760 else g.keyboard.press('Escape'); g.wait_for_timeout(100); ok(not g.is_visible('.lt-p'), f'{w} {k} menu closes')
        g.goto('http://s/zara/?v=needs'); g.wait_for_function("document.querySelector('#gate').hidden"); g.wait_for_timeout(700); ok(g.locator('[data-hush]').count() == 1 and (w > 759 or not g.locator('#desk.flt:visible').count()), f'{w} nothing floats over the buttons on a phone'); ok(g.evaluate('document.documentElement.scrollWidth') <= w, f'{w} fits'); g.close()
    # her wave: the film has to be what you see in the doorway, not something playing under the still
    for w, h in ((1440, 900), (390, 844)):
        g = page(dash(), 'zara/', w); g.set_viewport_size(dict(width=w, height=h))
        r = g.evaluate("(()=>{const G=document.querySelector('#gate'),o=G.querySelector('.opn'),v=G.querySelector('.ins video'),i=G.querySelector('.ins img');document.querySelector('#app').hidden=true;G.hidden=false;G.classList.remove('go');G.classList.add('opd','hl');v.classList.add('on');G.querySelector('.lef').style.display='none';const a=o.getBoundingClientRect(),b=v.getBoundingClientRect(),x=document.elementsFromPoint(a.x+a.width*.6,a.y+a.height*.4),top=x.indexOf(v);return{fit:Math.abs(a.y-b.y)<2&&Math.abs(a.height-b.height)<2&&a.height>200,top:top>-1&&top<x.indexOf(i)}})()")
        ok(r['fit'] and r['top'], f'{w} her wave film fills the doorway, on top', r)
    # the live screen's styles stay inside the glass. Its short class names once broke the phone in her feed.
    import re as _r; css = open('/home/claude/lair-proposals/upside-salary/zara/zara.css').read(); js = open('/home/claude/lair-proposals/upside-salary/zara/monitor.js').read(); own = {c for m in _r.findall(r'class="([^"$]+)', js) for c in m.split()} - {'mo', 'cur'}
    loose = [x for x in _r.findall(r'(?:^|[}\n,])\.([a-z][\w-]*)', css[css.index('/* Over her shoulder */'):css.index('.mx1{')]) if x in own and not x.startswith(('ov', 'mo'))]; ok(not loose, 'Live screen styles never leak', loose)
    # the action bar: 1 place to put her to work, and nothing goes out before the button
    dA = dash(); dA['can'] = [c for c in dA['can'] if c['id'] not in ('phone', 'email')] + [dict(id='phone', name='Phone', why='', on=True)]
    for w in (1440, 390):
        g = page(dA, 'zara/', w); reqs = []; g.on('request', lambda r: reqs.append(r.post_data or '') if 'ob-zara' in r.url else None); g.click('#zaq'); t = g.inner_text('.za-p'); ok('Have Zara call someone' in t and 'Have Zara onboard someone' in t and 'Have Zara join a meeting' in t and 'email someone' not in t, f'{w} the bar lists what she can do, and only that', t); ok(g.locator('[data-pop=new],#vcall,#tell').count() == 0, 'No plus button and no second box')
        g.fill('#zaq', 'call pat'); g.press('#zaq', 'Enter'); g.fill('.za-p textarea', 'the job'); g.click('.za-y'); ok('Check the box' in g.inner_text('.za-p') and not any('dial' in r for r in reqs), 'No call until they agreed'); g.check('.za-p [data-ck]'); g.click('.za-y'); g.wait_for_timeout(300); ok(any('"dial"' in r and '"p1"' in r for r in reqs), 'Then she calls the right person', reqs)
        g.click('[data-fin]'); g.fill('#zaq', 'send bridgette the numbers from last week please'); ok('Have Zara do this' in g.inner_text('.za-p li >> nth=0'), 'Anything typed goes to her'); g.keyboard.press('Escape'); ok(not g.is_visible('.za-p') and not g.errs, 'Escape closes it', g.errs); g.close()
    g = page(dash(), 'zara/'); g.evaluate("document.querySelector('#add').click()"); em = g.evaluate("(p => p && p.email)(ZaraData().people.find(p => p.email && p.role === 'boss') || ZaraData().people.find(p => p.email && p.invite_id))")
    g.fill('#addb [data-a=name]', 'Some One'); g.fill('#addb [data-a=email]', em or ''); g.click('#addb .yes'); g.wait_for_timeout(200); ok(bool(em) and 'We already have' in g.inner_text('#addb'), 'Adding someone we have says so first', em); g.click('#addb [data-have]'); g.wait_for_timeout(200); ok(not g.evaluate("document.querySelector('#addd').open"), 'And opens them')
    for w in (1440, 390):
        for v in ['', 'pipe', 'work', 'needs', 'files', 'todo', 'goals', 'resume', 'book', 'diary', 'keys', 'review', 'payroll', 'owner']:
            g = page(dash(1, True), 'zara/' + (f'?v={v}' if v else ''), w); t = g.inner_text('#app'); ok(not JUNK.search(t) and not g.errs and g.evaluate("document.documentElement.scrollWidth<=innerWidth"), f'{w} {v or "home"} is clean', [JUNK.findall(t), g.errs]); ok('At my desk' not in t, f'{w} {v or "home"} never says at my desk'); g.close()
        g = page(dash(), 'zara/?p=i1', w); g.wait_for_timeout(500); t = g.inner_text('#talk'); ok(not JUNK.search(t) and not g.errs, f'{w} person is clean', [JUNK.findall(t), g.errs])
        ok('invited' not in t and 'Read ' not in t and g.locator('#talk .gls,#talk .it,#talk .chips').count() == 0, f'{w} the middle is only the conversation', t[:400]); ok(g.evaluate("(w=>w<760?scrollY+innerHeight>document.documentElement.scrollHeight-40:(e=>e.scrollTop+e.clientHeight>e.scrollHeight-40)(document.querySelector('#talk')))(innerWidth)"), f'{w} opens at the newest')
        rt = g.inner_text('#mood') if w > 1180 else ''; ok(w < 1181 or ('Needs you' in rt and 'View details' in rt), f'{w} who they are is top right', rt); g.click('.kcp'); ok(g.is_visible('#sv'), f'{w} jump in opens the text box'); g.locator('[data-info]:visible').first.click(); g.wait_for_timeout(500); t = g.inner_text('#inf'); ok(not JUNK.search(t) and all(x in t for x in ('What Pat read', 'What happened', 'Before you call', 'Log a call', 'Contact and deal')) and g.evaluate("document.querySelector('#ibody').scrollWidth<=document.querySelector('#ibody').clientWidth"), f'{w} details hold the rest', t[:500])
        ok(all(x.endswith('PT') for x in g.eval_on_selector_all('#inf .it time, #talk .gm time', 'l=>l.map(x=>x.textContent)')), f'{w} every time says PT'); ok('5 min' in g.inner_text('.gls') and '1 visit' in g.inner_text('.gls'), f'{w} only real reading counts', g.inner_text('.gls')); ok(re.search(r'Phoenix time', t), f'{w} knows their clock'); ok('Needs you' in t, f'{w} says to jump in'); g.close()
    g = page(dash(1, True)); ok(g.evaluate("document.querySelector('#mine').closest('aside.right')!=null") and 'What they read' not in g.inner_text('#app') and not g.locator('#bar .dhi').count(), 'what needs you is top right, the middle is her work')
    g.click('#flow [data-go=pipe]'); g.wait_for_timeout(300); t = g.inner_text('#room'); ok(all(x in t for x in ('Hiring sites', 'Who added them', 'What they read', 'LinkedIn', 'RepHunter')), 'the pipeline page has the rest', t[:500]); ok(g.locator('[data-site=li]').inner_text() == 'It’s up' and not g.is_visible('.right'), 'a site is only up when a boss says so'); g.close()
    g = page(dash(1), w=1000); ok(g.evaluate("document.querySelector('#mine').parentElement.id") == 'day', 'on a tablet what needs you is first in the middle'); g.close()
    INV['signed_at'] = ago(5000); g = page(dash(), 'zara/?p=i1'); g.wait_for_timeout(500); g.locator('[data-info]:visible').first.click(); g.wait_for_timeout(700); ok(g.locator('#inf details details').count() == 0 and 'LinkedIn' not in g.inner_text('#inf'), 'no drawer inside a drawer, no LinkedIn search'); g.close(); INV['signed_at'] = None
css = open(SITE + 'zara/top.css').read(); js = open(SITE + 'zara/top.js').read(); ok(not [c for c in re.findall(r'class="([^"$]*)"', js) for c in c.split() if not re.match(r'lt|gd$', c)], 'the top bar keeps its own class names', [c for c in re.findall(r'class="([^"$]*)"', js) for c in c.split() if not re.match(r'lt|gd$', c)])
print('ALL PASS' if not bad else f'{bad} FAILED'); sys.exit(bool(bad))

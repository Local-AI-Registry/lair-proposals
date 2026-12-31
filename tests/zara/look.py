"""Looks at every page and pop-up the way a person would, full of made-up data and empty, at phone, tablet and computer sizes.
Steve, Dec 31, 2026: a new box had its words printed on top of each other on his phone. The old tests only read the words.
   SITE=/path/salesops python3 tests/zara/look.py [sizes] [only]      pictures land in /tmp/s
It fails on: words on top of words, a column squeezed thin with room beside it, anything off the side, cut words, small buttons,
2 blocks that touch, and code words like undefined. Add every new page, state or pop-up to PLACES. A page that isn't here isn't checked."""
import sys, os, json
from playwright.sync_api import sync_playwright  # noqa
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'page.py')).read(); head = src[:src.index("    for a, j, c in itertools.product")]
ARG = sys.argv[1:]; SZ = [tuple(map(int, x.split('x'))) for x in (ARG[0] if ARG else '390x844,820x1180,1440x900').split(',')]; ONLY = ARG[1] if len(ARG) > 1 else ''
os.makedirs('/tmp/s', exist_ok=True)
CHK = r"""()=>{const W=innerWidth,out=[],top=[...document.querySelectorAll('dialog[open],.lt-p:not([hidden]),.za-p:not([hidden]),.sheet')].pop(),root=top||document.body;
const vis=e=>{const dt=e.closest('details:not([open])');if(dt&&!(e.closest('summary')&&e.closest('summary').parentElement===dt))return 0;for(let x=e;x&&x!==document.documentElement;x=x.parentElement){const s=getComputedStyle(x);if(s.visibility==='hidden'||+s.opacity<.05||s.display==='none')return 0}return !e.closest('[aria-hidden=true],[hidden],svg,canvas,#desk,.ph1,option,template,#ovs,.mo')};
const clip=(e,r)=>{let a={l:r.left,t:r.top,r:r.right,b:r.bottom};for(let x=e;x&&x!==document.body;x=x.parentElement){const s=getComputedStyle(x);if(s.overflowX!=='visible'||s.overflowY!=='visible'){const q=x.getBoundingClientRect();a={l:Math.max(a.l,q.left),t:Math.max(a.t,q.top),r:Math.min(a.r,q.right),b:Math.min(a.b,q.bottom)}}}return a};
const fixed=e=>{for(let x=e;x&&x!==document.body;x=x.parentElement){const p=getComputedStyle(x).position;if((p==='fixed'||p==='sticky')&&x!==top)return x}return null};
const T=[],w=document.createTreeWalker(root,4);let n;while(n=w.nextNode()){const s=n.nodeValue.trim();if(!s)continue;const e=n.parentElement;if(/SCRIPT|STYLE|TITLE|TEXTAREA/.test(e.tagName)||!vis(e))continue;const g=document.createRange();g.selectNodeContents(n);const f=fixed(e);for(const r of g.getClientRects()){const a=clip(e,r);if(a.r-a.l>2&&a.b-a.t>4)T.push({...a,s:s.slice(0,28),e,f})}}
if(document.documentElement.scrollWidth>W+1)out.push('PAGE WIDER THAN SCREEN '+document.documentElement.scrollWidth);
T.sort((a,b)=>a.t-b.t);for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length&&T[j].t<T[i].b;j++){const a=T[i],b=T[j];if(a.e===b.e||a.f!==b.f)continue;const x=Math.min(a.r,b.r)-Math.max(a.l,b.l),y=Math.min(a.b,b.b)-Math.max(a.t,b.t),m=Math.min(a.b-a.t,b.b-b.t);if(x>3&&y>m*.35)out.push('ON TOP "'+a.s+'" / "'+b.s+'"')}
for(const a of T)if(a.r>W+1||a.l<-1){let in1=0;for(let x=a.e;x&&x!==document.body;x=x.parentElement)if(/auto|scroll/.test(getComputedStyle(x).overflowX))in1=1;if(!in1)out.push('OFF SIDE "'+a.s+'"')}
for(const e of root.querySelectorAll('div,p,span,b,li,td,h1,h2,h3,label,small')){if(!vis(e)||!e.innerText)continue;const r=e.getBoundingClientRect(),s=e.innerText.trim(),p=e.parentElement.getBoundingClientRect(),cs=getComputedStyle(e);if(cs.display==='inline')continue;const lh=parseFloat(cs.lineHeight)||parseFloat(cs.fontSize)*1.4;
if(!e.querySelector('button,svg,img,ul,table,textarea')&&s.length>14&&r.width<Math.min(110,W*.3)&&r.height>lh*3.6&&p.width>r.width*2.4)out.push('SQUEEZED '+Math.round(r.width)+'px "'+s.slice(0,28)+'"');
if(/^(H1|H2|H3|B|SPAN|P)$/.test(e.tagName)&&e.scrollWidth>e.clientWidth+3&&cs.overflow!=='visible'&&cs.textOverflow!=='ellipsis'&&!e.children.length)out.push('CUT "'+s.slice(0,28)+'"')}
for(const e of root.querySelectorAll('button,a,summary,select')){if(!vis(e))continue;const r=e.getBoundingClientRect();if(!r.width)continue;const t=(e.innerText||e.ariaLabel||'').trim().slice(0,28);if(r.height<30&&!e.closest('p,q,.sub,li>span')&&getComputedStyle(e,'::after').content==='none')out.push('SMALL TAP "'+t+'" '+Math.round(r.width)+'x'+Math.round(r.height));if(e.tagName!=='SELECT'&&e.scrollWidth>e.clientWidth+3&&/^(BUTTON|A)$/.test(e.tagName)&&getComputedStyle(e).overflow!=='visible')out.push('CUT BUTTON "'+t+'"')}
const box=e=>{const s=getComputedStyle(e);return s.borderTopWidth!=='0px'&&s.borderBottomWidth!=='0px'&&parseFloat(s.borderTopLeftRadius)>11||s.boxShadow!=='none'&&parseFloat(s.borderTopLeftRadius)>11};
for(const e of root.querySelectorAll('ul,ol,section,article,div')){if(!vis(e)||!box(e))continue;const x=e.nextElementSibling;let q=x;if(!q){let u=e.parentElement;while(u&&!u.nextElementSibling&&u!==root)u=u.parentElement;q=u&&u.nextElementSibling}if(!q||!vis(q)||fixed(q)||fixed(e))continue;const a=e.getBoundingClientRect(),z=q.getBoundingClientRect();if(a.height>40&&z.height>10&&a.width>200&&Math.abs(a.left-z.left)<40&&z.top-a.bottom<8&&z.top-a.bottom>-4)out.push('TOUCHING after "'+e.innerText.trim().slice(0,20)+'" and "'+q.innerText.trim().slice(0,24)+'"')}
const j=(root.innerText.match(/undefined|NaN|\[object|\bnull\b/)||[])[0];if(j)out.push('CODE WORD '+j);
for(const i of root.querySelectorAll('img'))if(vis(i)&&i.complete&&!i.naturalWidth&&i.getAttribute('src'))out.push('BROKEN PICTURE '+i.getAttribute('src').slice(0,60));
return[...new Set(out)]}"""
body = r'''
    LONG = 'Follow up with every partner who signed but never sent anyone, and find out what got in the way'
    def full():
        d = dash(0, False); P0 = d['people']; pid = P0[0]['id']; me = P0[1]['id'] if len(P0) > 1 else pid
        pdf = lambda i, t, ty, **k: dict(id=i, title=t, type=ty, state='ready', ver=2, live='', body='## Hello\nThis is a page she made.\n\n- 1 thing\n- Another thing', at=ago(4000), seen=[], cmts=[], cast=[], share='', why='') | k
        rd = [dict(who='Steve Lee', opens=1, secs=34, depth=100, last=ago(3000), on='', near=''), dict(who='Alexandria Montgomery-Whitfield', opens=12, secs=4210, depth=43, last=ago(30), on='phone', near='Los Angeles time'), dict(who='Aneesh Patel', opens=0, secs=0, depth=0, last='', on='', near='')]
        d['files'] = [pdf(1, 'Local Sales Partner', 'Job post', live='https://x/jobs/?j=1', seen=rd), pdf(2, 'Practice script for the first call with a busy owner', 'Practice script', state='draft', seen=rd, cmts=[dict(by='Aneesh Patel', on='1 thing', t='Can we make this shorter? ' + LONG, at=ago(50))]), pdf(3, 'Pay calculator', 'App', live='https://x/app', body=LONG), pdf(4, 'Plan: grow the team', 'Plan'), pdf(5, 'Email Bridgette on Morgan pay plan', 'Draft', state='changes'), pdf(6, 'Interview guide', 'Interview guide', seen=[])]
        T0 = [dict(who='Steve', ch='text', at=ago(60))]; ask = lambda i, t, ty, **k: dict(id=i, at=ago(5), title=t, body='Hey Pat, ' + LONG, person_id=pid, type=ty, asked=T0, why='', file=None, gaps=None) | k
        d['asks'] = [ask(11, 'Who should new partners call with questions?', 'q', gaps=[dict(slot='a', q='Who is it?', opts=['Bridgette', 'Steve', 'Someone else'])]), ask(12, 'Can I text Pat?', 'text', why='Pat went quiet after the first call.'), ask(13, 'Can I email Pat?', 'text', ch='email', subj='A quick hello', cc=['bridgette@example.com'], to='pat.lane.long.address@example.com'), ask(14, 'Practice script is ready', 'file', file=2), ask(15, 'Plan: grow the team', 'plan', file=4, gaps=[dict(slot='a', q='How many?')]), ask(16, 'Job post is ready', 'job', file=1), ask(17, '3 owners for Pat Lane', 'leads', niche='med spas', city='Newport Beach', ai='ChatGPT', top=['A Spa', 'B Clinic', 'C Skin'], rows=[dict(n='The Very Long Named Skin And Laser Center', w='https://x', m='', ph='+17145550101'), dict(n='D Spa', w='https://x', m='', ph='+17145550102')]), ask(18, 'Is this Pat’s pay?', 'pay', body='5% of every payment, $500 once a client is still paying on day 91, or $1,500 if they closed it alone, 10% of first year brand deals')]
        d['past'] = [dict(id=1, at=ago(500), title='Can I email Michael?', state='yes', by='Steve Lee', result='Emailed Michael. ' + LONG), dict(id=2, at=ago(900), title='Text Gary?', state='no', by='Steve Lee', result='')]
        W1 = 'It’s 2:31 AM. She writes people from 9 AM to 5 PM.'; ox = lambda i, g, who, what, why, **k: dict(id=i, g=g, ch='text', pid=pid, who=who, what=what, at='', why=why) | k
        d['out'] = [ox('m:moved', 'you', '8 people', 'Hey {first}, it’s Zara. ' + LONG, 'It needs your yes.', many=True, names=['Pat Lane', 'Gus Hall', 'Kerrie Quinby'], pid=None), ox('w:5', 'clock', 'Pat Lane', 'Her answer to Pat', W1, at='2027-01-04T17:00:00Z'), ox('t:6', 'clock', 'Alexandria Montgomery-Whitfield', LONG, W1, at='2027-01-04T17:00:00Z', ch='email', pid=None), ox('w:7', 'clock', 'A group text', 'Her answer in the group text', W1, at='2027-01-04T17:00:00Z', group=True, pid=None), ox('h:8', 'them', 'Pat Lane', LONG, 'Pat hasn’t answered her last 3 texts. She waits, so it doesn’t feel like nagging.'), ox('c:9', 'them', 'Pat Lane', '3 links and her contact card', 'iPhones block links and cards from a new number. It goes the second Pat texts her back.', stuck=True)]
        d['unseen'] = [dict(inv='i1', pid=pid, name='Pat Lane', line='Text arrived, not marked read. Email arrived.', tip='Call Pat.', lost=False, bad=False, phone='+16025550901')]; d['noticed'] = [dict(inv='i1', pid=pid, name='Pat Lane', phone='+16025550901', email=True, k='read', t='Pat read my text', line='Read Wed, Dec 30, 1:22 PM. No reply yet.', tip='Pat saw it, so a call beats another text.')]
        d['can'] = [c for c in d['can'] if c['id'] != 'phone'] + [dict(id='phone', name='Phone calls', t='My phone is out of credit', why='I can’t make or take calls until you add some.', on=False, urgent=True, btn='Add credit', link='https://x', chk=True)]
        d['agreements'] = [dict(inv='i9', name='Alexandria Montgomery-Whitfield', signed=ago(9000)), dict(inv='i8', name='Dana Cole', signed=ago(99000), where='PandaDoc'), dict(inv='i7', name='Gus Hall', signed=ago(99000), where='PandaDoc', doc=5)]
        d['jobs'] = [dict(id=1, every='week', day=1, h=9, what=LONG), dict(id=2, every='day', h=10, what='Text me a recap')]; d['perf'] = [dict(at=ago(9000), by='Steve Lee', sc=dict(a=4, b=5), fix=LONG, reply='Got it. I’ll keep it shorter.', rules=['Keep it short.'])]; d['goals'] = [LONG, 'Get 5 reps']
        d['skills'] = [dict(id=3, kind='cert', t='Set goals with OKRs', by='Google', on='December 2026', src='gg-okr', who='Steve Lee', note='Pick 3.')]
        q = P0[0]; q['talk'] = dict(how='Talk with quick facts and focus on growth and systems.', do=['Keep it short', 'Focus on growth'], avoid=['Use long paragraphs', 'Waste time'], **{'from': 'job'}); q['bio'] = dict(sure=True, role='Enterprise Sales Leader', at=ago(50)); q['rc'] = dict(st='read', at=ago(300), shares=True, open=True); q['waits'] = True; q['mood'] = dict(word='Warm', score=70, why=['Said thanks'], at=ago(20))
        d['desk']['hire'] = {**d['desk']['hire'], 'sites': dict(li=dict(at=ago(3000), by='Steve')), 'from': dict(li=4), 'apps': 4}; d['reviewDue'] = True; return d
    def empty():
        d = dash(); d['people'] = [p for p in d['people'] if p.get('role') == 'boss']
        for k in ('files', 'asks', 'past', 'out', 'unseen', 'noticed', 'agreements', 'papers', 'jobs', 'perf', 'goals', 'skills', 'rules', 'feed', 'chats', 'groups', 'clips'):
            if isinstance(d.get(k), list): d[k] = []
        return d
    F, E1 = full(), empty(); OX = dict(F, ok=True, text='Hey Pat, sorry for texting so late! ' + LONG, subject='A quick hello')
    def tap(*s):
        def f(g):
            for x in s: g.locator(x + ':visible').first.click(timeout=4000); g.wait_for_timeout(350)
        return f
    V = ('needs', 'work', 'resume', 'book', 'files', 'keys', 'payroll', 'owner')
    PLACES = [('home', F, '', None), ('apps', F, '', tap('[data-pop=apps]')), ('menu', F, '', tap('[data-pop=me]')), ('contacts', F, '?f=all', None)] + [(v, F, '?v=' + v, None) for v in V] + [(f'file{i}', F, f'?v=files&o={i}', None) for i in range(1, 7)] + [('cabinet_open', F, '?v=files', tap('.bx summary'))]
    PLACES += [('ox_' + k, OX, '?v=needs', tap(f'[data-oid="{i}"] [data-ox=open]')) for k, i in (('many', 'm:moved'), ('text', 'w:5'), ('email', 't:6'), ('group', 'w:7'), ('held', 'h:8'))]
    PLACES += [('person', F, '?p=i1', None)] + [('person_' + k, F, '?p=i1', tap('[data-info]', f'#inf [data-it={k}]')) for k in ('now', 'read', 'deal', 'note', 'hist')] + [('jump_in', F, '?p=i1', tap('[data-jump]')), ('add', F, '', lambda g: (g.evaluate("document.querySelector('#add').click()"), g.wait_for_timeout(500)))]
    PLACES += [('job_form', F, '?v=work', tap('[data-pj="9"]')), ('goal_edit', F, '?v=work', tap('.stt[data-ge]')), ('target', F, '?v=work', tap('[data-tk]')), ('skill_form', F, '?v=resume', tap('[data-skadd=skill]')), ('cert_form', F, '?v=resume', tap('[data-skadd=cert]')), ('book_page', F, '?v=book&g=1', None), ('book_last', F, '?v=book&g=9', None)]
    PLACES += [('act', F, '', tap('#zaq'))] + [('customer', F, '', 'cust')] + [('new_' + (v or 'home'), E1, '?v=' + v if v else '', None) for v in ('',) + V]
    U = '../hire/?s='; HS = ('kick', 'home', 'text', 'talk', 'pitch', 'offer', 'pay', 'setup', 'access', 'day', 'month')
    HIRE = [('hire_' + k, None, U + k, None) for k in HS] + [('hire_map', None, '../hire/', None), ('hire_map2', None, U + 'pay', tap('[data-map]') if 0 else (lambda g: (g.evaluate("document.querySelector('#where').click()"), g.wait_for_timeout(300))))] + [('hire_ac_' + k, None, U + 'access', (lambda k: lambda g: ((g.click('[data-ac=privacy]'), g.click('[data-done]'), g.click('#wke [data-ac]')) if k == 'zen' else 0, g.click(f'[data-ac={k}]'), g.wait_for_timeout(200)))(k)) for k in ('privacy', 'mail', 'zen', 'cal', 'call')]
    HIRE += [('hire_card', None, U + 'text', lambda g: (g.click('.chs button'), g.wait_for_selector('.vc'), g.click('.vc'), g.wait_for_timeout(400))), ('hire_no', None, U + 'text', lambda g: (g.click('.chs button >> nth=2'), g.wait_for_timeout(400))), ('hire_paid', None, U + 'pay', lambda g: (g.click('[data-paid]'), g.wait_for_selector('.pdd'))), ('hire_cv', None, U + 'pitch', tap('.cv1 .cdt summary')), ('hire_bad', None, U + 'kick', lambda g: (g.click('#kf .yes'), g.wait_for_timeout(200))), ('hire_dlg', None, U + 'text', lambda g: (g.evaluate("document.querySelector('#nt').click()"), g.wait_for_timeout(300)))]
    HIRE += [('hire_pw', None, U + 'access', lambda g: (g.click('[data-ac=mail]'), g.click('[data-pw]'), g.wait_for_selector('[data-pwd]', timeout=15000))), ('hire_stuck', None, U + 'access', tap('[data-ac=mail]', '[data-stuck]'))]
    HIRE += [('hire_sign', None, U + 'offer', tap('[data-sig]')), ('hire_draw', None, U + 'offer', tap('[data-sig]', '[data-sgm=draw]')), ('hire_signed', None, U + 'offer', lambda g: (g.evaluate('window.FAST=0'), g.click('[data-sig]'), g.click('[data-adopt]'), g.wait_for_selector('.rec'), g.wait_for_timeout(200)))]
    for w, h in SZ:
        for name, d, u, do in PLACES + HIRE:
            if ONLY and ONLY not in name: continue
            try:
                if d is None: g = b.new_page(viewport=dict(width=w, height=h)); g.errs = []; g.on('pageerror', lambda e: g.errs.append(str(e))); g.route('**/*', lambda r: (lambda f: r.fulfill(path=f) if os.path.exists(f) else r.fulfill(status=404))((lambda f: f + 'index.html' if f.endswith('/') else f)(SITE + r.request.url[9:].split('?')[0])) if r.request.url.startswith('http://s/') else r.abort()); g.add_init_script('window.FAST=1'); g.goto('http://s/zara/' + u); g.wait_for_timeout(500); do and do(g)
                else:
                    g = page(d, 'zara/' + u, w); g.set_viewport_size(dict(width=w, height=h)); g.wait_for_timeout(350)
                    if do == 'cust': g.evaluate("sessionStorage.setItem('zcust','1')"); g.goto('http://s/zara/?v=work'); g.wait_for_function("document.querySelector('#gate').hidden"); g.wait_for_timeout(500)
                    elif do: do(g)
                r = g.evaluate(CHK); g.screenshot(path=f'/tmp/s/{w}_{name}.png', full_page=w < 760); ok(not r and not g.errs, f'{w} {name} looks right', [r[:8], g.errs[:2]]); g.close()
            except Exception as e: ok(False, f'{w} {name} opens', str(e).split('\n')[0][:200]); g.close()
    # What a person costs opens on a normal 40-hour week with $0 overtime, and the slider adds the rest (Steve, Dec 31, 2026).
    if not ONLY or ONLY in 'cost':
        for w, h in SZ:
            g = b.new_page(viewport=dict(width=w, height=h)); g.route('**/*', lambda r: (lambda f: r.fulfill(path=f) if os.path.exists(f) else r.fulfill(status=404))((lambda f: f + 'index.html' if f.endswith('/') else f)(SITE + r.request.url[9:].split('?')[0])) if r.request.url.startswith('http://s/') else r.abort())
            g.goto('http://s/hire/?s=pitch'); g.wait_for_selector('.cst'); g.click('.cst .cdt summary'); T = lambda: g.inner_text('.cst'); t0 = T(); ok('full-time person costs' in t0 and '$443' not in t0 and g.inner_text('[data-cot] td') == '$0', f'{w} cost opens at 40 hours, $0 overtime', t0[:120])
            for hrs in (60, 168):
                g.locator('.chr input').evaluate("(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}", hrs); g.wait_for_timeout(250); r = g.evaluate(CHK); g.locator('.cst').screenshot(path=f'/tmp/s/{w}_cost{hrs}.png'); ok(not r, f'{w} cost at {hrs} looks right', r[:6])
            ok('$443,181' in g.inner_text('.cst h3') and g.inner_text('.ct1 td') == '$443,181', f'{w} cost reaches the full number', T()[:120]); g.close()
    # The whole hire walk, for samples and for a real website she reads. Nothing is assumed about the business, she never claims to know what she can't see,
    # and she never sounds like a form (Steve, Dec 31, 2026).
    if not ONLY or ONLY in 'walk':
        import re as _r
        PEEK = dict(real=dict(site='pawsandsuds.com', ok=True, biz='Paws & Suds', w='salon', cust='customers', busy='with a dog', so='groom dogs', health=False, tool='', found=[['What they do', 'Dog grooming & baths.', 'Their home page']]), miss=dict(site='pawsandsuds.com', ok=False, biz='', w='business', cust='customers', busy='', so='', health=None, tool='', found=[]))
        for w, h in SZ:
            for kind in ('clinic', 'plumb', 'law', 'food', 'real', 'miss'):
              for pick in ((0, 1) if w < 760 else (0,)):
                nm = f'{w} walk {kind}{pick}'; g = b.new_page(viewport=dict(width=w, height=h)); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.add_init_script('window.FAST=1'); sent = []
                g.route('**/*', lambda r: (sent.append(r.request.post_data), r.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps(PEEK[kind])))[1] if 'ob-zara-peek' in r.request.url else (lambda f: r.fulfill(path=f) if os.path.exists(f) else r.fulfill(status=404))((lambda f: f + 'index.html' if f.endswith('/') else f)(SITE + r.request.url[9:].split('?')[0])) if r.request.url.startswith('http://s/') else r.abort())
                seen = []; txt = lambda n: (g.wait_for_timeout(200), seen.append((n, g.inner_text('#scr'))), (lambda r: ok(not r and not er, f'{nm} {n} looks right', [r[:5], er[:2]]))(g.evaluate(CHK)), g.screenshot(path=f'/tmp/s/{w}_walk_{kind}{pick}_{n}.png'))
                g.goto('http://s/hire/'); g.click('[data-mpx]')
                if kind in PEEK:
                    g.click('#kf .yes'); ok('Add their website' in g.inner_text('#scr'), f'{nm}: the website is a must'); g.fill('[name=site]', 'https://www.PawsAndSuds.com/about'); g.fill('[name=name]', 'Lee Park'); g.fill('[name=tel]', '555 555 0123'); g.fill('[name=note]', 'hates <b>calls'); g.click('#nx'); g.wait_for_selector('.hw'); ok(sent == ['{"site":"pawsandsuds.com"}'], f'{nm}: only the website leaves the page', sent)
                else: g.click(f'[data-kind={kind}]')
                txt('home'); g.click('#scr [data-n]')
                def chat(k, stop):
                    for _ in range(30):
                        g.wait_for_function("document.querySelector('.chs button,.lc.tap') || !location.search.includes('s=%s')" % k)
                        if stop(): return
                        n = g.locator('.chs button').count(); g.locator('.chs button').nth(min(pick, n - 1)).click(); g.wait_for_timeout(60)
                chat('text', lambda: 's=text' not in g.url); chat('talk', lambda: g.locator('.lc.tap').count()); txt('talk'); g.click('.lc'); g.wait_for_selector('.cst'); txt('pitch'); g.click('.cta [data-n]'); txt('letter'); g.click('[data-sig]'); g.click('[data-adopt]'); g.wait_for_selector('.rec'); txt('record'); g.click('.ltb [data-topay]'); g.wait_for_selector('.pay'); txt('pay'); g.click('[data-paid]'); g.wait_for_selector('.pdd'); txt('paid'); g.click('.pdd [data-n]'); chat('setup', lambda: g.locator('.lc.tap').count()); txt('setup'); g.click('.lc')
                txt('access'); [(g.click(f'[data-ac={k}]'), txt('ac_' + k), g.click('[data-done]'), g.wait_for_selector('.wkm'), txt('in_' + k), g.click('#wke [data-ac]')) for k in g.eval_on_selector_all('[data-ac]', 'l=>l.map(x=>x.dataset.ac)')]; ok('All set' in g.inner_text('#scr'), f'{nm}: every key can be done'); g.click('#scr .yes[data-n]'); txt('day'); g.click('#nx'); txt('month')
                hlth = kind == 'clinic' or kind == 'miss' and not pick; no = r'undefined|\bnull\b|(?i:saving me|saved me|how should I|good size|&amp;|&lt;)' + ('' if hlth else r'|(?i:hipaa|patient|clinic|practice|doctor.s oath)') + ('' if kind == 'clinic' else r'|(?i:zenoti|morgan|artistry)')
                bad1 = [(n, m) for n, t in seen for m in _r.findall(no, t)]; ok(not bad1, f'{nm}: nothing assumed, no form talk', bad1[:8]); g.close()
    # The public booking page, start to finish, with a pretend backend.
    if not ONLY or ONLY in 'book':
        import datetime as _d
        T0 = [(_d.datetime(2027, 1, 4 + d, 17) + _d.timedelta(minutes=30 * i)).strftime('%Y-%m-%dT%H:%M:%S.000Z') for d in range(5) for i in range(14)]
        for w, h in SZ:
            st = {'s': '', 'at': T0[3]}; BK = lambda: dict(k='11111111-1111-4111-8111-111111111111', name='Alexandria Montgomery-Whitfield', at=st['at'], st=st['s'], about='Selling with us', em=True)
            def api(r):
                q = json.loads(r.request.post_data or '{}'); do = q.get('do', ''); out = dict(tel='(858) 415-0652', num='+18584150652', off=st['s'] == 'phoneoff', times=T0, topics=[['partner', 'Selling with us'], ['biz', 'Getting my business named by AI'], ['other', 'Something else']], booking=BK() if q.get('k') else None)
                if do == 'hold': st['s'] = 'hold'; out = dict(booking=BK(), code='K7QM2X', tel='(858) 415-0652', num='+18584150652')
                if do == 'cancel': st['s'] = 'off'; out = dict(booking=BK())
                if do == 'move': st['s'] = 'on'; st['at'] = q['at']; out = dict(booking=BK())
                r.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps(out))
            g = b.new_page(viewport=dict(width=w, height=h)); er = []; g.on('pageerror', lambda e: er.append(str(e)))
            g.route('**/*', lambda r: api(r) if 'ob-zara-book' in r.request.url else (lambda f: r.fulfill(path=f) if os.path.exists(f) else r.fulfill(status=404))((lambda f: f + 'index.html' if f.endswith('/') else f)(SITE + r.request.url[9:].split('?')[0])) if r.request.url.startswith('http://s/') else r.abort())
            def see(n): g.wait_for_timeout(300); r = g.evaluate(CHK); g.screenshot(path=f'/tmp/s/{w}_book_{n}.png', full_page=True); ok(not r and not er, f'{w} book {n} looks right', [r[:6], er[:2]])
            g.goto('http://s/book/'); g.wait_for_selector('.times button'); see('times'); g.click('[data-t]'); g.click('.yes'); ok('Type your name' in g.inner_text('#m'), f'{w} book asks for a name'); g.fill('[name=name]', 'Pat Lane'); g.click('.yes'); ok('Check your email' in g.inner_text('#m'), f'{w} book asks for an email'); g.fill('[name=email]', 'pat@example.com'); g.click('[data-a=other]'); g.click('.yes'); ok('Tell Zara what' in g.inner_text('#m') and g.input_value('[name=email]') == 'pat@example.com', f'{w} book asks what something else is'); see('other'); g.click('[data-a=biz]'); see('who'); g.click('.yes'); g.wait_for_selector('.wait'); see('text')
            ok('Code: K7QM2X' in g.inner_text('#m') or 'K7QM2X' in g.get_attribute('.desk0.yes', 'href'), f'{w} book shows the code'); st['s'] = 'on'; g.wait_for_selector('[data-cancel]', timeout=9000); see('booked'); g.click('[data-move]'); g.wait_for_selector('.times button'); g.click('[data-t] >> nth=5'); g.wait_for_selector('[data-cancel]'); g.click('[data-cancel]'); g.wait_for_selector('[data-move]:not(.b2)'); see('off'); st['s'] = 'phoneoff'; g.goto('http://s/book/'); g.wait_for_selector('.yes'); see('phoneoff'); g.close()
print('ALL PASS' if not bad else f'{bad} FAILED'); sys.exit(1 if bad else 0)
'''
exec(compile(head + body, 'look', 'exec'))

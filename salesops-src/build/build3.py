EARLY="<script>(function(){try{var q=new URLSearchParams(location.search),t=q.get('t'),pv=q.get('pv')==='1'||(sessionStorage.getItem('ob_pv')==='1'&&(!t||t===sessionStorage.getItem('ob_pvt')));if(!t)t=pv?sessionStorage.getItem('ob_pvt'):localStorage.getItem('ob_t');if(!t||q.get('team')==='1')return;var b=document.body,s=JSON.parse(localStorage.getItem('ob_state')||'{}');b.classList.add('ob-tok');if(s.t===t){b.classList.add('ob-in',s.w2?'ob-w2':'ob-1099');if(s.signed)b.classList.add('ob-signed');}else{b.classList.add('ob-wait');setTimeout(function(){b.classList.remove('ob-wait');},2500);}}catch(e){}})();</script>\n"
import re,os
import os as _os
_os.environ.setdefault('LP_ROOT', _os.path.abspath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)),'..','..'))+'/')
exec(open(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)),'build3_base.py')).read())
# body now has placeholders filled (except INDEX). helpers
body=body.replace('{{INDEX}}','')
def sect(name):
    a=body.index('<!-- '+name+' -->'); e=body.index('<!-- ',a+10)
    seg=body[a:e]
    k=seg.find('</section>')
    return seg[:k+10]+'\n\n'
def fill(t):
    t=t.replace('{{EMBLEM}}',emblem).replace('{{LAIRLOCKUP}}',lair).replace('{{ANEESHIMG}}',f'<img src="{aimg}" alt="Aneesh Patel">').replace('{{STEVEIMG}}',f'<img src="{simg}" alt="Steve Lee">')
    return t
TRI='<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 10 L92 86 L64 86 L50 58 L36 86 L8 86 Z" fill="#1F4FE0"/><path d="M50 10 L61 30 L39 30 Z" fill="#FF5A3C"/></svg>'
nav=body[:body.index('<main>')]
navsub=nav.replace('<span class="lumis">','<a class="lumis" href="../">').replace('Lumis Cognition</span>\n  <span class="navr">','Lumis Cognition</a>\n  <span class="navr">',1)
assert navsub!=nav
css=open(U+'base.css').read()+open(U+'extra.css').read()+open(U+'hub.css').read()
pjs=open(U+'page2.js').read()
mini='''(function(){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.15});document.querySelectorAll('.rv,.an').forEach(function(el){io.observe(el)})})();'''
head0=v1[:v1.find('<style>')]
fav='<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%2214 10 76 76%22%3E%3Cpath d=%22M14 86 L14 10 L39.3 35.3 L38 62 L64.7 60.7 L90 86 Z%22 fill=%22%231F4FE0%22/%3E%3Cpath d=%22M14 86 L14 66 L34 86 Z%22 fill=%22%23FF5A3C%22/%3E%3C/svg%3E">\n'
track0=v1[v1.find('<script>/* LAIR open tracking */'):v1.find('</body>')]
def page(path,title,desc,b,js,slug,obpage='',extra=''):
    h=re.sub(r'<title>[^<]*</title>',f'<title>{title}</title>',head0)
    if obpage=='hub': h=h.replace('</title>','</title>\n<link rel="manifest" crossorigin="use-credentials" href="manifest.json">\n<meta name="theme-color" content="#ffffff">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="LAIR Hub">\n<meta name="apple-mobile-web-app-status-bar-style" content="default">\n<link rel="apple-touch-icon" href="icon-180.png">',1)
    h=re.sub(r'<meta name="description" content="[^"]*">',f'<meta name="description" content="{desc}">',h)
    tr=track0.replace("'upside-salary'",f"'{slug}'")
    assert '{{' not in b, re.findall(r'\{\{\w+\}\}',b)
    base='' if path=='upside-salary/index.html' else '../'
    if obpage: h=h.replace('<html lang="en">',f'<html lang="en" data-ob-page="{obpage}">',1); h=h.replace('<meta name="robots"','<meta name="robots"',1)
    if '<meta name="robots"' not in h: h=h.replace('</title>','</title>\n<meta name="robots" content="noindex,nofollow">',1)
    obs=(f'<script src="{base}terms.js?v=1"></script>\n<script src="{base}ob.js?v=2"></script>\n' if obpage else '')+extra
    out=h+fav+'<style>'+css+'</style>\n</head>\n<body>\n'+EARLY+b+'\n<script>\n'+js+'\n</script>\n'+obs+tr+'</body>\n</html>\n'
    os.makedirs(os.path.dirname(R+path),exist_ok=True); open(R+path,'w').write(out); print(path,len(out))
IC={
'IC_CO':'<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="8" y="14" width="22" height="26" rx="3" fill="none" stroke="#1F4FE0" stroke-width="2.2"/><path d="M30 22h8a2 2 0 0 1 2 2v16H30" fill="none" stroke="#1F4FE0" stroke-width="2.2"/><path d="M14 20h4M14 26h4M14 32h4M20 20h4M20 26h4M20 32h4" stroke="#FF5A3C" stroke-width="2" stroke-linecap="round"/></svg>',
'IC_BOOK':'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 10h13a4 4 0 0 1 4 4v26a3 3 0 0 0-3-3H8zM40 10H29a4 4 0 0 0-4 4v26a3 3 0 0 1 3-3h12z" fill="none" stroke="#1F4FE0" stroke-width="2.2" stroke-linejoin="round"/><path d="M31 18h5M31 24h5" stroke="#FF5A3C" stroke-width="2.2" stroke-linecap="round"/></svg>',
'IC_BRAND':'<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="16" fill="none" stroke="#1F4FE0" stroke-width="2.2"/><circle cx="18" cy="19" r="3" fill="#1F4FE0"/><circle cx="28" cy="17" r="3" fill="#FF5A3C"/><circle cx="32" cy="27" r="3" fill="#0B1A2E"/><path d="M22 34a4 4 0 0 1-4-6" fill="none" stroke="#1F4FE0" stroke-width="2.2" stroke-linecap="round"/></svg>',
'IC_COMP':'<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="16" fill="none" stroke="#1F4FE0" stroke-width="2.2"/><path d="M24 14v20M29 18.5c-1-1.6-3-2.5-5-2.5-3 0-5 1.6-5 3.8 0 5.4 10 2.6 10 8 0 2.3-2.2 4-5 4-2.3 0-4.4-1-5.3-2.8" fill="none" stroke="#FF5A3C" stroke-width="2.2" stroke-linecap="round"/></svg>',
'IC_EDU':'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 18l18-9 18 9-18 9z" fill="none" stroke="#1F4FE0" stroke-width="2.2" stroke-linejoin="round"/><path d="M14 22v9c0 3 4.5 6 10 6s10-3 10-6v-9M42 18v10" fill="none" stroke="#1F4FE0" stroke-width="2.2" stroke-linecap="round"/><circle cx="42" cy="31" r="2.2" fill="#FF5A3C"/></svg>',
'IC_DOC':'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 6h18l8 8v28H12z" fill="none" stroke="#1F4FE0" stroke-width="2.2" stroke-linejoin="round"/><path d="M30 6v8h8M18 22h14M18 28h14" fill="none" stroke="#1F4FE0" stroke-width="2.2"/><path d="M18 35c3-4 5 2 8-2s4 1 6 0" fill="none" stroke="#FF5A3C" stroke-width="2" stroke-linecap="round"/></svg>',
'IC_PHONE':'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M15 8h6l3 9-4 3a22 22 0 0 0 8 8l3-4 9 3v6a4 4 0 0 1-4 4C21 37 11 27 11 12a4 4 0 0 1 4-4z" fill="none" stroke="#1F4FE0" stroke-width="2.2" stroke-linejoin="round"/></svg>',
'IC_MAIL':'<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="12" width="34" height="24" rx="4" fill="none" stroke="#1F4FE0" stroke-width="2.2"/><path d="M8 14l16 12 16-12" fill="none" stroke="#FF5A3C" stroke-width="2.2" stroke-linejoin="round"/></svg>'}
# HUB
hb=fill(open(U+'hub_body.html').read()).replace('{{IMG_BRIDGETTE}}','<img src="'+open(U+'img_bridgette.txt').read()+'" alt="Bridgette DeBrino">').replace('{{IMG_ERIC}}','<img src="'+open(U+'img_eric.txt').read()+'" alt="Eric Sim">')
for k,v in IC.items(): hb=hb.replace('{{'+k+'}}',v)
page('upside-salary/index.html','Team Hub | Lumis Cognition and Local AI Registry','Start here: the company, the culture book, brand guidelines, compensation and sales training for Lumis Cognition and Local AI Registry.',hb,mini,'upside-salary','hub','<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js" defer></script>\n<script src="icons.js?v=1" defer></script>\n<script src="kit.js?v=1" defer></script>\n<script src="social.js?v=1" defer></script>\n<script src="pay.js?v=1" defer></script>\n<script src="training.js?v=1" defer></script>\n<link rel="stylesheet" href="a2h/add-to-homescreen.min.css">\n<script src="a2h/add-to-homescreen_en.min.js" defer></script>\n<script src="rep.js?v=2" defer></script>\n')
# COMPANY
team2=team.replace('<h2><span class="g">Operators from</span> <span class="nw">brands you know.</span></h2>','<h2 class="ob-anon-only"><span class="g">Operators from</span> <span class="nw">brands you know.</span></h2><h2 class="ob-only"><span class="g">Meet your new team,</span> <span class="nw"><span data-ob="first"></span>.</span></h2>',1)
assert team2!=team
co='<main>\n'+fill(open(U+'co_top.html').read())+sect('HOW WE WORK')+team2+'\n'+brands+'\n'+fill(open(U+'co_bot.html').read()).replace('{{TRI}}',TRI)
page('upside-salary/company/index.html','About the Company | Lumis Cognition and Local AI Registry','What Lumis Cognition and Local AI Registry do, how the team works, and our benefits.',navsub+co,mini,'upside-salary-company','company')
# COMPENSATION
order=['HERO','CAPS','THE OLD DEAL','SWEAT EQUITY','THE STORM','HOW WE PAY','RELATIONSHIPS','CLIENTS STAY','JOB SIDE BY SIDE','TERM SHEET']
cb='<main>\n'+''.join(sect(n) for n in order)
cl=body[body.index('<!-- CLOSE -->'):]
cl=re.sub(r'<div class="morel">.*?</div>','<div class="morel"><a href="../">&#8592; <span data-backlbl>Your package</span></a><a class="ob-unsigned-only" href="../agreement/#sign">Sign your agreement &#8594;</a><a class="ob-signed-only" href="../playbook/">Sales Training 101&nbsp;&#8594;</a></div>',cl,count=1,flags=re.S)
cb=cb.replace('<span class="pill">','<a class="back" href="../">&#8592; <span data-backlbl>Your package</span></a><br><span class="pill">',1)
page('upside-salary/compensation/index.html','The Upside Salary: Compensation | Lumis Cognition and Local AI Registry','Why we pay a share of revenue instead of equity, and how it works at each level.',navsub+cb+cl,pjs,'upside-salary-compensation','compensation')
# CORPORATE (unlinked, kept for bankers/partners)
cp='<main>\n'+sect('COMPANY')+'</main>'
page('upside-salary/corporate/index.html','Corporate Overview | Lumis Cognition, LLC','Corporate overview of Lumis Cognition, LLC.',navsub+cp,mini,'upside-salary-corporate')
# AGREEMENT TEMPLATE
ag=open(U+'agr_top.html').read().replace('{{IMG_BRIDGETTE}}','<img src="'+open(U+'img_bridgette.txt').read()+'" alt="Bridgette DeBrino">').replace('{{IMG_ERIC}}','<img src="'+open(U+'img_eric.txt').read()+'" alt="Eric Sim">').replace('{{TRI}}',TRI).replace('{{F1}}',open(U+'frag1.html').read()).replace('{{F2}}',open(U+'frag2.html').read())
page('upside-salary/agreement/index.html','Your Agreement | Local AI Registry','Template of the independent contractor agreement for Local AI Registry sales partners.',navsub+ag,mini,'upside-salary-agreement','agreement','<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Mrs+Saint+Delafield&display=swap">\n<script src="../rep.js?v=2" defer></script>\n<script src="../sign.js?v=1"></script>\n')
# TEAM CONSOLE (internal)
tb=fill(open(U+'team_body.html').read())
css_save=css
css=css+open(U+'team.css').read()
page('upside-salary/team/index.html','Onboarding Console | Local AI Registry and Lumis','Team only.',tb,'',"upside-salary-team",'','<script src="../terms.js?v=1"></script>\n<script src="zara/live.js?v=1"></script>\n<script src="zara/top.js?v=1"></script>\n<script src="team.js?v=2"></script>\n')
css=css_save

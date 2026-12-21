import os as _os
import re,os
R=_os.environ['LP_ROOT']
U=_os.environ['LP_ROOT']+'salesops-src/src/'
ac=open(R+'acorn/index.html').read()
i=ac.find('id="team"'); st=ac.rfind('<section',0,i); j=ac.find('<!-- BRANDS -->'); k=ac.find('</section>',j)+10
team=ac[st:j]; brands=ac[j:k]
def rep(s,a,b,cnt=1):
    assert s.count(a)>=1,(a[:80])
    return s.replace(a,b) if cnt==0 else s.replace(a,b,cnt)
# --- team edits
team=rep(team,'<section class="sec rule" id="team">','<section class="sec" id="team">')
team=rep(team,'<span class="eye">Your team</span>','<span class="eye">The team</span>')
team=rep(team,'<h2><span class="g">Real people.</span> No&nbsp;handoffs.</h2>','<h2><span class="g">Operators from</span> <span class="nw">brands you know.</span></h2>')
team=rep(team,'Operators from Google, Microsoft, Allergan, Evolus, Revance, Spotify, Chase, Estée Lauder and Mozilla. Led from Irvine, just down the road from&nbsp;Acorn.','Search, digital and commercial leaders from Google, Microsoft, Allergan, Galderma, Evolus, Revance, Spotify, Chase, Estée Lauder and Mozilla. Led from Irvine, working from&nbsp;everywhere.')
team=rep(team,' He builds and iterates the Nest with&nbsp;Mike.','')
team=rep(team,'<p class="role2">Founder and CEO</p><p class="loc2">Irvine, CA</p>','<p class="role2">Co-founder and CEO, Local&nbsp;AI&nbsp;Registry</p><p class="loc2">Irvine, CA</p>')
# Aneesh mem2 -> remove from leadership, build founder card
m=re.search(r'<div class="mem2 rv"><div class="hd"><img class="av2" src="([^"]+)" alt="Aneesh Patel".*?<div class="lgs">(.*?)</div></div>',team,re.S)
aimg,alogos=m.group(1),m.group(2)
team=team.replace(m.group(0),'')
aneesh=f'''<div class="founder rv">
  <div><div class="top"><img src="{aimg}" alt="Aneesh Patel"><div><h3>Aneesh Patel, PharmD</h3><p class="role2">Co-founder and CEO, Lumis&nbsp;Cognition</p><p class="loc2">Santa Ana, CA</p></div></div>
  <p class="bio">One of the best-known commercial leaders in aesthetics. Has led both product development and commercialization: how a product gets built, and how it gets sold. Left 18+ years in the pharma corporate world to build&nbsp;Lumis.</p>
  <div class="facts"><span><b>18+</b>years in pharma and&nbsp;aesthetics</span><span><b>4</b>global companies where he built and launched&nbsp;brands</span></div></div>
  <div><span class="prev" style="margin-top:0">Built and launched brands at</span><div class="lgs big">{alogos}</div></div>
</div>
'''
fi=team.find('<div class="founder rv">')
team=team[:fi]+'<h3 class="tsub" style="margin-top:44px">Founders</h3>\n'+aneesh+team[fi:]
team=team.replace('Lagos&nbsp;&middot; India &middot;&nbsp;Singapore','Lagos&nbsp;&middot; India&nbsp;&middot;&nbsp;Singapore')
for a in ['Los Angeles','San Diego','Fort Worth','New York']:
    team=team.replace('&middot; '+a,'&middot; '+a.replace(' ','&nbsp;'))
# steve img
simg=re.search(r'<img src="([^"]+)" alt="Steve Lee">',team).group(1)
# --- brands edits
brands=rep(brands,'<h2><span class="g">Big brands.</span> Same team, same&nbsp;standards.</h2>','<h2><span class="g">Big brands.</span> <span class="nw">Same team.</span></h2>')
brands=rep(brands,'<section class="sec panel">','<section class="sec panel">\n<!-- brands -->')
# --- pieces from v1 template
v1=open(U+'template.html').read()
scale=re.search(r'<div class="ill rv">\s*<svg viewBox="60 66 440 250".*?</svg>\s*</div>',v1,re.S).group(0)
storm=re.search(r'<div class="ill rv">\s*<svg viewBox="0 0 620 300".*?</div>',v1,re.S).group(0)
emblem='<svg viewBox="14 10 76 76" aria-hidden="true"><path d="M14 86 L14 10 L39.3 35.3 L38 62 L64.7 60.7 L90 86 Z" fill="#1F4FE0"/><path d="M14 86 L14 66 L34 86 Z" fill="#FF5A3C"/></svg>'
emblemg='<g transform="translate(148.8 74) scale(.6)"><path d="M14 86 L14 10 L39.3 35.3 L38 62 L64.7 60.7 L90 86 Z" fill="#1F4FE0"/><path d="M14 86 L14 66 L34 86 Z" fill="#FF5A3C"/></g>'
lair=open(R+'lumis/assets/lair-lockup-color.svg').read()
lair=re.sub(r'<\?xml[^>]*>','',lair).strip()
lair=re.sub(r'<svg ',' <svg class="lairlk" ',lair,1).replace(' width="1867.45" height="232.87"','')
ck='<svg width="12" height="12" viewBox="0 0 12 12"><path d="M2.5 6.2l2.2 2.2 4.8-4.9" fill="none" stroke="#1F4FE0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
X='<svg width="9" height="9" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 2l6 6M8 2l-6 6" stroke="#C2361A" stroke-width="1.8" stroke-linecap="round"/></svg>'
OK='<svg width="10" height="10" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.2l2.2 2.2 4.8-4.9" fill="none" stroke="#1F4FE0" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>'
body=open(U+'body2.html').read()
body=body.replace('{{TEAM}}',team).replace('{{BRANDS}}',brands).replace('{{SCALE}}',scale).replace('{{STORMCHART}}',storm)
body=body.replace('{{EMBLEMG}}',emblemg).replace('{{EMBLEM}}',emblem).replace('{{LAIRLOCKUP}}',lair).replace('{{CK}}',ck)
body=body.replace('{{ANEESHIMG}}',f'<img src="{aimg}" alt="Aneesh Patel">').replace('{{STEVEIMG}}',f'<img src="{simg}" alt="Steve Lee">')
body=body.replace('<span class="x">XI</span>',f'<span class="x">{X}</span>').replace('<span class="ok">OKI</span>',f'<span class="ok">{OK}</span>')

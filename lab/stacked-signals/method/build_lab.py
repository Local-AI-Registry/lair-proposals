import json, math, pandas as pd, numpy as np, os
from svgkit import *
B=json.load(open('expB_out.json')); import re
P={}
for line in open('permB3_log.txt'):
    m=re.match(r'(\w+) ridge_all OOS R2 (-?[\d.]+) perm p ([\d.]+) null95 (-?[\d.]+)',line)
    if m: P[m.group(1)]=(float(m.group(2)),float(m.group(3)),float(m.group(4)))
A=json.load(open('expA_out.json'))
films=pd.read_csv('expC_films.csv')
from sklearn.linear_model import LinearRegression
m=LinearRegression().fit(np.log(films[['m1']].clip(lower=1000)),np.log(films.open)); fit=(m.intercept_,m.coef_[0])
names={'dune_lean':'Dune vs Doomsday lean','anime':'Anime','zepbound':'Zepbound (GLP-1)','pickleball':'Pickleball','botox':'Botox'}
order=['dune_lean','anime','zepbound','pickleball','botox']
def ck(t): return {int(k):v for k,v in B[t]['curve_ridge'].items()}
panels=''.join(f'<div class="panel">{curve_panel(names[t],ck(t),B[t]["best1"][0])}</div>' for t in order if t in B)
def prow(t):
    c=ck(t); best=max(c.values()); b1=B[t]['best1'][0]; en=B[t]['enet_all'][0]
    p=P.get(t); ptxt=f'{p[0]:.2f} vs {p[2]:.2f} <small>(p&lt;0.03)</small>' if p and p[1]==0 else (f'{p[0]:.2f} vs {p[2]:.2f} <small>(p={p[1]:.2f})</small>' if p else 'in progress')
    g=en-b1; verdict='Stack wins' if g>0.25 else ('Modest gain' if g>0.05 else 'One signal is enough')
    return f'<tr><td><b>{names[t]}</b></td><td>{b1:.2f}</td><td>{en:.2f}</td><td>{best:.2f} <small>at {max(c,key=c.get)} searches</small></td><td>{ptxt}</td><td><span class="chip {"yes" if verdict=="Stack wins" else "no"}">{verdict}</span></td></tr>'
rowsB=''.join(prow(t) for t in order if t in B)
def top(d,n=8): return sorted(d.items(),key=lambda x:-x[1])[:n]
dv=diverging(top(B['dune_lean']['drivers']),top(B['dune_lean']['barriers']),title='Searches that predict which states lean Dune',lneg='TOWARD DOOMSDAY',lpos='TOWARD DUNE')
zv=diverging(top(B['zepbound']['drivers']),top(B['zepbound']['barriers']),title='Searches that predict where Zepbound is searched most',lneg='LESS ZEPBOUND',lpos='MORE ZEPBOUND')
lean=json.load(open('dune_maps.json'))['lean']; lean={k:v for k,v in lean.items() if k!='Wyoming'}
ls=sorted(lean,key=lean.get)
tA={r['index']:r for r in A['table']}
lbl={'persistence':'Last quarter’s growth, repeated','ar':'Trend only (last quarter’s growth, fitted)','ar+fixed:sephora':'Trend + Sephora (picked up front: same shopper)',
 'ar+best1':'Trend + best search, picked by the data','ar+topk10':'Trend + top 10 searches, picked by the data, equal weight',
 'ar+ridge_all':'Trend + all 52 searches, shrunk (ridge)','ar+pca1':'Trend + one common factor from all 52','ar+rings':'Trend + one score per ring'}
rowsA=''.join(f'<tr{" class=hl" if k=="ar+fixed:sephora" else ""}><td>{lbl[k]}</td><td>{tA[k]["loo_mae_pts"]:.1f}</td><td>{int(tA[k]["within7"])} of 15</td><td>{tA[k]["expanding_mae_pts"]:.1f}</td></tr>' for k in lbl)
sc=scatter_films(films,fit,[('Avengers: Doomsday',3350000,270,425),('Dune: Part Three',872500,75,100)])
tpl=open('lab_template.html').read()
for k,v in dict(PANELS=panels,ROWSB=rowsB,DUNEDIV=dv,ZEPDIV=zv,ROWSA=rowsA,FILMS=sc,
    ANIME_B1=f"{B['anime']['best1'][0]:.2f}" if 'anime' in B else '…',ANIME_ST=f"{B['anime']['enet_all'][0]:.2f}" if 'anime' in B else '…',DUNESTATES=', '.join(reversed(ls[-6:])),DOOMSTATES=', '.join(ls[:6])).items(): tpl=tpl.replace('{{'+k+'}}',v)
os.makedirs('/home/user/lair-proposals/lab/stacked-signals',exist_ok=True)
open('/home/user/lair-proposals/lab/stacked-signals/index.html','w').write(tpl)
print('built', len(tpl))

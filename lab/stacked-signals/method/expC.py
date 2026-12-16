import json, numpy as np, pandas as pd, films
from sklearn.linear_model import LinearRegression
V=json.load(open('film_vol.json'))
def vol(kws,ym): return sum(V.get(k,{}).get(ym,0) for k in kws)
def mshift(date,n):
    p=pd.Period(date[:7],'M')-n; return str(p)
rows=[]
for t,d,o,k in films.FILMS: rows.append(dict(title=t,date=d,open=o,m1=vol(k,mshift(d,1)),m2=vol(k,mshift(d,2)),m3=vol(k,mshift(d,3)),kws=k))
for t,d,k in films.UPCOMING: rows.append(dict(title=t,date=d,open=np.nan,m1=vol(k,mshift(d,1)),m2=vol(k,mshift(d,2)),m3=vol(k,mshift(d,3)),kws=k))
F=pd.DataFrame(rows); F['lm1']=np.log(F.m1.clip(lower=1000)); F['mom']=np.log(F.m1.clip(lower=1000)/F.m2.clip(lower=1000)); F['lo']=np.log(F.open)
F['lm3']=np.log(F.m3.clip(lower=1000))
print(F[['title','open','m1','m2','m3']].to_string())
H=F[F.open.notna()].reset_index(drop=True)
from scipy.stats import pearsonr
print('corr log m1 vs log open', pearsonr(H.lm1,H.lo))
def loo(cols):
    p=[]
    for i in range(len(H)):
        tr=H.drop(i); m=LinearRegression().fit(tr[cols],tr.lo); p.append(m.predict(H.loc[[i],cols])[0])
    p=np.exp(p); e=np.abs(p/H.open-1); return np.median(e), (e<=0.25).sum(), p
base=np.exp(np.log(H.open).mean())
print('naive median-film median APE', np.median(np.abs(base/H.open-1)))
for cols in [['lm1'],['lm1','mom'],['lm1','lm3']]:
    med,w,p=loo(cols); print(cols,'LOO median abs % err',round(med*100,1),'within 25%:',w,'/',len(H))
for cols in [['lm1'],['lm1','mom']]:
    m=LinearRegression().fit(H[cols],H.lo); res=H.lo-m.predict(H[cols]); s=res.std(ddof=len(cols)+1)
    U=F[F.open.isna()]
    for _,r in U.iterrows():
        mu=m.predict(pd.DataFrame([r[cols]]))[0]
        print(cols,r.title,'point $%.0fM'%np.exp(mu),'80%% PI $%.0f-%.0fM'%(np.exp(mu-1.28*s),np.exp(mu+1.28*s)),'m1',r.m1)
    print('coef',m.coef_,m.intercept_)
H.assign(pred_loo=loo(['lm1'])[2]).to_csv('expC_films.csv',index=False)

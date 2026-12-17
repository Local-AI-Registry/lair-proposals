import json, numpy as np, pandas as pd, terms
from sklearn.linear_model import RidgeCV, ElasticNetCV, LinearRegression
from sklearn.decomposition import PCA
D=json.load(open('data_ab.json'))['A']
ring={k:r for r,ks in terms.RINGS_A.items() for k in ks}
# quarterly avg
def q(series):
    s=pd.Series({pd.Timestamp(d):v for d,v in series},dtype=float)
    return s.groupby(s.index.to_period('Q')).mean()
Q=pd.DataFrame({k:q(v) for k,v in D.items()})
yoy=(Q/Q.shift(4)-1).replace([np.inf,-np.inf],np.nan)
qs=pd.period_range('2023Q1','2026Q3',freq='Q')
y=pd.Series([23.0,32.8,47.6,39.7,42.2,35.6,22.1,29.4,15.5,3.7,12.9,14.4,6.7,21.2,13.1],index=qs)/100
rev=pd.Series([41.72,49.35,50.02,61.0,59.33,66.91,61.09,78.95,68.52,69.39,68.97,90.3,73.14,84.1,78.0],index=qs)
prev=pd.Series({p:(rev[p-4] if p-4 in rev.index else rev[p]/(1+y[p])) for p in pd.period_range('2023Q1','2026Q4',freq='Q') if p in rev.index or p-4 in rev.index})
ylag=pd.Series({p:y.get(p-1,np.nan) for p in qs}); ylag[qs[0]]=0.40  # Q4'22 growth unknown -> use 2022 avg approx
X=yoy.loc[qs]
X=X.loc[:,X.notna().all() & (X.std()>0)]
print('usable predictors',X.shape[1], 'dropped', sorted(set(D)-set(X.columns)))
# in-sample correlations
corr=X.corrwith(y).sort_values()
print(corr.round(2).to_string())
def zs(tr,te):
    m,s=tr.mean(),tr.std(ddof=0).replace(0,1); return (tr-m)/s,(te-m)/s
def predict(model,tr_idx,te_idx,Xa,ya,lag):
    Xtr,Xte=Xa.loc[tr_idx],Xa.loc[te_idx]; ytr=ya.loc[tr_idx]
    L=lambda idx: lag.loc[idx].values.reshape(-1,1)
    if model=='persistence': return lag.loc[te_idx].values
    if model=='ar':
        return LinearRegression().fit(L(tr_idx),ytr).predict(L(te_idx))
    if model.startswith('ar+fixed:'):
        k=model.split(':')[1]; A=np.c_[L(tr_idx),Xtr[[k]]]; B=np.c_[L(te_idx),Xte[[k]]]
        return LinearRegression().fit(A,ytr).predict(B)
    # residual of AR on train, select signals on train only
    c=Xtr.corrwith(ytr)
    if model=='ar+best1':
        k=c.abs().idxmax(); A=np.c_[L(tr_idx),Xtr[[k]]]; B=np.c_[L(te_idx),Xte[[k]]]
        return LinearRegression().fit(A,ytr).predict(B)
    if model.startswith('ar+topk'):
        kk=int(model[7:]); ks=c.abs().sort_values(ascending=False).index[:kk]
        ztr,zte=zs(Xtr[ks],Xte[ks]); sgn=np.sign(c[ks])
        A=np.c_[L(tr_idx),(ztr*sgn).mean(1)]; B=np.c_[L(te_idx),(zte*sgn).mean(1)]
        return LinearRegression().fit(A,ytr).predict(B)
    if model=='ar+ridge_all':
        ztr,zte=zs(Xtr,Xte); A=np.c_[L(tr_idx),ztr]; B=np.c_[L(te_idx),zte]
        return RidgeCV(alphas=np.logspace(-2,4,40)).fit(A,ytr).predict(B)
    if model=='ar+pca1':
        ztr,zte=zs(Xtr,Xte); p=PCA(1).fit(ztr); A=np.c_[L(tr_idx),p.transform(ztr)]; B=np.c_[L(te_idx),p.transform(zte)]
        return LinearRegression().fit(A,ytr).predict(B)
    if model=='ar+rings':
        fs_tr,fs_te=[],[]
        for r in terms.RINGS_A:
            ks=[k for k in Xtr.columns if ring[k]==r]; ks=c[ks].abs().sort_values(ascending=False).index[:3]
            ztr,zte=zs(Xtr[ks],Xte[ks]); sg=np.sign(c[ks]); fs_tr.append((ztr*sg).mean(1)); fs_te.append((zte*sg).mean(1))
        A=np.c_[L(tr_idx),np.c_[tuple(fs_tr)].T if False else np.column_stack(fs_tr)]; B=np.c_[L(te_idx),np.column_stack(fs_te)]
        return RidgeCV(alphas=np.logspace(-2,3,30)).fit(A,ytr).predict(B)
models=['persistence','ar','ar+fixed:sephora','ar+best1','ar+topk5','ar+topk10','ar+topk20','ar+ridge_all','ar+pca1','ar+rings']
def loo(model,ya):
    out=[]
    for t in qs:
        tr=[p for p in qs if p!=t]; out.append(predict(model,tr,[t],X,ya,ylag)[0])
    return pd.Series(out,index=qs)
def expanding(model,ya,start=8):
    out={}
    for i in range(start,len(qs)):
        tr=list(qs[:i]); out[qs[i]]=predict(model,tr,[qs[i]],X,ya,ylag)[0]
    return pd.Series(out)
res={}
for m in models:
    p=loo(m,y); e=(p-y)
    revhat=prev[qs]*(1+p); pe=(revhat/rev-1).abs()
    pexp=expanding(m,y); ee=(pexp-y[pexp.index]).abs().mean()
    res[m]=dict(loo_mae_pts=e.abs().mean()*100, within7=int((pe<=0.07).sum()), rev_mape=pe.mean()*100, expanding_mae_pts=ee*100, n_exp=len(pexp))
R=pd.DataFrame(res).T.round(2); print(R.to_string())
# permutation test for best stacked model
rng=np.random.default_rng(7)
def gain(ya,m):
    return (loo('ar',ya)-ya).abs().mean()-(loo(m,ya)-ya).abs().mean()
for m in ['ar+topk10','ar+best1','ar+fixed:sephora']:
    obs=gain(y,m); null=[]
    for i in range(200):
        yp=pd.Series(rng.permutation(y.values),index=qs); null.append(gain(yp,m))
    print(m,'gain vs AR (pts)',round(obs*100,2),'perm p=',round((np.array(null)>=obs).mean(),3))
json.dump({'table':R.reset_index().to_dict('records'),'corr':corr.round(3).to_dict()},open('expA_out.json','w'))

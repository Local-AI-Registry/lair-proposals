import json, warnings, numpy as np, pandas as pd; warnings.filterwarnings('ignore')
from sklearn.linear_model import RidgeCV, ElasticNetCV, LinearRegression
from scipy.stats import spearmanr
raw=json.load(open('data_ab.json'))
B=pd.DataFrame(raw['B']).drop(index=['District of Columbia','Wyoming'],errors='ignore')
print(B.shape, 'zero/NaN counts>3:', [c for c in B if (B[c].fillna(0)==0).sum()>3])
# dune lean
it=[i for i in raw['dune_vs_avengers'] if i['type']=='google_trends_map'][0]
lean={x['geo_name']:x['values'][0]/(x['values'][0]+x['values'][1]) for x in it['data'] if x['values'][0] is not None and x['values'][1] is not None and sum(x['values'])>0}
B['dune_lean']=pd.Series(json.load(open('dune_maps.json'))['lean']).drop('Wyoming',errors='ignore')
B=B.dropna(axis=1,thresh=44).fillna(B.median())
targets={'zepbound':'GLP-1 (Zepbound)','dune_lean':'Dune vs Doomsday share','botox':'Botox','pickleball':'Pickleball','anime':'Anime'}
def rank(df): return df.rank()  # rank-transform => robust, Spearman-style
def loso(target,model,k=None,Xall=None):
    y=rank(B[[target]])[target]; X=rank(Xall); preds={}
    for s in B.index:
        tr=B.index.drop(s); Xtr,Xte,ytr=X.loc[tr],X.loc[[s]],y.loc[tr]
        m,sd=Xtr.mean(),Xtr.std(); Ztr,Zte=(Xtr-m)/sd,(Xte-m)/sd
        c=Ztr.corrwith(ytr)
        if model=='best1': ks=[c.abs().idxmax()]; preds[s]=LinearRegression().fit(Ztr[ks],ytr).predict(Zte[ks])[0]
        elif model=='topk_eq':
            ks=c.abs().sort_values(ascending=False).index[:k]; sg=np.sign(c[ks])
            preds[s]=LinearRegression().fit((Ztr[ks]*sg).mean(1).to_frame(),ytr).predict((Zte[ks]*sg).mean(1).to_frame())[0]
        elif model=='topk_ridge':
            ks=c.abs().sort_values(ascending=False).index[:k]
            preds[s]=RidgeCV(alphas=np.logspace(-1,4,40)).fit(Ztr[ks],ytr).predict(Zte[ks])[0]
        elif model=='ridge_all': preds[s]=RidgeCV(alphas=np.logspace(-1,4,40)).fit(Ztr,ytr).predict(Zte)[0]
        elif model=='enet_all': preds[s]=ElasticNetCV(l1_ratio=[.2,.5,.8],cv=5,max_iter=20000,random_state=0).fit(Ztr,ytr).predict(Zte)[0]
    p=pd.Series(preds); r2=1-((p-y)**2).sum()/((y-y.mean())**2).sum()
    return r2, spearmanr(p,y)[0], p
out={}
for t in targets:
    Xall=B.drop(columns=[c for c in [t,'zepbound','wegovy','dune_lean'] if c in B]+(['imax','amc theatres','letterboxd'] if t=='dune_lean' else []))
    row={}
    row['best1']=loso(t,'best1',Xall=Xall)[:2]
    curve={}
    for k in [1,2,3,5,8,10,15,20,30,40,50,len(Xall.columns)]:
        curve[k]=loso(t,'topk_ridge',k,Xall)[0]
    row['curve_ridge']=curve
    row['top10_equal']=loso(t,'topk_eq',10,Xall)[:2]
    r2,rho,p=loso(t,'enet_all',Xall=Xall); row['enet_all']=(r2,rho)
    # full-fit drivers/barriers with bootstrap stability
    y=rank(B[[t]])[t]; Z=(rank(Xall)-rank(Xall).mean())/rank(Xall).std()
    rng=np.random.default_rng(1); sel=pd.DataFrame(0.0,index=Z.columns,columns=['pos','neg'])
    for b in range(100):
        idx=rng.choice(B.index,len(B.index),replace=True)
        m=ElasticNetCV(l1_ratio=[.5],cv=5,max_iter=20000,random_state=0).fit(Z.loc[idx],y.loc[idx])
        co=pd.Series(m.coef_,index=Z.columns); sel['pos']+=(co>0); sel['neg']+=(co<0)
    row['drivers']=sel.sort_values('pos',ascending=False).head(8)['pos'].to_dict()
    row['barriers']=sel.sort_values('neg',ascending=False).head(8)['neg'].to_dict()
    row['raw_corr']=Z.corrwith(y).sort_values().round(2).to_dict()
    row['pred']=p.round(1).to_dict(); row['actual_rank']=y.to_dict()
    out[t]=row
    print('\n==',t,'best1',np.round(row['best1'],2),'top10eq',np.round(row['top10_equal'],2),'enet',np.round(row['enet_all'],2))
    print(' curve',{k:round(v,2) for k,v in curve.items()})
    print(' drivers',row['drivers']); print(' barriers',row['barriers'])
json.dump(out,open('expB_out.json','w'),default=float)

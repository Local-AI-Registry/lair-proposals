import warnings; warnings.filterwarnings('ignore')
exec(open('expA.py').read().split("models=[")[0])
from sklearn.linear_model import RidgeCV
PRIOR=['sephora','ulta','sol de janeiro','drunk elephant','rhode skin','dior lip oil','skims','lip filler','med spa','botox','jeuveau','hydrafacial']
PRIOR=[k for k in PRIOR if k in X.columns]
def fitpred(tr,te,kind,ya=y):
    L=lambda idx: ylag.loc[idx].values.reshape(-1,1)
    if kind=='sephora': A,B=X.loc[tr,['sephora']],X.loc[te,['sephora']]
    elif kind=='prior':
        ztr,zte=zs(X.loc[tr,PRIOR],X.loc[te,PRIOR]); A,B=ztr.mean(1).to_frame(),zte.mean(1).to_frame()
    elif kind=='prior_ridge':
        ztr,zte=zs(X.loc[tr,PRIOR],X.loc[te,PRIOR]); 
        return RidgeCV(alphas=np.logspace(-2,4,40)).fit(np.c_[L(tr),ztr],ya.loc[tr]).predict(np.c_[L(te),zte])
    return LinearRegression().fit(np.c_[L(tr),A],ya.loc[tr]).predict(np.c_[L(te),B])
for kind in ['sephora','prior','prior_ridge']:
    p=pd.Series([fitpred([q for q in qs if q!=t],[t],kind)[0] for t in qs],index=qs)
    pe=(prev[qs]*(1+p)/rev-1).abs()
    ex={qs[i]:fitpred(list(qs[:i]),[qs[i]],kind)[0] for i in range(8,len(qs))}; ex=pd.Series(ex)
    print(kind,'LOO mae',round((p-y).abs().mean()*100,2),'within7',int((pe<=.07).sum()),'/15','mape',round(pe.mean()*100,2),'expanding mae',round((ex-y[ex.index]).abs().mean()*100,2))
# Q4'26 nowcast
q4=pd.Period('2026Q4'); Xq4=yoy.loc[[q4],X.columns]
print('Q4 search yoy sephora',round(Xq4['sephora'].iloc[0]*100,1),'prior comp members', (Xq4[PRIOR]*100).round(1).to_dict('records'))
X2=pd.concat([X,Xq4]); ylag[q4]=y[pd.Period('2026Q3')]; X=X2
for kind in ['sephora','prior','prior_ridge']:
    g=fitpred(list(qs),[q4],kind)[0]; print(kind,'Q4 growth',round(g*100,1),'rev $M',round(90.3*(1+g),1))

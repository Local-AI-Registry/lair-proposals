import warnings; warnings.filterwarnings('ignore')
src=open('expB.py').read().split("out={}")[0]; exec(src)
import numpy as np
rng=np.random.default_rng(3); res={}
for t in ['dune_lean','anime','zepbound','botox','pickleball']:
    Xall=B.drop(columns=[c for c in [t,'zepbound','wegovy','dune_lean'] if c in B]+(['imax','amc theatres','letterboxd'] if t=='dune_lean' else []))
    obs=loso(t,'ridge_all',Xall=Xall)[0]; null=[]
    orig=B[t].copy()
    for i in range(30):
        B[t]=rng.permutation(orig.values); null.append(loso(t,'ridge_all',Xall=Xall)[0])
    B[t]=orig
    res[t]=(obs,float(np.mean(np.array(null)>=obs)),float(np.percentile(null,95)))
    print(t,'ridge_all OOS R2',round(obs,2),'perm p',res[t][1],'null95',round(res[t][2],2),flush=True)
json.dump(res,open('permB3.json','w'))

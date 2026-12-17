import os, json, hashlib, time, base64, urllib.request
CACHE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'cache')
AUTH=base64.b64encode(f"{os.environ['DATAFORSEO_LOGIN']}:{os.environ['DATAFORSEO_PASSWORD']}".encode()).decode()
COST=[0.0]
def post(path, payload):
    key=hashlib.md5((path+json.dumps(payload,sort_keys=True)).encode()).hexdigest()
    f=os.path.join(CACHE,key+'.json')
    if os.path.exists(f): return json.load(open(f))
    for i in range(4):
        try:
            req=urllib.request.Request('https://api.dataforseo.com'+path,data=json.dumps(payload).encode(),
                headers={'Authorization':'Basic '+AUTH,'Content-Type':'application/json'})
            d=json.load(urllib.request.urlopen(req,timeout=120)); break
        except Exception as e:
            print('retry',e); time.sleep(3*(i+1))
    COST[0]+=d.get('cost',0)
    t=d['tasks'][0]
    if t['status_code']!=20000: print('ERR',t['status_code'],t['status_message'],payload); return d
    json.dump(d,open(f,'w')); return d

def explore(kw, date_from, date_to, maps=False, loc=2840):
    p=[{'keywords':[kw] if isinstance(kw,str) else kw,'location_code':loc,'date_from':date_from,'date_to':date_to,
        'item_types':['google_trends_graph','google_trends_map'] if maps else ['google_trends_graph']}]
    return post('/v3/keywords_data/google_trends/explore/live',p)

def series(kw,date_from,date_to):
    d=explore(kw,date_from,date_to)
    res=d['tasks'][0]['result'][0]['items']
    g=[i for i in res if i['type']=='google_trends_graph'][0]
    return [(x['date_from'],x['values'][0]) for x in g['data']]

def statemap(kw,date_from,date_to):
    d=explore(kw,date_from,date_to,maps=True)
    res=d['tasks'][0]['result'][0]['items']
    m=[i for i in res if i['type']=='google_trends_map'][0]
    return {x['geo_name']:x['values'][0] for x in m['data']}

EARLY="<script>(function(){try{var q=new URLSearchParams(location.search),t=q.get('t'),pv=q.get('pv')==='1'||(sessionStorage.getItem('ob_pv')==='1'&&(!t||t===sessionStorage.getItem('ob_pvt')));if(!t)t=pv?sessionStorage.getItem('ob_pvt'):localStorage.getItem('ob_t');if(!t||q.get('team')==='1')return;var b=document.body,s=JSON.parse(localStorage.getItem('ob_state')||'{}');b.classList.add('ob-tok');if(s.t===t){b.classList.add('ob-in',s.w2?'ob-w2':'ob-1099');if(s.signed)b.classList.add('ob-signed');}else{b.classList.add('ob-wait');setTimeout(function(){b.classList.remove('ob-wait');},2500);}}catch(e){}})();</script>\n"
import re,os
R=os.environ.get('LP_ROOT') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))+'/'; U=R+'salesops-src/src/'
main=open(R+'upside-salary/index.html').read()
head=main[:main.find('<style>')].replace('data-ob-page="hub"','data-ob-page="training"')
head=re.sub(r'<title>[^<]*</title>','<title>Sales Training 101 | Lumis Cognition and Local AI Registry</title>',head)
head=re.sub(r'<meta name="description" content="[^"]*">','<meta name="description" content="How to talk about Lumis Cognition and Local AI Registry, start to finish: how it works, what to say, and how to make the intro.">',head)
emblem='<svg viewBox="14 10 76 76" aria-hidden="true"><path d="M14 86 L14 10 L39.3 35.3 L38 62 L64.7 60.7 L90 86 Z" fill="#1F4FE0"/><path d="M14 86 L14 66 L34 86 Z" fill="#FF5A3C"/></svg>'
lair=open(R+'lumis/assets/lair-lockup-color.svg').read()
lair=re.sub(r'<\?xml[^>]*>','',lair).strip()
lair=re.sub(r'<svg ',' <svg class="lairlk" ',lair,count=1).replace(' width="1867.45" height="232.87"','')
aimg=re.search(r'<img src="([^"]+)" alt="Aneesh Patel">',main).group(1)
b=open(U+'pb_body.html').read().replace('{{EMBLEM}}',emblem).replace('{{LAIRLOCKUP}}',lair).replace('{{ANEESHIMG}}',f'<img src="{aimg}" alt="Aneesh Patel">')
assert '{{' not in b
css=open(U+'base.css').read()+open(U+'extra.css').read()+open(U+'pb.css').read()+open(U+'hub.css').read()
js='''(function(){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.15});document.querySelectorAll('.rv,.an').forEach(function(el){io.observe(el)});
document.querySelectorAll('.cp').forEach(function(b){b.addEventListener('click',function(){var t=document.getElementById(b.dataset.t).innerText.replace(/\\u00a0/g,' ');var l=b.textContent;function ok(){b.textContent='Copied';b.classList.add('ok');setTimeout(function(){b.textContent=l;b.classList.remove('ok')},1800)}if(navigator.clipboard){navigator.clipboard.writeText(t).then(ok,function(){})}else{var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();ok()}})})})();'''
track=main[main.find('<script>/* LAIR open tracking */'):main.find('</body>')].replace("'upside-salary'","'upside-salary-playbook'")
out=head+'<style>'+css+'</style>\n</head>\n<body>\n'+EARLY+b+'\n<script>'+js+'</script>\n<script src="../terms.js?v=1"></script>\n<script src="../ob.js?v=2"></script>\n'+track+'</body>\n</html>\n'
os.makedirs(R+'upside-salary/playbook',exist_ok=True)
open(R+'upside-salary/playbook/index.html','w').write(out); print(len(out))

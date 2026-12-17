(function(){
var q=function(s,r){return (r||document).querySelector(s)},qa=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
/* menu */var m=q('.xm');qa('[data-menu]').forEach(function(b){b.onclick=function(){m.classList.toggle('on')}});
/* rotating assistant, with its logo */var ris=qa('.rot .ri'),ri=0;
if(ris.length&&!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(function(){ris[ri].classList.remove('on');ri=(ri+1)%ris.length;ris[ri].classList.add('on')},2400);
/* hero form: type-ahead from the registry and Google Business Profiles; picking one carries it into the audit form */
var API=(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)||/\.?localairegistry\.com$/.test(location.hostname)?location.origin:'https://localairegistry.com')+'/api/business/';
qa('form.go').forEach(function(f){var inp=f.querySelector('input'),box=f.querySelector('.gores'),tm=0,sq=0,L=[];
 var go=function(x){var a=f.getAttribute('action'),p=new URLSearchParams();if(x){p.set('biz',x.name);p.set('place',x.id||'');p.set('src',x.source||'');p.set('addr',x.subtitle||'');p.set('city',[x.city,x.stateCode].filter(Boolean).join(', '))}else{var v=inp.value.trim();if(v)p.set('biz',v)}location.href=a+(p.toString()?'?'+p.toString():'')};
 var esc=function(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
 var close=function(){if(box){box.classList.remove('on');inp.setAttribute('aria-expanded','false')}};
 var run=function(v){var my=++sq;if(!box)return;if(v.length<2){close();return}box.classList.add('on');inp.setAttribute('aria-expanded','true');box.innerHTML='<div class="msg">Searching&hellip;</div>';
  fetch(API+'search/suggest?scope=register&q='+encodeURIComponent(v)).then(function(r){if(!r.ok)throw 0;return r.json()})
  .catch(function(){return fetch('https://script.google.com/macros/s/AKfycbyd4hOX-ser05Lm6ZKCbRbBRsnP0f3D7L2xGTod8KKwB4Uxhsbgg_rxvOlNZQ-9_Afa/exec?action=suggest&q='+encodeURIComponent(v)).then(function(r){return r.json()})})
  .then(function(d){if(my!==sq)return;L=((d&&d.suggestions)||[]).slice(0,6);if(!L.length){box.innerHTML='<div class="msg">No match yet. Press the button to add it by hand.</div>';return}
   box.innerHTML=L.map(function(x,k){return '<button type="button" role="option" data-k="'+k+'"><span class="t"><b>'+esc(x.name)+'</b><span>'+esc(x.subtitle||[x.city,x.stateCode].filter(Boolean).join(', '))+'</span></span><em>'+(x.source==='db'?'In the registry':'Google')+'</em></button>'}).join('');
   [].slice.call(box.querySelectorAll('button')).forEach(function(b){b.onclick=function(){go(L[+b.getAttribute('data-k')])}})})
  .catch(function(){if(my===sq)close()})};
 inp.addEventListener('input',function(){clearTimeout(tm);var v=inp.value.trim();tm=setTimeout(function(){run(v)},280)});
 inp.addEventListener('keydown',function(e){if(e.key==='Escape')close();if(e.key==='ArrowDown'&&box){var b=box.querySelector('button');if(b){e.preventDefault();b.focus()}}});
 document.addEventListener('click',function(e){if(!f.contains(e.target))close()});
 f.onsubmit=function(e){e.preventDefault();go(null)}});
/* reveal */var io='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}})},{rootMargin:'0px 0px -10% 0px'}):null;
qa('.x .rv,.x .chart').forEach(function(e){io?io.observe(e):e.classList.add('on')});
/* 90 days */var tb=qa('.dl button'),pn=qa('.dp'),di=0,auto=true;function go(i){di=i;tb.forEach(function(b,k){b.setAttribute('aria-selected',k===i)});pn.forEach(function(p,k){p.classList.toggle('on',k===i)})}
tb.forEach(function(b,k){b.onclick=function(){auto=false;go(k)}});setInterval(function(){var d=q('.days');if(!auto||!d)return;var rr=d.getBoundingClientRect();if(rr.top<innerHeight&&rr.bottom>0)go((di+1)%tb.length)},5200);
/* blueprint pills */var bt=q('.bpt');qa('.pills button').forEach(function(b){b.onclick=function(){qa('.pills button').forEach(function(x){x.setAttribute('aria-pressed','false')});b.setAttribute('aria-pressed','true');bt.querySelector('h3').textContent=b.dataset.t;bt.querySelector('p').textContent=b.dataset.p;bt.querySelector('a').href=b.dataset.h}});
/* carousel */var car=q('.car');qa('.nav2 button').forEach(function(b){b.onclick=function(){car.scrollBy({left:(b.dataset.dir|0)*car.clientWidth*.8,behavior:'smooth'})}});
})();
(function(){
if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
document.documentElement.classList.add('fxr');
var qa=function(s){return [].slice.call(document.querySelectorAll(s))};
function split(el){var i=0;(function walk(n){[].slice.call(n.childNodes).forEach(function(c){
 if(c.nodeType===3){var f=document.createDocumentFragment();c.nodeValue.split(/( )/).forEach(function(w){if(w===' '||w===''){if(w)f.appendChild(document.createTextNode(' '));return}
  var sw=document.createElement('span');sw.className='sw';w.split('').forEach(function(ch){var sc=document.createElement('span');sc.className='sc';sc.textContent=ch;sc.style.setProperty('--i',i++);sw.appendChild(sc)});f.appendChild(sw)});c.parentNode.replaceChild(f,c)}
 else if(c.nodeType===1){if(c.classList.contains('rot')){c.style.setProperty('--i',i);i+=6}else if(c.tagName!=='BR')walk(c)}})})(el);el.classList.add('fx')}
qa('.x h1,.x h2,.x .bigq').forEach(function(h){if(!h.closest('.xm,.fcard'))split(h)});
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});
qa('.x .stagger').forEach(function(g){[].slice.call(g.children).forEach(function(c,k){c.classList.add('rvb');c.style.setProperty('--d',(k*0.12)+'s')})});
qa('.x .fx,.x .eb,.x .rvb,.x .sky.wp').forEach(function(e){io.observe(e)});
})();
addEventListener("load",function(){document.querySelectorAll("main div,main figure,main table,main section,main pre").forEach(function(e){if(e.scrollWidth>e.clientWidth+2&&/(auto|scroll)/.test(getComputedStyle(e).overflowX)&&!e.querySelector("a,button,input,select,textarea,[tabindex]")&&!e.hasAttribute("tabindex")){e.tabIndex=0;if(!e.getAttribute("role"))e.setAttribute("role","group");if(!e.getAttribute("aria-label"))e.setAttribute("aria-label","Scrollable content")}})});
(()=>{const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;/* ---------- signal charts ---------- */
(()=>{
  const G={"boba":[["CA",100,71],["NM",78,58],["HI",71,49],["NV",70,63],["WA",54,53],["AZ",54,77],["TX",49,60],["OR",48,52],["AK",47,42],["CO",46,59],["UT",45,57],["IL",40,51],["MN",39,39],["FL",39,65],["NC",39,45],["KS",37,48],["ID",37,52],["GA",37,43],["VA",36,41],["OK",36,57],["WI",33,39],["MA",33,45],["MD",33,37],["IN",33,36],["NJ",32,46],["MI",32,44],["MO",32,41],["AR",31,56],["NY",31,51],["RI",31,51],["SD",30,42],["TN",30,53],["NE",30,45],["DE",30,42],["DC",30,44],["MT",29,51],["IA",29,43],["OH",29,44],["SC",29,44],["CT",28,44],["PA",28,44],["ND",28,54],["KY",28,55],["AL",28,45],["LA",28,53],["ME",26,40],["NH",25,46],["WV",24,56],["VT",24,33],["MS",21,51]],"seph":[["DC",100,83],["NJ",87,83],["NY",86,83],["CA",77,86],["HI",74,59],["FL",68,88],["NV",68,69],["MA",66,77],["CT",65,68],["RI",64,62],["IL",64,67],["TX",61,65],["AZ",60,78],["MD",60,64],["GA",58,60],["WA",55,69],["DE",55,55],["VA",54,66],["PA",53,64],["NE",50,56],["UT",50,74],["CO",50,82],["TN",48,73],["OR",48,67],["OH",47,56],["IN",47,48],["NC",47,61],["MI",46,60],["MN",45,56],["LA",45,70],["KS",44,62],["WI",43,51],["NH",43,55],["OK",42,59],["MO",42,60],["KY",42,66],["SC",41,68],["AL",40,60],["IA",39,51],["MS",39,55],["NM",38,59],["ID",36,70],["ND",36,58],["ME",35,51],["AR",34,57],["AK",33,54],["WV",32,52],["VT",32,56],["SD",31,55],["MT",27,64]],"fd":{"m":["2021-12","2022-01","2022-02","2022-03","2022-04","2022-05","2022-06","2022-07","2022-08","2022-09","2022-10","2022-11","2022-12","2023-01","2023-02","2023-03","2023-04","2023-05","2023-06","2023-07","2023-08","2023-09","2023-10","2023-11","2023-12","2024-01","2024-02","2024-03","2024-04","2024-05","2024-06","2024-07","2024-08","2024-09","2024-10","2024-11","2024-12","2025-01","2025-02","2025-03","2025-04","2025-05","2025-06","2025-07","2025-08","2025-09","2025-10","2025-11","2025-12","2026-01","2026-02","2026-03","2026-04","2026-05","2026-06","2026-07","2026-08","2026-09","2026-10","2026-11"],"a":[34.8,40.1,42.7,45.3,43.0,38.7,37.2,39.0,47.0,39.3,39.2,35.2,35.5,40.8,42.4,41.3,40.1,36.4,38.1,39.4,37.5,38.7,40.6,39.8,37.8,46.1,46.7,43.8,43.6,39.3,37.8,37.5,38.4,39.7,41.3,43.0,44.9,49.9,67.6,48.4,53.6,69.3,70.8,88.0,73.6,60.2,70.8,86.2,76.8,89.4,88.5,98.3,100.0,93.1,91.4,79.1,72.4,65.3,70.2,61.7],"b":[55.8,56.2,59.5,57.1,60.2,57.9,55.7,59.5,57.4,57.8,64.2,54.0,52.6,56.7,57.8,58.1,60.9,58.8,59.5,64.2,64.7,68.2,59.8,56.7,57.6,60.2,60.9,62.3,61.2,63.0,63.4,81.7,66.4,64.8,59.2,58.5,61.7,74.4,73.0,68.4,75.1,67.8,74.5,86.9,86.9,70.6,71.6,68.9,72.3,75.8,77.5,75.6,76.5,77.0,100.0,82.7,75.3,67.8,64.0,63.9]}};
  const NSx='http://www.w3.org/2000/svg';
  const mk=(t,a,p)=>{const e=document.createElementNS(NSx,t);for(const k in a)e.setAttribute(k,a[k]);p&&p.appendChild(e);return e};
  const tx=(p,x,y,t,o={})=>{const e=mk('text',Object.assign({x,y,fill:'#8C94A3','font-family':'Hanken Grotesk','font-size':9.5,'letter-spacing':'.6'},o),p);e.textContent=t;return e};
  const X0=34,X1=346,Y0=228,Y1=12;
  function scatter(id,pts,xl,yl,hot){
    const s=document.getElementById(id);const xs=pts.map(p=>p[1]),ys=pts.map(p=>p[2]);
    const xmin=Math.min(...xs)-2,xmax=Math.max(...xs)+2,ymin=Math.min(...ys)-2,ymax=Math.max(...ys)+2;
    const sx=v=>X0+(v-xmin)/(xmax-xmin)*(X1-X0),sy=v=>Y0-(v-ymin)/(ymax-ymin)*(Y0-Y1);
    mk('line',{x1:X0,x2:X1,y1:Y0,y2:Y0,stroke:'rgba(11,26,46,.15)'},s);mk('line',{x1:X0,x2:X0,y1:Y0,y2:Y1,stroke:'rgba(11,26,46,.15)'},s);
    tx(s,X1,Y0+20,xl+' \u2192',{'text-anchor':'end'});tx(s,X0-8,Y1+4,yl+' \u2191',{transform:`rotate(-90 ${X0-14} ${Y1+4})`,'text-anchor':'end',x:X0-14});
    const n=xs.length,mx=xs.reduce((a,b)=>a+b)/n,my=ys.reduce((a,b)=>a+b)/n;let sxy=0,sxx=0;for(let i=0;i<n;i++){sxy+=(xs[i]-mx)*(ys[i]-my);sxx+=(xs[i]-mx)**2}
    const b=sxy/sxx,a=my-b*mx;const l=mk('line',{x1:sx(xmin),y1:sy(a+b*xmin),x2:sx(xmax),y2:sy(a+b*xmax),stroke:'#FF5A3C','stroke-width':1.5,'stroke-dasharray':'4 4',class:'pop'},s);l.style.transitionDelay='1.2s';
    pts.forEach((p,i)=>{const h=hot.includes(p[0]);const c=mk('circle',{cx:sx(p[1]),cy:sy(p[2]),r:h?5:3.6,fill:h?'#1F4FE0':'rgba(31,79,224,.45)',class:'pop'},s);c.style.transitionDelay=(.1+i*.015)+'s';
      if(h){const t=tx(s,sx(p[1])+(p[1]>xmax-8?-8:8),sy(p[2])+3,p[0],{fill:'#0B1A2E','text-anchor':p[1]>xmax-8?'end':'start',class:'pop'});t.style.transitionDelay='1s'}});
  }
  scatter('chA',G.boba,'BOBA','LIP FILLER',['CA','NV','AZ','NM','HI']);
  scatter('chC',G.seph,'SEPHORA','BOTOX',['NJ','FL','CA','DC']);
  (()=>{const s=document.getElementById('chB'),A=G.fd.a,B=G.fd.b,n=A.length;
    const sx=i=>X0+i/(n-1)*(X1-X0-40),sy=v=>Y0-v/100*(Y0-Y1);
    mk('line',{x1:X0,x2:X1,y1:Y0,y2:Y0,stroke:'rgba(11,26,46,.15)'},s);
    [['2022',1],['2023',13],['2024',25],['2025',37],['2026',49]].forEach(([y,i])=>tx(s,sx(i),Y0+18,y,{'text-anchor':'middle'}));
    const path=v=>v.map((y,i)=>(i?'L':'M')+sx(i).toFixed(1)+' '+sy(y).toFixed(1)).join(' ');
    [[A,'#1F4FE0','FACELIFT'],[B,'#FF5A3C','DIVORCE']].forEach(([v,c,l],k)=>{const p=mk('path',{d:path(v),fill:'none',stroke:c,'stroke-width':2,'stroke-linejoin':'round',class:'draw'},s);p.style.setProperty('--len',900);p.style.transitionDelay=(k*.3)+'s';
      const t=tx(s,sx(n-1)+6,sy(v[n-1])+(k?12:-4),l,{fill:c,class:'pop'});t.style.transitionDelay='1.6s'});
  })();
})();


const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.2});document.querySelectorAll('.sgc').forEach(e=>io.observe(e));})();;
(function(){var RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
function go(img){if(img.dataset.df)return;img.dataset.df=1;var w0=document.createElement('span');w0.className='dfw';img.parentNode.insertBefore(w0,img);w0.appendChild(img);var c=document.createElement('canvas');c.className='dfc';c.setAttribute('aria-hidden','true');w0.appendChild(c);var x=c.getContext('2d'),D=[],W=0,H=0,S=6,mx=-1e4,my=-1e4,act=false,run=false,dpr=Math.min(2,devicePixelRatio||1),TS=null;
function build(){var r=img.getBoundingClientRect();W=Math.round(r.width);H=Math.round(r.height);if(!W||!H)return;c.width=W*dpr;c.height=H*dpr;c.style.width=W+'px';c.style.height=H+'px';var cols,rows;if(TS){cols=TS.naturalWidth;rows=TS.naturalHeight;S=W/cols}else{S=Math.max(4,Math.round(W/74));cols=Math.ceil(W/S);rows=Math.ceil(H/S)}var o=document.createElement('canvas');o.width=cols;o.height=rows;var ox=o.getContext('2d');var I=TS||img,cw=I.naturalWidth,ch=I.naturalHeight,src=document.createElement('canvas');src.width=cw;src.height=ch;src.getContext('2d').drawImage(I,0,0);while(cw/2>cols*2){var nw=Math.round(cw/2),nh=Math.round(ch/2),t2=document.createElement('canvas');t2.width=nw;t2.height=nh;var tx=t2.getContext('2d');tx.imageSmoothingEnabled=true;tx.imageSmoothingQuality='high';tx.drawImage(src,0,0,nw,nh);src=t2;cw=nw;ch=nh}ox.imageSmoothingEnabled=true;ox.imageSmoothingQuality='high';ox.drawImage(src,0,0,cols,rows);var d=ox.getImageData(0,0,cols,rows).data,v=[],i;for(i=0;i<cols*rows;i++){var p=i*4,a=d[p+3]/255;v.push(a*(1-(d[p]*.3+d[p+1]*.59+d[p+2]*.11)/255))}if(TS){D=[];for(i=0;i<v.length;i++){if(v[i]<.03)continue;D.push({x:(i%cols)*S+S/2,y:Math.floor(i/cols)*S+S/2,r:S*Math.sqrt(v[i]/Math.PI),dx:0,dy:0,vx:0,vy:0})}draw();return}var L=[],K=3,yy,xx;for(yy=0;yy<rows;yy++)for(xx=0;xx<cols;xx++){var sm=0,n=0;for(var j=-K;j<=K;j++)for(var k=-K;k<=K;k++){var Y2=yy+j,X2=xx+k;if(Y2<0||X2<0||Y2>=rows||X2>=cols)continue;sm+=v[Y2*cols+X2];n++}L.push(sm/n)}for(i=0;i<v.length;i++){if(v[i]>.035)v[i]=Math.max(.036,Math.min(1,v[i]+.8*(v[i]-L[i])))}var f=v.filter(function(q){return q>.035}).sort(function(a,b){return a-b}),lo=.035,hi=f.length?f[Math.floor(f.length*.97)]:1;D=[];for(var y=0;y<rows;y++)for(var X=0;X<cols;X++){var q=v[y*cols+X];if(q<=lo)continue;var t=Math.min(1,(q-lo)/Math.max(.05,hi-lo));t=Math.pow(t,.65);D.push({x:X*S+S/2,y:y*S+S/2,r:S*(.07+.45*t),dx:0,dy:0,vx:0,vy:0})}draw()}
function draw(){x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);x.fillStyle='#0B1A2E';x.beginPath();for(var i=0;i<D.length;i++){var p=D[i];x.moveTo(p.x+p.dx+p.r,p.y+p.dy);x.arc(p.x+p.dx,p.y+p.dy,p.r,0,6.2832)}x.fill()}
function step(){var R=Math.max(60,W*.22),moving=false;for(var i=0;i<D.length;i++){var p=D[i],ex=p.x+p.dx-mx,ey=p.y+p.dy-my,dd=Math.sqrt(ex*ex+ey*ey);if(act&&dd<R&&dd>.01){var f=Math.pow(1-dd/R,2)*3.2;p.vx+=ex/dd*f;p.vy+=ey/dd*f}p.vx+=-p.dx*.06;p.vy+=-p.dy*.06;p.vx*=.82;p.vy*=.82;p.dx+=p.vx;p.dy+=p.vy;if(Math.abs(p.dx)>.1||Math.abs(p.dy)>.1||Math.abs(p.vx)>.05)moving=true}draw();if(moving||act)requestAnimationFrame(step);else run=false}
function kick(){if(!run&&!RM){run=true;requestAnimationFrame(step)}}
function pos(e){var r=c.getBoundingClientRect(),t=e.touches?e.touches[0]:e;mx=t.clientX-r.left;my=t.clientY-r.top}
c.addEventListener('pointermove',function(e){pos(e);act=true;kick()});c.addEventListener('pointerleave',function(){act=false;mx=my=-1e4;kick()});c.addEventListener('touchmove',function(e){pos(e);act=true;kick()},{passive:true});c.addEventListener('touchend',function(){act=false;kick()});
var to;addEventListener('resize',function(){clearTimeout(to);to=setTimeout(build,150)});var T=new Image();T.onload=function(){TS=T;build();w0.classList.add('on')};T.onerror=function(){build();w0.classList.add('on')};T.src=(img.currentSrc||img.src).replace(/\.(\w+)(\?.*)?$/,'-tone.png')}
function start(){if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;document.querySelectorAll('.lteam figure img').forEach(function(img){if(img.complete&&img.naturalWidth)go(img);else img.addEventListener('load',function(){go(img)},{once:true})})}
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io.disconnect();document.querySelectorAll('.lteam figure img').forEach(function(i){i.loading='eager'});start()}})},{rootMargin:'400px'});var t=document.querySelector('.lteam');t?io.observe(t):0}else start()})();
;
(()=>{if(0)document.querySelectorAll('.lede').forEach(l=>{if(l.scrollHeight>420){l.classList.add('clip');const b=document.createElement('button');b.className='ledemore';b.type='button';b.textContent='Read more';b.onclick=()=>{l.classList.remove('clip');b.remove()};l.after(b)}});const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.25});document.querySelectorAll('.ilw,.pflow').forEach(e=>io.observe(e));
const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;const vo=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting){if(!v.src){v.src=v.dataset.src}if(!rm)v.play().catch(()=>{})}else v.pause()}),{threshold:.2});document.querySelectorAll('.vband video').forEach(v=>vo.observe(v));})();;
(()=>{const s=document.querySelector('.stk');if(!s)return;const f=()=>{const y=scrollY,h=document.documentElement.scrollHeight-innerHeight;s.classList.toggle('on',y>600&&y<h-700)};addEventListener('scroll',f,{passive:true});f()})();;
document.querySelectorAll('.cpy').forEach(b=>b.addEventListener('click',()=>{(navigator.clipboard?navigator.clipboard.writeText(b.dataset.t):Promise.reject()).then(()=>{b.textContent='Copied';setTimeout(()=>b.textContent='Copy the stat',2000)}).catch(()=>{})}))
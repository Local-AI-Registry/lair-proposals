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
(function(){var RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
function go(img){if(img.dataset.df)return;img.dataset.df=1;var w0=document.createElement('span');w0.className='dfw';img.parentNode.insertBefore(w0,img);w0.appendChild(img);var c=document.createElement('canvas');c.className='dfc';c.setAttribute('aria-hidden','true');w0.appendChild(c);var x=c.getContext('2d'),D=[],W=0,H=0,S=6,mx=-1e4,my=-1e4,act=false,run=false,dpr=Math.min(2,devicePixelRatio||1);
function build(){var r=img.getBoundingClientRect();W=Math.round(r.width);H=Math.round(r.height);if(!W||!H)return;c.width=W*dpr;c.height=H*dpr;c.style.width=W+'px';c.style.height=H+'px';S=Math.max(4,Math.round(W/84));var cols=Math.ceil(W/S),rows=Math.ceil(H/S),o=document.createElement('canvas');o.width=cols;o.height=rows;var ox=o.getContext('2d');var cw=img.naturalWidth,ch=img.naturalHeight,src=document.createElement('canvas');src.width=cw;src.height=ch;src.getContext('2d').drawImage(img,0,0);while(cw/2>cols*2){var nw=Math.round(cw/2),nh=Math.round(ch/2),t2=document.createElement('canvas');t2.width=nw;t2.height=nh;var tx=t2.getContext('2d');tx.imageSmoothingEnabled=true;tx.imageSmoothingQuality='high';tx.drawImage(src,0,0,nw,nh);src=t2;cw=nw;ch=nh}ox.imageSmoothingEnabled=true;ox.imageSmoothingQuality='high';ox.drawImage(src,0,0,cols,rows);var d=ox.getImageData(0,0,cols,rows).data,v=[],i;for(i=0;i<cols*rows;i++){var p=i*4,a=d[p+3]/255;v.push(a*(1-(d[p]*.3+d[p+1]*.59+d[p+2]*.11)/255))}var L=[],K=3,yy,xx;for(yy=0;yy<rows;yy++)for(xx=0;xx<cols;xx++){var sm=0,n=0;for(var j=-K;j<=K;j++)for(var k=-K;k<=K;k++){var Y2=yy+j,X2=xx+k;if(Y2<0||X2<0||Y2>=rows||X2>=cols)continue;sm+=v[Y2*cols+X2];n++}L.push(sm/n)}for(i=0;i<v.length;i++){if(v[i]>.035)v[i]=Math.max(.036,Math.min(1,v[i]+.7*(v[i]-L[i])))}var f=v.filter(function(q){return q>.035}).sort(function(a,b){return a-b}),lo=.035,hi=f.length?f[Math.floor(f.length*.97)]:1;D=[];for(var y=0;y<rows;y++)for(var X=0;X<cols;X++){var q=v[y*cols+X];if(q<=lo)continue;var t=Math.min(1,(q-lo)/Math.max(.05,hi-lo));t=Math.pow(t,.6);D.push({x:X*S+S/2,y:y*S+S/2,r:S*(.1+.36*t),dx:0,dy:0,vx:0,vy:0})}draw()}
function draw(){x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);x.fillStyle='#0B1A2E';x.beginPath();for(var i=0;i<D.length;i++){var p=D[i];x.moveTo(p.x+p.dx+p.r,p.y+p.dy);x.arc(p.x+p.dx,p.y+p.dy,p.r,0,6.2832)}x.fill()}
function step(){var R=Math.max(60,W*.22),moving=false;for(var i=0;i<D.length;i++){var p=D[i],ex=p.x+p.dx-mx,ey=p.y+p.dy-my,dd=Math.sqrt(ex*ex+ey*ey);if(act&&dd<R&&dd>.01){var f=Math.pow(1-dd/R,2)*3.2;p.vx+=ex/dd*f;p.vy+=ey/dd*f}p.vx+=-p.dx*.06;p.vy+=-p.dy*.06;p.vx*=.82;p.vy*=.82;p.dx+=p.vx;p.dy+=p.vy;if(Math.abs(p.dx)>.1||Math.abs(p.dy)>.1||Math.abs(p.vx)>.05)moving=true}draw();if(moving||act)requestAnimationFrame(step);else run=false}
function kick(){if(!run&&!RM){run=true;requestAnimationFrame(step)}}
function pos(e){var r=c.getBoundingClientRect(),t=e.touches?e.touches[0]:e;mx=t.clientX-r.left;my=t.clientY-r.top}
c.addEventListener('pointermove',function(e){pos(e);act=true;kick()});c.addEventListener('pointerleave',function(){act=false;mx=my=-1e4;kick()});c.addEventListener('touchmove',function(e){pos(e);act=true;kick()},{passive:true});c.addEventListener('touchend',function(){act=false;kick()});
var to;addEventListener('resize',function(){clearTimeout(to);to=setTimeout(build,150)});build();w0.classList.add('on')}
function start(){return;document.querySelectorAll('.lteam figure img').forEach(function(img){if(img.complete&&img.naturalWidth)go(img);else img.addEventListener('load',function(){go(img)},{once:true})})}
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io.disconnect();document.querySelectorAll('.lteam figure img').forEach(function(i){i.loading='eager'});start()}})},{rootMargin:'400px'});var t=document.querySelector('.lteam');t?io.observe(t):0}else start()})();
;
(()=>{if(0)document.querySelectorAll('.lede').forEach(l=>{if(l.scrollHeight>420){l.classList.add('clip');const b=document.createElement('button');b.className='ledemore';b.type='button';b.textContent='Read more';b.onclick=()=>{l.classList.remove('clip');b.remove()};l.after(b)}});const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.25});document.querySelectorAll('.ilw,.pflow').forEach(e=>io.observe(e));
const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;const vo=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting){if(!v.src){v.src=v.dataset.src}if(!rm)v.play().catch(()=>{})}else v.pause()}),{threshold:.2});document.querySelectorAll('.vband video').forEach(v=>vo.observe(v));})();;
(()=>{const s=document.querySelector('.stk');if(!s)return;const f=()=>{const y=scrollY,h=document.documentElement.scrollHeight-innerHeight;s.classList.toggle('on',y>600&&y<h-700)};addEventListener('scroll',f,{passive:true});f()})();;
document.querySelectorAll('.cpy').forEach(b=>b.addEventListener('click',()=>{(navigator.clipboard?navigator.clipboard.writeText(b.dataset.t):Promise.reject()).then(()=>{b.textContent='Copied';setTimeout(()=>b.textContent='Copy the stat',2000)}).catch(()=>{})}))
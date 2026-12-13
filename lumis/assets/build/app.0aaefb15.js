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
(()=>{if(innerWidth<761)document.querySelectorAll('.lede').forEach(l=>{if(l.scrollHeight>420){l.classList.add('clip');const b=document.createElement('button');b.className='ledemore';b.type='button';b.textContent='Read more';b.onclick=()=>{l.classList.remove('clip');b.remove()};l.after(b)}});const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.25});document.querySelectorAll('.ilw,.pflow').forEach(e=>io.observe(e));
const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;const vo=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting){if(!v.src){v.src=v.dataset.src}if(!rm)v.play().catch(()=>{})}else v.pause()}),{threshold:.2});document.querySelectorAll('.vband video').forEach(v=>vo.observe(v));})();;
(()=>{const s=document.querySelector('.stk');if(!s)return;const f=()=>{const y=scrollY,h=document.documentElement.scrollHeight-innerHeight;s.classList.toggle('on',y>600&&y<h-700)};addEventListener('scroll',f,{passive:true});f()})();;
document.querySelectorAll('.cpy').forEach(b=>b.addEventListener('click',()=>{(navigator.clipboard?navigator.clipboard.writeText(b.dataset.t):Promise.reject()).then(()=>{b.textContent='Copied';setTimeout(()=>b.textContent='Copy the stat',2000)}).catch(()=>{})}))
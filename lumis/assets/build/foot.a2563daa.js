(function(){
var row=document.querySelector('footer .flg > span');if(!row||document.querySelector('.rk'))return;
var home=(document.querySelector('footer .brand')||{}).getAttribute?document.querySelector('footer .brand').getAttribute('href'):'/';
var w=document.createElement('span');w.className='rkw';
w.innerHTML='<button class="rk" type="button" aria-label="Launch"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg></button>';
row.appendChild(w);
var b=w.firstChild,n=0,rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function puff(k){if(rm)return;for(var i=0;i<k;i++){var p=document.createElement('i');p.className='rkp';p.style.setProperty('--dx',(Math.random()*16-8)+'px');p.style.animationDelay=(i*60)+'ms';w.appendChild(p);setTimeout(function(e){e.remove()},900+i*60,p)}}
b.addEventListener('click',function(){
n++;
if(n===1){b.className='rk s1';b.setAttribute('aria-label','Keep going');puff(3)}
else if(n===2){b.className='rk s2';b.setAttribute('aria-label','One more');puff(5)}
else if(n===3){b.className='rk s2 go';puff(8);
var c=document.createElement('div');c.className='rkc';c.setAttribute('role','dialog');c.setAttribute('aria-label','We are hiring');
c.innerHTML='<button class="x2" type="button" aria-label="Close">&times;</button><b>Well, hi. Want to join us?</b><p>We&#8217;re always hiring. Brave enough to read our culture book?</p><a href="'+home+'culture/">Read the culture book <span aria-hidden="true">&rarr;</span></a>';
w.appendChild(c);requestAnimationFrame(function(){requestAnimationFrame(function(){c.classList.add('on')})});
c.querySelector('a').focus({preventScroll:true});
c.querySelector('.x2').onclick=function(){c.remove();n=0;b.className='rk';b.setAttribute('aria-label','Launch')};
if(window.gtag)gtag('event','rocket_easter_egg')}
});
})();

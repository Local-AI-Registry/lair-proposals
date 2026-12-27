{
/* candidates */
const stat=w=>{const m=w.match(/^(Up to)\s+(.*)/);return m?`<b><small>${m[1]}</small>${m[2]}</b>`:`<b>${w}</b>`};
let pick='layla',by='new';
const sold=p=>SOLD[p.id];
$('#filters').innerHTML='<span>Sort by</span><button type="button" data-by="new" aria-pressed="true">New</button><button type="button" data-by="price" aria-pressed="false">Price</button>';
/* next Friday, or today if it is Friday */
const fri=()=>{const d=new Date;d.setDate(d.getDate()+(12-d.getDay())%7);return d.toLocaleDateString('en-US',{month:'short',day:'numeric'})};
const list=()=>{const P=[...PEOPLE];if(by!=='new')P.sort((a,b)=>(PAY[a.id]-PAY[b.id])*(by==='low'?1:-1));
$('#list').innerHTML=P.map(p=>`<li><button class="card${sold(p)?' sold':''}" type="button" data-id="${p.id}" aria-label="${sold(p)?'Hired. ':''}Open the resume for ${p.n}, ${p.job}, $${PAY[p.id]} an hour"><img src="art/${p.id==='layla'?'layla-card':p.id}.webp?v=4" alt="" width="420" height="420" loading="lazy"><em class="o1">1 of 1</em>${sold(p)?'<em class="gone">Hired</em>':''}<strong>${p.n}</strong><span class="jb">${p.job}</span><span class="pay">${sold(p)?`<b>Hired</b><i>by ${sold(p)}</i>`:`<b>$${PAY[p.id]}<small>/hr</small></b>`}</span><span class="stat">${stat(p.win[0])}<span>${p.win[1]}</span></span><span class="src">${p.win[3]}</span><span class="lgs">${p.exp.map(logo).join('')}</span></button></li>`).join('')+`<li><div class="card next"><img src="art/next.webp?v=3" alt="" width="420" height="420" loading="lazy"><em class="o1">Next</em><strong>Who’s next?</strong><span class="jb">New agent every Friday</span><span class="stat"><b>${fri()}</b><span>is the next first day</span></span><span class="src">1 job. 1 of 1. No copies.</span><a class="pill" href="${book('I want first pick of the next new agent.','next')}" target="_blank" rel="noopener">Get first pick</a></div></li>`};
const read=()=>{const p=PEOPLE.find(x=>x.id===pick);$('#reader').innerHTML=`<div class="rb"><span>${p.n}, ${sold(p)?'hired':`$${PAY[p.id]}/hr`}</span><button type="button" id="rx">Close</button></div><div class="pgw"><article class="pg rv">${resume(p,1)}</article></div><div class="rf">${sold(p)?`<span class="pill off">${p.f} works for ${sold(p)} now</span>`:`<a class="pill" href="${book(`I want to try ${p.n}, ${p.job}, for $1.`,p.id)}" target="_blank" rel="noopener">Book your $1 trial</a>`}</div>`};
const open=()=>{read();$('#reader').classList.add('open');$('#scrim').classList.add('open');document.body.classList.add('lock');$('.pgw').scrollTop=0;$('#rx').focus({preventScroll:true})};
const shut=()=>{$('#reader').classList.remove('open');$('#scrim').classList.remove('open');document.body.classList.remove('lock');$(`[data-id=${pick}]`)?.focus({preventScroll:true})};
list();
$('#filters').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;by=b.dataset.by==='new'?'new':by==='low'?'high':'low';$$('#filters button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('[data-by=price]').textContent=by==='low'?'Price, low to high':by==='high'?'Price, high to low':'Price';list()});
$('#list').addEventListener('click',e=>{const b=e.target.closest('button.card');if(!b)return;pick=b.dataset.id;open()});
$('#reader').addEventListener('click',e=>{if(e.target.id==='rx')shut()});
$('#scrim').addEventListener('click',shut);
addEventListener('keydown',e=>{if(e.key==='Escape')shut()});
$$('a[href="#candidates"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const y=$('#candidates').getBoundingClientRect().top+scrollY;scrollTo(0,y)}));
if(location.hash==='#candidates')$('#candidates').scrollIntoView();
/* links that book a call, and the pick a team box */
$$('[data-book]').forEach(a=>{a.href=book(a.dataset.book,a.dataset.k);a.target='_blank';a.rel='noopener'});
$('#kinds').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);const t=$$('#kinds [aria-pressed=true]').map(x=>x.textContent);$('#own').href=book(t.length?`I need a team for: ${t.join(', ')}.`:'I need my own team.','own-team')});
}

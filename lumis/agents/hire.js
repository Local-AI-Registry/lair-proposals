{
/* candidates */
let pick='erika',by='new';
const sold=p=>SOLD[p.id];
const versus=p=>{const w=wage(p);return `<section class="vs"><h3>Save ${usd(save(p))} a year</h3><p>${p.f} costs ${off(p)}% less an hour than ${a_(w[0])}.</p>${plot(p,1)}<p class="xl">What people in this job make an hour</p><table><thead><tr><td></td><th scope="col">${p.f}</th><th scope="col">A person</th></tr></thead><tbody><tr><th scope="row">Pay for the year</th><td>${usd(cost(p))}</td><td>${usd(w[3])}</td></tr><tr><th scope="row">Pay per hour</th><td>$${PAY[p.id]}</td><td>${usd(w[3]/2080)}</td></tr><tr><th scope="row">Hours a week</th><td>168</td><td>40</td></tr><tr><th scope="row">Benefits, taxes</th><td>$0</td><td>Extra</td></tr></tbody></table><p class="nte">A person’s pay is the middle U.S. salary for ${a_(w[0])}, or the closest job. It leaves out benefits and taxes. 9 in 10 people make more than the “Low” mark. The curve is drawn from 5 pay levels. <a href="https://data.bls.gov/oes/#/area/0000000/2025" target="_blank" rel="noopener">U.S. Bureau of Labor Statistics, May 2025</a>. ${p.f} is on duty 24/7 and answers people 9 to 5 on weekdays.</p></section>`};
$('#filters').innerHTML='<span>Sort by</span><button type="button" data-by="new" aria-pressed="true">New</button><button type="button" data-by="pay" aria-pressed="false">Price</button>';
/* the next Friday still to come. on a Friday that is next week's, since today's pick is already here or gone */
const fri=(w=0)=>{const d=new Date;d.setDate(d.getDate()+(11-d.getDay())%7+1+7*w);return d.toLocaleDateString('en-US',{month:'short',day:'numeric'})};
const list=()=>{const P=[...PEOPLE];if(by!=='new')P.sort((a,b)=>PAY[a.id]-PAY[b.id]);
$('#list').innerHTML=P.map(p=>`<li><button class="card${sold(p)?' sold':''}" type="button" data-id="${p.id}" aria-label="${sold(p)?'Hired. ':''}Open the resume for ${p.n}, ${p.job}, $${PAY[p.id]} an hour. Experience from public records of ${p.exp.join(', ')}"><img src="art/${p.id==='layla'?'layla-card':p.id}.webp?v=5" alt="" width="420" height="420" loading="lazy"><em class="o1">1 of 1</em>${sold(p)?'<em class="gone">HIRED</em>':''}<strong>${p.n}</strong><span class="jb">${p.job}</span><span class="pay"><b>$${PAY[p.id]}<small>/hr</small></b><i>${usd(cost(p)/12)}/mo</i></span><span class="xp">Experience from public records</span><span class="lgs">${p.exp.map(n=>`<span>${logo(n)}<em>${n}</em></span>`).join('')}</span></button></li>`).join('')+``+[1,2,3,4].map(k=>`<li class="soon"><div class="card tbd"><img src="art/next-${k}.webp" alt="" width="420" height="420" loading="lazy"><em class="o1">${k<2?'Next':'Soon'}</em><strong>${['Who’s next?','Then who?','And then?','Who else?'][k-1]}</strong><span class="jb">New agent every Friday</span><span class="pay"><b>${fri(k-1)}</b><i>first day</i></span><span class="xp">Experience coming soon</span><span class="lgs"><span><i></i></span><span><i></i></span><span><i></i></span><span><i></i></span></span><a class="pill" href="${book('I want first pick of the new agent on '+fri(k-1)+'.','next')}" target="_blank" rel="noopener">Get first pick</a></div></li>`).join('')};
const read=()=>{const p=PEOPLE.find(x=>x.id===pick);$('#reader').innerHTML=`<div class="rb"><span>${p.n}, $${PAY[p.id]}/hr</span><button type="button" id="rx">Close</button></div><div class="pgw"><article class="pg rv">${resume(p,1)}</article>${versus(p)}</div><div class="rf">${sold(p)?`<span class="pill off">${p.f} is hired</span>`:`<a class="pill" href="${start(p.id)}">Hire ${p.f} for $1</a>`}</div>`};
const open=()=>{read();$('#reader').classList.add('open');$('#scrim').classList.add('open');document.body.classList.add('lock');$('.pgw').scrollTop=0;$('#rx').focus({preventScroll:true})};
const shut=()=>{$('#reader').classList.remove('open');$('#scrim').classList.remove('open');document.body.classList.remove('lock');$(`[data-id=${pick}]`)?.focus({preventScroll:true})};
list();
$('#filters').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;by=b.dataset.by;$$('#filters button').forEach(x=>x.setAttribute('aria-pressed',x===b));list()});
$('#list').addEventListener('click',e=>{const b=e.target.closest('button.card');if(!b)return;pick=b.dataset.id;open()});
$('#reader').addEventListener('click',e=>{if(e.target.id==='rx')shut()});
$('#scrim').addEventListener('click',shut);
addEventListener('keydown',e=>{if(e.key==='Escape')shut()});
$$('a[href="#candidates"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();window.STORYFREE&&STORYFREE();const y=$('#candidates').getBoundingClientRect().top+scrollY;scrollTo(0,y)}));
if(location.hash==='#candidates')$('#candidates').scrollIntoView();
/* someone hired today shows as hired, without a new version of this page */
fetch('https://onboarding.lumisagents.com/open').then(r=>r.json()).then(o=>{(o.hired||[]).forEach(id=>SOLD[id]=1);if((o.hired||[]).length)list()}).catch(()=>{});
/* meet 1 agent: opens that resume */
$$('[data-meet]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();window.STORYFREE&&STORYFREE();scrollTo(0,$('#candidates').getBoundingClientRect().top+scrollY);pick=a.dataset.meet;open()}));
/* links that book a call, and the pick a team box */
$$('[data-book]').forEach(a=>{a.href=book(a.dataset.book,a.dataset.k);a.target='_blank';a.rel='noopener'});
$('#kinds').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);const t=$$('#kinds [aria-pressed=true]').map(x=>x.textContent);$('#own').href=book(t.length?`I need a team for: ${t.join(', ')}.`:'I need my own team.','own-team')});
}

{
/* candidates */
let pick='layla',by='new';
const sold=p=>SOLD[p.id];
const versus=p=>{const w=wage(p);return `<section class="vs"><h3>Save ${usd(save(p))} a year</h3><p>${p.f} costs ${off(p)}% less an hour than ${a_(w[0])}.</p>${plot(p,1)}<p class="xl">What people in this job make an hour</p><table><thead><tr><td></td><th scope="col">${p.f}</th><th scope="col">A person</th></tr></thead><tbody><tr><th scope="row">Pay for the year</th><td>${usd(cost(p))}</td><td>${usd(w[3])}</td></tr><tr><th scope="row">Pay per hour</th><td>$${PAY[p.id]}</td><td>${usd(w[3]/2080)}</td></tr><tr><th scope="row">Hours a week</th><td>168</td><td>40</td></tr><tr><th scope="row">Benefits, taxes</th><td>$0</td><td>Extra</td></tr></tbody></table><p class="nte">A person’s pay is the middle U.S. salary for ${a_(w[0])}, or the closest job. It leaves out benefits and taxes. 9 in 10 people make more than the “Low” mark. The curve is drawn from 5 pay levels. <a href="https://data.bls.gov/oes/#/area/0000000/2025" target="_blank" rel="noopener">U.S. Bureau of Labor Statistics, May 2025</a>. ${p.f} is on duty 24/7 and answers people 9 to 5 on weekdays.</p></section>`};
$('#filters').innerHTML='<span>Sort by</span><button type="button" data-by="new" aria-pressed="true">New</button><button type="button" data-by="pay" aria-pressed="false">Price</button>';
/* next Friday, or today if it is Friday */
const fri=()=>{const d=new Date;d.setDate(d.getDate()+(12-d.getDay())%7);return d.toLocaleDateString('en-US',{month:'short',day:'numeric'})};
const list=()=>{const P=[...PEOPLE];if(by!=='new')P.sort((a,b)=>PAY[a.id]-PAY[b.id]);
$('#list').innerHTML=P.map(p=>`<li><button class="card${sold(p)?' sold':''}" type="button" data-id="${p.id}" aria-label="${sold(p)?'Hired. ':''}Open the resume for ${p.n}, ${p.job}, $${PAY[p.id]} an hour. Experience from public records of ${p.exp.join(', ')}"><img src="art/${p.id==='layla'?'layla-card':p.id}.webp?v=5" alt="" width="420" height="420" loading="lazy"><em class="o1">1 of 1</em>${sold(p)?'<em class="gone">HIRED</em>':''}<strong>${p.n}</strong><span class="jb">${p.job}</span><span class="pay"><b>$${PAY[p.id]}<small>/hr</small></b><i>${usd(cost(p)/12)}/mo</i></span><span class="xp">Experience from public records</span><span class="lgs">${p.exp.map(n=>`<span>${logo(n)}<em>${n}</em></span>`).join('')}</span></button></li>`).join('')+`<li class="nx"><div class="card next"><div class="nxi"><img src="art/next.webp?v=5" alt="" width="420" height="420" loading="lazy"><em class="o1">Next</em></div><div class="nxt"><strong>Who’s next?</strong><span class="jb">New agent every Friday</span><span class="stat"><b>${fri()}</b><span>is the next first day</span></span><a class="pill" href="${book('I want first pick of the next new agent.','next')}" target="_blank" rel="noopener">Get first pick</a></div></div></li>`};
const read=()=>{const p=PEOPLE.find(x=>x.id===pick);$('#reader').innerHTML=`<div class="rb"><span>${p.n}, $${PAY[p.id]}/hr</span><button type="button" id="rx">Close</button></div><div class="pgw"><article class="pg rv">${resume(p,1)}</article>${versus(p)}</div><div class="rf">${sold(p)?`<span class="pill off">${p.f} is hired</span>`:`<a class="pill" href="${book(`I want to try ${p.n}, ${p.job}, for $1.`,p.id)}" target="_blank" rel="noopener">Book your $1 trial</a>`}</div>`};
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
/* links that book a call, and the pick a team box */
$$('[data-book]').forEach(a=>{a.href=book(a.dataset.book,a.dataset.k);a.target='_blank';a.rel='noopener'});
$('#kinds').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);const t=$$('#kinds [aria-pressed=true]').map(x=>x.textContent);$('#own').href=book(t.length?`I need a team for: ${t.join(', ')}.`:'I need my own team.','own-team')});
}

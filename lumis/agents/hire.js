{
/* candidates */
const stat=w=>{const m=w.match(/^(Up to)\s+(.*)/);return m?`<b><small>${m[1]}</small>${m[2]}</b>`:`<b>${w}</b>`};
let pick='layla',role='All';
const wide=()=>innerWidth>=760;
const roles=['All',...PEOPLE.map(p=>p.job)];
$('#filters').innerHTML=roles.map(r=>`<button type="button" aria-pressed="${r===role}">${r}</button>`).join('');
const list=()=>{$('#list').innerHTML=PEOPLE.filter(p=>role==='All'||p.job===role).map(p=>`<li><button class="card" type="button" data-id="${p.id}" aria-current="${p.id===pick}"><img src="art/${p.id}.webp" alt="Drawing of ${p.f}" width="72" height="72" loading="lazy"><strong>${p.n}</strong><span class="jb">${p.job}</span><span class="stat">${stat(p.win[0])}<span>${p.win[1]}</span></span><span class="src">${p.win[3]}</span><span class="see">Open resume</span></button></li>`).join('')};
const read=()=>{const p=PEOPLE.find(x=>x.id===pick);$('#reader').innerHTML=`<div class="rb"><span>${p.n}, resume</span><button type="button" id="rx">Close</button></div><div class="pgw"><article class="pg cv">${resume(p,1)}</article></div><div class="rf"><a class="pill" href="${HIRE}">Trial hire for $1</a></div>`};
const open=()=>{read();if(!wide()){$('#reader').classList.add('open');document.body.classList.add('lock');$('#rx').focus()}};
const shut=()=>{$('#reader').classList.remove('open');document.body.classList.remove('lock');$(`[data-id=${pick}]`)?.focus({preventScroll:true})};
list();read();
$('#filters').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;role=b.textContent;$$('#filters button').forEach(x=>x.setAttribute('aria-pressed',x===b));const v=PEOPLE.find(p=>role==='All'||p.job===role);pick=v.id;list();read()});
$('#list').addEventListener('click',e=>{const b=e.target.closest('.card');if(!b)return;pick=b.dataset.id;$$('.card').forEach(c=>c.setAttribute('aria-current',c===b));open()});
$('#reader').addEventListener('click',e=>{if(e.target.id==='rx')shut()});
addEventListener('keydown',e=>{if(e.key==='Escape')shut()});
$$('a[href="#candidates"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const y=$('#candidates').getBoundingClientRect().top+scrollY;scrollTo(0,y)}));
if(location.hash==='#candidates')$('#candidates').scrollIntoView();
}

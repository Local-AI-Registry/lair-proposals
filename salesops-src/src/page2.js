{
const $=id=>document.getElementById(id);
const P=5000,CH=0.03,N=36;
function model(n){const pay=new Array(N).fill(0);for(let k=0;k<N;k++)for(let m=k;m<N;m++){const a=m-k;pay[m]+=n*P*(a<3?.25:.05)*Math.pow(1-CH,a)}return pay}
const d=$('dots');let h='';for(let k=0;k<100;k++){h+=`<i class="${k>=75?'w':''}" style="--k:${k}"></i>`}d.innerHTML=h;
$('big').innerHTML=[0,1,2].map(k=>`<i style="--k:${k}">$1,250</i>`).join('');
$('small').innerHTML=[...Array(30)].map((_,k)=>`<i style="--k:${k+3};${k>21?'opacity:'+(1-(k-21)*.09).toFixed(2):''}"></i>`).join('');
// monthly pay line vs a typical job
(function(){
 const p=model(2),W=640,H=380,pl=70,pr=20,pt=56,pb=48,max=20000;
 const x=m=>pl+(W-pl-pr)*m/35,y=v=>H-pb-(H-pt-pb)*v/max;
 let s=`<svg viewBox="0 0 ${W} ${H}">`;
 [0,5000,10000,15000,20000].forEach(g=>{s+=`<path d="M${pl} ${y(g)}H${W-pr}" stroke="rgba(11,26,46,${g?'.07':'.2'})"/><text x="${pl-8}" y="${y(g)+5}" text-anchor="end" font-family="Hanken Grotesk,Arial" font-size="20" fill="#8C94A3">$${g/1000}K</text>`});
 let band='',cap='',tgt='';
 [0,1,2].forEach(yr=>{const b=100000*Math.pow(1.035,yr),t=(b+40000)/12,c=(b+80000)/12,x0=x(yr*12),x1=x(Math.min(35,yr*12+12));
  band+=`<rect x="${x0}" y="${y(c)}" width="${x1-x0}" height="${y(t)-y(c)}" fill="#E4DCCB" opacity=".85"/>`;
  cap+=`<path d="M${x0} ${y(c)}H${x1}" stroke="#FF5A3C" stroke-width="2" stroke-dasharray="6 5"/>`;
  tgt+=`<path d="M${x0} ${y(t)}H${x1}" stroke="#8C94A3" stroke-width="1.6"/>`;
  s+=`<text x="${(x0+x1)/2}" y="${H-12}" text-anchor="middle" font-family="Bricolage Grotesque,Arial" font-weight="700" font-size="20" fill="#8C94A3">YEAR ${yr+1}</text>`});
 const pts=p.map((v,m)=>[x(m),y(v)]);
 const d='M'+pts.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join('L');
 s+=`<path d="${d}L${x(35)},${y(0)}L${x(0)},${y(0)}Z" fill="#E7EDFC"/>`+band+tgt+cap;
 s+=`<path class="ln" style="--len:900" d="${d}" fill="none" stroke="#1F4FE0" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>`;
 s+=`<text x="${x(1)}" y="${y(15500)-10}" class="it" style="font-size:28px;fill:#C2361A">the cap</text>`;
 s+=`<text x="${x(20)}" y="${y(6200)}" class="it" style="font-size:30px;fill:#1F4FE0">your book</text>`;
 const l=pts[35];s+=`<g class="fd"><circle cx="${l[0]}" cy="${l[1]}" r="7" fill="#1F4FE0" stroke="#fff" stroke-width="3"/><text x="${l[0]}" y="${l[1]-16}" text-anchor="end" font-family="Bricolage Grotesque,Arial" font-weight="700" font-size="22" fill="#0B1A2E">$${Math.round(p[35]*12/1000)}K/yr pace</text></g>`;
 s+='</svg>';$('mline').innerHTML=s;})();
// stacked year by year vs a typical job
(function(){
 const P2=[0,0,0].map(()=>[0,0,0]);
 for(let k=0;k<N;k++)for(let m=k;m<N;m++){const a=m-k,v=2*P*(a<3?.25:.05)*Math.pow(1-CH,a),yr=Math.floor(m/12);P2[yr][a<3?0:(Math.floor(k/12)===yr?1:2)]+=v}
 const W=640,H=420,pt=50,pb=66,max=200000,sc=v=>(H-pb-pt)*v/max;
 let s=`<svg viewBox="0 0 ${W} ${H}">`;
 [0,50000,100000,150000,200000].forEach(g=>{const yy=H-pb-sc(g);s+=`<path d="M76 ${yy}H${W}" stroke="rgba(11,26,46,${g?'.07':'.2'})"/><text x="70" y="${yy+6}" text-anchor="end" font-family="Hanken Grotesk,Arial" font-size="19" fill="#8C94A3">$${g/1000}K</text>`});
 const cols=['#163BAF','#1F4FE0','#9FB4F2'],gw=(W-84)/3,acc=['~20','~35','~44'];
 [0,1,2].forEach(yr=>{const x0=92+yr*gw,b=100000*Math.pow(1.035,yr),t=b+40000,c=b+80000;
  s+=`<rect x="${x0}" y="${H-pb-sc(t)}" width="32" height="${sc(t)}" fill="#E4DCCB"/><rect x="${x0}" y="${H-pb-sc(c)}" width="32" height="${sc(c)-sc(t)}" fill="none" stroke="#FF5A3C" stroke-width="1.6" stroke-dasharray="4 3"/>`;
  let base=H-pb;const bx=x0+40,bw=gw-80;
  P2[yr].forEach((v,i)=>{if(v<1)return;const h=sc(v);base-=h;s+=`<rect x="${bx}" y="${base}" width="${bw}" height="${h}" fill="${cols[i]}" stroke="#fff" stroke-width="1.5"/>`;
   if(h>26)s+=`<text x="${bx+bw/2}" y="${base+h/2+7}" text-anchor="middle" font-family="Bricolage Grotesque,Arial" font-weight="700" font-size="19" fill="${i===2?'#0B1A2E':'#fff'}">$${Math.round(v/1000)}K</text>`});
  const tot=P2[yr].reduce((a,b)=>a+b,0);
  s+=`<text x="${bx+bw/2}" y="${base-10}" text-anchor="middle" font-family="Bricolage Grotesque,Arial" font-weight="700" font-size="26" fill="${yr===2?'#1F4FE0':'#0B1A2E'}">$${Math.round(tot/1000)}K</text>`;
  s+=`<text x="${x0+gw/2-10}" y="${H-36}" text-anchor="middle" font-family="Bricolage Grotesque,Arial" font-weight="700" font-size="20" fill="#0B1A2E">YEAR ${yr+1}</text><text x="${x0+gw/2-10}" y="${H-10}" text-anchor="middle" font-family="Hanken Grotesk,Arial" font-size="18" fill="#8C94A3">${acc[yr]} paying</text>`});
 s+='</svg>';$('ychart').innerHTML=s;})();
// Lumis model of the draft rep plan: 25% of months 1-3, 5% after, 3% cancel a month

const money=n=>'$'+(Math.round(n/100)*100).toLocaleString('en-US');
const short=n=>'$'+(n/1000).toFixed(1)+'K';
function render(){
  const n=+$('cv').value;$('cvo').textContent=n;
  const pay=model(n),yr=[0,1,2].map(y=>pay.slice(y*12,y*12+12).reduce((a,b)=>a+b,0)),q=[...Array(12)].map((_,i)=>pay.slice(i*3,i*3+3).reduce((a,b)=>a+b,0));
  $('o1').textContent=money(yr[0]);$('o2').textContent=money(yr[1]);$('o3').textContent=money(yr[2]);
  const W=640,H=280,pl=8,pr=8,pt=46,pb=40,max=Math.max(...q)*1.02,bw=(W-pl-pr)/12;
  let s=`<svg viewBox="0 0 ${W} ${H}"><path d="M${pl} ${H-pb}H${W-pr}" stroke="rgba(11,26,46,.15)"/>`;
  q.forEach((v,i)=>{const hh=(H-pt-pb)*v/max,x=pl+i*bw+5,y=H-pb-hh;
    s+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw-10).toFixed(1)}" height="${hh.toFixed(1)}" rx="5" fill="${i<4?'#8FA9F0':'#1F4FE0'}"/>`;
    if(i===0||i===11)s+=`<text x="${x+(bw-10)/2}" y="${y-10}" text-anchor="middle" font-family="Bricolage Grotesque,Arial" font-weight="700" font-size="19" fill="#0B1A2E">${short(v)}</text>`});
  ['Year 1','Year 2','Year 3'].forEach((t,y)=>{const x=pl+(y*4+2)*bw;s+=`<text x="${x}" y="${H-12}" text-anchor="middle" font-family="Bricolage Grotesque,Arial" font-weight="700" font-size="18" fill="#8C94A3">${t}</text>`});
  s+='</svg>';$('chart').innerHTML=s;
}
$('cv').addEventListener('input',render);render();

document.documentElement.classList.add('js');
const els=document.querySelectorAll('.rv,.an');
if('IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -12% 0px'});
  els.forEach(e=>io.observe(e));
}else els.forEach(e=>e.classList.add('in'));
}

{
const $=id=>document.getElementById(id);
const d=$('dots');let h='';for(let k=0;k<100;k++){h+=`<i class="${k>=75?'w':''}" style="--k:${k}"></i>`}d.innerHTML=h;
$('big').innerHTML='<i style="--k:0;width:auto;padding:0 14px;border-radius:28px" data-term-plan="mock_coin">$2,000</i>';
$('small').innerHTML=[...Array(30)].map((_,k)=>`<i style="--k:${k+1};${k>21?'opacity:'+(1-(k-21)*.09).toFixed(2):''}"></i>`).join('');


document.documentElement.classList.add('js');
const els=document.querySelectorAll('.rv,.an');
if('IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -12% 0px'});
  els.forEach(e=>io.observe(e));
}else els.forEach(e=>e.classList.add('in'));
}

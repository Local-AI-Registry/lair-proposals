(function(){
  // nav toggle
  var nav=document.querySelector('.nav'),mb=document.querySelector('.nav .menu');
  if(mb)mb.addEventListener('click',function(){var o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o)});

  // reveal on scroll
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
  document.querySelectorAll('.rv').forEach(function(el){io.observe(el)});

  // procedure list: focus the item nearest screen center
  var pl=document.querySelectorAll('.proc-list a');
  if(pl.length){
    var tick=function(){var mid=innerHeight/2,best=null,bd=1e9;pl.forEach(function(a){var r=a.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-mid);if(d<bd){bd=d;best=a}});pl.forEach(function(a){a.classList.toggle('on',a===best)})};
    addEventListener('scroll',tick,{passive:true});tick();
  }

  // review carousel
  var sl=document.querySelectorAll('.slide');
  if(sl.length){
    var i=0,show=function(n){i=(n+sl.length)%sl.length;sl.forEach(function(s,k){s.className='slide'+(k===i?' cur':k===(i+sl.length-1)%sl.length?' prev':k===(i+1)%sl.length?' next':'')})};
    show(0);
    var p=document.querySelector('[data-prev]'),n=document.querySelector('[data-next]');
    if(p)p.onclick=function(){show(i-1)};if(n)n.onclick=function(){show(i+1)};
    var t=setInterval(function(){show(i+1)},6500);
    document.querySelector('.carousel').addEventListener('pointerenter',function(){clearInterval(t)});
  }

  // tour video (lite embed)
  document.querySelectorAll('[data-yt]').forEach(function(b){b.addEventListener('click',function(){var f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+b.dataset.yt+'?autoplay=1&rel=0';f.allow='autoplay; encrypted-media; fullscreen';f.title=b.getAttribute('aria-label')||'Video';b.parentNode.appendChild(f)})});

  // self test
  var T=document.getElementById('selftest');
  if(T){
    var B=T.dataset.base;
    var Q=[
      {q:'How old are you?',s:'Age is the biggest clue to the right option.',k:'age',o:[['18 to 20','Early adult'],['21 to 44','Prime laser years'],['45 to 59','Reading changes begin'],['60 or older','Lens options shine']]},
      {q:'What do you wear glasses for?',s:'Pick the one that sounds most like you.',k:'use',o:[['Seeing far away','Driving, TV, faces'],['Reading up close','Phones, menus, books'],['Both far and near','Bifocals or progressives'],['Not sure','We will measure it']]},
      {q:'How strong is your prescription?',s:'A rough guess is fine.',k:'rx',o:[['Mild to moderate','I can get around without them'],['Strong','Everything is a blur without them'],['Not sure','We will measure it']]},
      {q:'Ever told your corneas are thin?',s:'Or that you have dry eyes.',k:'cor',o:[['Yes',''],['No',''],['Not sure','']]},
      {q:'What matters most to you?',s:'There is no wrong answer.',k:'goal',o:[['Fastest recovery','Back to life tomorrow'],['No more readers','See near and far'],['A removable option','Peace of mind'],['The best long-term result','Whatever my eyes need']]}
    ];
    var A={},step=0,box=T.querySelector('.qbox'),cnt=T.querySelector('.count'),back=T.querySelector('[data-back]'),next=T.querySelector('[data-next2]'),foot=T.querySelector('.foot');
    var P={lasik:['All-Laser LASIK','procedures/lasik/'],smile:['SMILE LASIK','procedures/smile-lasik/'],epi:['Epi-LASIK','procedures/epi-lasik/'],evo:['EVO ICL','procedures/evo-icl/'],clr:['Custom Lens Replacement','procedures/custom-lens-replacement/'],lal:['Light Adjustable Lens','procedures/light-adjustable-lens/']};
    function render(){
      if(step>=Q.length){return result()}
      var q=Q[step];cnt.textContent=(step+1)+' / '+Q.length;
      box.innerHTML='<h3>'+q.q+'</h3><p class="sub">'+q.s+'</p><div class="opts">'+q.o.map(function(o,j){return '<button type="button" class="opt'+(A[q.k]===j?' sel':'')+'" data-j="'+j+'"><span class="c">'+String.fromCharCode(65+j)+'</span><span><strong>'+o[0]+'</strong>'+(o[1]?'<span>'+o[1]+'</span>':'')+'</span></button>'}).join('')+'</div>';
      box.querySelectorAll('.opt').forEach(function(b){b.onclick=function(){A[q.k]=+b.dataset.j;render();setTimeout(function(){step++;render()},260)}});
      back.disabled=step===0;next.disabled=A[q.k]===undefined;foot.style.display='';
    }
    function result(){
      var r=[],age=A.age,use=A.use,rx=A.rx,cor=A.cor,goal=A.goal;
      if(age===3){r=['clr','lal']}
      else if(age===2&&(use===1||use===2||goal===1)){r=['clr','lal','lasik','evo']}
      else{
        if(rx===1||cor===0){r=age>0?['evo','epi']:['epi','evo']}else{r=goal===0?['smile','lasik']:['lasik','smile']}
        if(goal===2&&r.indexOf('evo')<0&&age>0)r.push('evo');
        if(age===0)r=r.filter(function(x){return x!=='evo'});
        if(!r.length)r=['lasik','epi'];
      }
      cnt.textContent='Done';foot.style.display='none';
      box.innerHTML='<div class="result"><h3>Options worth <em>a closer look</em></h3><div class="recs">'+r.map(function(k){return '<a href="'+B+P[k][1]+'">'+P[k][0]+'</a>'}).join('')+'</div><p>This is a starting point, not a diagnosis. Your consultation measures over a million data points to confirm what fits your eyes.</p><div class="ctas c"><a class="pill pill-white" href="'+B+'schedule/">Schedule my consultation</a><button class="pill pill-ghost" type="button" data-restart>Start over</button></div></div>';
      box.querySelector('[data-restart]').onclick=function(){A={};step=0;render()};
    }
    back.onclick=function(){if(step>0){step--;render()}};
    next.onclick=function(){if(A[Q[step].k]!==undefined){step++;render()}};
    render();
  }
})();

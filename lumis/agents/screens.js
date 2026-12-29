/* what is on her screens */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const STORY={t:0},L0=PEOPLE[0];
/* the texts. at = the moment in the scroll when each one lands */
const THREAD=[
 [3.45,'time','Today 9:41 AM'],
 [3.5,'me','Hi, it’s Layla from Lumis. Thanks for stopping by.'],
 [3.75,'vc'],
 [3.95,'me','Here’s my card. Save it so you know it’s me.'],
 [4.25,'th','Nice. What do you do?'],
 [4.45,'me','I answer calls and remember every caller.'],
 [4.55,'me','What’s the best email for you?'],
 [4.66,'th mail','rick@example.com'],
 [4.76,'me','Got it. Sending you a note now.'],
 [4.84,'dl','Delivered']];
const chat=$('#chat');
const bubble=(cls,html,at)=>{const e=document.createElement('div');e.className='msg '+cls;e.innerHTML=html;e.at=at;return e};
THREAD.forEach(([at,c,t])=>chat.append(bubble(c,c==='vc'?'<img src="art/layla.webp?v=3" alt=""><div><b>Layla Nassar</b><small>'+L0.tel+'</small></div><em>›</em>':esc(t),at)));

/* visitor texts Layla: lands on her phone, she answers, and she carries it forward */
const MEM={mail:'',topic:''};
const answer=q=>{const s=q.toLowerCase(),m=q.match(/[^\s@,;]+@[^\s@,;]+\.[a-z]{2,}/i);
 if(m){MEM.mail=m[0].slice(0,60);return'Got it. Tap Next to see the email I’d write. This is a demo, so nothing gets sent.'}
 return''};
/* everything else goes to the real Layla. She answers from facts, and says so when she isn't sure */
const ASK='https://wuizvwjkxszawqvutceu.supabase.co/functions/v1/lair/ob-layla',SAID=[];
const real=q=>{const c=window.AbortController?new AbortController():null,w=setTimeout(()=>c&&c.abort(),14000);return fetch(ASK,{method:'POST',signal:c?c.signal:undefined,body:JSON.stringify({q,h:SAID.slice(-8)})}).then(r=>r.json()).then(j=>{if(!j.reply)throw 0;return j.reply}).catch(()=>'I can’t get to that answer right now. Book a call and Steve will tell you himself.').finally(()=>clearTimeout(w))};
let busy=0;
const text=q=>{q=q.trim();if(!q||busy)return;busy=1;
 const next=[...chat.children].find(e=>e.at>STORY.t)||null,prev=next?next.previousElementSibling:chat.lastElementChild,at=prev?prev.at:0;
 const put=(c,h)=>{const e=bubble(c,h,at);chat.insertBefore(e,next);e.classList.add('on');return e};
 put('th',esc(q));const r=answer(q),say=r?Promise.resolve(r):real(q);if(!r)MEM.topic='';
 setTimeout(()=>{const d=put('me typ','<i></i><i></i><i></i>');Promise.all([say,new Promise(f=>setTimeout(f,900))]).then(([r])=>{d.remove();put('me',esc(r));SAID.push({me:0,t:q},{me:1,t:r});busy=0;fill();if(MEM.mail)[...chat.children].forEach(e=>{if(e.at>STORY.t&&e.at<4.95&&!e.classList.contains('on'))e.remove()})})},450)};
$('#textpop').addEventListener('submit',e=>{e.preventDefault();text($('#say').value);$('#say').value=''});
$$('.chips button').forEach(b=>b.addEventListener('click',()=>text(b.textContent)));

/* the email */
function fill(){
 const to=MEM.mail||'rick@example.com',m=$('.msg.mail');if(m)m.textContent=to;$('#gto').textContent='to '+to;$('#gsub').textContent=MEM.topic==='price'?'Your question about price':'Picking up from our texts';
 $$('.yn').forEach(e=>e.textContent=MEM.mail?'you':'Rick');
 $('#gbodyt').innerHTML=[`Hi${MEM.mail?'':' Rick'},`,MEM.topic?`Thanks for asking about ${esc(MEM.topic)}. Here is our chat, all in 1 place.`:'Thanks for your text. Here is our chat, all in 1 place.','Which time works for a quick call?','<span class="slot">Mon 10:00 AM</span><span class="slot">Tue 1:30 PM</span><span class="slot">Wed 4:00 PM</span>','Talk soon,'].map((t,i)=>`<p style="--i:${i}"${i===3?' class="sl"':''}>${t}</p>`).join('');
 $('#trans').innerHTML=[['you','I got your text and your email.'],['l','I have both right here.'],['you','Can we do Tuesday?'],['l','Tuesday at 1:30. You’re all set.']].map(a=>`<p class="${a[0]}"><b>${a[0]==='l'?'Layla':MEM.mail?'You':'Rick'}</b>${a[1]}</p>`).join('')}
fill();

/* resume page in her hands */
$('#uiDoc').innerHTML=`<div class="rv">${resume(L0)}</div>`;

/* she speaks up */
const IM='<span class="ic"><svg viewBox="0 0 24 24"><path fill="#fff" d="M12 3.500c-5.200 0-9.300 3.300-9.300 7.400 0 2.500 1.500 4.700 3.900 6-.2 1.200-.9 2.300-1.700 3 1.700-.1 3.300-.8 4.500-1.800.8.1 1.700.2 2.600.2 5.200 0 9.300-3.300 9.300-7.400S17.200 3.500 12 3.500z"/></svg></span>',GM='<span class="ic g">'+$('.glogo').outerHTML.replace('class="glogo"','')+'</span>';
const NOTES=[
 [14.85,15.62,IM,'Layla Nassar','now','Hey, our state just passed a new privacy law. I’d like a day to study it, so we follow it from day 1. That okay?',['Yes, go ahead','Not yet'],['Thank you. I’ll send you what has to change.','No problem. I’ll ask again Friday.']],
 [15.68,16.35,IM,'Layla Nassar','now','Also, not sure if you want to do a performance review. I’m always trying to be better.',null],
 [17.95,18.85,GM,'Layla Nassar','10:14 PM','<b>Quick idea</b><br>Hey, I think I can build us a missed call tool with Claude Code. Want me to take a stab?',['Yes, build it','Not now'],['On it. You’ll have a first look Monday.','Okay. It’s on my list for later.']],
 [18.92,19.75,GM,'Layla Nassar','10:20 PM','<b>Your goals</b><br>Want to get on a call about KPIs and OKRs? It would help to line up goals with your priorities.',null]];
$('#notes').innerHTML=NOTES.map((n,i)=>`<div class="nt" data-i="${i}"><div class="nh">${n[2]}<div><time>${n[4]}</time><b>${n[3]}</b><p>${n[5]}</p></div></div>${n[6]?`<div class="nb">${n[6].map(b=>`<button type="button">${b}</button>`).join('')}</div>`:''}</div>`).join('');
const nts=$$('.nt');
nts.forEach((e,i)=>[...e.querySelectorAll('.nb button')].forEach((b,j)=>b.addEventListener('click',()=>{e.querySelector('.nb').outerHTML=`<p class="nd">Layla: ${NOTES[i][7][j]}</p>`})));


/* what is on her screens */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const STORY={t:0},HIRE='https://lumiscognition.com/campus/',L0=PEOPLE[0];
/* the texts. at = the moment in the scroll when each one lands */
const THREAD=[
 [3.45,'time','Today 9:41 AM'],
 [3.5,'me','Hi, it’s Layla from Lumis. Thanks for stopping by.'],
 [3.75,'vc'],
 [3.95,'me','Here’s my card. Save it so you know it’s me.'],
 [4.25,'th','Nice. What do you do?'],
 [4.45,'me','I answer calls, take messages and remember every caller.'],
 [4.68,'me','What’s the best email for you?'],
 [4.86,'th mail','rick@example.com'],
 [4.98,'me','Got it. Sending you a note now.'],
 [5.04,'dl','Delivered']];
const chat=$('#chat');
const bubble=(cls,html,at)=>{const e=document.createElement('div');e.className='msg '+cls;e.innerHTML=html;e.at=at;return e};
THREAD.forEach(([at,c,t])=>chat.append(bubble(c,c==='vc'?'<img src="art/layla.webp" alt=""><div><b>Layla Nassar</b><small>'+L0.tel+'</small></div><em>›</em>':esc(t),at)));

/* visitor texts Layla: lands on her phone, she answers, and she carries it forward */
const MEM={mail:'',topic:''};
const answer=q=>{const s=q.toLowerCase(),m=q.match(/[^\s@,;]+@[^\s@,;]+\.[a-z]{2,}/i);
 if(m){MEM.mail=m[0].slice(0,60);return'Got it. Keep scrolling and watch your email.'}
 const ask=' What’s the best email for you?';
 if(/how much|price|cost|\$|pay/.test(s)){MEM.topic='price';return'You can try me for $1.'+ask}
 if(/real|human|robot|\bbot\b|\bai\b|person/.test(s)){MEM.topic='who I am';return'I’m an AI agent. The drawing is me. The work is real.'+ask}
 if(/what.*do|help|job|work|can you/.test(s)){MEM.topic='what I do';return'I answer calls, take messages and remember every caller.'+ask}
 if(/book|appoint|schedul|meet|call/.test(s)){MEM.topic='setting up a call';return'Happy to set up a call.'+ask}
 if(/^(hi|hey|hello|yo)\b/.test(s))return'Hi there. Good to meet you.'+ask;
 MEM.topic='';return'Good question. I’ll write that down and get you an answer.'+ask};
let busy=0;
const text=q=>{q=q.trim();if(!q||busy)return;busy=1;
 const next=[...chat.children].find(e=>e.at>STORY.t)||null,prev=next?next.previousElementSibling:chat.lastElementChild,at=prev?prev.at:0;
 const put=(c,h)=>{const e=bubble(c,h,at);chat.insertBefore(e,next);e.classList.add('on');return e};
 put('th',esc(q));const r=answer(q);
 setTimeout(()=>{const d=put('me typ','<i></i><i></i><i></i>');setTimeout(()=>{d.remove();put('me',esc(r));busy=0;fill();if(MEM.mail)[...chat.children].forEach(e=>{if(e.at>STORY.t&&e.at<4.95&&!e.classList.contains('on'))e.remove()})},900)},450)};
$('#textpop').addEventListener('submit',e=>{e.preventDefault();text($('#say').value);$('#say').value=''});
$$('.chips button').forEach(b=>b.addEventListener('click',()=>text(b.textContent)));

/* the email */
$('#glist').innerHTML=[['Park Dental','Friday at 2 works. Thank you'],['Corner Med Spa','New hours for the holidays'],['West Vet','Can you change our phone number?'],['Lumis Cognition','Your week, on 1 page'],['Main St. Eye Care','Lunch and learn, Tuesday'],['Harbor Pilates','Class list for Monday'],['Oak Dental Lab','Your order is on its way'],['City Permits','Form received'],['Bright Smiles','Thank you, Layla'],['Sunset Print','Proof is ready']].map(a=>`<p><b>${a[0]}</b><span>${a[1]}</span></p>`).join('');
let MAIL=[];
const nm=()=>MEM.mail?'':'Rick';
function fill(){
 $('#gto').textContent=MEM.mail||'rick@example.com';const m=$('.msg.mail');if(m)m.textContent=MEM.mail||'rick@example.com';
 $$('.yn').forEach(e=>e.textContent=MEM.mail?'you':'Rick');
 MAIL=[['t',`Hi${nm()?' '+nm():''},\n`],['t',MEM.topic?`You asked me about ${MEM.topic}. I moved our text thread here.\n`:'I moved our text thread here so it’s easy to find.\n'],['t','Are you free at one of these times?\n'],['h','<span class="slot">Mon 10:00 AM</span>'],['h','<span class="slot">Tue 1:30 PM</span>'],['h','<span class="slot">Wed 4:00 PM</span>\n'],['h','Or <a>pick your own time</a>.\n'],['t','Rather talk? Call me: '+L0.tel+'.\nI’m in weekdays, 9 to 5.\n\n'],['t','Layla Nassar\nFront desk, Lumis']];
 $('#trans').innerHTML=[['you','Hi Layla. I got your text and your email.'],['l','I have both right here.'+(MEM.topic?' You asked about '+esc(MEM.topic)+'.':' You asked what I do.')],['you','Can we do Tuesday?'],['l','Tuesday at 1:30. I’ll send the invite and text you that morning.']].map(a=>`<p class="${a[0]}"><b>${a[0]==='l'?'Layla':MEM.mail?'You':'Rick'}</b>${a[1]}</p>`).join('');typed=-1}
let typed=-1;
const type=k=>{const len=MAIL.reduce((n,a)=>n+(a[0]==='t'?a[1].length:14),0),n=Math.round(k*len);if(n===typed)return;typed=n;let left=n,h='';
 for(const[a,s]of MAIL){if(left<=0)break;if(a==='t')h+=esc(s.slice(0,left));else if(left>=7)h+=s;left-=a==='t'?s.length:14}
 $('#gbodyt').innerHTML=h+(k<1?'<i class="cur"></i>':'')};
fill();

/* resume page in her hands */
$('#uiDoc').innerHTML=`<div class="cv">${resume(L0)}</div>`;

/* she speaks up */
const IM='<span class="ic"><svg viewBox="0 0 24 24"><path fill="#fff" d="M12 3.500c-5.200 0-9.300 3.300-9.300 7.400 0 2.500 1.500 4.700 3.900 6-.2 1.200-.9 2.300-1.700 3 1.700-.1 3.300-.8 4.500-1.800.8.1 1.700.2 2.600.2 5.200 0 9.300-3.300 9.300-7.400S17.200 3.500 12 3.500z"/></svg></span>',GM='<span class="ic g">'+$('.glogo').outerHTML.replace('class="glogo"','')+'</span>';
const NOTES=[
 [14.95,16.35,IM,'Layla Nassar','now','Hey, our state just passed a new privacy law. I’d like a day to study it, so we follow it from day 1. That okay?',['Yes, go ahead','Not yet'],['Thank you. I’ll send you what has to change.','No problem. I’ll ask again Friday.']],
 [15.5,16.35,IM,'Layla Nassar','now','Also, not sure if you want to do a performance review. I’m always trying to be better.',null],
 [18.0,19.75,GM,'Layla Nassar','10:14 PM','<b>Quick idea</b><br>Hey, I think I can build us a missed call tool with Claude Code. Want me to take a stab?',['Yes, build it','Not now'],['On it. You’ll have a first look Monday.','Okay. It’s on my list for later.']],
 [18.7,19.75,GM,'Layla Nassar','10:20 PM','<b>Your goals</b><br>Want to get on a call about KPIs and OKRs? It would help to line up goals with your priorities.',null]];
$('#notes').innerHTML=NOTES.map((n,i)=>`<div class="nt" data-i="${i}"><div class="nh">${n[2]}<div><time>${n[4]}</time><b>${n[3]}</b><p>${n[5]}</p></div></div>${n[6]?`<div class="nb">${n[6].map(b=>`<button type="button">${b}</button>`).join('')}</div>`:''}</div>`).join('');
const nts=$$('.nt');
nts.forEach((e,i)=>[...e.querySelectorAll('.nb button')].forEach((b,j)=>b.addEventListener('click',()=>{e.querySelector('.nb').outerHTML=`<p class="nd">Layla: ${NOTES[i][7][j]}</p>`})));


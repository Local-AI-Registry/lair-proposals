/* The film: every frame is a drawing. Next, a scroll, a swipe or the arrow keys play it, 1 scene at a time. */
(async()=>{
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ss=(t,a,b)=>{const x=cl((t-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,stage=$('#stage'),story=$('#story'),END=32.8,TOT=END,R=REEL,M=R.m,FW=720,FH=1280;
const cv=$('#film'),cx=cv.getContext('2d');
const mobile0=innerWidth<760;
/* her certificate waits for its own lettering, the story does not */
{const d=$('#uiDoc'),c=document.createElement('canvas');c.width=1200;c.height=1500;c.id='cert';c.setAttribute('role','img');c.setAttribute('aria-label','Certificate of originality. Layla Nassar. 1 of 1. No copies. No clones.');d.append(c);const go=()=>{const g=c.getContext('2d');g.clearRect(0,0,1200,1500);CERT(g,1200,1500)};const need=()=>Promise.all(['400 40px Garamond','700 40px Garamond','40px Pinyon'].map(f=>document.fonts.load(f))).then(go,go);window.fontsLater=()=>{window.fontsLater=null;need()}}

/* until the story ends, scrolling plays it. The page below waits. "View candidates" is always the way out */
const root=document.documentElement;let held=!calm&&!location.hash&&scrollY<40;root.classList.toggle('hold',held);
const free=()=>{held=false;root.classList.remove('hold')};window.STORYFREE=free;
/* ---------- the pile of drawings ---------- */
/* full drawings come in packs, nearest to you first. a small copy of the whole story fills any gap */
const pics=new Array(R.n).fill(null),tiny={},bits=new Map(),tinyBits=new Map(),bad={};let dirty=1;
const nap=ms=>new Promise(f=>setTimeout(f,ms)),blob=(b,o,n)=>new Blob([b.subarray(o,o+n)],{type:'image/webp'});
let asJs=0;
const viaJs=n=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=`${n}.js`;e.onload=()=>{try{const x=atob(PK[n]),b=new Uint8Array(x.length);for(let i=0;i<x.length;i++)b[i]=x.charCodeAt(i);delete PK[n];e.remove();ok(b)}catch(q){no(q)}};e.onerror=no;document.head.append(e)});
/* read a pack as it arrives, so each drawing is usable the moment it lands */
const viaBin=async(n,part)=>{const ac=window.AbortController?new AbortController():{abort(){}};let w=setTimeout(()=>ac.abort(),25000);const beat=()=>{clearTimeout(w);w=setTimeout(()=>ac.abort(),20000)};const r=await fetch(`art/${n}-${R.v}.bin`,{signal:ac.signal});beat();if(!r.ok)throw Error(r.status);if(!r.body||!r.body.getReader){const b=new Uint8Array(await r.arrayBuffer());clearTimeout(w);return b}
 const rd=r.body.getReader();let buf=new Uint8Array(1<<20),n2=0;for(;;){const{done,value}=await rd.read();if(done)break;beat();if(n2+value.length>buf.length){const b=new Uint8Array(Math.max(buf.length*2,n2+value.length));b.set(buf.subarray(0,n2));buf=b}buf.set(value,n2);n2+=value.length;part(buf,n2)}clearTimeout(w);return buf.subarray(0,n2)};
const pull=async(n,part)=>{for(let k=0;;k++){try{const b=await(asJs?viaJs(n):viaBin(n,part));part(b,b.length);return 1}catch(e){if(k===0&&navigator.onLine!==false&&!asJs)asJs=2;else{if(asJs===2)asJs=0;if(k>7)return 0;await(navigator.onLine===false?new Promise(f=>addEventListener('online',f,{once:true})):nap(Math.min(8000,500*2**k)))}}}};
const G=Array.from({length:R.g},()=>[]);R.i.forEach((e,i)=>G[e[0]].push(i));const state=new Array(R.g).fill(0);
const packIn=g=>(b,n)=>{for(const i of G[g]){const e=R.i[i];if(!pics[i]&&e[1]+e[2]<=n){pics[i]=blob(b,e[1],e[2]);dirty=1}}};
const lowIn=(b,n)=>{for(const i in R.l){const e=R.l[i];if(!tiny[i]&&e[0]+e[1]<=n){tiny[i]=blob(b,e[0],e[1]);dirty=1}}};
let hereG=0,busyN=0,lowDone=0;const lite=()=>{const c=navigator.connection;return c&&(c.saveData||/2g/.test(c.effectiveType||''))};
const nextPack=()=>{for(let d=0;d<R.g;d++){if(lite()&&d>1)return-1;const a=hereG+d,b=hereG-d;if(a<R.g&&!state[a])return a;if(b>=0&&!state[b]&&d<=1)return b}return state.findIndex(x=>!x)};
const pump=()=>{if(!lowDone)return;while(busyN<2){const g=nextPack();if(g<0)return;state[g]=1;busyN++;pull('film'+g,packIn(g)).then(ok=>{busyN--;state[g]=ok?2:0;if(ok)pump();else setTimeout(pump,5000)})}};
const open1=b=>window.createImageBitmap?createImageBitmap(b):new Promise((ok,no)=>{const i=new Image(),u=URL.createObjectURL(b);i.onload=()=>{URL.revokeObjectURL(u);ok(i)};i.onerror=no;i.src=u});
/* keep only the drawings near the page you are on ready to show, so phones never run out of room */
const get=(map,src,i,key)=>{if(!src||map.has(i)||bad[key+i]>2)return;map.set(i,null);open1(src).then(b=>{if(map.has(i)){map.set(i,b);dirty=1}else b.close&&b.close()}).catch(()=>{map.delete(i);bad[key+i]=(bad[key+i]||0)+1})};
const trim=(map,keep,max)=>{if(map.size>max)for(const[k,b]of map)if(b&&!keep(k)){b.close&&b.close();map.delete(k)}};
let dir=1;const AH=mobile0?9:12,BK=mobile0?4:5;
function near(i){hereG=R.i[i][0];if(!state[hereG]||!state[Math.min(R.g-1,hereG+1)])pump();for(let d=0;d<=AH;d++){const a=i+d*dir,b=i-d*dir;if(a>=0&&a<R.n)get(bits,pics[a],a,'f');if(d<BK&&b>=0&&b<R.n)get(bits,pics[b],b,'f')}
 trim(bits,k=>(k-i)*dir>=-BK-1&&(k-i)*dir<=AH+1,AH+BK+3);if(!bits.get(i)){const a=Math.floor(i/5)*5;for(const k of[a,Math.min(R.n-1,a+5),a-5])if(tiny[k])get(tinyBits,tiny[k],+k,'t');trim(tinyBits,k=>Math.abs(k-i)<16,14)}else trim(tinyBits,()=>0,6)}
/* the right drawing, or the closest one we have */
const best=i=>{if(bits.get(i))return[i,bits.get(i)];for(let d=1;d<3;d++)for(const k of[i-d,i+d])if(bits.get(k))return[k,bits.get(k)];let r=null,n=1e9;for(const m of[tinyBits,bits])for(const[k,b]of m)if(b&&Math.abs(k-i)<n){n=Math.abs(k-i);r=[k,b]}return r};
{const im=$('#first');if(!im.complete)await new Promise(f=>{im.onload=im.onerror=f});if(!im.naturalWidth)throw Error('first drawing');bits.set(0,im);await document.fonts.load('500 40px Geist').catch(()=>{})}
/* pictures for the end of the page wait until the story is in */
const later=()=>{if(later.d)return;later.d=1;document.body.classList.add('later');$$('[data-later]').forEach(e=>{e.src=e.dataset.later;e.removeAttribute('data-later')})};
pull('low',lowIn).then(()=>{lowDone=1;pump();later()});setTimeout(later,15000);

/* ---------- which drawing belongs to which moment ---------- */
const KEY=[[0,0],[.22,0],[.85,M.m0],[1.7,M.a0],[2.0,M.up],[2.9,M.phone],[5.1,M.walk1],[7.35,M.laptop],[9.55,M.laptop+9],[9.9,M.call+4],[11.45,M.wall-26],[12.0,M.wallhold],[13.95,M.write-1],[14.7,M.writehold],[16.5,M.dusk],[17.75,M.night],[20.0,M.home-1],[22.05,R.n-1],[99,R.n-1]];
const look=t=>{let i=0;while(KEY[i+1][0]<=t)i++;const a=KEY[i],b=KEY[i+1];return mix(a[1],b[1],cl((t-a[0])/(b[0]-a[0])))};
/* where to look on each drawing: zoom, x, y. zoom 1 = the drawing fills the stage */
const CAM=[[0,'P'],[.22,'P'],[.8,1,.5,.40],[1.2,1,.5,.40],[1.8,1,.46,.46,.50],[2.35,1,.5,.44],[2.95,1.95,.668,.468,.520],[4.95,1.95,.668,.468,.520],[5.35,1,.5,.42],[6.3,1,.5,.46,.56],[7.3,1,.5,.42],[7.7,1.12,.60,.45],[9.5,1.12,.60,.45],[9.95,1.05,.5,.42],[10.3,1,.5,.33,.30],[11.2,1,.5,.36,.30],[11.55,1,.5,.44],[12.1,1.95,.572,.284,0,1.58],[13.9,1.95,.572,.284,0,1.58],[14.3,1,.5,.44],[15.0,1,.5,.40],[16.6,1,.5,.40],[17.6,1,.5,.50],[18.2,1.16,.52,.60,.66],[19.9,1.16,.52,.60,.66],[20.4,1,.5,.52],[21.4,1,.5,.42],[22.05,'P'],[99,'P']];
/* K = how much the whole stage is scaled, so every screen gets the same picture at its own size. HT = what the top bar covers, NV = what the buttons cover */
const TALL=matchMedia('(max-width:499px),(max-aspect-ratio:1/1)');
let low=false,TB=0,vw=0,vh=0,mob=0,cur=0,PR=1,K=1,HT=72,NV=92,ww=0,wh=0;
const eb=()=>{const b=box();return!mob?b:b[0]<0?[-70,176,vw+140,vh-176+80]:[b[0],176,b[2],vh-176+80]};
const box=()=>{if(mob){const y=184,w=Math.min(vw*1.07,Math.max(417,(vh-y)*.74));return[(vw-w)/2,y,w,vh-y+vh*.03]}const h=vh*1.02-HT+16,w=Math.min(vw*.62,h*.90);return[vw*.68-w/2,HT-16,w,h]};
/* the opening and closing portrait sits exactly where the real iPad picks it up */
const PB=()=>mob?{x:vw/2,y:(290+vh-TB)/2,w:Math.min(vw*1.08,vh-TB-280,560)}:{x:vw*.68,y:HT-10+(vh-HT+10)*.53,w:Math.min((vh-HT+10)*1.04,vw*.60)};
const place=k=>{const b=box();if(k[2]===.668){const room=mob?Math.max(262,vh-TB-204-146):vh-HT-28,s=Math.min(Math.max(b[2]/FW,b[3]/FH)*k[1],room/350);return[s,b[0]+b[2]/2-.668*FW*s,(mob?202+room/2:HT+room/2)-.468*FH*s]}if(k[1]==='P'){const p=PB(),s=p.w/1060;return[s,p.x-p.w/2+170*s,p.y-p.w/2]}
 const s=Math.min(Math.max(b[2]/FW,b[3]/FH)*(!mob&&k[5]||k[1]),mob&&k[2]===.572?(vh-TB-204)/425:99);let x=b[0]+b[2]/2-k[2]*FW*s,y=b[1]+b[3]/2-(mob&&k[4]||k[3])*FH*s;x=Math.min(b[0],Math.max(b[0]+b[2]-FW*s,x));y=Math.min(b[1],Math.max(b[1]+b[3]-FH*s,y));return[s,x,y]};
const camAt=t=>{let i=0;while(CAM[i+1][0]<=t)i++;const A=CAM[i],Z=CAM[i+1],a=place(A),z=place(Z),e=ss(t,A[0],Z[0]),s=a[0]*Math.pow(z[0]/a[0],e),u=Math.abs(z[0]/a[0]-1)<.01?e:(s-a[0])/(z[0]-a[0]);return[s,mix(a[1],z[1],u),mix(a[2],z[2],u)]};

/* ---------- the torn pencil edge ---------- */
let edge=null;const rs=n=>()=>(n=n*16807%2147483647)/2147483647;
function tear(w,h,m){const c=document.createElement('canvas'),q=3,W=c.width=Math.ceil(w/q),H=c.height=Math.ceil(h/q),g=c.getContext('2d'),D=g.createImageData(W,H),r=rs(41),T=256,n=new Float32Array(T*T);for(let i=0;i<n.length;i++)n[i]=r();
 const at=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b),N=(p,o)=>n[((o%T+T)%T)*T+(p%T+T)%T];return(N(i,j)*(1-u)+N(i+1,j)*u)*(1-v)+(N(i,j+1)*(1-u)+N(i+1,j+1)*u)*v},M=m/q,k=390*PR/q;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=Math.min(x,y,W-1-x,H-1-y)/M;let a=1;if(d<1.7){const X=x/k*390,Y=y/k*390,u=X*.64-Y*.77,v=X*.77+Y*.64,z=at(u/46,v/3.4)*.5+at(u/19+40,v/1.7+9)*.32+at(u/90+80,v/9)*.18;const e=(d-.42+(z-.5)*1.25)/.42;a=e<=0?0:e>=1?1:e*e*(3-2*e);if(d<.12)a*=d/.12}D.data[(y*W+x)*4+3]=a*255}g.putImageData(D,0,0);return c}
/* paper tooth, drawn at the screen's own sharpness so close shots stay crisp */
let tooth=null;const grain=()=>{if(tooth)return tooth;const c=document.createElement('canvas'),n=c.width=c.height=320,g=c.getContext('2d'),r=rs(19),D=g.createImageData(n,n);for(let i=0;i<n*n;i++){const v=128+(r()-.5)*92;D.data[i*4]=D.data[i*4+1]=D.data[i*4+2]=v;D.data[i*4+3]=255}g.putImageData(D,0,0);g.lineCap='round';for(let i=0;i<1500;i++){const x=r()*n,y=r()*n,l=7+r()*20,b=r()<.5?40:225;g.strokeStyle=`rgba(${b},${b},${b},${.10+r()*.24})`;g.lineWidth=.8+r()*1.1;for(const[p,o]of[[0,0],[n,0],[0,n],[-n,0],[0,-n]]){g.beginPath();g.moveTo(x+p,y+o);g.lineTo(x+p-l*.62,y+o+l*.78);g.stroke()}}return tooth=cx.createPattern(c,'repeat')};
/* first look: her portrait is pencilled in, stroke by stroke */
let INKS=null,inkC=null,inkN=0;function pencil(p){if(!INKS){const r=rs(31),b=PB(),q=PR;INKS=[];for(let i=0;i<620;i++){const a=r()*6.283,d=Math.sqrt(r())*b.w*.74*q;INKS.push([b.x*q+Math.cos(a)*d,(b.y-b.w*.06)*q+Math.sin(a)*d,(60+r()*120)*q,d+r()*b.w*.35*q,(5+r()*11)*q])}INKS.sort((a,b)=>a[3]-b[3]);inkC=document.createElement('canvas');inkC.width=cv.width;inkC.height=cv.height;inkN=0}
 const g=inkC.getContext('2d'),n=Math.round(cl(p)*INKS.length);g.lineCap='round';for(;inkN<n;inkN++){const[x,y,l,,w]=INKS[inkN];g.lineWidth=w;g.beginPath();g.moveTo(x+l*.32,y-l*.385);g.lineTo(x-l*.32,y+l*.385);g.stroke()}return inkC}

/* ---------- lock real screens onto drawn ones ---------- */
function pin(el,w,h,c,o){const on=o>.01&&!!c;if(el.on!==on){el.on=on;el.style.visibility=on?'visible':'hidden'}if(!on)return;el.style.opacity=o;
 const[a,b,d,e]=c,X=a[0]-b[0]+d[0]-e[0],Y=a[1]-b[1]+d[1]-e[1],x1=b[0]-d[0],x2=e[0]-d[0],y1=b[1]-d[1],y2=e[1]-d[1],D=x1*y2-x2*y1,g=(X*y2-x2*Y)/D,k=(x1*Y-X*y1)/D;
 const A=b[0]-a[0]+g*b[0],B2=e[0]-a[0]+k*e[0],C=a[0],D2=b[1]-a[1]+g*b[1],E=e[1]-a[1]+k*e[1],F=a[1];el.style.transform=`matrix3d(${A/w},${D2/w},0,${g/w},${B2/h},${E/h},0,${k/h},0,0,1,0,${C},${F},0,1)`}
const quad=(i,C)=>{const q=R.q[i];return q&&[0,2,4,6].map(k=>[C[1]+q[k]*C[0],C[2]+q[k+1]*C[0]])},lerpQ=(a,b,k)=>a.map((p,i)=>[mix(p[0],b[i][0],k),mix(p[1],b[i][1],k)]),rectQ=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
/* ---------- words ---------- */
/* texts and talk arrive 1 by 1, as fast as a person reads the line before. the film only says when to begin */
let atOnce=0;const readMs=e=>Math.max(800,Math.min(1900,500+e.textContent.trim().split(/\s+/).length*150));
const talker=(els,first)=>{const T={i:0,tm:0,done:0},step=()=>{T.tm=0;const e=els[T.i++];e&&e.classList.add('on');if(T.i<els.length)T.tm=setTimeout(step,readMs(e));else{T.done=1;dirty=1}};
 T.run=()=>{if(T.done||T.tm)return;if(atOnce||calm)return T.all();T.tm=setTimeout(step,first)};
 T.all=()=>{if(T.done)return;clearTimeout(T.tm);T.tm=0;els.forEach(e=>e.classList.add('on'));T.i=els.length;T.done=1;dirty=1};
 T.reset=()=>{if(!T.i&&!T.tm&&!T.done)return;clearTimeout(T.tm);T.tm=T.i=T.done=0;els.forEach(e=>e.classList.remove('on'))};return T};
const TEXTS=talker([...chat.children],250),CALL=talker([...$('#trans').children],500);
const words=$$('.w'),WT=[[1.6,2.4],[5.2,6.6],[11.6,12.4],[14.0,14.8],[16.9,17.8],[21.3,22.0]];
const CAPS=[[0,2.0,''],[2.0,5.2,'Text her. She texts back.'],[5.2,11.6,'Text, email or call. 1 memory.'],[11.6,14.05,'Only 1 Layla. No copies.'],[14.05,16.6,'She speaks up before you ask.'],[16.6,20.4,'After 5, she learns and builds.'],[20.4,99,'Meet her at the front desk.']];
let capNow='';const pop=(id,on)=>$(id).classList.toggle('on',!!on);
let ink=1,inkAt=0,ready=0,lastP=-1,lastKey='';
let slow=0;function size(force){const w=story.clientWidth,h=story.clientHeight;if(force!==1&&w===ww&&Math.abs(h-wh)<(TALL.matches?120:1)&&wh)return;ww=w;wh=h;mob=TALL.matches?1:0;low=!mob&&h<560;
 K=mob?cl(Math.min(w/480,h/800),1,4):low?cl(Math.min(h/400,w/844),.7,1.3):cl(Math.min(w/1190,h/780),.72,4);
 vw=w/K;vh=h/K;HT=(w<760?56:64)/K+8;NV=low?0:100;stage.style.width=vw+'px';stage.style.height=vh+'px';stage.style.transform=K===1?'none':`scale(${K})`;stage.style.setProperty('--sw',vw/100+'px');stage.style.setProperty('--sh',vh/100+'px');stage.style.setProperty('--ht',HT+'px');
 TB=mob?parseFloat(getComputedStyle($('#tbp')).height)||0:0;/* TB is what the buttons cover on a phone */document.body.classList.toggle('low',low);PR=K*Math.min(devicePixelRatio||1,[2,1.5,1.25,1.25][slow]);if(vw*vh*PR*PR>4.2e6)PR=Math.sqrt(4.2e6/(vw*vh));cv.width=Math.round(vw*PR);cv.height=Math.round(vh*PR);const b=eb().map(x=>x*PR);edge=tear(Math.round(b[2]),Math.round(b[3]),Math.min(b[2],b[3])*(mob?.075:.085));INKS=null;lastKey='';dirty=1}
/* the glass of the iPad in the photo, and what the camera looks at on it */
const DW=1200,DH=764,GLASS=[[464,345],[1334,345],[1355,914],[443,914]];
const HM=(()=>{const[a,b,d,e]=GLASS,X=a[0]-b[0]+d[0]-e[0],Y=a[1]-b[1]+d[1]-e[1],x1=b[0]-d[0],x2=e[0]-d[0],y1=b[1]-d[1],y2=e[1]-d[1],D=x1*y2-x2*y1,g=(X*y2-x2*Y)/D,k=(x1*Y-X*y1)/D;return[(b[0]-a[0]+g*b[0])/DW,(b[1]-a[1]+g*b[1])/DW,g/DW,(e[0]-a[0]+k*e[0])/DH,(e[1]-a[1]+k*e[1])/DH,k/DH,a[0],a[1]]})();
$('#dash').style.transform=`matrix3d(${HM[0]},${HM[1]},0,${HM[2]},${HM[3]},${HM[4]},0,${HM[5]},0,0,1,0,${HM[6]},${HM[7]},0,1)`;
const onGlass=(x,y)=>{const w=HM[2]*x+HM[5]*y+1;return[(HM[0]*x+HM[3]*y+HM[6])/w,(HM[1]*x+HM[4]*y+HM[7])/w]};
const boxIn=s=>{let e=$(s),x=0,y=0;const w=e.offsetWidth,h=e.offsetHeight;while(e&&e.id!=='dash'){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}return[x,y,w,h]};
const LOB={c:[896.5,216.5],w:175};let TIL={c:[0,0],w:100},SPOT={};
function measure(){const t=boxIn('#tile img'),a=onGlass(t[0],t[1]+t[3]/2),b=onGlass(t[0]+t[2],t[1]+t[3]/2);TIL={c:[(a[0]+b[0])/2,(a[1]+b[1])/2],w:b[0]-a[0]};for(const i of[1,2,3])SPOT[i]=boxIn(`[data-p="${i}"]`)}
function glass(t){
 const side=!mob,B=side?[vw*.69,(HT+vh)/2,vw*.55,vh-HT-36]:[vw/2,(190+vh)/2,vw*.92,vh-190-16],spot=i=>{const b=SPOT[i];return{c:onGlass(b[0]+b[2]/2,b[1]+b[3]/2),s:Math.min(B[2]/(b[2]*.745),B[3]/(b[3]*.745)),x:B[0],y:B[1]}},top=i=>{const p=spot(i);if(!side)p.y=Math.min(p.y,212+SPOT[i][3]*.745*p.s/2);return p};
 const pb=PB(),on=q=>({c:q.c,s:pb.w/q.w,x:pb.x,y:pb.y});
 const dsk=side?{c:[896,280],s:Math.max(vh/1200,vw/1800)*1.02,x:vw*.60,y:0}:{c:[1000,280],s:Math.max(vw/700,(vh-212)/1094),x:vw/2,y:0};if(!side)dsk.y=212+(280-105)*dsk.s;if(side){dsk.x=Math.min(896*dsk.s,Math.max(vw-904*dsk.s,dsk.x));dsk.y=Math.min(280*dsk.s,Math.max(vh-920*dsk.s,vh*.34))}
 const all=side?{c:[899,630],s:Math.min(vw*.60/960,(vh-HT-20)/620),x:vw*.68,y:(HT+vh)/2}:{c:[899,630],s:Math.min(vw*.98/950,(vh-TB-215)/620),x:vw/2,y:(200+vh-TB)/2};
 const end=side?{c:[899,620],s:Math.max(vh/1200,vw/1800),x:vw/2,y:vh*.42}:{c:[899,630],s:Math.min(vw*.98/950,(vh-TB-305)/620),x:vw/2,y:(110+vh-TB)/2};
 const lob=on(LOB),K=t<25.3?[[22.3,lob],[23.4,dsk],[24.4,dsk],[25.3,lob],[99,lob]]:[[25.3,on(TIL)],[26.45,all],[26.9,all],...[[27.45,1],[28.2,1],[28.8,2],[29.5,2],[30.05,3],[30.75,3]].map(a=>[a[0],top(a[1])]),[31.85,end],[99,end]];
 let i=0;while(K[i+1][0]<=t)i++;const A=K[i][1],Z=K[i+1][1],e=ss(t,K[i][0],K[i+1][0]),s=A.s*Math.pow(Z.s/A.s,e);
 /* pan in step with zoom, so it feels like 1 push of a hand */
 const u=Math.abs(Z.s/A.s-1)<.02?e:(s-A.s)/(Z.s-A.s),X=mix(A.x-A.c[0]*A.s,Z.x-Z.c[0]*Z.s,u),Y=mix(A.y-A.c[1]*A.s,Z.y-Z.c[1]*Z.s,u);
 const k=side?ss(t,30.75,31.85):0;return{x:mix(X,Math.min(0,Math.max(vw-1800*s,X)),k),y:mix(Y,Math.min(0,Math.max(vh-1200*s,Y)),k),s}}
const b0=x=>x?x[1].width:0;
function draw(t,now){
 STORY.t=t;
 /* her drawing becomes 1 live tile on your dashboard, on a real iPad */
 const ph=$('#photo'),pf=$('#pf'),nc=$('#ncard'),end=t>22.3;cv.style.visibility=end?'hidden':'visible';
 if(end||t>22.02){const c=glass(Math.max(t,22.3)),desk=t<25.3,k=desk?ss(t,22.4,23.0)*(1-ss(t,24.7,25.2)):ss(t,25.4,26.0);ph.classList.toggle('lob',desk);ph.style.visibility=k>0?'visible':'hidden';ph.style.opacity=k;ph.style.transform=`translate(${c.x}px,${c.y}px) scale(${c.s})`;
  const q=desk?LOB:TIL,w=q.w*c.s;pf.style.visibility=k<1?'visible':'hidden';pf.style.opacity=ss(t,22.06,22.26)*(1-ss(k,.55,1));pf.style.width=pf.style.height=w+'px';pf.style.transform=`translate(${c.x+q.c[0]*c.s-w/2}px,${c.y+q.c[1]*c.s-w/2}px)`;
  const nk=desk?ss(t,23.15,23.5)*(1-ss(t,24.35,24.6)):0;nc.style.visibility=nk>0?'visible':'hidden';nc.style.opacity=nk;if(nk>0){const h=nc.offsetHeight,W=nc.offsetWidth;nc.style.transform=low?`translate(${vw*.535}px,${vh-h*.62-14}px) scale(.62)`:`translate(${Math.max(12,Math.min(vw-W-12,c.x+896*c.s-W/2))}px,${Math.min(vh-TB-h-18,c.y+456*c.s+(mob?16:22))+(1-nk)*16}px)`}}
 else for(const e of[ph,pf,nc])e.style.visibility='hidden';
 const f=Math.round(look(t)),C=camAt(t);near(f);const bb=best(f),i=bb?bb[0]:f;if(t>8&&window.fontsLater)fontsLater();if(t>9)later();
 {const p=mix(R.p[Math.floor(look(t))],R.p[Math.min(R.n-1,Math.floor(look(t))+1)],look(t)%1);if(Math.abs(p-lastP)>.002){lastP=p;const c=[246,245,243].map(x=>Math.round(x*p)),s='rgb('+c+')';stage.style.background=s;stage.style.setProperty('--vc',s);document.body.classList.toggle('night',p<.55);document.body.classList.toggle('mid',p>=.55&&p<.93)}}
 const key=[i,b0(bb),...C.map(x=>x.toFixed(2)),ink.toFixed(3),t>22.0?t.toFixed(2):''].join();
 if(!end&&(key!==lastKey||dirty)){lastKey=key;dirty=0;const q=PR,b=bb&&bb[1];cx.globalCompositeOperation='source-over';cx.globalAlpha=1;cx.clearRect(0,0,cv.width,cv.height);
  if(b){cx.imageSmoothingQuality='high';cx.drawImage(b,C[1]*q,C[2]*q,FW*C[0]*q,FH*C[0]*q);
   if(slow<3){cx.globalCompositeOperation='overlay';cx.globalAlpha=.10+.20*cl((C[0]*q-.9)/2.4);cx.fillStyle=grain();{const x=Math.max(0,C[1]*q),y=Math.max(0,C[2]*q);cx.fillRect(x,y,Math.min(cv.width,(C[1]+FW*C[0])*q)-x,Math.min(cv.height,(C[2]+FH*C[0])*q)-y)}cx.globalAlpha=1}
   const kp=Math.max(1-ss(t,.22,.75),ss(t,21.4,22.05));cx.globalCompositeOperation='destination-in';
   {const p=PB(),B0=eb(),B1=[p.x-p.w*.352,p.y-p.w*.545,p.w*.704,p.w*.985],b=B0.map((x,i)=>mix(x,B1[i],kp));if(!mob){const q=b[2]*.075*ss(t,11.6,12.05)*(1-ss(t,13.95,14.3));b[0]+=q;b[2]-=q}if(kp>0){const l=C[1]-.012*vw,rr=C[1]+FW*C[0]+.012*vw,x1=l>0?Math.max(b[0],l):b[0],x2=rr<vw?Math.min(b[0]+b[2],rr):b[0]+b[2];b[0]=x1;b[2]=x2-x1}cx.drawImage(edge,...b.map(x=>x*q));}
   if(ink<1)cx.drawImage(pencil(ink),0,0);
   if(t>22.06){cx.globalCompositeOperation='destination-out';cx.globalAlpha=ss(t,22.1,22.28);cx.fillRect(0,0,cv.width,cv.height);cx.globalAlpha=1}}}
 /* real screens on the drawn ones */
 {const q=quad(Math.min(M.walk1+7,Math.max(M.phone-9,i)),C),e=$('#uiPhone');pin(e,330,790,q,i>=M.phone-9&&i<=M.walk1+7&&t>2.3&&t<6?ss(i,M.phone-9,M.phone-2)*(1-ss(i,M.walk1+2,M.walk1+7)):0)}
 {const k=ss(t,7.75,8.3)*(1-ss(t,9.15,9.6)),mw=mob?390:620,mh=$('#uiMail').offsetHeight||600,z=mob?Math.min(1.25,(vw-24)/mw,(vh-TB-226)/mh):Math.min(1.1,(vh-HT-44)/mh,vw*.54/mw),x=mob?vw/2:vw*.67,y0=mob?208:HT+(vh-HT-mh*z)/2;
  pin($('#uiMail'),mw,mh,rectQ(x-mw*z/2,mix(vh+40,y0,k),mw*z,mh*z),k>0?1:0);$('#uiMail').classList.toggle('in',t>8.0&&t<9.6)}
 {const e=$('#uiDock'),o=ss(t,10.0,10.25)*(1-ss(t,11.3,11.5)),w=mob?Math.min(vw-32,360):330,h=e.offsetHeight;const on=o>.01;if(e.on!==on){e.on=on;e.style.visibility=on?'visible':'hidden'}if(on){e.style.width=w+'px';e.style.opacity=mob?1:o;e.style.transform=mob?`translate(${(vw-w)/2}px,${mix(vh+20,vh-TB-88-h,o)}px)`:`translate(${clampX(vw*.02)}px,${cardTop($('#uiDock').offsetHeight+66)+(1-o)*20}px)`}}
 {const j=Math.min(M.write+3,Math.max(M.wall,i));pin($('#uiDoc'),420,602,quad(j,C),i>=M.wall&&i<=M.write+4?ss(t,11.75,11.95)*(1-ss(t,13.94,14.04)):0);const k=ss(t,12.85,13.05);$('#cert').style.opacity=1-k;$('#uiDoc .rv').style.opacity=k}
 if(t<2.4){if(TEXTS.i)[...chat.children].forEach(e=>e.classList.remove('on'));TEXTS.reset()}else if(t>4.95){TEXTS.all();[...chat.children].forEach(e=>e.classList.add('on'))}else if(t>3.1)TEXTS.run();chat.style.paddingBottom='8px';
 pop('#textpop',t>4.8&&t<4.96&&TEXTS.done);
 if(t<9.9)CALL.reset();else if(t>11.6)CALL.all();else if(t>10.2)CALL.run();
 pop('#callpop',t>10.15&&t<11.35);
 NOTES.forEach((n,i)=>nts[i].classList.toggle('on',t>n[0]&&t<n[1]));
 const N=$('#notes'),on=nts.find(e=>e.classList.contains('on'));if(on)N.h=on.offsetHeight;{const h=N.h||200;if(mob){const z=Math.min(1,(vw-24)/360,Math.max(.8,(vh-TB-320)/h));N.style.transform=`translate(${(vw-360*z)/2}px,${vh-TB-14-h*z}px) scale(${z})`}else{const y=cardTop(low?h*.8:h),z=Math.min(1,vw*.31/360,(vh-NV-y-12)/h);N.style.transform=`translate(${clampX(vw*.02)}px,${y}px) scale(${z})`}}
 /* words */
 words.forEach((w,i)=>w.style.setProperty('--p',ss(t,...WT[i]).toFixed(3)));
 $('#book').style.transform=`scale(${low?mix(.58,.44,ss(t,.75,1.7)):mix(1,mob?.60:.56,ss(t,.75,1.7))})`;$('#book').style.opacity=1-ss(t,24.9,25.15);
 $('#veil').style.opacity=(!mob&&t<22.4?0:1)*ss(t,1.2,1.8)*(1-ss(t,24.95,25.2)*(1-ss(t,25.95,26.3)))*(1-(mob?0:ss(t,30.8,31.4)))*(mob||t>25.6?1:.94);
 if(end)dirty=0;
 const c=(CAPS.find(c=>t>=c[0]&&t<c[1])||[0,0,''])[2];if(c!==capNow){capNow=c;const e=$('#cap');e.style.opacity=0;setTimeout(()=>{e.textContent=capNow;e.style.opacity=1},calm?0:200)}
 const m=$('#meet');m.style.opacity=ready&&ink>.75?1-ss(t,.3,.7):0;
 bar.classList.toggle('in',!!ready&&ink>.9);
 const st=t<26.15?-1:t<27.1?0:t<28.45?1:t<29.7?2:t<30.9?3:t<31.4?-1:4;document.body.classList.toggle('dash-on',t>25.7&&(mob||t<31.5));document.body.classList.toggle('real',!mob&&(t>31.1||t>25.05&&t<26.0));$$('.tl').forEach((e,i)=>e.classList.toggle('on',i===st));$('#dash').dataset.f=st>0&&st<4?st:'';
 if(t>24){autoJump(t>27.75&&t<31.1);const D=$('#dash').style;D.setProperty('--m',t<29.7||t>31?0:1-ss(t,29.8,30.6));D.setProperty('--g',t<28.3||t>29.7?1:ss(t,28.3,28.8))}
 pop('#cta',t>31.85);
 if(!mob){const p=$('#textpop'),q=$('#callpop'),dk=$('#uiDock');p.style.left=q.style.left=clampX(vw*.02)+'px';p.style.top=cardTop(p.offsetHeight)+'px';q.style.top=cardTop(dk.offsetHeight+66)+dk.offsetHeight+12+'px';p.style.width=q.style.width=Math.min(340,vw*.31)+'px'}
}
/* cards sit under the words, and never off the bottom */
const cardTop=h=>{const b=low?204:84+$('#book').offsetHeight*.56+22;return Math.max(b,Math.min(Math.max(vh*.50,390),vh-NV-h-16))};
const clampX=x=>Math.max(16,Math.min(28,x));
/* the scenes. t = where each one rests, s = how many seconds it takes to get there */
const STOPS=[[0,0],[4.88,8],[9.1,5],[11.15,4],[12.7,2.6],[13.6,1.6],[15.4,3.4],[16.2,1.4],[18.65,4],[19.6,1.4],[24.2,6],[26.7,3.6],[28,2],[29.3,2],[30.6,2],[TOT,2.6]];
let at=0,want=0,run=null;const goal=()=>want;
const bar=$('#go'),nx=$('#next'),bk=$('#back'),dots=$('#dots');dots.innerHTML=STOPS.slice(1).map(()=>'<i></i>').join('');
const face=()=>{const e=at===STOPS.length-1;nx.firstChild.textContent=at?e?'See every agent':'Next':'Start her day';bk.hidden=!at;[...dots.children].forEach((d,i)=>d.classList.toggle('on',i<at));dots.setAttribute('aria-label',at?`Scene ${at} of ${STOPS.length-1}`:'');document.body.classList.toggle('last',e)};
/* the film as 1 long strip. each scene takes W of scrolling to reach, then holds still for REST of it.
   s = where you are on the strip, aim = where your hand has pulled it */
const W=[0,1.9,1.2,1,1,.55,1,.55,1.2,.55,1.5,1,.65,.65,.65,.9],REST=.26,LAST=STOPS.length-1,A=[0],Z=[REST/2];for(let i=1;i<=LAST;i++){A[i]=Z[i-1]+W[i];Z[i]=A[i]+(i<LAST?REST:0)}
const mid=i=>i===LAST?A[i]:i?(A[i]+Z[i])/2:0,on=x=>{let i=0;while(i<LAST&&x>=A[i+1]-.001)i++;return i};
/* leaves and arrives gently, steady in between */
const timeAt=x=>{const i=on(x);if(x<=Z[i]||i===LAST)return STOPS[i][0];const k=(x-Z[i])/W[i+1];return mix(STOPS[i][0],STOPS[i+1][0],k*.45+ss(k,0,1)*.55)};
/* how fast the film may run, in film seconds a second. slow where words appear, quicker where she only walks */
const PACE=[[0,1.2],[2.9,1.5],[4.9,1.5],[7.7,1.2],[9.1,1.6],[10,1.2],[11.2,1.3],[14.5,1.1],[16.3,1.4],[17.9,.9],[19.6,1.6],[22.3,1.25],[24.2,1.2],[26.7,.85],[30.6,1.2]];
const pace=t=>{let p=PACE[0][1];for(const[a,b]of PACE)if(t>=a-.001)p=b;return p},cap=(x,d)=>{const g=Math.abs(timeAt(x+d*.02)-timeAt(x))/.02;return Math.min(MAX,g>.01?pace(timeAt(x)+d*.02)*(d<0?2.4:1)/g:MAX)};
/* a scene with words holds a moment, so a long scroll can't race through it */
const HOLD=[0,2200,1600,1900,900,1400,1600,1300,1600,1300,900,1100,1100,1200,1100,0];let came=0;
const MAX=1.5;let s=0,aim=0,vel=0,rest=1,lastPush=0,heading=1,down=0,stopAt=99;
const to=(i,quick)=>{if(!ready)show(0);if(i>LAST)return free(),scrollTo({top:$('#candidates').getBoundingClientRect().top+scrollY-10,behavior:calm?'auto':'smooth'});i=Math.max(0,i);atOnce=quick?1:0;const end=mid(i);rest=1;vel=0;if(calm||quick){run=null;s=aim=end;want=timeAt(s);if(quick)cur=want;at=i;face();dirty=1;return}
 run={end,fast:run&&run.end===end?1.6:1};aim=end};
const moving=()=>run&&run.end>s&&on(s+.02)<on(run.end+.02),nextStop=()=>moving()?on(run.end+.02):on(s+.02)+1,prevStop=()=>{const x=run&&run.end<s?run.end:s,i=on(x);return x>Z[i]+.05?i:i-1};
/* a push moves the film by that much. it never runs more than 1 scene ahead of what you see */
function push(d,tail){const n=performance.now();if(run){run=null;aim=s}heading=d>0?1:-1;if(tail&&d>0){if(stopAt===99)stopAt=on(s)<LAST?A[on(s)+(s>Z[on(s)]+.02||aim>Z[on(s)]+.02?1:0)]+.1:A[LAST]}else stopAt=99;
 const h=on(s+.02),g=d<0?99:s<=Z[h]+.001&&n-came<HOLD[h]?Z[h]:h<LAST?Z[h+1]:A[LAST];aim=cl(aim+d,Math.max(0,s-1.1),Math.min(A[LAST],s+1.1,stopAt,Math.max(g,s)));rest=0;lastPush=n}
let tapped=0;const tap=()=>{const n=performance.now();if(n-tapped<450)return;tapped=n;to(nextStop())};nx.addEventListener('click',tap);bk.addEventListener('click',()=>to(prevStop()));$('#film').addEventListener('click',tap);
addEventListener('keydown',e=>{if(/^(INPUT|TEXTAREA)$/.test(e.target.tagName)||/^(BUTTON|A)$/.test(e.target.tagName)&&(e.key===' '||e.key==='Enter')||scrollY>wh*.5||$('#reader').classList.contains('open'))return;const k=e.key;if(k==='ArrowRight'||k==='Enter'||held&&(k==='ArrowDown'||k==='PageDown'||k===' '&&!e.shiftKey)){e.preventDefault();e.repeat||go(1)}if(k==='ArrowLeft'||held&&(k==='ArrowUp'||k==='PageUp'||k===' '&&e.shiftKey)){e.preventDefault();e.repeat||go(-1)}});
function go(d){ready?to(d>0?nextStop():prevStop()):show(0)}
const done=()=>s>=A[LAST]-.01;
/* wl = last event, pk = the strongest push in this flick. the coasting after a flick can finish a scene but not start the one after */
let wl=0,pk=0,wa=0,mute=0;addEventListener('wheel',e=>{if(!held||e.ctrlKey)return;const n=performance.now(),d=e.deltaY*(e.deltaMode===1?30:e.deltaMode===2?400:1),q=Math.abs(d),gap=n-wl,fresh=gap>130||q>wa*1.6+12;wl=n;if(gap>130&&n-came>500)came=0;if(gap>130||fresh)pk=0;wa=gap>130?q:wa*.6+q*.4;pk=Math.max(pk,q);
 if(done()&&d>0){if(fresh&&n-doneAt>250){free();return}e.preventDefault();return}
 e.preventDefault();if(Math.abs(e.deltaX)>q||q<1)return;if(!ready){show(0);mute=n+500;return}if(n<mute)return;push(cl(d,-160,160)/(q>=100&&gap>32&&Math.abs(e.wheelDeltaY||120)%120===0?250:430),pk>24&&q<pk*.4)},{passive:false});
let ty=null,tx=0,tv=0,tt=0,axis=0,doneAt=0;addEventListener('touchstart',e=>{const p=e.touches[0];if(!held||e.touches.length>1){ty=null;return}ty=p.clientY;tx=p.clientX;tv=axis=0;tt=performance.now();down=1;if(tt-came>500)came=0;if(done()&&tt-doneAt>250)axis=3},{passive:true});
addEventListener('touchmove',e=>{if(!held||ty===null||e.touches.length>1)return;const p=e.touches[0],d=ty-p.clientY;if(!axis){if(Math.abs(d)<6&&Math.abs(tx-p.clientX)<6)return;axis=Math.abs(d)>=Math.abs(tx-p.clientX)?1:2;if(d<0&&s<=.01)axis=2}
 if(axis===3){if(d>0){free();return}if(d<-4)axis=1;else return}if(axis!==1)return;if(e.cancelable)e.preventDefault();const n=performance.now();if(!ready){show(0);ty=null;return}tv=tv*.6+d/Math.max(8,n-tt)*.4;tt=n;ty=p.clientY;push(d/Math.max(230,wh*.36))},{passive:false});
/* let go: the film coasts the way you threw it */
for(const k of['touchend','touchcancel'])addEventListener(k,()=>{down=0;if(held&&axis===1&&Math.abs(tv)>.12&&performance.now()-tt<90)push(cl(tv*.55,-.8,.8),1);ty=null},{passive:true});
/* anyone who gets to the list another way (a link, the Tab key, find on page) is let through */
addEventListener('scroll',()=>{if(held&&scrollY>wh*.5)free()},{passive:true});$('#candidates').addEventListener('focusin',()=>held&&free());
let prev=0,idle=0;
function tick(ms){requestAnimationFrame(tick);if(document.hidden)return;const past=scrollY>wh;document.body.classList.toggle('past',scrollY>wh*.6);if(scrollY>40)later();if(past)return;
 {const n=performance.now(),dt=Math.min(.05,(ms-(tick.p||ms-16))/1000);tick.p=ms;
  {/* you stopped: finish the scene you were heading into, or ease back if you barely moved */
   if(!run&&!rest&&!down&&n-lastPush>170){rest=1;const i=on(aim);if(i<LAST&&aim>Z[i]){const k=(aim-Z[i])/W[i+1];aim=(heading>0?k>.12:k>.88)?A[i+1]+.1*(i+1<LAST):mid(i)}}
   if(aim!==s){const soft=rest?4.2:11,m=cap(s,aim>s?1:-1)*(run?run.fast:1),v=cl((aim-s)*soft,-m,m);vel+=(v-vel)*(1-Math.exp(-dt*(Math.abs(v)<Math.abs(vel)?30:14)));s+=vel*dt;if(Math.abs(aim-s)<.0015||(aim-s)*vel<0&&Math.abs(aim-s)<.02){s=aim;vel=0}}else run=null}
  if(!calm)want=timeAt(s);const i=on(s+.02);if(i!==at){if(i>at)came=n;at=i;face();if(i===LAST)doneAt=n}}
 if(inkAt){ink=cl((performance.now()-inkAt)/1700);if(goal()>.12)ink=Math.max(ink,cl(goal()/.6));if(ink>=1)inkAt=0;idle=0}
 const raw=ms-prev;const g=goal(),dt=Math.min(.05,(ms-prev)/1000||.016);const mv=Math.abs(g-cur)>.0008;if(!mv&&!dirty&&ink>=1)return;prev=idle=ms;
 if(mv)dir=g>cur?1:-1;cur=g;draw(cur,ms/1000);
 /* if the device struggles, draw a little softer, never choppier */
 if(mv&&raw>4&&raw<200){tick.s=(tick.s||16)*.94+raw*.06;tick.n=(tick.n||0)+1;if(tick.n>50&&tick.s>27&&slow<3){slow++;tick.n=0;tick.s=16;if(slow<3)size(1);dirty=1}}}
window.FILM={to,held:()=>held,now:()=>at,pos:()=>s,done,stops:STOPS,g:t=>t,at:(t,now=1)=>{cur=t;draw(t,now)},show:()=>show(1),ready:t=>{const f=Math.round(look(t));near(f);const b=best(f);return!!b&&b[0]===f&&(b[1].width||b[1].naturalWidth)>500},look};
size();measure();document.fonts.ready.then(measure);addEventListener('resize',()=>{size();measure()});cur=0;face();
function show(fast){if(ready)return;ready=1;pop('#i1',0);pop('#i2',0);if(fast)$('#intro').style.display='none';if(!fast&&!calm){ink=0;inkAt=performance.now()}$('#film').style.opacity=1;$('#book').classList.add('in')}
$('#load').remove();$('#film').style.opacity=0;draw(cur,0);
if(calm||cur>.1||location.hash)show(1);else{[[150,()=>pop('#i1',1)],[1450,()=>pop('#i1',0)],[1650,()=>pop('#i2',1)],[2850,()=>pop('#i2',0)],[3000,()=>$('#book').classList.add('in')],[3300,()=>show(0)]].forEach(([ms,f])=>setTimeout(()=>ready||f(),ms));}
if(!window.HOLD)requestAnimationFrame(tick);window.OK=1;
})().catch(e=>{document.documentElement.classList.remove('hold');window.STORYFREE&&STORYFREE();window.ERR=String(e.stack);const l=$('#load');if(l)l.textContent='The story didn’t load. Refresh to try again.';console.error(e)});

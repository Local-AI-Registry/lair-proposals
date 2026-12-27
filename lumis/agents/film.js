/* The film: 1 room, 1 camera, 1 take. Scroll is the clock. */
(async()=>{
const {v,cl,ss,Rig,path,basis,V3,Q}=MOVE,mix=(a,b,k)=>a+(b-a)*k;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,stage=$('#stage'),story=$('#story'),END=32.8,TOT=END;
let V;try{V=new PENCIL.View($('#film'))}catch(e){$('#load').textContent='This browser can’t show the 3D story. The candidates are below.';return}
const {U}=PENCIL,S=V.S,cam=V.cam;
S.add(new THREE.HemisphereLight('#ffffff','#b4b9c4',1.45));
const sun=new THREE.DirectionalLight('#ffffff',3.0);sun.castShadow=true;sun.shadow.normalBias=.012;sun.shadow.bias=-.0004;sun.shadow.radius=4;S.add(sun,sun.target);
await Promise.all([...['500 40px Geist','400 40px Garamond','700 40px Garamond','40px Pinyon','700 40px Fraktur'].map(f=>document.fonts.load(f))]);
const W=buildWorld(S);const pr=buildProps(S),L=await loadLayla();S.add(L.root);const FACE={};await Promise.all(['calm'].map(async n=>{const t=await new THREE.TextureLoader().loadAsync('art/'+n+'.webp');t.colorSpace=THREE.NoColorSpace;t.anisotropy=8;FACE[n]=t}));FACE.portrait=FACE.calm;
const WALL={x:-.62,y:1.72,z:-3.153,s:.80},wallPic=(()=>{const mk=n=>{const c=document.createElement('canvas');c.width=c.height=1200;const x=c.getContext('2d');x.fillStyle='#fbfbfa';x.fillRect(0,0,1200,1200);x.fillStyle='#1b1b1d';x.setTransform(7,0,0,7,236,264);x.fill(new Path2D('M14 86 L14 10 L39.3 35.3 L38 62 L64.7 60.7 L90 86 Z'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};const A=mk('portrait'),B=mk('calm'),m=new THREE.MeshBasicMaterial({map:A});m.userData.glow=1;const o=new THREE.Mesh(new THREE.PlaneGeometry(.85,.85),m);o.position.set(WALL.x,WALL.y,WALL.z);
 /* the drawing sits at .80 inside the .85 sheet */S.add(o);return{A,B,m,o}})();const rig=0,B=L.B;

const dayMap=pr.ls.material.map,nightMap=(()=>{const c=document.createElement('canvas');c.width=1024;c.height=640;const x=c.getContext('2d');x.fillStyle='#15161a';x.fillRect(0,0,1024,640);x.fillStyle='#1f2126';x.fillRect(0,0,190,640);let r=5;const R=()=>(r=r*16807%2147483647)/2147483647;for(let i=0;i<11;i++){x.fillStyle='#5d6068';x.fillRect(28,44+i*34,60+R()*80,9)}let ind=0;for(let i=0;i<19;i++){ind=Math.max(0,Math.min(4,ind+(R()*3|0)-1));x.fillStyle='#4b4e56';x.fillRect(216,42+i*30,18,9);let u=262+ind*34;for(let k=0;k<2+R()*4;k++){const w=30+R()*110;if(u+w>980)break;x.fillStyle=['#f4f4f5','#b9bbc1','#8a8d95','#dfe0e3'][R()*4|0];x.fillRect(u,40+i*30,w,12);u+=w+14}}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t})();pr.ls.material.userData.glow=1;pr.ls.material.needsUpdate=true;
/* ---------- performance: recorded human movement, placed along her day ---------- */
const START=[.42,.62],TXT=[.42,-.02];
const w1=path([[.42,-.02],[1.0,.12],[1.7,-.10],[2.3,-.52],[2.86,-1.00]]),w2=path([[4.46,2.60],[4.12,1.9],[4.02,.7],[3.35,-.25],[2.86,-1.00]]),w3=path([[2.86,-1.00],[2.2,-.55],[1.4,-.02],[.8,.30],[.42,.62]]);
const SEAT={desk:[3.4,-1.22],cls:[5.0,2.62]},ang=(a,b,k)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return a+d*k},lerpT=(t,a,b)=>cl((t-a)/(b-a)),YA=v(0,1,0),RT=a=>new Q().setFromAxisAngle(YA,a);
const ID=L.ix,GR=(...n)=>n.map(ID),FING=s=>[0,'01','02',1,11,12,2,21,22,3,31,32,4,41,42].map(k=>ID(s+' Finger'+k)),ARM=s=>GR(s+' Clavicle',s+' UpperArm',s+' Forearm',s+' Hand'),FACEB=L.meta.bones.map((n,i)=>/Eye|Jaw|Lip|Mouth|Cheek|Nose|Masseter|Tongue|Caninus/.test(n)?i:-1).filter(i=>i>0);
/* set a clip into the room: turn it to face h, put its origin at x,z */
const place=(P,h,x,z)=>{const r=RT(h);return{q:P.q.map((q,i)=>i?q:r.clone().multiply(q)),p:P.p.clone().applyQuaternion(r).add(v(x,0,z))}},over=(P,Z,ids,k)=>{if(k>0)for(const i of ids)P.q[i]=P.q[i].clone().slerp(Z.q[i],k);return P};
const STRIDE=1.46,WF=36;
function walkP(p,k,h0,h1){const e=k*k*(3-2*k)*.35+k*.65,d=e*p.len,c=p.at(d);let h=p.dir(cl(d+.10,0,p.len));if(h0!==null)h=ang(h0,h,ss(k,0,.18));if(h1!==null)h=ang(h,h1,ss(k,.74,1));const P=L.clip('walk_neutral_01',d/STRIDE*WF+4,true);P.p.z=0;return place(P,h,c.x,c.z)}
const idleP=(now,h,x,z)=>place(L.clip('idle_neutral_01',calm?10:20+now*12%90,true),h,x,z),sitP=(now,s)=>{const q=SEAT[s],P=L.clip('sit_table_breathe_01',calm?4:now*9,true);P.p.x=0;P.p.z=0;return place(P,Math.PI,q[0],q[1])};
/* two bones and a hint: the arm really reaches the thing */
const tip=(n,k=.022)=>{const b=B[n];return b.localToWorld(v(0,0,0)).clone()};
const REST=(()=>{const o={};for(const s of'LR'){const P=n=>L.RP[ID(s+' '+n)],f=P('Finger2').clone().sub(P('Hand')).normalize(),a=P('Finger1').clone().sub(P('Finger4')).normalize();let n=new V3().crossVectors(f,a).normalize();if(n.dot(P('Finger22').clone().sub(P('Finger2')).normalize())<0)n.negate();o[s]={up:P('Forearm').clone().sub(P('UpperArm')),lo:P('Hand').clone().sub(P('Forearm')),hb:basis(f,n)}}return o})();
const turnTo=(b,q)=>{const pq=b.parent.getWorldQuaternion(new Q());b.quaternion.slerp(pq.invert().multiply(q),turnTo.k);b.updateMatrixWorld(true)};
function reach(s,tg,hint,f,n,k){if(k<=0)return;const A=B[s+'UpperArm'],E=B[s+'Forearm'],H=B[s+'Hand'],R=REST[s],o=A.getWorldPosition(new V3()),l1=R.up.length(),l2=R.lo.length();const goal=H.getWorldPosition(new V3()).lerp(tg,k),d=goal.clone().sub(o),D=cl(d.length(),.05,l1+l2-.002);d.normalize();
 const now=E.getWorldPosition(new V3()).sub(o),h=now.addScaledVector(d,-now.dot(d)).normalize().lerp(hint.clone().addScaledVector(d,-hint.dot(d)).normalize(),k).addScaledVector(d,0).normalize(),c=(l1*l1+D*D-l2*l2)/(2*l1*D),q=Math.sqrt(Math.max(0,1-c*c)),kn=o.clone().addScaledVector(d,l1*c).addScaledVector(h,l1*q),en=o.clone().addScaledVector(d,D),d1=kn.clone().sub(o),d2=en.clone().sub(kn),ref=v(0,0,-1);
 turnTo.k=1;turnTo(A,basis(d1,h).multiply(basis(R.up,ref).invert()).multiply(L.RW[ID(s+' UpperArm')]));turnTo(E,basis(d2,h).multiply(basis(R.lo,ref).invert()).multiply(L.RW[ID(s+' Forearm')]));turnTo.k=k;turnTo(H,basis(f,n).multiply(R.hb.clone().invert()).multiply(L.RW[ID(s+' Hand')]))}
const wp=n=>B[n].getWorldPosition(new V3());
function act(t,now){
 let P,pos=v(START[0],0,START[1]),phone=0,dsk=0,cls=0;const night=t>16.5&&t<20,TX=()=>L.clip('cell_phone_textmessage',calm?80:60+now*14%100,true);
 if(t<.95)P=idleP(now,0,...START);
 else if(t<2.35){const f=lerpT(t,.95,2.05)*40,A=place(L.clip('turn_left_180_to_walk',f),0,...START);P=L.blend(L.blend(idleP(now,0,...START),A,ss(t,.95,1.15)),place(TX(),Math.PI,...TXT),ss(t,1.75,2.35));phone=ss(t,1.7,2.2)}
 else if(t<5.2){P=place(TX(),Math.PI,...TXT);phone=1}
 else if(t<6.62){P=walkP(w1,lerpT(t,5.2,6.55),Math.PI,null);const T0=place(TX(),Math.PI,...TXT);P=L.blend(T0,P,ss(t,5.2,5.4));over(P,TX(),[...ARM('R'),...FING('R')],1);phone=1}
 else if(t<11.6){dsk=ss(t,6.62,7.1);P=L.blend(walkP(w1,1,null,null),sitP(now,'desk'),dsk);phone=1-ss(t,6.72,7.05)}
 else if(t<16.5){cls=1-ss(t,16.2,16.5);P=L.blend(walkP(w2,0,null,null),sitP(now,'cls'),cls)}
 else if(t<17.72)P=walkP(w2,lerpT(t,16.5,17.65),null,null);
 else if(t<20.15){dsk=ss(t,17.72,18.1)*(1-ss(t,19.85,20.15));P=L.blend(t<19?walkP(w2,1,null,null):walkP(w3,0,null,null),sitP(now,'desk'),dsk)}
 else if(t<21.5)P=walkP(w3,lerpT(t,20.15,21.4),null,0);
 else P=L.blend(walkP(w3,1,null,0),idleP(now,0,...START),ss(t,21.5,21.8));
 if(phone>0&&(dsk>0))over(P,TX(),[...ARM('R'),...FING('R')],phone);
 const sip=night?ss(t,18.2,18.55)*(1-ss(t,19.4,19.8)):0;
 if(cls>0)over(P,L.clip('documents_note',60),FING('R'),cls);if(sip>0)over(P,L.clip('drink_drinking',mix(40,120,lerpT(t,18.4,19.5))),[...ARM('R'),...FING('R')],sip);
 for(const i of FACEB)P.q[i]=v4(L.meta.rq[i]);
 L.put(P);L.root.updateMatrixWorld(true);
 /* she looks at what she is doing */
 {const H=B.Head,o=wp('Head').add(v(0,.10,0)),f0=v(0,0,1).applyQuaternion(H.getWorldQuaternion(new Q()).multiply(L.RW[ID('Head')].clone().invert()));let g=null,k=0;if(phone>.2&&t>1.9){g=pr.phone.position;k=phone*.55}if(dsk>.2&&phone<.5){g=v(3.4,.90,-1.74);k=dsk*(sip>.4?.45:.8)}if(cls>.2){g=v(5.06,.72,2.05);k=cls*.85}if(t<.95||t>20.9){g=o.clone().add(v(0,-.02,3));k=t<2?1:ss(t,20.9,21.35)}
  if(g){const d=g.clone().sub(o).normalize();const q=new Q().setFromUnitVectors(f0,d),a=2*Math.acos(cl(Math.abs(q.w)));const lim=Math.min(1,.75/Math.max(a,.001))*k,hq=H.getWorldQuaternion(new Q()),nq=B.Neck.getWorldQuaternion(new Q());turnTo.k=1;turnTo(B.Neck,new Q().slerp(q,lim*.35).multiply(nq));turnTo(H,new Q().slerp(q,lim).multiply(hq))}}
 const jit=(s,k)=>calm?0:Math.max(0,Math.sin(now*9.5+(s==='L'?0:2.1)+Math.sin(now*3.1)*2))*k;
 if(dsk>0)for(const s of'LR'){const x=s==='L'?-.105:.105,R=s==='R',k=(R?ss(t,6.68,6.86)*(t<18?1:dsk)*(t>10?dsk:1)*(1-sip):dsk),T=v(3.4+x,.800+jit(s,.008),-1.475);if(R&&t<7.5)T.lerpVectors(v(3.80,.855,-1.50),T,ss(t,7.05,7.35));reach(s,T,v(x*9,-.5,.5),v(-x*1.6,-.12,-1).normalize(),v(0,-1,.08).normalize(),k)}
 if(cls>0){const wr=calm?0:Math.sin(now*7)*.006,ln=calm?.3:t*3.1%1;reach('R',v(5.155+ln*.05+wr,.790,2.255+wr*.5),v(.9,-.5,.5),v(-.55,-.30,-1).normalize(),v(-.55,-.80,.1).normalize(),cls);reach('L',v(4.885,.775,2.275),v(-.9,-.5,.5),v(.45,-.06,-1).normalize(),v(0,-1,0),cls)}
 /* phone: in her hand, then in its stand */
 {const c=wp('RFinger1').add(wp('RFinger4')).add(wp('RFinger02')).add(wp('RFinger22')).multiplyScalar(.25),eye=wp('Head').add(v(0,.08,0)),hd=Math.atan2(eye.x-c.x,eye.z-c.z),n=v(Math.sin(.50)*Math.cos(.80),Math.sin(.80),Math.cos(.50)*Math.cos(.80));if(t>5.2&&t<7.1){const h=lerpT(t,5.2,5.5),y=Math.atan2(n.x,n.z);n.applyAxisAngle(YA,ang(0,hd-y,h))}const up=v(0,1,0).addScaledVector(n,-n.y).normalize(),qH=basis(up,n),inH=c.addScaledVector(n,.012).addScaledVector(up,.035);
 const drop=t<6.8?0:ss(t,6.72,7.05),dq=new Q().setFromEuler(new THREE.Euler(-.32,.3,0,'YXZ')),dp=v(3.86,.842,-1.612);pr.phone.visible=t>1.75&&t<21.9;pr.phone.position.copy(inH).lerp(dp,drop);pr.phone.position.y+=Math.sin(drop*Math.PI)*.10;pr.phone.quaternion.copy(qH).slerp(dq,drop);pr.phone.updateMatrixWorld(true)}
 /* her pencil sits between thumb and finger */
 pr.pen.visible=cls>.5;if(cls>.5){const a=wp('RFinger02'),b=wp('RFinger12'),g=a.add(b).multiplyScalar(.5),kn=wp('RFinger1').add(v(.02,.05,.03)),ax=kn.sub(g).normalize();pr.pen.position.copy(g).addScaledVector(ax,-Math.min(.075,(g.y-.7475)/Math.max(.2,ax.y)));pr.pen.quaternion.setFromUnitVectors(v(0,1,0),ax)}
 /* coffee at night */
 {const r=v(3.70,.742,-1.50);pr.mug.visible=t>11.5;pr.mug.position.copy(r);pr.mug.rotation.set(0,-.5,0);if(sip>0){const g=wp('RFinger02').add(wp('RFinger22')).multiplyScalar(.5),k=ss(sip,.25,.75),q=B.RHand.getWorldQuaternion(new Q());pr.mug.position.lerp(g.add(v(0,-.05,0)),k);const tilt=Math.max(0,Math.sin((lerpT(t,18.5,19.3))*Math.PI))*.35;pr.mug.rotation.set(tilt,-.5,0)}}
 return{x:P.p.x,z:P.p.z,s:Math.max(dsk,cls)}}
const v4=a=>new Q(...a);

/* ---------- camera: [time, target, angle, height, width to fit, height to fit, phone extras] ---------- */
const lapC=v(3.4,.871,-1.742),docC=v(3.86,.842,-1.612),resC=v(7.2505,1.45,-.9);
const KEY=[
 [0,'port',0,0,1,1],[.22,'port',0,0,1,1],[.85,v(.42,1.38,.62),.0,.02,.95,.82],[1.35,v(.42,1.10,.50),.05,.07,2.2,1.85],[1.95,v(.42,1.08,.25),.20,.20,2.1,1.75],[2.45,v(.44,1.18,-.05),.46,.55,1.35,1.25,{t:v(.44,1.18,-.05),w:.95,h:1.15}],[2.95,'phone',.70,1.02,.30,.42],
 [3.35,'phone',.3996,.833,.092,.176],[5.1,'phone',.3996,.833,.092,.176],[5.50,'her',.30,.78,1.7,1.75],[6.05,'her',-.30,.42,1.7,1.8],[6.60,'her',.05,.34,1.6,1.7],
 [7.25,v(3.5,.92,-1.55),.52,.36,1.25,1.0],[7.95,v(3.45,.90,-1.60),.56,.34,1.0,.82],[9.45,v(3.47,.90,-1.62),.52,.33,.92,.76],
 [10.05,docC,.30,.33,.098,.170],[11.05,docC,.30,.33,.098,.170],
 [11.72,v(6.1,1.25,-1.55),-.62,.20,1.7,1.4],[12.4,v(7.25,1.45,-1.98),-1.5708,0,1.1,1.16,{w:.90,h:1.12}],[12.95,v(7.25,1.45,-1.98),-1.5708,0,1.1,1.16,{w:.90,h:1.12}],[13.35,resC,-1.5708,0,.90,1.12,{w:.80,h:1.05}],[13.95,resC,-1.5708,0,.77,1.02,{w:.755,h:.98}],
 [14.45,v(5.9,1.05,.7),-.72,.40,1.7,1.5],[14.95,v(5.03,.90,2.18),.42,.78,1.25,1.05,{t:v(5.03,.88,2.20),w:.98,h:.86}],[16.2,v(5.03,.90,2.18),.26,.74,1.12,.95,{t:v(5.03,.88,2.20),w:.88,h:.78}],
 [16.95,'her',.62,.40,2.0,2.0],[17.6,'her',.60,.34,1.7,1.7],
 [18.15,v(3.45,1.0,-1.60),.60,.30,1.35,1.1],[19.7,v(3.45,1.0,-1.62),.44,.26,1.2,1.0],
 [20.5,'her',.62,.30,2.2,2.0],[21.3,v(.46,1.05,.55),.14,.08,2.1,1.85],[21.75,v(.42,1.34,.62),.02,.03,1.0,.90],[22.15,'port',0,0,1,1],[40,'port',0,0,1,1]];
{act(4.2,1);const n=v(0,0,1).applyQuaternion(pr.phone.quaternion);for(const k of KEY)if(k[1]==='phone'&&k[0]>3){k[2]=Math.atan2(n.x,n.z);k[3]=Math.asin(n.y)}}
let TB=0,vw=0,vh=0,mob=0,unit=0,cur=0,PR=1;const tan=Math.tan(26*Math.PI/360),her=v(0,.9,0);
const boxOf=k=>{const t=k[0];if(k[1]==='port'){const b=PB();return[b.x,b.y,b.w,b.w]}if(!mob)return [vw*(t<1?.72:.665),vh*.52,vw*.60,vh*.88];
 const top=t<1?250:196,bot=TB+(t>3&&t<5.4?138:t>9.6&&t<11.3?96:t>14.6&&t<16.5||t>18&&t<20?0:18);
 if(t>14.6&&t<16.5||t>18&&t<20)return[vw/2,vh*.76,vw*1.1,vh*.46];return[vw/2,(top+vh-bot)/2,vw*.97,vh-top-bot]};
act(0,1);const EY=wp('REye').add(wp('LEye')).multiplyScalar(.5),PS=Math.abs(wp('REye').x-wp('LEye').x)/0.16223,portP=v(EY.x+(.5-0.50019)*PS,EY.y+(0.40479-.5)*PS,EY.z);WALL.s=PS;const aimAt=k=>{if(k[1]==='port')return{t:portP,w:WALL.s,h:WALL.s};const m=mob&&k[6]?k[6]:0,q=m&&m.t||k[1];return{t:q==='phone'?pr.phone.position:q==='her'?her:q,w:m?m.w:k[4],h:m?m.h:k[5]}};
let camD=3,rect=null;
function shoot(t){
 let i=0;while(i<KEY.length-2&&KEY[i+1][0]<=t)i++;const A=KEY[i],Z=KEY[i+1],x=cl((t-A[0])/(Z[0]-A[0]));
 /* ease only at holds, flow through moving marks */
 const mv=(a,b)=>a&&b&&(a[2]!==b[2]||a[4]!==b[4]||a[1]!==b[1]),so=mv(KEY[i-1],A)?1:0,si=mv(Z,KEY[i+2])?1:0;const h1=x*x*x-2*x*x+x,h2=x*x*x-x*x,e=x*x*(3-2*x)+h1*so*.9+h2*si*.9;
 const a=aimAt(A),z=aimAt(Z),ba=boxOf(A),bz=boxOf(Z),pa=Math.min(ba[2]/a.w,ba[3]/a.h),pz=Math.min(bz[2]/z.w,bz[3]/z.h);
 let ppu=pa*Math.pow(pz/pa,e),bx=mix(ba[0],bz[0],e),by=mix(ba[1],bz[1],e);const far=1-Math.abs(2*e-1),tg=a.t.clone().lerp(z.t,e),az=mix(A[2],Z[2],e),el=mix(A[3],Z[3],e);
 if(rect){ppu=rect.ppu;bx=rect.x+rect.w/2;by=rect.y+rect.h/2}
 camD=vh/(2*tan*ppu);cam.position.set(tg.x+Math.sin(az)*Math.cos(el)*camD,tg.y+Math.sin(el)*camD,tg.z+Math.cos(az)*Math.cos(el)*camD);cam.up.set(0,1,0);cam.lookAt(tg);
 cam.near=Math.max(.03,camD*.12);cam.far=camD+60;cam.aspect=vw/vh;cam.updateProjectionMatrix();cam.projectionMatrix.elements[8]=-(bx/vw*2-1);cam.projectionMatrix.elements[9]=(by/vh*2-1);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.updateMatrixWorld(true);
 const ext=cl(camD*tan*1.5,.55,9),sx=ext>4?9:ext>1.6?3.2:ext>.8?1.5:.75;const c=sun.shadow.camera;if(c.right!==sx){c.left=c.bottom=-sx;c.right=c.top=sx;c.near=.5;c.far=34;c.updateProjectionMatrix();sun.shadow.normalBias=sx*.008}
 sun.target.position.copy(tg);sun.position.copy(tg).add(v(-6.4,7.4,5.6));sun.target.updateMatrixWorld()}

/* ---------- lock real screens onto drawn ones ---------- */
const px=p=>{const q=p.clone().project(cam);return[(q.x+1)/2*vw,(1-q.y)/2*vh,q.z]};
function pin(el,w,h,c,o){const on=o>.01&&c.every(p=>p[2]<1);if(el.on!==on){el.on=on;el.style.visibility=on?'visible':'hidden'}if(!on)return;el.style.opacity=o;
 const[a,b,d,e]=c,X=a[0]-b[0]+d[0]-e[0],Y=a[1]-b[1]+d[1]-e[1],x1=b[0]-d[0],x2=e[0]-d[0],y1=b[1]-d[1],y2=e[1]-d[1],D=x1*y2-x2*y1,g=(X*y2-x2*Y)/D,k=(x1*Y-X*y1)/D;
 const A=b[0]-a[0]+g*b[0],B2=e[0]-a[0]+k*e[0],C=a[0],D2=b[1]-a[1]+g*b[1],E=e[1]-a[1]+k*e[1],F=a[1];el.style.transform=`matrix3d(${A/w},${D2/w},0,${g/w},${B2/h},${E/h},0,${k/h},0,0,1,0,${C},${F},0,1)`}
const quadOf=(o,w,h,z)=>[[-w,h],[w,h],[w,-h],[-w,-h]].map(q=>px(o.localToWorld(v(q[0],q[1],z))));

/* ---------- words ---------- */
const words=$$('.w'),WT=[[1.0,1.9],[5.2,6.6],[11.2,12.1],[14.0,14.8],[16.9,17.8],[21.3,22.0]];
const CAPS=[[0,1.6,''],[1.6,5.2,'Text her. She texts back.'],[5.2,11.3,'Text, email or call. 1 memory.'],[11.3,14,'Only 1 Layla. No copies.'],[14,16.6,'She speaks up before you ask.'],[16.6,20.6,'After 5, she learns and builds.'],[20.6,99,'Meet her at the front desk.']];
let capNow='';const pop=(id,on)=>$(id).classList.toggle('on',!!on),vec=(u,x,y,z,r)=>u.set(x,y,z,r);
let ink=1,inkAt=0,ready=0,lastNight=-1;
function size(){const w=innerWidth,h=stage.clientHeight;TB=w<760?parseFloat(getComputedStyle($('#tbp')).height)||0:0;if(w===vw&&Math.abs(h-vh)<120&&vh)return;vw=w;vh=h;mob=vw<760;unit=vh*.66;story.style.height=(TOT*unit+vh)+'px';PR=Math.min(devicePixelRatio||1,mob?2:1.6);if(vw*vh*PR*PR>3.2e6)PR=Math.sqrt(3.2e6/(vw*vh));V.size(vw,vh,PR);sun.shadow.mapSize.set(mob?1024:2048,mob?1024:2048);}
/* the glass of the iPad in the photo, and what the camera looks at on it */
const DW=1200,DH=764,GLASS=[[464,345],[1334,345],[1355,914],[443,914]];
const HM=(()=>{const[a,b,d,e]=GLASS,X=a[0]-b[0]+d[0]-e[0],Y=a[1]-b[1]+d[1]-e[1],x1=b[0]-d[0],x2=e[0]-d[0],y1=b[1]-d[1],y2=e[1]-d[1],D=x1*y2-x2*y1,g=(X*y2-x2*Y)/D,k=(x1*Y-X*y1)/D;return[(b[0]-a[0]+g*b[0])/DW,(b[1]-a[1]+g*b[1])/DW,g/DW,(e[0]-a[0]+k*e[0])/DH,(e[1]-a[1]+k*e[1])/DH,k/DH,a[0],a[1]]})();
$('#dash').style.transform=`matrix3d(${HM[0]},${HM[1]},0,${HM[2]},${HM[3]},${HM[4]},0,${HM[5]},0,0,1,0,${HM[6]},${HM[7]},0,1)`;
const onGlass=(x,y)=>{const w=HM[2]*x+HM[5]*y+1;return[(HM[0]*x+HM[3]*y+HM[6])/w,(HM[1]*x+HM[4]*y+HM[7])/w]};
const boxIn=s=>{let e=$(s),x=0,y=0;const w=e.offsetWidth,h=e.offsetHeight;while(e&&e.id!=='dash'){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}return[x,y,w,h]};
const PB=()=>mob?{x:vw/2,y:(232+vh-TB)/2,w:Math.min(vw*1.05,(vh-TB-268)*1.13)}:{x:vw*.70,y:vh*.53,w:Math.min(vh*.95,vw*.62)};
const LOB={c:[896.5,213],w:215};let TIL={c:[0,0],w:100},SPOT={};
function measure(){const t=boxIn('#tile img'),a=onGlass(t[0],t[1]+t[3]/2),b=onGlass(t[0]+t[2],t[1]+t[3]/2);TIL={c:[(a[0]+b[0])/2,(a[1]+b[1])/2],w:b[0]-a[0]};for(const i of[1,2,3])SPOT[i]=boxIn(`[data-p="${i}"]`)}
function glass(t){
 const side=!mob,B=side?[vw*.68,vh*.52,vw*.58,vh*.86]:[vw/2,(190+vh)/2,vw*.92,vh-190-16],spot=i=>{const b=SPOT[i];return{c:onGlass(b[0]+b[2]/2,b[1]+b[3]/2),s:Math.min(B[2]/(b[2]*.745),B[3]/(b[3]*.745)),x:B[0],y:B[1]}},top=i=>{const p=spot(i);if(!side)p.y=Math.min(p.y,212+SPOT[i][3]*.745*p.s/2);return p};
 const pb=PB(),on=q=>({c:q.c,s:pb.w/q.w,x:pb.x,y:pb.y});
 const dsk=side?{c:[896,280],s:Math.max(vh/1200,vw/1800)*1.02,x:vw*.60,y:0}:{c:[1000,280],s:Math.max(vw/700,(vh-212)/1094),x:vw/2,y:0};if(!side)dsk.y=212+(280-105)*dsk.s;if(side){dsk.x=Math.min(896*dsk.s,Math.max(vw-904*dsk.s,dsk.x));dsk.y=Math.min(280*dsk.s,Math.max(vh-920*dsk.s,vh*.34))}
 const all=side?{c:[899,630],s:Math.min(vw*.60/960,vh*.86/620),x:vw*.67,y:vh*.52}:{c:[899,630],s:vw*.98/950,x:vw/2,y:(190+vh)/2};
 const end=side?{c:[899,620],s:Math.max(vh/1200,vw/1800),x:vw/2,y:vh*.42}:{c:[899,630],s:vw*.98/950,x:vw/2,y:vh*.52};
 const lob=on(LOB),K=t<25.3?[[22.3,lob],[23.4,dsk],[24.4,dsk],[25.3,lob],[99,lob]]:[[25.3,on(TIL)],[26.45,all],[26.9,all],...[[27.45,1],[28.2,1],[28.8,2],[29.5,2],[30.05,3],[30.75,3]].map(a=>[a[0],top(a[1])]),[31.85,end],[99,end]];
 let i=0;while(K[i+1][0]<=t)i++;const A=K[i][1],Z=K[i+1][1],e=ss(t,K[i][0],K[i+1][0]),s=A.s*Math.pow(Z.s/A.s,e);
 /* pan in step with zoom, so it feels like 1 push of a hand */
 const u=Math.abs(Z.s/A.s-1)<.02?e:(s-A.s)/(Z.s-A.s),X=mix(A.x-A.c[0]*A.s,Z.x-Z.c[0]*Z.s,u),Y=mix(A.y-A.c[1]*A.s,Z.y-Z.c[1]*Z.s,u);
 const k=side?ss(t,30.75,31.85):0;return{x:mix(X,Math.min(0,Math.max(vw-1800*s,X)),k),y:mix(Y,Math.min(0,Math.max(vh-1200*s,Y)),k),s}}
/* how clear the view of her laptop is: 0 when her head or hair is in the way */
const PTS=[];for(const x of[-.168,-.09,0,.09,.168])for(const y of[-.105,0,.105])PTS.push([x,y]);
function hidden(){const c=cam.position,hd=L.B.head.getWorldPosition(v(0,0,0)).add(v(0,.10,-.02)),hr=L.B.neck.getWorldPosition(v(0,0,0)),sL=L.B.shL.getWorldPosition(v(0,0,0)),sR=L.B.shR.getWorldPosition(v(0,0,0));let m=9;
 for(const p of PTS){const w=pr.ls.localToWorld(v(p[0],p[1],0)),d=w.clone().sub(c),l=d.length();d.divideScalar(l);for(const[o,r]of[[hd,.125],[hr,.075],[sL,.095],[sR,.095]]){const q=o.clone().sub(c),k=q.dot(d);if(k>0&&k<l)m=Math.min(m,Math.sqrt(Math.max(0,q.lengthSq()-k*k))-r)}}
 return ss(m,.0,.02)}
function draw(t,now){
 STORY.t=t;{const m=t>16.4&&t<20.3?nightMap:dayMap;if(pr.ls.material.map!==m)pr.ls.material.map=m}
 /* her world becomes 1 live tile on your dashboard, on a real iPad */
 rect=null;const ph=$('#photo'),fm=$('#film'),pf=$('#pf'),nc=$('#ncard'),end=t>22.3;fm.style.visibility=end?'hidden':'visible';
 if(end){const c=glass(t),desk=t<25.3,k=desk?ss(t,22.4,23.0)*(1-ss(t,24.7,25.2)):ss(t,25.4,26.0);ph.classList.toggle('lob',desk);ph.style.visibility=k>0?'visible':'hidden';ph.style.opacity=k;ph.style.transform=`translate(${c.x}px,${c.y}px) scale(${c.s})`;
  const q=desk?LOB:TIL,w=q.w*c.s;pf.style.visibility=k<1?'visible':'hidden';pf.style.opacity=1-ss(k,.55,1);pf.style.width=pf.style.height=w+'px';pf.style.transform=`translate(${c.x+q.c[0]*c.s-w/2}px,${c.y+q.c[1]*c.s-w/2}px)`;
  const nk=desk?ss(t,23.15,23.5)*(1-ss(t,24.35,24.6)):0;nc.style.visibility=nk>0?'visible':'hidden';nc.style.opacity=nk;if(nk>0){const h=nc.offsetHeight,W=nc.offsetWidth;nc.style.transform=`translate(${Math.max(12,Math.min(vw-W-12,c.x+896*c.s-W/2))}px,${Math.min(vh-TB-h-18,c.y+456*c.s+(mob?16:22))+(1-nk)*16}px)`}}
 else for(const e of[ph,pf,nc])e.style.visibility='hidden';
 const b=act(t,now);her.set(b.x,b.s?.85:.88,b.z);
 /* the world draws itself in, then takes color word by word */
 const I=U.uInk.value,C=U.uCol.value;
 {const g=t<10?ss(t,.2,2.1):1-ss(t,21.0,22.1);vec(I[0],portP.x,portP.y,portP.z,g<=0?0:.16+Math.pow(g,2.4)*26)}vec(C[0],2,0,0,60);
 const nt=ss(t,16.45,17.45)*(1-ss(t,19.8,20.9));U.uNight.value=nt;U.uLamp.value.set(3.0,1.0,-1.75);
 if(nt!==lastNight){lastNight=nt;const c=[[.965,.961,.953],[.135,.135,.138]],p=c[0].map((q,i)=>mix(q,c[1][i],nt));V.quad.material.uniforms.paperC.value.set(...p);const s='rgb('+p.map(q=>Math.round(q*255))+')';stage.style.background=s;stage.style.setProperty('--vc',s);document.body.classList.toggle('night',nt>.5)}
 U.uBody.value=-9;const qu=V.quad.material.uniforms;qu.draw.value=ink>=1?1:ink;
 shoot(t);{qu.pf.value=t<10?1-ss(t,.40,.86):ss(t,21.75,22.15);qu.port.value=t<10?FACE.portrait:FACE.calm;qu.pk.value=0;{const m=t<12?wallPic.A:wallPic.B;if(wallPic.m.map!==m)wallPic.m.map=m}mob?qu.vg.value.set(.5,1-(186+vh-4)/2/vh,.535,(vh-4-172)/2/vh):qu.vg.value.set(.665,.47,.365,.53)}if(qu.pf.value>0){const h=PS/2,a=px(v(portP.x-h,portP.y+h,portP.z)),b=px(v(portP.x+h,portP.y-h,portP.z));qu.pm.value.set(a[0]/vw,1-b[1]/vh,(b[0]-a[0])/vw,(b[1]-a[1])/vh);}W.trim.visible=cam.position.z>-3.1;if(t<22.5)V.draw(camD,calm?0:Math.floor(now*2.2)%4);
 /* screens */
 pin($('#uiPhone'),330,710,quadOf(pr.phone,.0354,.07615,.0012),ss(t,2.9,3.2)*(1-ss(t,5.08,5.18)));
 {const lq=quadOf(pr.ls,.168,.105,.0008),k=ss(t,7.45,8.05)*(1-ss(t,9.45,9.85)),mw=mob?390:620,mh=$('#uiMail').offsetHeight||600,z=mob?Math.min((vw-24)/mw,(vh-TB-226)/mh):Math.min(1.1,vh*.82/mh,vw*.52/mw),cx=mob?vw/2:vw*.67,y0=mob?208:(vh-mh*z)/2+20,to=[[cx-mw*z/2,y0],[cx+mw*z/2,y0],[cx+mw*z/2,y0+mh*z],[cx-mw*z/2,y0+mh*z]];
  pin($('#uiMail'),mw,mh,lq.map((q,i)=>[mix(q[0],to[i][0],k),mix(q[1],to[i][1],k),k>.02?0:q[2]]),ss(t,7.4,7.7)*(1-ss(t,9.6,9.85)));$('#uiMail').classList.toggle('in',t>7.95&&t<9.5)}
 pin($('#uiDock'),300,645,quadOf(pr.phone,.0354,.07615,.0012),ss(t,7.3,7.6)*(1-ss(t,11.45,11.7)));
 pin($('#uiDoc'),420,558,[[-.376,.5],[.376,.5],[.376,-.5],[-.376,-.5]].map(q=>px(v(7.2495,1.45+q[1],-.9+q[0]))),ss(t,11.35,11.6)*(1-ss(t,14.32,14.5)));
 if(t>2.5&&t<6)for(const e of chat.children)e.classList.toggle('on',t>=e.at);chat.style.paddingBottom='8px';
 pop('#textpop',t>3.4&&t<5.1);
 if(t>6.8&&t<11.6){[...$('#trans').children].forEach((e,i)=>e.classList.toggle('on',t>9.95+i*.16))}
 pop('#callpop',t>10.0&&t<11.25);
 NOTES.forEach((n,i)=>nts[i].classList.toggle('on',t>n[0]&&t<n[1]));
 const N=$('#notes');if(mob)N.style.transform=`translate(12px,196px) scale(${(vw-24)/360})`;else N.style.transform=`translate(${clampX(vw*.02)}px,${Math.max(vh*.50,360)}px) scale(${Math.min(1,vw*.30/360)})`;
 /* words */
 words.forEach((w,i)=>w.style.setProperty('--p',ss(t,...WT[i]).toFixed(3)));
 $('#book').style.transform=`scale(${mix(1,mob?.60:.56,ss(t,.75,1.7))})`;$('#book').style.opacity=1-ss(t,24.9,25.15);
 $('#veil').style.opacity=(!mob&&t<22.4?0:1)*ss(t,1.2,1.8)*(1-ss(t,24.95,25.2)*(1-ss(t,25.95,26.3)))*(1-(mob?0:ss(t,30.8,31.4)))*(mob||t>25.6?1:.94);
 const c=(CAPS.find(c=>t>=c[0]&&t<c[1])||[0,0,''])[2];if(c!==capNow){capNow=c;const e=$('#cap');e.style.opacity=0;setTimeout(()=>{e.textContent=capNow;e.style.opacity=1},calm?0:200)}
 const m=$('#meet');m.style.opacity=ready&&ink>.75?1-ss(t,.3,.7):0;
 $('#hint').style.opacity=ready&&ink>.95?1-ss(t,.1,.45):0;
 const st=t<26.15?-1:t<27.1?0:t<28.45?1:t<29.7?2:t<30.9?3:t<31.4?-1:4;document.body.classList.toggle('dash-on',t>25.7&&(mob||t<31.5));document.body.classList.toggle('real',!mob&&(t>31.1||t>25.05&&t<26.0));$$('.tl').forEach((e,i)=>e.classList.toggle('on',i===st));$('#dash').dataset.f=st>0&&st<4?st:'';
 if(t>24){autoJump(t>27.75&&t<31.1);const D=$('#dash').style;D.setProperty('--m',t<29.7||t>31?0:1-ss(t,29.8,30.6));D.setProperty('--g',t<28.3||t>29.7?1:ss(t,28.3,28.8))}
 pop('#cta',t>31.85);
 if(!mob){const p=$('#textpop'),q=$('#callpop');p.style.left=q.style.left='clamp(16px,2vw,28px)';p.style.top=q.style.top=Math.max(vh*.52,380)+'px';p.style.width=q.style.width=Math.min(340,vw*.31)+'px'}
}
const clampX=x=>Math.max(16,Math.min(28,x));
const goal=()=>cl(scrollY/unit,0,TOT);let prev=0,idle=0;
function tick(ms){requestAnimationFrame(tick);if(document.hidden)return;const past=scrollY>TOT*unit+vh;document.body.classList.toggle('past',scrollY>TOT*unit+vh*.6);if(past)return;
 if(inkAt){ink=cl((performance.now()-inkAt)/3200);if(goal()>.12)ink=Math.max(ink,cl(goal()/.6));if(ink>=1)inkAt=0;idle=0}
 const raw=ms-prev;const g=goal(),dt=Math.min(.05,(ms-prev)/1000||.016);const go=Math.abs(g-cur)>.0008;if(!go&&(calm||ms-idle<70))return;prev=idle=ms;
 cur=calm?g:go?cur+(g-cur)*(1-Math.exp(-dt*(Math.abs(g-cur)>3?9:6.5))):g;const t0=performance.now();draw(cur,ms/1000);
 /* if the device struggles, draw smaller, never choppier */
 if(go&&raw>4&&raw<250){tick.s=(tick.s||16)*.93+raw*.07;if(tick.s>30&&PR>1.45){PR=Math.max(1.45,PR*.88);V.size(vw,vh,PR);tick.s=16}}}
window.FILM={g:t=>t,at:(t,now=1)=>{cur=t;draw(t,now)},show:()=>show(1),V,rig,L,pr,B};
size();measure();document.fonts.ready.then(measure);addEventListener('resize',()=>{size();measure()});cur=goal();
function show(fast){if(ready)return;ready=1;pop('#i1',0);pop('#i2',0);if(fast)$('#intro').style.display='none';if(!fast&&!calm){ink=0;inkAt=performance.now()}$('#film').style.opacity=1;$('#book').classList.add('in')}
$('#load').remove();$('#film').style.opacity=0;draw(cur,0);
if(calm||cur>.1||location.hash)show(1);else{[[250,()=>pop('#i1',1)],[2050,()=>pop('#i1',0)],[2450,()=>pop('#i2',1)],[3950,()=>pop('#i2',0)],[4300,()=>$('#book').classList.add('in')],[6000,()=>show(0)]].forEach(([ms,f])=>setTimeout(()=>ready||f(),ms));addEventListener('scroll',()=>{if(!ready&&scrollY>8){pop('#i1',0);pop('#i2',0);show(0)}},{passive:true})}
if(!window.HOLD)requestAnimationFrame(tick);window.OK=1;
})().catch(e=>{window.ERR=String(e.stack);const l=$('#load');if(l)l.textContent='The story didn’t load. Refresh to try again.';console.error(e)});

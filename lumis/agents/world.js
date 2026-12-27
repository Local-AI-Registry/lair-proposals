/* One office, one floor, one city outside. Everything static is welded into a single mesh so the camera can fly anywhere without a cut. */
function buildWorld(S){
 const {mat}=PENCIL,M4=THREE.Matrix4,V3=THREE.Vector3,P=[],N=[],C=[];let bag=[P,N,C];const trim=[[],[],[]];
 const cc={},col=c=>cc[c]||=new THREE.Color(c),nm=new THREE.Matrix3(),v=new V3();
 const st=[new M4()],top=()=>st[st.length-1];
 const at=(x,y,z,ry,f,rx=0,rz=0)=>{const m=new M4().makeRotationFromEuler(new THREE.Euler(rx,ry||0,rz,'YXZ')).setPosition(x,y,z);st.push(top().clone().multiply(m));f();st.pop()};
 const put=(g,c)=>{g=g.index?g.toNonIndexed():g;const m=top(),p=g.attributes.position,n=g.attributes.normal,k=col(c);nm.getNormalMatrix(m);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);bag[0].push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();bag[1].push(v.x,v.y,v.z);bag[2].push(k.r,k.g,k.b)}};
 const memo={},G=(k,f)=>memo[k]||=f();
 const box=(w,h,d,c,x=0,y=0,z=0,r=.012)=>{r=Math.min(r,w*.45,h*.45,d*.45);const g=G('b'+[w,h,d,r],()=>{if(r<.003)return new THREE.BoxGeometry(w,h,d);const s=new THREE.Shape(),a=w/2-r,b=h/2-r;s.moveTo(-a,-b-0);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath();const e=new THREE.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:2,curveSegments:1});e.translate(0,0,-d/2+r);return e});at(x,y+h/2,z,0,()=>put(g,c))};
 const cyl=(a,b,h,c,x=0,y=0,z=0,n=28)=>at(x,y+h/2,z,0,()=>put(G('c'+[a,b,h,n],()=>new THREE.CylinderGeometry(a,b,h,n)),c));
 const ball=(r,c,x=0,y=0,z=0,sy=1)=>at(x,y,z,0,()=>put(G('s'+[r,sy],()=>new THREE.SphereGeometry(r,22,16).scale(1,sy,1)),c));
 const tor=(r,t,c,x,y,z,arc=6.284)=>at(x,y,z,0,()=>put(G('t'+[r,t,arc],()=>new THREE.TorusGeometry(r,t,8,40,arc)),c));
 const lathe=(pts,c,x=0,y=0,z=0,n=36)=>at(x,y,z,0,()=>put(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),n),c));
 const plane=(w,h,c)=>put(G('p'+[w,h],()=>new THREE.PlaneGeometry(w,h)),c);
 const slab=(x0,z0,x1,z1,r,h,c,y)=>{const s=new THREE.Shape(),w=x1-x0,d=z1-z0;s.moveTo(r,0);s.lineTo(w-r,0);s.absarc(w-r,r,r,-1.5708,0);s.lineTo(w,d-r);s.absarc(w-r,d-r,r,0,1.5708);s.lineTo(r,d);s.absarc(r,d-r,r,1.5708,3.1416);s.lineTo(0,r);s.absarc(r,r,r,3.1416,4.7124);const g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:14});g.rotateX(1.5708);g.translate(x0,y,z0);put(g,c)};
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const leaf=(l,w,c)=>put(G('l'+[l,w],()=>{const g=new THREE.PlaneGeometry(w,l,4,8);const p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)/l+.5,x=p.getX(i)*Math.sin(Math.PI*Math.min(1,t*.92+.06))**.8;p.setXYZ(i,x,t*l,-t*t*l*.45+Math.abs(x)*.35)}g.computeVertexNormals();const b=g.clone(),ix=b.index.array;for(let i=0;i<ix.length;i+=3){const q=ix[i];ix[i]=ix[i+1];ix[i+1]=q}b.computeVertexNormals();const A=g.toNonIndexed(),B=b.toNonIndexed(),o=new THREE.BufferGeometry();for(const k of['position','normal'])o.setAttribute(k,new THREE.BufferAttribute(Float32Array.from([...A.attributes[k].array,...B.attributes[k].array]),3));return o}),c);
 const plant=(x,z,s,pot='#f3efe8',y=0)=>at(x,y,z,rnd()*6,()=>{lathe([[0,0],[.13*s,0],[.17*s,.30*s],[.155*s,.30*s],[.14*s,.24*s],[0,.24*s]],pot);for(let i=0;i<30;i++)at(0,.24*s,0,i*2.4,()=>at(0,0,.02*s,0,()=>leaf((.38+(i%6)*.085)*s,(.05+(i%3)*.018)*s,['#3f9a62','#57b377','#2f7f58'][i%3]),.10+rnd()*1.05))});
 const line=(w,h,d,x,y,z,c='#8f949e')=>box(w,h,d,c,x,y,z,0);
 const books=(x,y,z,w,h,ry=0)=>at(x,y,z,ry,()=>{let u=-w/2;const cs=['#e8694a','#3f7fd8','#f1bd4b','#3fa38a','#f3ede2','#8b6fd0','#28344f'];while(u<w/2-.03){const t=.022+rnd()*.026,k=h*(.72+rnd()*.24);box(t,k,.17,cs[rnd()*7|0],u+t/2,0,0,.004);for(const sg of[1,-1]){line(t*.72,.004,.002,u+t/2,k*.86,sg*.0855);line(t*.72,.004,.002,u+t/2,k*.80,sg*.0855);if(t>.03)line(t*.4,k*.32,.002,u+t/2,k*.36,sg*.0855)}u+=t+.002}});
 const wall='#eef1f6',wood='#e3bd8c',white='#fbfaf7',ink='#26304a',blue='#3f6fe0',coral='#ff6f4d',teal='#58b9b2',yel='#f4c14f';
 /* floor */
 slab(-3.4,-3.3,7.4,4.9,.5,.16,'#f0ebe2',0);slab(-3.55,-3.45,7.55,5.05,.6,.22,'#cfd7e6',-.16);
 slab(-1.5,-.95,1.7,1.35,1.1,.012,'#dfe8fb',.012);slab(2.0,-2.55,4.8,-.35,.35,.012,'#fbe3d6',.012);slab(3.9,1.35,6.6,3.9,.35,.012,'#dff1e6',.012);
 /* back wall with 1 wide window */
 const bw=(x0,x1,y0,y1)=>at((x0+x1)/2,(y0+y1)/2,-3.2,0,()=>plane(x1-x0,y1-y0,wall));
 bw(-3.4,1.9,0,2.8);bw(5.2,7.4,0,2.8);bw(1.9,5.2,0,.62);bw(1.9,5.2,2.45,2.8);
 bag=trim;for(const x of[1.9,3.0,4.1,5.2])box(.05,1.87,.07,white,x,.60,-3.2);box(3.35,.05,.14,white,3.55,.60,-3.17);box(3.35,.05,.08,white,3.55,2.43,-3.2);
 box(10.8,.06,.05,white,2,2.8,-3.2);box(10.8,.09,.03,white,2,0,-3.185);bag=[P,N,C];
 at(7.3,1.4,.85,-1.5708,()=>plane(8.1,2.8,wall));box(.05,.06,8.1,white,7.3,2.8,.85);box(.03,.09,8.1,white,7.285,0,.85);
 /* front desk */
 at(0,0,-1.35,0,()=>{const g=(r0,r1,h,c,y)=>{const s=new THREE.Shape();s.absarc(0,0,r1,-.85,.85);s.absarc(0,0,r0,.85,-.85,true);const e=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:30});e.rotateX(-1.5708);e.rotateY(-1.5708);e.translate(0,y,-1.75);put(e,c)};g(1.62,2.02,.98,wood,0);g(1.54,2.1,.05,white,.98);g(2.02,2.035,.08,blue,.12);
  for(let i=-9;i<10;i++){const a=i*.09;box(.014,.70,.014,'#cf9f68',Math.sin(a)*2.03,.24,Math.cos(a)*2.03-1.75,.002)}});
 at(-.95,1.03,-1.28,.3,()=>{box(.26,.018,.18,white);box(.36,.24,.02,ink,0,.10,-.05)});plant(1.05,-1.35,.5,coral,1.03);
 /* the mark on the wall */
 at(-1.75,1.75,-3.17,0,()=>{const tri=(p,c,z)=>{const s=new THREE.Shape(p.map(q=>new THREE.Vector2((q[0]-52)*.0105,(48-q[1])*.0105)));put(new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false}).translate(0,0,z),c)};tri([[14,86],[64.7,60.7],[90,86]],blue,0);tri([[14,86],[14,10],[39.3,35.3],[38,62],[64.7,60.7]],blue,0);tri([[14,86],[34,86],[14,66]].reverse(),coral,.03)});
 /* lounge */
 at(-2.35,0,.7,1.25,()=>{box(1.5,.2,.7,teal,0,.2,0,.07);box(1.5,.55,.18,teal,0,.3,-.33,.07);box(.2,.42,.7,teal,-.72,.18,0,.07);box(.2,.42,.7,teal,.72,.18,0,.07);for(const x of[-.6,.6])for(const z of[-.25,.25])cyl(.018,.014,.2,ink,x,0,z,8);box(.4,.34,.13,yel,-.4,.42,-.18,.06)});
 cyl(.32,.32,.03,white,-1.35,.38,1.35);cyl(.02,.02,.38,ink,-1.35,0,1.35);cyl(.17,.17,.015,ink,-1.35,0,1.35);
 plant(-2.75,-2.55,1.5);plant(-2.7,2.3,1.2,yel);plant(1.45,-2.85,1.25,teal);plant(5.62,-2.85,.85);plant(6.85,4.2,1.4,blue);
 for(const[x,y,z,r]of[[-.9,2.45,-.2,.17],[0,2.62,-.2,.22],[.9,2.38,-.2,.15]]){ball(r,yel,x,y,z,.72);cyl(.004,.004,.9,ink,x,y+r*.6,z,6)}
 /* workstation: desk at z -1.75, she faces the window */
 at(3.4,0,-1.75,0,()=>{box(1.75,.035,.74,wood,0,.705,0);for(const x of[-.8,.8])for(const z of[-.3,.3])box(.04,.705,.04,white,x,0,z);box(.42,.5,.55,white,.55,.18,-.02);for(const y of[.22,.44])box(.38,.19,.02,'#e9edf5',.55,y,.27);
  at(-.62,.74,-.12,.5,()=>{cyl(.075,.08,.018,ink);cyl(.008,.008,.34,ink,0,.01,0,8);at(0,.35,0,0,()=>{cyl(.008,.008,.2,ink,0,0,0,8);at(0,.2,0,0,()=>lathe([[.085,-.09],[.035,.0],[0,.012]],coral),.5)},.85)});
  books(-.66,.74,-.27,.26,.23);at(.74,.74,-.24,0,()=>plant(0,0,.42,white))});
 const chair=(x,z,ry,c)=>at(x,0,z,ry,()=>{for(let i=0;i<5;i++)at(0,.05,0,i*1.2566,()=>{box(.035,.03,.26,ink,0,0,.13);ball(.026,ink,0,-.022,.25)});cyl(.022,.022,.32,ink,0,.07,0,12);box(.46,.06,.44,c,0,.39,0,.03);at(0,.45,-.235,0,()=>box(.42,.44,.05,c,0,.05,0,.025),-.12)});
 chair(3.4,-1.18,Math.PI,'#dfe5f1');
 /* training corner: she faces back toward the room */
 at(5.0,0,2.10,0,()=>{box(1.15,.035,.58,white,0,.695,0);for(const x of[-.52,.52])for(const z of[-.23,.23])cyl(.016,.012,.695,ink,x,0,z,10);
  at(-.36,.73,.03,.18,()=>{box(.25,.045,.19,coral);at(0,.045,0,.2,()=>box(.24,.05,.18,blue));at(0,.095,0,-.12,()=>box(.23,.04,.175,yel));at(0,.135,0,.1,()=>box(.21,.045,.17,teal))});
  at(.09,.731,-.02,0,()=>{box(.31,.012,.22,white,0,0,0,.004);box(.004,.014,.22,'#c9d2e4',0,0,0,.001)})});
 chair(5.0,2.68,Math.PI,coral);chair(6.35,2.2,-2.4,'#dfe5f1');
 at(5.35,0,4.45,0,()=>{for(const x of[-1.25,0,1.25])box(.035,2.1,.3,white,x,0,0);for(const y of[0,.5,1.0,1.5,2.08])box(2.53,.035,.3,white,0,y,0);books(-.85,.035,0,.6,.36);books(.55,.035,0,.85,.38);books(-.5,.535,0,.85,.36);books(.85,.535,0,.55,.35);books(-.8,1.035,0,.75,.36);books(.5,1.035,0,.6,.38);books(-.4,1.535,0,1,.36);books(.75,1.535,0,.7,.38);ball(.1,yel,1,1.14,0);ball(.12,teal,-.1,.16,0)});
 at(3.55,0,3.2,2.45,()=>{box(1.35,.92,.04,white,0,.82,0);for(const x of[-.6,.6])at(x,0,0,0,()=>box(.03,1.75,.03,ink))});
 /* resume wall */
 const fr=(y,z,w,h,c)=>at(7.27,y,z,-1.5708,()=>{box(w+.07,h+.07,.035,c,0,-(h+.07)/2,0,.006);at(0,0,.0185,0,()=>plane(w,h,'#ffffff'))});
 fr(1.45,-.9,.752,1.0,ink);fr(1.45,-1.98,.80,1.0,'#2b2f3d');fr(1.79,.18,.78,.58,'#2b2f3d');fr(1.08,.18,.78,.58,'#b98a45');
 box(.35,.42,2.4,wood,7.1,0,-.9);
 /* detail: the closer you look, the more there is */
 for(let x=-3.1;x<1.8;x+=.62)line(.028,.86,.016,x,.09,-3.19,'#dfe3ea');line(5.2,.035,.03,-.75,.95,-3.185,'#dfe3ea');for(let x=5.5;x<7.3;x+=.6)line(.028,.86,.016,x,.09,-3.19,'#dfe3ea');line(2.1,.035,.03,6.3,.95,-3.185,'#dfe3ea');
 for(let z=1.6;z<4.8;z+=.62)line(.016,2.6,.028,7.285,.09,z,'#dfe3ea');
 /* wall clock and prints by the front desk */
 at(1.25,1.98,-3.17,0,()=>{tor(.19,.018,ink,0,0,0);at(0,0,-.005,0,()=>put(new THREE.CircleGeometry(.185,40),white));for(let k=0;k<12;k++)at(0,0,.004,0,()=>line(.010,k%3?.02:.036,.004,0,.135,0,ink),0,k*.5236);at(0,0,.01,0,()=>line(.012,.10,.004,0,0,0,ink),0,.9);at(0,0,.014,0,()=>line(.009,.14,.004,0,0,0,ink),0,-1.2)});
 for(const[x,w,h,k]of[[.30,.42,.56,0],[-.42,.42,.56,1]])at(x,1.52,-3.17,0,()=>{box(w+.05,h+.05,.03,ink,0,0,0,.004);at(0,(h+.05)/2,.017,0,()=>plane(w,h,'#ffffff'));if(k)for(let i=0;i<7;i++)line(.032,.10+((i*37)%30)/100,.006,-.15+i*.05,.10,.018,'#7d828c');else for(let i=0;i<4;i++)tor(.05+i*.036,.004,'#7d828c',0,.31,.02)});
 /* front desk things */
 at(-.42,1.03,-1.02,.1,()=>{box(.20,.012,.28,'#6d727c',0,0,0,.003);box(.17,.004,.23,white,0,.012,.008,0);for(let i=0;i<8;i++)line(.13,.002,.004,0,.016,-.08+i*.022);box(.06,.014,.02,ink,0,.012,-.125,.003)});
 at(.42,1.03,-1.02,0,()=>{cyl(.052,.056,.010,ink);lathe([[.048,0],[.046,.022],[.03,.042],[0,.048]],'#cfd3da',0,.010,0);cyl(.006,.006,.012,ink,0,.056,0,10)});
 at(.72,1.03,-1.10,.2,()=>{cyl(.035,.03,.10,white);for(let i=0;i<5;i++)at(0,.05,0,i*1.25,()=>cyl(.004,.004,.14,ink,.018,0,0,6),.12)});
 at(-.95,1.03,-1.28,.3,()=>{for(let i=0;i<7;i++)line(.20+((i*53)%10)/100,.006,.002,-.02,.16+i*.028,-.038,'#c9ced8');for(let r=0;r<4;r++)for(let c=0;c<11;c++)box(.017,.006,.017,'#a9aeb8',-.105+c*.021,.018,.02+r*.022,0)});
 /* her desk */
 at(3.4,.742,-1.75,0,()=>{at(.36,0,-.24,-.2,()=>{box(.16,.20,.012,ink,0,0,0,.003);at(0,.10,.008,0,()=>plane(.13,.17,white));line(.09,.006,.002,0,.13,.009);line(.07,.006,.002,0,.11,.009)});at(-.33,0,-.02,.15,()=>{box(.15,.012,.21,'#7d828c',0,0,0,.003);for(let i=0;i<9;i++)tor(.006,.0014,ink,-.075,.012,-.09+i*.022)});at(-.36,0,-.24,0,()=>{cyl(.036,.032,.10,white);for(let i=0;i<6;i++)at(0,.05,0,i*1.05,()=>cyl(.0038,.0038,.13,i%2?ink:'#8b909a',.016,0,0,6),.14)});for(let i=0;i<3;i++)at(.60+i*.02,.001+i*.0008,.17-i*.02,.1*i,()=>box(.075,.001,.075,'#e9e4c8',0,0,0,0));for(const y of[-.42,-.20])line(.10,.010,.012,.55,y,.268,ink)});
 /* class desk and shelf */
 at(5.0,.73,2.10,0,()=>{for(let i=0;i<9;i++){line(.115,.001,.003,.012,.014,-.10+i*.021);line(.115,.001,.003,.165,.014,-.10+i*.021)}at(.42,0,-.12,.4,()=>{box(.15,.010,.21,'#7d828c',0,0,0,.003);box(.12,.004,.17,white,0,.010,0,0)})});
 at(5.35,0,4.45,0,()=>{for(const[x,y]of[[-.2,1.035],[1.1,1.535],[-1.12,1.535]]){cyl(.045,.035,.10,white,x,y,0);for(let i=0;i<7;i++)at(x,y+.09,0,i*.9,()=>leaf(.17,.05,'#57b377'),.5)}});
 for(const[x,y,w]of[[-.30,1.52,.13],[.12,1.58,.13],[.36,1.40,.13]])at(3.55,0,3.2,2.45,()=>{});
 /* the office is the top floor of a real block, with a city around it */
 const G0=-11,tone=['#d9dce2','#c4c8d0','#aeb3bd','#e6e8ec','#959ba6'];box(10.9,-G0-.40,8.3,'#c9cdd5',2,G0,.8,.02);
 for(let i=1;i<27;i+=2)line(10.96,.05,8.36,2,G0+i*.4,.8,'#8f95a0');
 const tower=(x,z,w,d,h,k)=>{const c=tone[k%5];box(w,h,d,c,x,G0,z,.01);const T=G0+h;box(w+.10,.10,d+.10,'#f0f1f4',x,T,z,.01);
  if(k%3===0){const u=.6+rnd()*.15,H=h*.28;box(w*u,H,d*u,c,x,T,z,.01);box(w*u+.08,.08,d*u+.08,'#f0f1f4',x,T+H,z,.01);if(rnd()>.4)cyl(.012,.03,1.6,ink,x,T+H,z,6)}
  else{for(let i=0;i<4;i++)box(.18+rnd()*.35,.14+rnd()*.22,.18+rnd()*.35,'#9da3ad',x+(rnd()-.5)*w*.6,T+.05,z+(rnd()-.5)*d*.6,.01);if(k%3===1){cyl(.22,.22,.34,'#b9bec7',x+w*.25,T+.26,z-d*.2,14);cyl(0,.25,.14,'#7f8590',x+w*.25,T+.60,z-d*.2,14);for(const a of[-1,1])for(const b of[-1,1])cyl(.012,.012,.28,ink,x+w*.25+a*.14,T,z-d*.2+b*.14,5)}}
  if(k%4===1)for(let i=0;i<5;i++)line(.05,h,.05,x-w/2+w*(i+.5)/5,G0,z+d/2+.02,'#8f95a0')};
 let kt=0;for(let gx=-7;gx<=7;gx++)for(let gz=-9;gz<=6;gz++){const x=2+gx*4.1,z=.8+gz*3.9;kt++;if(Math.abs(gx)<2&&Math.abs(gz)<2)continue;const far=Math.hypot(gx,gz),behind=gz<-1;if(far>8.6)continue;
  const n=rnd()>.55?2:1;for(let q=0;q<n;q++){const w=(n>1?1.35:2.3)+rnd()*.4,d=2.0+rnd()*.8,hh=behind?6.5+rnd()*7+(rnd()>.82?4:0):4+rnd()*(gx<2?4.2:5.6);tower(x+(n>1?(q-.5)*1.62:0),z,w,d,hh,kt+q*2)}}
 for(let i=0;i<150;i++){const a=rnd()*6.283,R=7+rnd()*14,x=2+Math.round(Math.cos(a)*R/4.1)*4.1+2.05,z=.8+Math.sin(a)*R;const k=.6+rnd()*.5;cyl(.03,.05,.5*k,ink,x,G0,z,5);for(const[p,q,r]of[[0,0,.26],[.14,-.08,.2],[-.13,-.05,.19]])at(x+p*k,G0+(.72+q)*k,z+p*k*.6,0,()=>put(G('tr'+r,()=>new THREE.IcosahedronGeometry(r,1)),'#8d949f'))}
 const m=mat('#ffffff');m.vertexColors=true;const weld=b=>{const g=new THREE.BufferGeometry();['position','normal','color'].forEach((k,i)=>g.setAttribute(k,new THREE.Float32BufferAttribute(b[i],3)));const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;S.add(o);return o};
 const mesh=weld([P,N,C]),trimMesh=weld(trim);
 /* words that live in the room */
 const sign=(w,h,pw,x,y,z,ry,f)=>{const c=document.createElement('canvas');c.width=pw;c.height=Math.round(pw*h/w);f(c.getContext('2d'),c.width,c.height);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));o.position.set(x,y,z);o.rotation.y=ry;S.add(o);return o};
 const cert=o=>(x,w,h)=>{
  const ink='#23262e',gold='#b0832f',R=(a,b)=>x.strokeRect(a,a,w-2*a,h-2*a);x.fillStyle=o.dip?'#fbf4e2':'#fffdf6';x.fillRect(0,0,w,h);
  /* engraved border: 3 woven waves between 2 rules */
  x.strokeStyle=o.c;x.lineWidth=5;R(34);x.lineWidth=2;R(46);R(94);x.lineWidth=1.6;
  for(let k=0;k<6;k++){x.beginPath();const a=70,A=19,f=.052,ph=k*Math.PI/3,W=w-2*a,H=h-2*a;
   for(const[ox,oy,dx,dy,L]of[[a,a,1,0,W],[w-a,a,0,1,H],[w-a,h-a,-1,0,W],[a,h-a,0,-1,H]])for(let s=0;s<=L;s+=4){const q=Math.sin(s*Math.round(L*f/6.283)*6.283/L+ph)*A;x[s||ox!==a||oy!==a?'lineTo':'moveTo'](ox+dx*s-dy*q,oy+dy*s+dx*q)}x.stroke()}
  for(const[a,b]of[[70,70],[w-70,70],[70,h-70],[w-70,h-70]]){x.fillStyle=o.dip?'#fbf4e2':'#fffdf6';x.beginPath();x.arc(a,b,31,0,7);x.fill();x.stroke();for(let k=0;k<12;k++){x.beginPath();x.ellipse(a+Math.cos(k*.5236)*14,b+Math.sin(k*.5236)*14,14,6,k*.5236,0,7);x.stroke()}}
  const T=(t,y,f,c=ink,sp='0px',px=w/2)=>{x.font=f;x.fillStyle=c;x.letterSpacing=sp;x.textAlign='center';x.fillText(t,px,y)};
  if(o.dip)T(o.h,222,'700 92px Fraktur');else{T(o.h,196,'700 84px Garamond',ink,'10px');T(o.h2,246,'400 36px Garamond',o.c,'9px')}
  if(o.huge){T('Layla Nassar',348,'400 100px Pinyon');T(o.l1,528,'700 210px Garamond',ink,'-4px');T(o.l2,596,'700 46px Garamond');x.strokeStyle='#8d8f96';x.lineWidth=2}else{
  T('Lumis Agents presents this to',o.dip?292:312,'400 38px Garamond','#5a5c63');T('Layla Nassar',o.dip?412:426,'400 124px Pinyon');
  x.strokeStyle='#8d8f96';x.lineWidth=2;x.beginPath();x.moveTo(w*.24,452);x.lineTo(w*.76,452);x.stroke();
  T(o.l1,522,'700 58px Garamond');T(o.l2,574,'400 38px Garamond','#5a5c63')}
  /* signature, date and seal */
  const y=h-150;x.beginPath();x.moveTo(170,y);x.lineTo(460,y);x.moveTo(w-460,y);x.lineTo(w-170,y);x.stroke();T('Lumis',y-14,'400 62px Pinyon',ink,'0px',315);T('Signed',y+36,'400 28px Garamond','#5a5c63','0px',315);T('January 2027',y-14,'400 38px Garamond',ink,'0px',w-315);T('Date',y+36,'400 28px Garamond','#5a5c63','0px',w-315);
  const cx=w/2,cy=h-178;x.fillStyle=o.rb;for(const m of[-1,1]){x.beginPath();x.moveTo(cx+m*6,cy+20);x.lineTo(cx+m*66,cy+112);x.lineTo(cx+m*38,cy+104);x.lineTo(cx+m*22,cy+126);x.lineTo(cx-m*16,cy+34);x.fill()}
  x.fillStyle='#d9ab4a';x.beginPath();for(let k=0;k<=64;k++){const r=k%2?76:68,a=k*Math.PI/32;x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}x.fill();x.strokeStyle=gold;x.lineWidth=3;x.stroke();x.beginPath();x.arc(cx,cy,54,0,7);x.fillStyle='#ecc870';x.fill();x.stroke();
  x.fillStyle='#7a5514';if(o.s)T(o.s,cy+17,'700 50px Garamond','#7a5514');else{x.beginPath();for(let k=0;k<10;k++){const r=k%2?14:34,a=k*Math.PI/5-Math.PI/2;x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}x.fill()}};
 const hang=(y,z,o)=>sign(.78,.58,1200,7.248,y,z,-1.5708,cert(o));
 sign(.80,1.0,1200,7.248,1.45,-1.98,-1.5708,(x,w,h)=>{x.fillStyle='#fdfcf8';x.fillRect(0,0,w,h);x.strokeStyle='#1c1d21';x.lineWidth=5;x.strokeRect(58,58,w-116,h-116);x.lineWidth=1.6;x.strokeRect(74,74,w-148,h-148);
  const T=(t,y,f,c='#17181b',sp='0px')=>{x.font=f;x.fillStyle=c;x.letterSpacing=sp;x.textAlign='center';x.fillText(t,w/2,y)};
  T('CERTIFICATE',262,'700 92px Garamond',undefined,'14px');T('OF ORIGINALITY',326,'400 40px Garamond','#55575d','12px');T('Layla Nassar',500,'400 132px Pinyon');x.beginPath();x.moveTo(w*.3,548);x.lineTo(w*.7,548);x.stroke();
  T('1 of 1',872,'700 356px Garamond',undefined,'-8px');T('No copies. No clones.',980,'400 64px Garamond');
  const cx=w/2,cy=1180;x.fillStyle='#2b2d33';for(const m of[-1,1]){x.beginPath();x.moveTo(cx+m*8,cy+30);x.lineTo(cx+m*78,cy+140);x.lineTo(cx+m*46,cy+132);x.lineTo(cx+m*26,cy+158);x.lineTo(cx-m*18,cy+44);x.fill()}
  x.fillStyle='#c9cacd';x.beginPath();for(let k=0;k<=72;k++){const r=k%2?92:83,a=k*Math.PI/36;x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}x.fill();x.lineWidth=3;x.stroke();x.beginPath();x.arc(cx,cy,66,0,7);x.fillStyle='#e4e4e6';x.fill();x.stroke();T('1',cy+26,'700 78px Garamond');
  x.lineWidth=2;x.beginPath();x.moveTo(170,1290);x.lineTo(430,1290);x.moveTo(w-430,1290);x.lineTo(w-170,1290);x.stroke();const S2=(t,f,X,Y,c)=>{x.font=f;x.fillStyle=c||'#17181b';x.letterSpacing='0px';x.fillText(t,X,Y)};S2('Lumis','400 74px Pinyon',300,1272);S2('January 2027','400 40px Garamond',w-300,1272);S2('Signed','400 30px Garamond',300,1330,'#55575d');S2('Date','400 30px Garamond',w-300,1330,'#55575d')});
 hang(1.79,.18,{h:'CERTIFICATE',h2:'OF PERPETUAL MEMORY',c:'#1f5a4d',rb:'#1f5a4d',l1:'Never forgets',l2:'Every text, email and call'});
 hang(1.08,.18,{dip:1,h:'Diploma',c:'#5a3f7a',rb:'#5a3f7a',l1:'Front Desk',l2:'Trained for 1 role, and only 1'});
 const b=sign(1.27,.84,900,0,0,0,0,(x,w,h)=>{x.fillStyle='#1f5a4d';x.fillRect(0,0,w,h);x.fillStyle='#f2f6f0';x.font='500 '+h*.13+'px Geist, Arial';x.letterSpacing='-0.02em';x.fillText('New state law',w*.07,h*.22);x.font='400 '+h*.085+'px Geist, Arial';['What it says','Who it covers','What we must change'].forEach((s,i)=>{x.strokeStyle='#9fd0c0';x.lineWidth=4;x.strokeRect(w*.075,h*(.36+i*.18),h*.075,h*.075);x.fillText(s,w*.17,h*(.43+i*.18))})});
 b.position.set(3.55+Math.sin(2.45)*.024,1.28,3.2+Math.cos(2.45)*.024);b.rotation.y=2.45;
 return{mesh,trim:trimMesh}
}
/* things she uses */
function buildProps(S){
 const{mat}=PENCIL,R=(w,h,d,r)=>{const s=new THREE.Shape(),a=w/2,b=h/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.absarc(a-r,-b+r,r,-1.5708,0);s.lineTo(a,b-r);s.absarc(a-r,b-r,r,0,1.5708);s.lineTo(-a+r,b);s.absarc(-a+r,b-r,r,1.5708,3.1416);s.lineTo(-a,-b+r);s.absarc(-a+r,-b+r,r,3.1416,4.7124);const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:8});g.translate(0,0,-d);return g};
 const add=(g,c,p,o={always:1})=>{const m=new THREE.Mesh(g,mat(c,o));m.castShadow=true;m.receiveShadow=!o.glow;p.add(m);return m};
 const phone=new THREE.Group();add(R(.0765,.160,.0085,.0125),'#30343f',phone);const ps=add(R(.0708,.1523,.0006,.0095),'#ffffff',phone,{always:1,glow:1});ps.position.z=.0008;S.add(phone);
 const lap=new THREE.Group();lap.position.set(3.4,.742,-1.60);lap.rotation.y=.2;const base=add(new THREE.BoxGeometry(.36,.014,.245),'#d3d8e2',lap);base.position.y=.007;const kb=add(new THREE.BoxGeometry(.31,.002,.10),'#2b3040',lap);kb.position.set(0,.0145,-.035);{const kg=new THREE.BoxGeometry(.0185,.0022,.0165),km=mat('#9aa0ac',{always:1}),im=new THREE.InstancedMesh(kg,km,65),mm=new THREE.Matrix4();let n=0;for(let r=0;r<5;r++)for(let c=0;c<13;c++)im.setMatrixAt(n++,mm.makeTranslation(-.1395+c*.02325,.0165,-.0765+r*.0205));lap.add(im);const tp=add(new THREE.BoxGeometry(.10,.0012,.062),'#c3c8d2',lap);tp.position.set(0,.0146,.072)}
 const lid=new THREE.Group();lid.position.set(0,.014,-.122);lid.rotation.x=-.24;lap.add(lid);const sh=add(R(.36,.236,.008,.008),'#30343f',lid);sh.position.y=.118;const ls=add(new THREE.PlaneGeometry(.336,.210),'#ffffff',lid,{always:1,glow:1});ls.position.set(0,.119,.0012);
 /* the same inbox, printed on the drawn laptop, so her head can pass in front of it */
 {const c=document.createElement('canvas');c.width=1008;c.height=630;const x=c.getContext('2d'),k=1.12,B=(a,b,w,h,r,f)=>{x.fillStyle=f;x.beginPath();x.roundRect(a*k,b*k,w*k,h*k,r*k);x.fill()},T=(t,a,b,z,f,w=400)=>{x.fillStyle=f;x.font=w+' '+z*k+'px Roboto,Arial';x.fillText(t,a*k,b*k)};
  B(0,0,900,563,0,'#f6f8fc');B(0,0,900,26,0,'#dfe3ea');['#ff5f57','#febc2e','#28c840'].forEach((f,i)=>B(10+i*15,8,9,9,5,f));B(66,4,320,18,9,'#fff');T('Gmail',52,54,19,'#5f6368');B(118,33,440,32,16,'#eaf1fb');B(8,74,92,44,14,'#c2e7ff');T('Compose',22,101,14,'#202124',500);B(0,128,126,30,14,'#d3e3fd');['Inbox','Starred','Sent','Drafts'].forEach((t,i)=>T(t,20,148+i*30,14,'#202124',i?400:700));B(136,70,764,500,14,'#fff');
  ['Park Dental','Corner Med Spa','West Vet','Lumis Cognition','Main St. Eye Care','Harbor Pilates','Oak Dental Lab','City Permits','Bright Smiles'].forEach((t,i)=>{T(t,150,99+i*38,14,'#202124',700);B(280,92+i*38,170,7,3,'#dfe2e7')});B(474,178,412,390,9,'#fff');B(474,178,412,36,9,'#f2f6fc');T('New Message',488,201,14,'#202124',500);T('To',488,239,14,'#5f6368');T('Moving our text thread to email',488,275,14,'#202124');B(488,520,76,34,17,'#0b57d0');T('Send',509,542,14,'#fff',500);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;ls.material.map=t}S.add(lap);
 const dock=new THREE.Group();dock.position.set(3.86,.742,-1.62);dock.rotation.y=.3;const d0=add(new THREE.BoxGeometry(.085,.016,.075),'#ffffff',dock);d0.position.y=.008;const d1=add(new THREE.BoxGeometry(.05,.09,.008),'#ffffff',dock);d1.position.set(0,.055,-.012);d1.rotation.x=-.32;S.add(dock);
 const mug=new THREE.Group();const mg=new THREE.LatheGeometry([[0,0],[.036,0],[.040,.008],[.040,.092],[.035,.092],[.034,.012],[0,.012]].map(p=>new THREE.Vector2(...p)),30);add(mg,'#ff6f4d',mug);const cf=add(new THREE.CircleGeometry(.0345,24).rotateX(-1.5708),'#5b3422',mug);cf.position.y=.080;const hd=add(new THREE.TorusGeometry(.024,.0062,8,20,3.6),'#ff6f4d',mug);hd.position.set(.043,.047,0);hd.rotation.z=-1.8;S.add(mug);
 const pen=new THREE.Group();const pn=add(new THREE.CylinderGeometry(.0048,.0048,.138,6),'#4a4d55',pen);pn.position.y=.089;const cn=add(new THREE.CylinderGeometry(.0048,.0014,.015,8),'#f1efe9',pen);cn.position.y=.0125;const tip=add(new THREE.CylinderGeometry(.0014,.0003,.005,8),'#0c0c0e',pen);tip.position.y=.0025;const fe=add(new THREE.CylinderGeometry(.0051,.0051,.010,10),'#d9dbe0',pen);fe.position.y=.163;const er=add(new THREE.CylinderGeometry(.0047,.0047,.010,10),'#8b8e95',pen);er.position.y=.173;S.add(pen);
 return{phone,ps,lap,ls,lid,dock,mug,pen};
}
